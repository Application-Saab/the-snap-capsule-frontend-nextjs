import Link from "next/link";

// A guide in a list (/guides, "Related guides").
export default function GuideCard({ guide, compact = false }) {
  return (
    <Link
      href={guide.path}
      className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-[#eee6f3] bg-white transition hover:border-brand/40 hover:shadow-[0_6px_18px_rgba(151,83,140,0.12)]"
    >
      {compact ? null : <div className="h-[84px] bg-gradient-to-br from-[#f4ecf6] to-[#e7d6ec]" aria-hidden />}
      <div className="flex flex-1 flex-col p-4">
        <p className="font-inter text-[11px] font-semibold uppercase tracking-wide text-brand">
          {guide.category} · {guide.readingMinutes} min read
        </p>
        <h3 className="mt-1 font-poppins text-[15.5px] font-semibold leading-snug text-brand-ink group-hover:text-brand">{guide.title}</h3>
        {compact ? null : <p className="mt-1 font-inter text-[13.5px] leading-[1.5] text-muted">{guide.description}</p>}
        <span className="mt-auto pt-2 font-inter text-[12.5px] font-semibold text-brand">Read guide →</span>
      </div>
    </Link>
  );
}
