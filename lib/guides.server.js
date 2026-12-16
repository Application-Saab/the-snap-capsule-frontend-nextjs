// Server/build only: reads the guides in content/guides/*.md.
//
// Each guide is a Markdown file. The part between the two "---" lines at the
// top holds the page details (see content/guides/README.md); the rest is the
// article. A "## Frequently asked questions" section, with each question as a
// "### " heading, becomes the FAQ (shown as tap-to-open questions and sent to
// Google as FAQ structured data).
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Marked } from "marked";

const DIR = path.join(process.cwd(), "content", "guides");
const FAQ_HEADING = /^##\s+frequently asked questions\s*$/im;
const REQUIRED = ["title", "seoTitle", "description", "shortAnswer", "published", "updated"];

// "Wedding photo QR code" → "wedding-photo-qr-code", for heading anchors.
const anchor = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function createMarkdown(headings) {
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      // h2/h3 get ids so the contents list can link to them.
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const id = anchor(html);
        if (depth === 2 && headings) headings.push({ id, text: html.replace(/<[^>]+>/g, "") });
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      // Links to other sites open in a new tab.
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href) && !href.startsWith("https://thesnapcapsule.com");
        const t = title ? ` title="${title}"` : "";
        return external
          ? `<a href="${href}"${t} target="_blank" rel="noopener">${text}</a>`
          : `<a href="${href}"${t}>${text}</a>`;
      },
    },
  });
  return md;
}

// Wide tables scroll sideways on phones instead of breaking the layout.
const wrapTables = (html) => html.replace(/<table>/g, '<div class="guide-table"><table>').replace(/<\/table>/g, "</table></div>");

const plainText = (html) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

// FAQ section → [{ question, answerHtml, answerText }]
function parseFaq(markdown) {
  const md = createMarkdown(null);
  return markdown
    .split(/^###\s+/m)
    .slice(1)
    .map((block) => {
      const [first, ...rest] = block.split("\n");
      const answerHtml = wrapTables(md.parse(rest.join("\n").trim()));
      return { question: first.trim(), answerHtml, answerText: plainText(answerHtml) };
    })
    .filter((f) => f.question && f.answerText);
}

function readGuide(file) {
  const slug = file.replace(/\.md$/, "");
  const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
  const missing = REQUIRED.filter((k) => !data[k]);
  if (missing.length) throw new Error(`content/guides/${file}: missing ${missing.join(", ")} at the top of the file`);

  const split = content.search(FAQ_HEADING);
  const body = split === -1 ? content : content.slice(0, split);
  const faqPart = split === -1 ? "" : content.slice(split).replace(FAQ_HEADING, "");

  const headings = [];
  const bodyHtml = wrapTables(createMarkdown(headings).parse(body));
  const faq = parseFaq(faqPart);
  const words = plainText(bodyHtml).split(" ").length + faq.reduce((n, f) => n + f.answerText.split(" ").length, 0);

  const date = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
  return {
    slug,
    path: `/guides/${slug}`,
    title: String(data.title),
    seoTitle: String(data.seoTitle),
    description: String(data.description),
    shortAnswer: String(data.shortAnswer),
    category: data.category ? String(data.category) : "Guide",
    published: date(data.published),
    updated: date(data.updated),
    related: Array.isArray(data.related) ? data.related.map(String) : [],
    keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
    readingMinutes: Math.max(1, Math.round(words / 200)),
    headings,
    bodyHtml,
    faq,
  };
}

export function getAllGuides() {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map(readGuide)
    .sort((a, b) => (a.updated < b.updated ? 1 : -1));
}

export function getGuide(slug) {
  return getAllGuides().find((g) => g.slug === slug) || null;
}

// Short card data for lists and "related guides".
export const guideCard = (g) => ({
  slug: g.slug,
  path: g.path,
  title: g.title,
  description: g.description,
  category: g.category,
  readingMinutes: g.readingMinutes,
});
