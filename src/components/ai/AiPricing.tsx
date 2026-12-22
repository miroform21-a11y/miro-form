"use client";

import { Reveal } from "@/components/ui/Reveal";
import { Glow, PLAN_EVENT, Pill, SectionHead, darkInner, darkOuter, darkRadius } from "./parts";
import { ScaleBox } from "./motion";
import type { Locale } from "@/i18n/locale";
import type { AiContent, AiPlan } from "@/content/types";
import { aiContent } from "@/content/site/ai";

type Plan = AiPlan;


/** Picks a plan in the contact form and scrolls to it. */
function choose(plan: string) {
  window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: plan }));
}

/** Top of a plan card (chips, name, description, price) — the same in the tall (1440 / 390) and wide (834) cards. */
function PlanTop({ p, currency }: { p: Plan; currency: string }) {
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
        <span className="font-body text-[15px] text-ink-2/60">{currency}</span>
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
export function AiPricing({ locale = "uk", content }: { locale?: Locale; content?: AiContent }) {
  const en = locale === "en";
  const c = content ?? aiContent[locale];
  const plans = c.plans;
  const [setupA, setupB] = c.setupTitle.includes(" — ") ? c.setupTitle.split(" — ", 2) : [c.setupTitle, ""];
  return (
    <section id="pricing" className={`${darkOuter} scroll-mt-6 pt-14 md:pt-[50px] lg:pt-10`}>
      <div className={`relative overflow-hidden bg-ink pt-10 pb-5 md:pt-14 md:pb-10 lg:pt-24 lg:pb-[96px] ${darkRadius} ${darkInner}`}>
        <Glow src="/images/ai/glow-pricing.svg" className="top-[-510px] left-[-381px] w-[1420px] md:left-[47px] lg:left-[440px]" />
        <SectionHead
          tone="dark"
          tag={en ? "Pricing" : "Тарифи"}
          title={
            en ? (
              <>
                A fixed price<span className="max-md:hidden"> —</span>
                <br />
                <span className="md:hidden">— </span>no extras
              </>
            ) : (
              <>
                Фіксована ціна<span className="max-md:hidden"> —</span>
                <br />
                <span className="md:hidden">— </span>без доплат
              </>
            )
          }
          lead={en ? "You pay per month, not per message. Pay for a year — get 2 months free." : "Платите за місяць, а не за кожне повідомлення. Оплата за рік — 2 місяці у подарунок."}
          leadMobile={
            en ? (
              <>
                Pay monthly. Pay for a year —
                <br />
                get 2 months free.
              </>
            ) : (
              <>
                Платите за місяць. За рік —
                <br />
                2 місяці в подарунок.
              </>
            )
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
                {en ? "Choose" : "Обрати"} {p.name}
              </Pill>
            );
            return (
              <Reveal as="li" key={p.name} delay={i * 80}>
                {/* 1440 / 390: tall card */}
                <ScaleBox w={404} h={620} className={`rounded-[26.5px] md:hidden lg:block lg:rounded-[32px] ${card}`}>
                  <PlanTop p={p} currency={c.currency} />
                  <hr className={`absolute top-[280px] left-8 w-[340px] border-0 border-t ${f ? "border-ink-2/15" : "border-ink-2/12"}`} />
                  <PlanItems p={p} className="top-[306px] left-8" />
                  {button("top-[530px] w-[340px]")}
                </ScaleBox>
                {/* 834: wide card, bullets in the right half */}
                <ScaleBox w={722} h={364} className={`rounded-[32px] max-md:hidden lg:hidden ${card}`}>
                  <PlanTop p={p} currency={c.currency} />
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
              {setupB ? (
                <>
                  {setupA} —<br className="md:hidden" /> {setupB}
                </>
              ) : (
                setupA
              )}
            </p>
            <p className="mt-[11px] max-w-[282px] font-body text-[15px] leading-[1.36] text-white/60 md:mt-2 md:max-w-[620px] lg:max-w-[820px]">
              {c.setupText}
            </p>
          </div>
          <Pill href="#contact" className="shrink-0 max-md:w-full max-md:max-w-[290px] max-md:!pl-6 md:self-start lg:self-auto">
            {en ? "Free demo" : "Безкоштовне демо"}
          </Pill>
        </Reveal>
      </div>
    </section>
  );
}
