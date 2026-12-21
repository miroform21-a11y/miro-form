import Image from "next/image";
import { SectionTag } from "@/components/ui/SectionTag";
import { h2Light, wrap } from "./parts";

const checks = ["Сам уточнює розмір, бюджет і зручну дату", "Не відпускає клієнта без номера телефону", "Заявка з усіма деталями — у Telegram або CRM"];

/** «Від питання до заявки» (Figma 486:14). The glass star straddles this block and the pricing sheet. */
export function AiLeadFlow() {
  return (
    <section className="relative z-10 mx-auto w-full max-w-[1440px]">
      <div className={`${wrap} grid grid-cols-[1fr_620px] items-center gap-10 py-[60px] max-xl:grid-cols-[1fr_minmax(0,520px)] max-lg:grid-cols-1`}>
        <div className="relative z-10">
          <SectionTag tone="light">Заявки</SectionTag>
          <h2 className={`mt-[19px] -ml-[0.06em] ${h2Light}`}>
            Від питання
            <br />— до заявки
          </h2>
          <p className="mt-8 max-w-[435px] font-body text-[clamp(18px,1.67vw,24px)] leading-[1.45] text-ink-2/80">
            Асистент не просто відповідає. Він уточнює, що потрібно, пропонує час і забирає контакт — а готова заявка одразу летить вам у Telegram.
          </p>
          <ul className="mt-8 flex flex-col gap-[14px]">
            {checks.map((c) => (
              <li key={c} className="flex items-start gap-3 font-body text-[clamp(16px,1.25vw,18px)] leading-[1.35] text-ink-2/85">
                <span className="mt-px grid size-6 shrink-0 place-items-center rounded-full bg-lime">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2.5 6.2L4.9 8.5L9.5 3.5" stroke="#0a0a0a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-9 inline-flex items-center gap-2.5 rounded-full bg-lime px-[18px] py-3 font-body text-[16px] text-ink-2">
            <span className="size-2 rounded-full bg-ink-2" />
            Навіть о 23:40, коли ви вже спите
          </p>
        </div>
        <div className="relative max-lg:mx-auto max-lg:w-full max-lg:max-w-[560px]">
          <Image src="/images/ai/lead-visual.svg" alt="Діалог з асистентом перетворюється на заявку в Telegram" width={620} height={740} className="relative z-10 h-auto w-full" />
        </div>
      </div>

      {/* 3D decor (Figma 459:19 / 459:17) — desktop only */}
      <Image
        src="/images/ai/asterisk-lead.png"
        alt=""
        aria-hidden="true"
        width={559}
        height={679}
        className="pointer-events-none absolute top-[552px] left-[543px] z-0 w-[279.5px] select-none max-lg:hidden"
      />
      <Image
        src="/images/ai/glass-star-lead.png"
        alt=""
        aria-hidden="true"
        width={931}
        height={931}
        className="pointer-events-none absolute top-[652px] left-[1006px] z-20 w-[465.5px] max-w-none select-none max-xl:left-auto max-xl:right-[-60px] max-lg:hidden"
      />
    </section>
  );
}
