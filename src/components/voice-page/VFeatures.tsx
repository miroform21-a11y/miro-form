import Image from "next/image";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { DarkSection, SectionHead, h2OnDark } from "./parts";

type Card = { code: string; title: [string, string]; text: string; bg: string; dark?: boolean; visual: ReactNode };

const CARDS: Card[] = [
  {
    code: "F-01",
    title: ["Не пропускає", "жодного дзвінка"],
    text: "24/7, у вихідні й свята — коли ви зайняті, не берете або вже не працюєте.",
    bg: "bg-white",
    dark: true,
    visual: (
      <span className="inline-flex h-[64px] items-center rounded-full bg-[linear-gradient(90deg,#1d22c9,#3b3ff0_45%,#aeee05)] px-7 font-display text-[30px] font-bold tracking-[-0.02em] text-white">24/7</span>
    ),
  },
  {
    code: "F-02",
    title: ["Записує", "у ваш календар"],
    text: "Ім’я, телефон, послуга й час — одразу в календар. Вам — сповіщення.",
    bg: "bg-[linear-gradient(160deg,#151a12,#0f120d)]",
    visual: (
      <span className="flex w-full max-w-[300px] items-center gap-3 rounded-[16px] bg-black/70 p-3 ring-1 ring-white/10">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-lime text-ink-2" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <rect x="4" y="5" width="16" height="15" rx="2" />
            <path d="M4 10h16M9 3v4M15 3v4" />
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block font-body text-[13px] font-semibold text-white">Новий запис у календарі</span>
          <span className="block font-body text-[12px] text-white/55">Олег · ходова, завтра 9:30</span>
        </span>
      </span>
    ),
  },
  {
    code: "F-03",
    title: ["Голос", "під бренд"],
    text: "Жіночий чи чоловічий голос і назва вашого бізнесу. Звучить як адміністратор.",
    bg: "bg-[linear-gradient(160deg,#20240f,#12140b)]",
    visual: (
      <span className="flex" aria-hidden="true">
        {["#aeee05", "#ff5c39", "#3b6bff", "#9b6bff", "#ffffff"].map((c, i) => (
          <span key={c} className="size-[46px] rounded-full ring-2 ring-[#1a1d0d]" style={{ background: c, marginLeft: i ? -8 : 0 }} />
        ))}
      </span>
    ),
  },
  {
    code: "F-04",
    title: ["Говорить", "українською"],
    text: "Розуміє українську й російську, відповідає українською з правильними наголосами.",
    bg: "bg-[linear-gradient(160deg,#0d1330,#0b0d18)]",
    visual: (
      <span className="flex gap-2">
        <span className="rounded-full bg-white px-4 py-2.5 font-display text-[13px] font-semibold text-ink-2">UA</span>
        <span className="rounded-full bg-black/60 px-4 py-2.5 font-display text-[13px] font-semibold text-white ring-1 ring-white/15">RU</span>
      </span>
    ),
  },
  {
    code: "F-05",
    title: ["Знає вільні", "вікна"],
    text: "Бачить ваш графік: називає вільний час, майстра й ціну — і записує одразу.",
    bg: "bg-[linear-gradient(160deg,#141a10,#0e110c)]",
    visual: (
      <span className="flex w-full max-w-[330px] items-center gap-3">
        <span className="flex-1 rounded-[14px] rounded-bl-[4px] bg-white px-4 py-3 font-body text-[13.5px] font-medium text-ink-2">Завтра о 9:30 підійде?</span>
        <span className="rounded-full bg-lime px-4 py-2.5 font-pixel text-[10px] text-ink-2">9:30</span>
      </span>
    ),
  },
  {
    code: "F-06",
    title: ["Історія", "записів дзвінків"],
    text: "Аудіо й текст кожного дзвінка в кабінеті. Видно, хто дзвонив і про що.",
    bg: "bg-[linear-gradient(150deg,#5f8006,#aeee05_75%)]",
    dark: true,
    visual: (
      <span className="flex items-end gap-3" aria-hidden="true">
        {[22, 30, 26, 38, 32, 56].map((h, i) => (
          <span key={i} className={`w-[16px] rounded-[4px] ${i === 5 ? "bg-ink-2" : "bg-white/85"}`} style={{ height: h }} />
        ))}
        <span className="ml-2 font-display text-[13px] font-semibold text-ink-2">120 дзвінків</span>
      </span>
    ),
  },
];

/** «Можливості» bento (Figma 575:602): six cards, 3×2 at 1440, 2×3 at 834, one column at 390. */
export function VFeatures() {
  return (
    <DarkSection id="features" className="pt-14 md:pt-[100px]">
      <SectionHead
        tone="dark"
        tag="Можливості"
        title={
          <>
            Уміє все, <br className="md:hidden" />
            що робить
            <br />
            <span className="mr-3 inline-flex h-[42px] translate-y-[-0.08em] items-center gap-1 rounded-full bg-white/8 px-[6px] lg:h-[54px] lg:px-[7px] align-baseline ring-1 ring-white/12 max-md:hidden" aria-hidden="true">
              <Image src="/images/ai/pill-tg.svg" alt="" width={40} height={40} className="size-[30px] lg:size-[40px]" />
              <span className="grid size-[30px] place-items-center rounded-full bg-lime font-display text-[10px] font-bold lg:size-[40px] lg:text-[12px] text-ink-2">AI</span>
              <Image src="/images/avatars/client-2.jpg" alt="" width={80} height={80} className="size-[30px] rounded-full object-cover lg:size-[40px]" />
            </span>
            адміністратор
          </>
        }
        titleClassName={h2OnDark}
        lead="Шість навичок, які входять у кожен тариф. Без доплат за функції."
        leadWidth={330}
        leadWidthTablet={330}
      />
      <ul className="mt-8 grid grid-cols-1 gap-3 md:mt-12 md:grid-cols-2 md:gap-4 lg:mt-[60px] lg:grid-cols-3">
        {CARDS.map((c, i) => (
          <Reveal as="li" key={c.code} delay={(i % 3) * 80} className={`flex min-h-[300px] flex-col rounded-[28px] p-6 ring-1 ring-white/6 md:min-h-[340px] md:p-8 lg:min-h-[340px] lg:p-[43px] lg:pt-[40px] ${c.bg} ${c.dark ? "text-ink-2" : "text-white"}`}>
            <span className={`font-pixel text-[9px] ${c.dark ? "text-ink-2/45" : "text-white/40"}`}>{c.code}</span>
            <div className="mt-6 flex min-h-[64px] items-center">{c.visual}</div>
            <h3 className="mt-auto pt-8 font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.02em] md:text-[23.6px]">
              {c.title[0]}
              <br />
              {c.title[1]}
            </h3>
            <p className={`mt-3 font-body text-[13.5px] leading-[1.5] md:text-[14.5px] ${c.dark ? "text-ink-2/65" : "text-white/55"}`}>{c.text}</p>
          </Reveal>
        ))}
      </ul>
    </DarkSection>
  );
}
