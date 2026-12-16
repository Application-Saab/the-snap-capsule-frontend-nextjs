# Writing a guide

Every `.md` file in this folder (except this one) is a page at
`https://thesnapcapsule.com/guides/<file name>`, listed on `/guides`, in the
sitemap and in the "Related guides" of other guides.

## 1. Copy an existing guide

Copy e.g. `wedding-photo-qr-code.md` and rename it. The file name is the web
address: lowercase, words joined with `-`, containing the main search phrase
(`birthday-photo-sharing.md` → `/guides/birthday-photo-sharing`).
Don't rename a guide after it's published: its address would change.

## 2. Fill in the top of the file

```yaml
---
title: "Birthday Photo Sharing: …"          # the page heading (H1), with the main search phrase
seoTitle: "Birthday Photo Sharing App … | Snap Capsule"   # Google's blue link, about 60 characters
description: "…"                            # Google's grey text, about 150 characters
shortAnswer: "…"                            # 2–3 sentences answering the search directly
category: "Guide"                           # Guide, How-to, Comparison or Ideas
published: 2026-12-20                       # first published, YYYY-MM-DD
updated: 2026-12-20                         # change only when you really update the content
keywords:                                   # the searches this page targets (for reference)
  - birthday photo sharing
related:                                    # up to 3 other guides (file names without .md)
  - wedding-photo-qr-code
---
```

All of `title`, `seoTitle`, `description`, `shortAnswer`, `published` and
`updated` are required; the build stops and says which one is missing.

## 3. Write the article in Markdown

- `## Heading` for sections (they also make the "In this guide" contents), `### Heading` for sub-sections
- `- item` for bullet lists, `1. item` for steps
- `**bold**`, `[link text](/guides/other-guide)`
- `> text` for a highlighted box (good for message templates)
- Tables: `| Column | Column |` rows with a `|---|---|` line under the header

## 4. FAQ at the end

```markdown
## Frequently asked questions

### Question one?

Answer one.

### Question two?

Answer two.
```

Each `###` question becomes a tap-to-open question on the page and is sent to
Google as FAQ structured data. Use real questions people search for.

## Rules that help ranking

- One guide per search topic. Don't write two guides for the same searches.
- Put the main search phrase in `title`, `seoTitle`, the first paragraph and one `##` heading, naturally.
- Write at least 800 words of original, useful text. Never copy from other sites.
- Only claim what Snap Capsule really does. No prices (they differ per country): link to the home page instead.
  Exception: the `*-alternative` comparison pages are for US searches and quote US prices
  (Snap Capsule's and the competitor's, with the month they were checked). When prices
  change in `components/landing/data.js`, or a competitor changes theirs, update those pages
  and their `updated` date.
- On comparison pages, describe competitors fairly, only with what their own pages list,
  and say when they are the better choice.
- Link to 2–3 other guides.

## 5. Check and publish

```bash
npm run build      # fails with a clear message if something is missing
```

Then commit, open a PR, deploy, and in Google Search Console → URL Inspection →
request indexing for the new address.
