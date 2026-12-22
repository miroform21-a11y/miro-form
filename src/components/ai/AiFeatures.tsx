import Image from "next/image";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead, wrap } from "./parts";
import { ScaleBox } from "./motion";
import type { Locale } from "@/i18n/locale";

type Card = { id: string; title: [string, string]; text: string; bg: string; dark?: boolean; textW: number; visual: ReactNode };

const grad = (a: string, b: string) => `linear-gradient(115.71deg, ${a} 0%, ${b} 71.43%)`;

const V = {
  uk: {
    t1: ["Відповідає", "за 3 секунди"],
    x1: "Знає ваш сайт: ціни, терміни, доставку, графік — і відповідає по\u00a0суті.",
    sec: "3 сек",
    t2: ["Заявки", "в Telegram"],
    x2: "Ім'я, телефон і суть запиту — у вашому Telegram, поки клієнт ще на сайті.",
    lead: "Нова заявка з AI-чату",
    leadWho: "Ірина · ліжко «Сканді»",
    t3: ["Дизайн", "під бренд"],
    x3: "Колір, аватар, ім'я та привітання — чат виглядає частиною сайту.",
    t4: ["Мова", "клієнта"],
    x4: "Українська, англійська, польська та інші — визначає автоматично.",
    langs: ["UA", "EN", "PL", "DE"],
    t5: ["Перший", "пише сам"],
    x5: "Через 20 секунд пропонує допомогу тим, хто вагається з вибором.",
    nudge: "Підказати з вибором?",
    t6: ["Звіт", "щомісяця"],
    x6: "Скільки розмов і заявок, що питають найчастіше — дані для росту.",
    growth: "+38% заявок",
  },
  en: {
    t1: ["Replies", "in 3 seconds"],
    x1: "Knows your site: prices, timelines, delivery, hours — and answers to\u00a0the\u00a0point.",
    sec: "3 sec",
    t2: ["Leads", "in Telegram"],
    x2: "Name, phone and request — in your Telegram while the customer is still on your site.",
    lead: "New lead from AI chat",
    leadWho: "Emily · Scandi bed",
    t3: ["Matches", "your brand"],
    x3: "Color, avatar, name and greeting — the chat looks like part of your site.",
    t4: ["Speaks", "their language"],
    x4: "English, Spanish, Polish and more — detected automatically.",
    langs: ["EN", "ES", "PL", "DE"],
    t5: ["Starts", "the chat itself"],
    x5: "After 20 seconds it offers help to visitors who can't decide.",
    nudge: "Need help choosing?",
    t6: ["Monthly", "report"],
    x6: "How many chats and leads, what people ask most — data to grow on.",
    growth: "+38% leads",
  },
} as const;

type Words = (typeof V)[keyof typeof V];

const cardsFor = (L: Words): Card[] => [
  {
    id: "F-01",
    title: [L.t1[0], L.t1[1]],
    text: L.x1,
    bg: "#050505",
    dark: true,
    textW: 335,
    visual: (
      <span className="absolute top-[75px] left-[39px] flex h-[71px] w-[167px] items-center rounded-full bg-[linear-gradient(90deg,#455cff_0%,#6bb8f2_55%,#aded05_100%)] pl-[27.5px] font-display text-[29.5px] font-bold whitespace-nowrap text-white [text-shadow:0_2px_6px_rgba(0,0,77,0.25)]">
        {L.sec}
      </span>
    ),
  },
  {
    id: "F-02",
    title: [L.t2[0], L.t2[1]],
    text: L.x2,
    bg: grad("#e5eefb", "#f6f9ef"),
    textW: 335,
    visual: (
      <span className="absolute top-[75px] left-[39px] flex h-[75px] w-[295px] items-center gap-[11px] rounded-[20px] bg-white pl-[16px]">
        <span className="grid size-[39px] shrink-0 place-items-center rounded-full bg-[#29a1eb]"><Image src="/images/ai/tg-icon.svg" alt="" width={20} height={20} /></span>
        <span className="flex flex-col gap-[5px] font-body">
          <span className="text-[12.8px] font-semibold text-[#050505]">{L.lead}</span>
          <span className="text-[11.8px] text-[#050505]/55">{L.leadWho}</span>
        </span>
      </span>
    ),
  },
  {
    id: "F-03",
    title: [L.t3[0], L.t3[1]],
    text: L.x3,
    bg: grad("#f6f9ef", "#ebf9ca"),
    textW: 270,
    visual: (
      <span className="absolute top-[85px] left-[39px] flex">
        {["#aeee05", "#ff5c39", "#3d6bff", "#9b5de5", "#050505"].map((c, i) => (
          <span key={c} className="size-[51px] rounded-full border-[3px] border-white" style={{ background: c, marginLeft: i ? -11.6 : 0 }} />
        ))}
      </span>
    ),
  },
  {
    id: "F-04",
    title: [L.t4[0], L.t4[1]],
    text: L.x4,
    bg: grad("#d9e8fd", "#f2f5f8"),
    textW: 248,
    visual: (
      <span className="absolute top-[88.5px] left-[39px] flex gap-[8px]">
        {L.langs.map((l, i) => (
          <span
            key={l}
            className={`grid h-[43px] w-[61px] place-items-center rounded-full border font-display text-[12.8px] font-semibold ${i === 0 ? "border-transparent bg-[#050505] text-lime" : "border-[#050505]/20 bg-white/80 text-[#050505]"}`}
          >
            {l}
          </span>
        ))}
      </span>
    ),
  },
  {
    id: "F-05",
    title: [L.t5[0], L.t5[1]],
    text: L.x5,
    bg: grad("#f2f5f8", "#f0f9dc"),
    textW: 272,
    visual: (
      <>
        <span className="absolute top-[80.7px] left-[39px] flex h-[59px] w-[246px] items-center rounded-[20px] rounded-bl-[6px] bg-[#050505] pl-[17.7px] font-body text-[13.8px] font-medium text-white">
          {L.nudge}
        </span>
        <span className="absolute top-[90.5px] left-[297px] grid h-[39px] w-[79px] place-items-center rounded-full bg-lime font-pixel text-[9.8px] text-[#050505]">00:20</span>
      </>
    ),
  },
  {
    id: "F-06",
    title: [L.t6[0], L.t6[1]],
    text: L.x6,
    bg: grad("#dbf78c", "#aded05"),
    textW: 335,
    visual: (
      <>
        <span className="absolute top-[78.75px] left-[39px] flex h-[79px] items-end gap-[9.8px]">
          {[29.5, 45.3, 37.4, 61, 53.2].map((h, i) => (
            <span key={i} className="w-[19.7px] rounded-[5px] bg-[#050505]/85" style={{ height: h }} />
          ))}
          <span className="h-[78.75px] w-[19.7px] rounded-[5px] bg-white" />
        </span>
        <span className="absolute top-[134px] left-[232px] font-display text-[12.8px] font-semibold text-[#050505]">{L.growth}</span>
      </>
    ),
  },
];

/** «Можливості (бенто)» (Figma 453:16): heading with the inline avatar pill; 3 / 2 / 1 columns at 1440 / 834 / 390. */
export function AiFeatures({ locale = "uk" }: { locale?: Locale }) {
  const en = locale === "en";
  const cards = cardsFor(V[locale]);
  return (
    <section id="features" className={`${wrap} pt-8 md:pt-[100px] lg:pt-[50px] lg:pb-[10px]`}>
      <SectionHead
        tone="light"
        tag={en ? "Features" : "Можливості"}
        title={
          <>
            {en ? "Does everything" : "Уміє все, що робить"}
            <br />
            <span className="inline-flex items-center gap-[11px] pl-[0.06em] md:gap-[19px] lg:gap-5">
              <span
                aria-hidden="true"
                className="inline-flex h-[33px] w-[96.8px] shrink-0 items-center gap-[7px] rounded-full border border-ink-2/15 bg-white pl-[5.8px] shadow-[0_8px_20px_rgba(0,0,0,0.08)] md:h-[45px] md:w-[132px] md:gap-[9px] md:pl-2 lg:h-[60px] lg:w-[176px] lg:gap-3 lg:border-[1.5px] lg:pl-[10.5px]"
              >
                <span className="grid size-[22px] place-items-center rounded-full bg-[#29a1eb] md:size-[30px] lg:size-10">
                  <Image src="/images/ai/pill-tg.svg" alt="" width={18} height={18} className="size-[10px] md:size-[14px] lg:size-[18px]" />
                </span>
                <span className="grid size-[22px] place-items-center rounded-full bg-lime font-display text-[6.6px] font-bold text-ink-2 md:size-[30px] md:text-[9px] lg:size-10 lg:text-[12px]">AI</span>
                <Image src="/images/avatars/client-2.jpg" alt="" width={40} height={40} className="size-[22px] rounded-full object-cover md:size-[30px] lg:size-10" />
              </span>
              {en ? "a manager does" : "менеджер"}
            </span>
          </>
        }
        lead={en ? "Six skills included in every plan. No add-on fees and no \u201cthat one costs extra\u201d." : "Шість навичок, які входять у кожен тариф. Без доплат за функції й без «а це вже за окрему ціну»."}
        leadMobile={en ? "Six skills in every plan" : "Шість навичок у кожному тарифі"}
      />

      <ul className="mt-[14px] grid grid-cols-1 gap-3 md:mt-10 md:grid-cols-2 md:gap-4 lg:mt-[57px] lg:grid-cols-3">
        {cards.map((c, i) => (
          <Reveal as="li" key={c.id} delay={(i % 3) * 80}>
            <ScaleBox w={409.33} h={340} className="rounded-[27.4px] md:rounded-[29px] lg:rounded-[32px]" style={{ background: c.bg }}>
              <p className={`absolute top-[39px] left-[39px] font-pixel text-[8.86px] tracking-[0.02em] ${c.dark ? "text-white/50" : "text-[#050505]/50"}`}>{c.id}</p>
              {c.visual}
              <h3 className={`absolute top-[183px] left-[39px] font-display text-[23.6px] leading-[1.22] font-semibold ${c.dark ? "text-white" : "text-[#050505]"}`}>
                {c.title[0]}
                <br />
                {c.title[1]}
              </h3>
              <p className={`absolute top-[252px] left-[39px] font-body text-[14.77px] leading-[1.52] ${c.dark ? "text-white/62" : "text-[#050505]/62"}`} style={{ width: c.textW }}>
                {c.text}
              </p>
            </ScaleBox>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
