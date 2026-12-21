"use client";

import { Reveal } from "@/components/ui/Reveal";
import { Glow, PLAN_EVENT, Pill, SectionHead, darkInner, darkOuter, darkRadius } from "./parts";
import { ScaleBox } from "./motion";

type Plan = { name: string; chips: [string, string]; desc: string; price: string; items: string[]; featured?: boolean };

const plans: Plan[] = [
  {
    name: "Старт",
    chips: ["300 ЧАТІВ", "1 МОВА"],
    desc: "Невеликий сайт або лендінг",
    price: "990",
    items: ["Заявки в Telegram", "Колір, аватар, ім'я під бренд", "Історія чатів за 30 днів", "Підтримка в Telegram"],
  },
  {
    name: "Бізнес",
    chips: ["1 000 ЧАТІВ", "3 МОВИ"],
    desc: "Магазин чи сервіс з потоком клієнтів",
    price: "1 990",
    items: ["Усе з тарифу Старт", "Сам починає розмову", "Історія за рік і пошук", "Звіт щомісяця"],
    featured: true,
  },
  {
    name: "Про",
    chips: ["3 000 ЧАТІВ", "3 САЙТИ"],
    desc: "Мережа, кілька сайтів або філій",
    price: "3 490",
    items: ["Усе з тарифу Бізнес", "Заявки у вашу CRM", "Кілька сайтів в одному кабінеті", "Пріоритетна підтримка"],
  },
];

/** Picks a plan in the contact form and scrolls to it. */
function choose(plan: string) {
  window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: plan }));
}

/** Top of a plan card (chips, name, description, price) — the same in the tall (1440 / 390) and wide (834) cards. */
function PlanTop({ p }: { p: Plan }) {
  const f = p.featured;
  return (
    <>
      <div className="absolute top-8 left-8 flex gap-1.5">
        {p.chips.map((c) => (
          <span key={c} className="rounded-full border border-ink-2/30 px-3 py-2 font-display text-[10px] leading-[1.24] font-medium">
            {c}
          </span>
        ))}
      </div>
      <h3 className="absolute top-[96px] left-8 font-display text-[34px] leading-[1.24] font-semibold tracking-[-0.03em]">{p.name}</h3>
      <p className={`absolute top-[146px] left-8 font-body text-[15px] leading-[1.36] ${f ? "text-ink-2/70" : "text-ink-2/62"}`}>{p.desc}</p>
      <p className="absolute top-[190px] left-[30px] flex items-baseline gap-3">
        <span className="font-display text-[52px] leading-[1.24] font-medium tracking-[-0.04em]">{p.price}</span>
        <span className="font-body text-[15px] text-ink-2/60">грн / міс</span>
      </p>
    </>
  );
}

function PlanItems({ p, className }: { p: Plan; className: string }) {
  return (
    <ul className={`absolute flex flex-col gap-[22px] ${className}`}>
      {p.items.map((it) => (
        <li key={it} className="flex h-5 items-center gap-3 font-body text-[15px] text-ink-2/85">
          <span className="ml-0.5 size-1.5 shrink-0 rounded-full bg-ink-2" />
          {it}
        </li>
      ))}
    </ul>
  );
}

/** «DARK 2 · Тарифи» (Figma 439:1030): 3 columns at 1440, wide 2-part cards at 834, stacked at 390. */
export function AiPricing() {
  return (
    <section id="pricing" className={`${darkOuter} scroll-mt-6 pt-14 md:pt-[50px] lg:pt-10`}>
      <div className={`relative overflow-hidden bg-ink pt-10 pb-5 md:pt-14 md:pb-10 lg:pt-24 lg:pb-[96px] ${darkRadius} ${darkInner}`}>
        <Glow src="/images/ai/glow-pricing.svg" className="top-[-510px] left-[-381px] w-[1420px] md:left-[47px] lg:left-[440px]" />
        <SectionHead
          tone="dark"
          tag="Тарифи"
          title={
            <>
              Фіксована ціна<span className="max-md:hidden"> —</span>
              <br />
              <span className="md:hidden">— </span>без доплат
            </>
          }
          lead="Платите за місяць, а не за кожне повідомлення. Оплата за рік — 2 місяці у подарунок."
          leadMobile={
            <>
              Платите за місяць. За рік —
              <br />
              2 місяці в подарунок.
            </>
          }
          leadWidthTablet={412}
          className="relative"
        />

        <ul className="relative mt-10 grid grid-cols-1 gap-[14.4px] md:gap-4 lg:mt-16 lg:grid-cols-3 lg:gap-4 xl:gap-6">
          {plans.map((p, i) => {
            const f = p.featured;
            const card = f ? "bg-lime text-ink-2" : "bg-white text-ink-2";
            const button = (w: string) => (
              <Pill href="#contact" variant={f ? "dark" : "lime"} onClick={() => choose(p.name)} className={`absolute left-8 ${w}`}>
                Обрати {p.name}
              </Pill>
            );
            return (
              <Reveal as="li" key={p.name} delay={i * 80}>
                {/* 1440 / 390: tall card */}
                <ScaleBox w={404} h={620} className={`rounded-[26.5px] md:hidden lg:block lg:rounded-[32px] ${card}`}>
                  <PlanTop p={p} />
                  <hr className={`absolute top-[280px] left-8 w-[340px] border-0 border-t ${f ? "border-ink-2/15" : "border-ink-2/12"}`} />
                  <PlanItems p={p} className="top-[306px] left-8" />
                  {button("top-[530px] w-[340px]")}
                </ScaleBox>
                {/* 834: wide card, bullets in the right half */}
                <ScaleBox w={722} h={364} className={`rounded-[32px] max-md:hidden lg:hidden ${card}`}>
                  <PlanTop p={p} />
                  <span className={`absolute top-8 left-[372px] h-[300px] w-px ${f ? "bg-ink-2/15" : "bg-ink-2/12"}`} />
                  <PlanItems p={p} className="top-[104px] left-[406px]" />
                  {button("top-[274px] w-[310px]")}
                </ScaleBox>
              </Reveal>
            );
          })}
        </ul>

        <Reveal className="relative mt-5 flex flex-col gap-5 rounded-[28px] border border-white/10 bg-white/5 px-[21px] pt-[23px] pb-[23px] md:mt-4 md:px-9 md:pt-7 md:pb-8 lg:mt-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:py-[21px]">
          <div>
            <p className="font-display text-[15px] font-semibold tracking-[-0.01em] text-white md:text-[17px]">
              Підключення безкоштовно —<br className="md:hidden" /> при оплаті за 3 місяці
            </p>
            <p className="mt-[11px] max-w-[282px] font-body text-[15px] leading-[1.36] text-white/60 md:mt-2 md:max-w-[620px] lg:max-w-[820px]">
              Помісячно — підключення 990 грн. Налаштуємо базу знань, дизайн чату й Telegram, встановимо на сайт.
            </p>
          </div>
          <Pill href="#contact" className="shrink-0 max-md:w-full max-md:max-w-[290px] max-md:!pl-6 md:self-start lg:self-auto">
            Безкоштовне демо
          </Pill>
        </Reveal>
      </div>
    </section>
  );
}
