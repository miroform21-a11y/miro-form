"use client";

import { Glow, PLAN_EVENT, Pill, SectionHead, darkInner, darkOuter } from "./parts";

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

/** «DARK 2 · Тарифи» (Figma 439:1030). */
export function AiPricing() {
  return (
    <section id="pricing" className={`${darkOuter} pt-10 scroll-mt-6`}>
      <div className={`relative overflow-hidden rounded-[48px] bg-ink pt-24 pb-[96px] max-md:rounded-[32px] max-md:pt-16 max-md:pb-16 ${darkInner}`}>
        <Glow src="/images/ai/glow-pricing.svg" className="top-[-510px] left-[440px] w-[1420px]" />
        <SectionHead
          tone="dark"
          tag="Тарифи"
          title={
            <>
              Фіксована ціна —
              <br />
              без доплат
            </>
          }
          lead="Платите за місяць, а не за кожне повідомлення. Оплата за рік — 2 місяці у подарунок."
          className="relative"
        />

        <ul className="relative mt-16 grid grid-cols-3 gap-6 max-xl:gap-4 max-lg:-mx-[clamp(20px,4.03vw,58px)] max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:overflow-x-auto max-lg:px-[clamp(20px,4.03vw,58px)] max-lg:[scrollbar-width:none]">
          {plans.map((p) => {
            const f = p.featured;
            return (
              <li
                key={p.name}
                className={`flex min-h-[620px] flex-col rounded-[32px] p-8 max-lg:w-[360px] max-lg:shrink-0 max-lg:snap-center max-sm:w-[300px] max-sm:p-6 ${f ? "bg-lime text-ink-2" : "bg-white text-ink-2"}`}
              >
                <div className="flex gap-1.5">
                  {p.chips.map((c) => (
                    <span key={c} className={`rounded-full border px-[13px] py-[9px] font-display text-[10px] leading-none font-medium border-ink-2/30`}>
                      {c}
                    </span>
                  ))}
                </div>
                <h3 className="mt-[34px] font-display text-[34px] leading-[1.2] font-semibold tracking-[-0.02em]">{p.name}</h3>
                <p className={`mt-1.5 font-body text-[15px] ${f ? "text-ink-2/70" : "text-ink-2/60"}`}>{p.desc}</p>
                <p className="mt-6 flex items-baseline gap-3">
                  <span className="-ml-0.5 font-display text-[52px] leading-[1.2] font-medium tracking-[-0.04em] max-sm:text-[44px]">{p.price}</span>
                  <span className="font-body text-[15px] opacity-60">грн / міс</span>
                </p>
                <hr className={`mt-5 border-0 border-t ${f ? "border-ink-2/15" : "border-ink-2/10"}`} />
                <ul className="mt-6 flex flex-col gap-[22px]">
                  {p.items.map((it) => (
                    <li key={it} className="flex items-center gap-3 font-body text-[15px] leading-5 text-ink-2/85">
                      <span className="ml-0.5 size-1.5 shrink-0 rounded-full bg-ink-2" />
                      {it}
                    </li>
                  ))}
                </ul>
                <Pill href="#contact" variant={f ? "dark" : "lime"} onClick={() => choose(p.name)} className="mt-auto w-full">
                  Обрати {p.name}
                </Pill>
              </li>
            );
          })}
        </ul>

        <div className="relative mt-6 flex items-center justify-between gap-6 rounded-[28px] border border-white/10 bg-white/5 py-[21px] pr-9 pl-9 max-lg:flex-col max-lg:items-start max-sm:px-6">
          <div>
            <p className="font-display text-[17px] font-semibold text-white">Підключення безкоштовно — при оплаті за 3 місяці</p>
            <p className="mt-2 font-body text-[15px] text-white/60">Помісячно — підключення 990 грн. Налаштуємо базу знань, дизайн чату й Telegram, встановимо на сайт.</p>
          </div>
          <Pill href="#contact" className="shrink-0 max-sm:w-full">
            Безкоштовне демо
          </Pill>
        </div>
      </div>
    </section>
  );
}
