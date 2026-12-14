import { ChevronDown, FaqIcon } from "./icons";
import { Section } from "./shared";
import { useMessages } from "../../lib/locale";

// Questions and answers: faq.items in locales/*.json (also published as
// FAQPage structured data, lib/structuredData.js).
export default function Faq() {
  const { faq } = useMessages();
  return (
    <Section id="faq" inner="px-[6px] pb-16 pt-[13px]">
      <div className="flex items-center gap-[9px]">
        <FaqIcon className="text-brand" />
        <h2 className="font-inter text-[22px] font-semibold leading-[1.3] text-brand">{faq.title}</h2>
      </div>
      <div className="mt-[20px] flex flex-col gap-[10.5px]">
        {faq.items.map((f) => (
          <details key={f.q} className="group rounded-[9px] border border-[#eaecf3] bg-white p-[11.6px] shadow-faq">
            <summary className="flex cursor-pointer items-center justify-between gap-4 font-inter text-[14px] font-medium leading-[21px] text-black">
              <span className="max-w-[284px] sm:max-w-none">{f.q}</span>
              <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#f6ebf4] text-brand transition-transform group-open:rotate-180">
                <ChevronDown />
              </span>
            </summary>
            <p className="mt-2 pr-10 font-inter text-[13px] leading-5 text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
