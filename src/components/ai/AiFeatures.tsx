import Image from "next/image";
import type { ReactNode } from "react";
import { SectionTag } from "@/components/ui/SectionTag";
import { h2Light, wrap } from "./parts";

type Card = { id: string; title: [string, string]; text: string; bg: string; dark?: boolean; textW: number; visual: ReactNode };

const grad = (a: string, b: string) => `linear-gradient(115.71deg, ${a} 0%, ${b} 71.43%)`;

const cards: Card[] = [
  {
    id: "F-01",
    title: ["Відповідає", "за 3 секунди"],
    text: "Знає ваш сайт: ціни, терміни, доставку, графік — і відповідає по суті.",
    bg: "#050505",
    dark: true,
    textW: 278,
    visual: (
      <span className="absolute top-[75px] left-[39px] flex h-[71px] w-[167px] items-center rounded-full bg-[linear-gradient(90deg,#455cff_0%,#6bb8f2_55%,#aded05_100%)] pl-[27.5px] font-display text-[29.5px] font-bold text-white [text-shadow:0_2px_6px_rgba(0,0,77,0.25)]">
        3 сек
      </span>
    ),
  },
  {
    id: "F-02",
    title: ["Заявки", "в Telegram"],
    text: "Ім'я, телефон і суть запиту — у вашому Telegram, поки клієнт ще на сайті.",
    bg: grad("#e5eefb", "#f6f9ef"),
    textW: 335,
    visual: (
      <span className="absolute top-[75px] left-[39px] flex h-[75px] w-[295px] items-center gap-[11px] rounded-[20px] bg-white pl-[16px]">
        <span className="grid size-[39px] shrink-0 place-items-center rounded-full bg-[#29a1eb]"><Image src="/images/ai/tg-icon.svg" alt="" width={20} height={20} /></span>
        <span className="flex flex-col gap-[5px] font-body">
          <span className="text-[12.8px] font-semibold text-[#050505]">Нова заявка з AI-чату</span>
          <span className="text-[11.8px] text-[#050505]/55">Ірина · ліжко «Сканді»</span>
        </span>
      </span>
    ),
  },
  {
    id: "F-03",
    title: ["Дизайн", "під бренд"],
    text: "Колір, аватар, ім'я та привітання — чат виглядає частиною сайту.",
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
    title: ["Мова", "клієнта"],
    text: "Українська, англійська, польська та інші — визначає автоматично.",
    bg: grad("#d9e8fd", "#f2f5f8"),
    textW: 248,
    visual: (
      <span className="absolute top-[88.5px] left-[39px] flex gap-[8px]">
        {["UA", "EN", "PL", "DE"].map((l, i) => (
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
    title: ["Перший", "пише сам"],
    text: "Через 20 секунд пропонує допомогу тим, хто вагається з вибором.",
    bg: grad("#f2f5f8", "#f0f9dc"),
    textW: 272,
    visual: (
      <>
        <span className="absolute top-[80.7px] left-[39px] flex h-[59px] w-[246px] items-center rounded-[20px] rounded-bl-[6px] bg-[#050505] pl-[17.7px] font-body text-[13.8px] font-medium text-white">
          Підказати з вибором?
        </span>
        <span className="absolute top-[90.5px] left-[297px] grid h-[39px] w-[79px] place-items-center rounded-full bg-lime font-pixel text-[9.8px] text-[#050505]">00:20</span>
      </>
    ),
  },
  {
    id: "F-06",
    title: ["Звіт", "щомісяця"],
    text: "Скільки розмов і заявок, що питають найчастіше — дані для росту.",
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
        <span className="absolute top-[134px] left-[232px] font-display text-[12.8px] font-semibold text-[#050505]">+38% заявок</span>
      </>
    ),
  },
];

/** «Можливості (бенто)» (Figma 453:16): heading with the inline avatar pill and the 3×2 spec grid. */
export function AiFeatures() {
  return (
    <section id="features" className={`${wrap} pt-[50px] pb-[10px]`}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <SectionTag tone="light">Можливості</SectionTag>
          <h2 className={`mt-[19px] -ml-[0.06em] ${h2Light}`}>
            Уміє все, що робить
            <br />
            <span className="inline-flex items-center gap-[0.31em] pl-[0.06em]">
              <span aria-hidden="true" className="inline-flex h-[60px] w-[176px] shrink-0 items-center gap-3 rounded-full border-[1.5px] border-ink-2/15 bg-white pl-[10.5px] shadow-[0_8px_20px_rgba(0,0,0,0.08)] max-md:h-[44px] max-md:w-[132px] max-md:gap-2 max-md:pl-2">
                <span className="grid size-10 place-items-center rounded-full bg-[#29a1eb] max-md:size-[30px]">
                  <Image src="/images/ai/pill-tg.svg" alt="" width={18} height={18} />
                </span>
                <span className="grid size-10 place-items-center rounded-full bg-lime font-display text-[12px] font-bold text-ink-2 max-md:size-[30px] max-md:text-[10px]">AI</span>
                <Image src="/images/avatars/client-2.jpg" alt="" width={40} height={40} className="size-10 rounded-full object-cover max-md:size-[30px]" />
              </span>
              менеджер
            </span>
          </h2>
        </div>
        <div className="shrink-0 lg:pt-[52px]" style={{ width: "100%", maxWidth: 380 }}>
          <p aria-hidden="true" className="h-[46px] font-display text-[40px] leading-none font-bold text-[#8cbf05]">
            “
          </p>
          <p className="font-body text-[15.5px] leading-[1.6] text-ink-2/62">
            Шість навичок, які входять у кожен тариф. Без доплат за функції й без «а це вже за окрему ціну».
          </p>
        </div>
      </div>

      <ul className="mt-[57px] grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-md:-mx-[20px] max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-3 max-md:overflow-x-auto max-md:px-5 max-md:[scrollbar-width:none]">
        {cards.map((c) => (
          <li
            key={c.id}
            className="relative h-[340px] overflow-hidden rounded-[32px] max-md:w-[320px] max-md:shrink-0 max-md:snap-center"
            style={{ background: c.bg }}
          >
            <p className={`absolute top-[39px] left-[39px] font-pixel text-[8.86px] tracking-[0.02em] ${c.dark ? "text-white/50" : "text-[#050505]/50"}`}>{c.id}</p>
            {c.visual}
            <h3 className={`absolute top-[183px] left-[39px] font-display text-[23.6px] leading-[1.22] font-semibold ${c.dark ? "text-white" : "text-[#050505]"}`}>
              {c.title[0]}
              <br />
              {c.title[1]}
            </h3>
            <p
              className={`absolute top-[252px] left-[39px] pr-[30px] font-body text-[14.77px] leading-[1.52] ${c.dark ? "text-white/62" : "text-[#050505]/62"}`}
              style={{ maxWidth: c.textW + 30 }}
            >
              {c.text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
