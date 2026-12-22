import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTag } from "@/components/ui/SectionTag";
import { h2Light, wrap } from "./parts";
import { Parallax, ScaleBox } from "./motion";
import type { Locale } from "@/i18n/locale";

const T = {
  uk: {
    checks: ["Сам уточнює розмір, бюджет і зручну дату", "Не відпускає клієнта без номера телефону", "Заявка з усіма деталями — у Telegram або CRM"],
    who: "Оля · меблевий салон",
    online: "онлайн 24/7",
    q: "А ліжко 160×200 є в наявності? Доставите до суботи?",
    a: "Так, є! Залиште номер — менеджер підтвердить доставку.",
    phone: "+380 67 123 48 15",
    lead: "ЗАЯВКА #248",
    name: "Ірина",
    rows: [
      ["Товар", "Ліжко «Сканді» 160×200"],
      ["Доставка", "Субота, після 12:00"],
      ["Телефон", "+380 67 ··· 48 15"],
    ],
    call: "Передзвонити",
    tag: "Заявки",
    title: ["Від питання", "— до заявки"],
    leadMobile: "Уточнює, що потрібно, і забирає контакт\u00a0— заявка одразу у вас у Telegram.",
    leadText: "Асистент не просто відповідає. Він уточнює, що потрібно, пропонує час і забирає контакт — а готова заявка одразу летить вам у Telegram.",
    night: "Навіть о 23:40, коли ви вже спите",
  },
  en: {
    checks: ["Asks about size, budget and a convenient date", "Doesn't let a customer go without a phone number", "A lead with every detail — in Telegram or your CRM"],
    who: "Olivia · furniture store",
    online: "online 24/7",
    q: "Is the queen bed in stock? Can you deliver by Saturday?",
    a: "Yes, it is! Leave your number — a manager will confirm delivery.",
    phone: "+1 415 555 0148",
    lead: "LEAD #248",
    name: "Emily",
    rows: [
      ["Item", "Scandi queen bed"],
      ["Delivery", "Saturday, after 12 pm"],
      ["Phone", "+1 415 ··· 0148"],
    ],
    call: "Call back",
    tag: "Leads",
    title: ["From question", "— to lead"],
    leadMobile: "Finds out what's needed and gets the contact\u00a0— the lead lands in your Telegram.",
    leadText: "The assistant doesn't just answer. It finds out what's needed, suggests a time and gets the contact — and the finished lead goes straight to your Telegram.",
    night: "Even at 11:40 pm, while you sleep",
  },
} as const;

type Words = (typeof T)[keyof typeof T];

/** Chat → lead card composition (Figma «Visual»), drawn on the 1440 scale; `chat` / `card` place it per frame. */
function Visual({ chat, card, t }: { chat: string; card: string; t: Words }) {
  return (
    <>
      <div className={`absolute h-[322px] w-[380px] rounded-[24px] bg-[#0a0a0a] drop-shadow-[0_10px_12px_rgba(0,0,0,0.1)] ${chat}`}>
        <div className="flex h-[62px] items-center gap-[10px] border-b border-white/8 px-[18px]">
          <span className="grid size-[30px] place-items-center rounded-full bg-lime font-display text-[12px] font-semibold text-ink-2">M</span>
          <span className="flex flex-col gap-[3px]">
            <span className="font-display text-[12px] font-semibold text-white">{t.who}</span>
            <span className="font-body text-[11px] text-lime">{t.online}</span>
          </span>
        </div>
        <p className="absolute top-[78px] left-[100px] w-[262px] rounded-[18px] bg-lime px-4 py-3 font-body text-[15px] leading-[1.45] text-ink-2">{t.q}</p>
        <p className="absolute top-[156px] left-[18px] w-[262px] rounded-[18px] bg-white/10 px-4 py-3 font-body text-[15px] leading-[1.45] text-white">{t.a}</p>
        <p className="absolute top-[256px] left-[190px] w-[172px] rounded-[18px] bg-lime px-4 py-3 font-body text-[15px] leading-[1.45] text-ink-2">{t.phone}</p>
      </div>
      <div className={`absolute flex h-[332.3px] w-[350.8px] items-center justify-center ${card}`}>
        <div className="relative h-[310px] w-[330px] -rotate-4 rounded-[24px] bg-white drop-shadow-[0_10px_12px_rgba(0,0,0,0.1)]">
          <span className="absolute top-[29px] left-6 size-2 rounded-full bg-lime" />
          <span className="absolute top-[28px] left-10 font-pixel text-[10px] text-ink-2">{t.lead}</span>
          <span className="absolute top-[28px] right-6 font-pixel text-[10px] text-ink-2/45">23:41</span>
          <span className="absolute top-14 left-6 font-display text-[22px] font-semibold text-ink-2">{t.name}</span>
          <dl className="absolute top-[100px] right-6 left-6 font-body">
            {t.rows.map(([k, v]) => (
              <div key={k} className="flex h-11 items-center justify-between border-t border-ink-2/10">
                <dt className="text-[13px] text-ink-2/50">{k}</dt>
                <dd className="text-[14px] text-ink-2">{v}</dd>
              </div>
            ))}
          </dl>
          <span className="absolute top-[246px] left-6 rounded-full bg-lime px-[18px] py-3 font-display text-[13px] font-semibold text-ink-2">{t.call}</span>
        </div>
      </div>
    </>
  );
}

const visualBg = "linear-gradient(180deg,#dbf78e 0%,#f7fde6 62%,#fff 80%,#fff 100%)";

/** «Від питання до заявки» (Figma 486:14). The glass star straddles this block and the pricing sheet. */
export function AiLeadFlow({ locale = "uk" }: { locale?: Locale }) {
  const t = T[locale];
  return (
    <section className="relative z-10 mx-auto w-full max-w-[1440px]">
      <div className={`${wrap} grid grid-cols-1 gap-[30px] pt-14 md:gap-[46px] md:pt-[100px] lg:grid-cols-[1fr_minmax(0,520px)] lg:items-center lg:gap-10 lg:py-[60px] xl:grid-cols-[1fr_620px]`}>
        <Reveal className="relative z-10">
          <SectionTag tone="light">{t.tag}</SectionTag>
          <h2 className={`mt-[15px] -ml-[0.06em] md:mt-[18px] lg:mt-[19px] ${h2Light} max-md:!text-[32px] md:max-lg:!text-[52px]`}>
            {t.title[0]}
            <br />
            {t.title[1]}
          </h2>
          <p className="mt-[25px] font-body text-[17px] leading-[1.45] text-ink-2/80 md:hidden">{t.leadMobile}</p>
          <p className="mt-[25px] max-w-[600px] font-body text-[20px] leading-[1.45] text-ink-2/80 max-md:hidden lg:mt-8 lg:max-w-[435px] lg:text-[clamp(18px,1.67vw,24px)]">
            {t.leadText}
          </p>
          <ul className="mt-[24px] flex flex-col gap-[14px] max-md:hidden lg:mt-8">
            {t.checks.map((c) => (
              <li key={c} className="flex items-start gap-3.5 font-body text-[18px] leading-[1.35] text-ink-2/85 lg:text-[clamp(16px,1.25vw,18px)]">
                <span className="mt-px grid size-6 shrink-0 place-items-center rounded-full bg-lime">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2.5 6.2L4.9 8.5L9.5 3.5" stroke="#0a0a0a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-[18px] inline-flex items-center gap-2.5 rounded-full bg-lime px-[18px] py-3 font-body text-[14px] text-ink-2 md:mt-[29px] md:text-[16px] lg:mt-9">
            <span className="size-2 rounded-full bg-ink-2" />
            {t.night}
          </p>
        </Reveal>

        <Reveal delay={100} className="relative z-10">
          <ScaleBox w={427} h={683} className="rounded-[32px] md:hidden" style={{ background: visualBg }}>
            <Visual t={t} chat="top-[24.4px] left-[19.5px]" card="top-[326px] left-[59px]" />
          </ScaleBox>
          <div className="relative h-[640px] overflow-hidden rounded-[32px] max-md:hidden lg:hidden" style={{ background: visualBg }}>
            <Visual t={t} chat="top-[44px] left-[40px]" card="top-[264px] left-[363px]" />
          </div>
          <ScaleBox w={620} h={740} className="rounded-[32px] max-lg:hidden" style={{ background: visualBg }}>
            <Visual t={t} chat="top-[48px] left-[40px]" card="top-[367px] left-[250px]" />
          </ScaleBox>
        </Reveal>
      </div>

      {/* 3D decor (Figma 459:19 / 459:17 and the 834 / 390 frames), parallax like the home hero */}
      <Parallax speed={0.08} className="absolute top-[-21px] left-[calc(50%+50px)] z-20 w-[260px] md:top-[69px] md:left-[calc(50%+161px)] md:w-[246px] lg:top-[552px] lg:left-[calc(50%-177px)] lg:w-[279.5px]">
        <Image src="/images/ai/asterisk-lead.png" alt="" width={559} height={679} className="float w-full select-none" />
      </Parallax>
      <Parallax
        speed={0.14}
        className="absolute top-[calc(100%-26px)] left-[calc(50%+65px)] z-20 w-[167.5px] md:top-[calc(100%-90px)] md:left-[calc(50%+187px)] md:w-[279px] lg:top-[652px] lg:left-[calc(50%+286px)] lg:w-[465.5px] max-xl:lg:left-auto max-xl:lg:right-[-60px]"
      >
        <Image src="/images/ai/glass-star-lead.png" alt="" width={931} height={931} className="float w-full select-none [animation-delay:-2s]" />
      </Parallax>
    </section>
  );
}
