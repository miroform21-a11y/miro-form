"use client";

import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { Parallax } from "@/components/ai/motion";
import { Pill, SectionHead, Sheet, choosePlan, h2OnSheet } from "./parts";

export const VOICE_PLANS = [
  { name: "Старт", tags: ["100 хв", "1 номер"], who: "Майстер, СТО чи мала студія", price: "1 599", features: ["Запис у ваш календар", "Заявки одразу в Telegram", "Голос і назва під бренд", "Записи дзвінків — 30 днів"] },
  { name: "Бізнес", tags: ["300 хв", "2 номери"], who: "Салон, клініка, сервіс з потоком", price: "2 999", features: ["Усе з тарифу Старт", "Кілька майстрів і графіків", "Записи дзвінків — 90 днів", "Звіт: дзвінки й записи"], featured: true },
  { name: "Про", tags: ["800 хв", "3 філії"], who: "Мережа або кілька філій", price: "5 999", features: ["Усе з тарифу Бізнес", "Підключення вашої CRM", "Кілька філій в одному кабінеті", "Пріоритетна підтримка"] },
] as const;

/** «Тарифи» (Figma 575:413): three plans + the setup / free demo bar. Plan buttons pick the plan in the form below. */
export function VPricing() {
  return (
    <Sheet
      id="pricing"
      decor={
        <Parallax speed={0.12} className="absolute -top-[30px] right-[calc(50%-560px)] z-10 w-[220px] max-lg:hidden">
          <Image src="/images/ai/glass-star.png" alt="" width={740} height={741} className="float w-full" />
        </Parallax>
      }
      className="relative pt-14 md:pt-[100px]" innerClassName="pt-10 pb-5 md:pt-14 md:pb-10 lg:pt-[96px] lg:pb-[58px]">
      <SectionHead
        tone="light"
        tag="Тарифи"
        title={
          <>
            Пакет хвилин —
            <br />
            без сюрпризів
          </>
        }
        titleClassName={h2OnSheet}
        lead="Платите за місяць із пакетом хвилин. Понад пакет — 8 грн/⁠хв, попередимо заздалегідь."
        leadWidth={366}
      />

      <ul className="mt-8 grid grid-cols-1 gap-3 md:mt-12 lg:mt-[58px] lg:grid-cols-3 lg:gap-6">
        {VOICE_PLANS.map((p, i) => {
          const lime = "featured" in p && p.featured;
          return (
            <Reveal as="li" key={p.name} delay={i * 80} className={`flex flex-col rounded-[28px] p-6 md:grid md:grid-cols-[1fr_1fr] md:gap-x-10 md:p-8 lg:flex lg:p-[34px] ${lime ? "bg-lime text-ink-2" : "bg-ink-2 text-white"}`}>
              <div>
                <ul className="flex gap-2">
                  {p.tags.map((t) => (
                    <li key={t} className={`rounded-full border px-3 py-1.5 font-display text-[10px] font-medium uppercase ${lime ? "border-ink-2/25" : "border-white/25"}`}>
                      {t}
                    </li>
                  ))}
                </ul>
                <h3 className="mt-7 font-display text-[30px] leading-none font-semibold tracking-[-0.03em] md:text-[34px]">{p.name}</h3>
                <p className={`mt-3 font-body text-[15px] ${lime ? "text-ink-2/70" : "text-white/55"}`}>{p.who}</p>
                <p className="mt-7 flex items-baseline gap-3">
                  <span className="font-display text-[46px] leading-none font-medium tracking-[-0.04em] md:text-[52px]">{p.price}</span>
                  <span className={`font-body text-[15px] ${lime ? "text-ink-2/70" : "text-white/55"}`}>грн / міс</span>
                </p>
              </div>
              <div className={`flex flex-1 flex-col md:border-l md:pl-10 lg:border-l-0 lg:pl-0 ${lime ? "border-ink-2/15" : "border-white/12"}`}>
                <ul className={`mt-7 space-y-[18px] border-t pt-7 lg:mb-8 font-body text-[15px] md:mt-0 md:border-t-0 md:pt-1 lg:mt-7 lg:border-t lg:pt-7 ${lime ? "border-ink-2/15" : "border-white/12"}`}>
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <span aria-hidden="true" className={`mt-[8px] size-[6px] shrink-0 rounded-full ${lime ? "bg-ink-2" : "bg-lime"}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Pill onClick={() => choosePlan(p.name)} variant={lime ? "dark" : "lime"} className="mt-8 w-full !pl-6 lg:mt-auto">
                  {`Обрати ${p.name}`}
                </Pill>
              </div>
            </Reveal>
          );
        })}
      </ul>

      <Reveal className="mt-3 flex flex-col gap-5 rounded-[24px] border border-ink-2/8 bg-white/70 p-6 md:mt-4 md:flex-row md:items-center md:justify-between md:p-7 lg:mt-6 lg:px-[38px]">
        <div>
          <p className="font-display text-[16px] leading-[1.35] font-semibold md:text-[17px]">
            Підключення — 2 990 грн, <br className="md:hidden" />
            разово. Демо — безкоштовно
          </p>
          <p className="mt-2 max-w-[640px] font-body text-[15px] leading-[1.5] text-ink-2/62">Налаштуємо демо під вашу нішу — подзвоните й почуєте самі. Сподобається — підключимо ваш номер.</p>
        </div>
        <Pill href="#contact" className="shrink-0 max-md:w-full max-md:!pl-6">
          Безкоштовне демо
        </Pill>
      </Reveal>
    </Sheet>
  );
}
