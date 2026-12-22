"use client";

import { useId, useState } from "react";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead, Glow, Pill, darkInner, darkOuter, darkRadius } from "./parts";
import type { Locale } from "@/i18n/locale";
import type { AiContent } from "@/content/types";
import { aiContent } from "@/content/site/ai";

/** `mw`: text width in the 390 frame (the 2×2 grid wraps each fact onto two lines) */
const T = {
  uk: {
    facts: [
      { n: 7, unit: "з 10", text: "звернень — поза робочим часом", mw: 123 },
      { n: 5, unit: "хв", text: "люди чекають на відповідь", mw: 105 },
      { n: 40, unit: "%", text: "питань лишаються без відповіді", mw: 99 },
      { n: 1, unit: "з 3", text: "відкриває сайт конкурента", mw: 123 },
    ],
    tag: "Проблема",
    lead: "Люди пишуть увечері та у вихідні. Не отримавши відповіді за кілька хвилин — йдуть до конкурента.",
    calc: "Калькулятор втрат",
    calcTitle: "Порахуйте свої цифри",
    visitors: "Відвідувачів сайту на місяць",
    visitorsShort: "Відвідувачів на місяць",
    ask: "Хочуть щось запитати",
    lost: "Залишаються без відповіді",
    check: "Середній чек",
    youLose: "Ви втрачаєте приблизно",
    perMonth: "грн на місяць",
    costs: "Асистент коштує",
    connect: "Підключити",
    note: "* Розрахунок за конверсії 10% зі звернення в продаж. Ваші цифри порахуємо на безкоштовному демо.",
    num: "uk-UA",
    check0: 8000,
    checkRange: [1000, 16500, 500],
  },
  en: {
    facts: [
      { n: 7, unit: "in 10", text: "inquiries come after hours", mw: 123 },
      { n: 5, unit: "min", text: "is how long people wait", mw: 110 },
      { n: 40, unit: "%", text: "of questions go unanswered", mw: 105 },
      { n: 1, unit: "in 3", text: "opens a competitor's site", mw: 123 },
    ],
    tag: "The problem",
    lead: "People write in the evening and on weekends. If they don't get an answer within minutes, they go to a competitor.",
    calc: "Loss calculator",
    calcTitle: "Run your own numbers",
    visitors: "Website visitors per month",
    visitorsShort: "Visitors per month",
    ask: "Want to ask something",
    lost: "Get no answer",
    check: "Average order",
    youLose: "You lose about",
    perMonth: "per month",
    costs: "The assistant costs",
    connect: "Get started",
    note: "* Assuming 10% of inquiries turn into sales. We'll run your numbers on a free demo.",
    num: "en-US",
    check0: 200,
    checkRange: [25, 400, 5],
  },
} as const;

/** Conversion of an answered question into a sale used by the calculator (footnote: 10%). */
const CONVERSION = 0.1;

const fmt = (n: number, num: string = "uk-UA") => Math.round(n).toLocaleString(num).replace(/\u00a0|\u202f/g, " ");

type SliderProps = { label: string; labelMobile?: string; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void };

function Slider({ label, labelMobile, value, min, max, step, display, onChange }: SliderProps) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="max-md:rounded-[20px] max-md:bg-[#f4f4f2] max-md:px-4 max-md:pt-4 max-md:pb-[19px]">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-body text-[14px] font-medium text-ink-2/70 md:text-[14.5px]">
          {labelMobile ? (
            <>
              <span className="md:hidden">{labelMobile}</span>
              <span className="max-md:hidden">{label}</span>
            </>
          ) : (
            label
          )}
        </label>
        <span className="font-display text-[16px] font-semibold whitespace-nowrap text-ink-2 md:text-[15px]">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ai-range mt-[15px] w-full md:mt-[11px]"
        style={{ ["--fill" as string]: `${pct}%` }}
      />
    </div>
  );
}

/** DARK 1 · Проблема (Figma 436:58): heading, four facts and the loss calculator. */
export function AiProblem({ locale = "uk", content }: { locale?: Locale; content?: AiContent }) {
  const t = T[locale];
  const priceFrom = (content ?? aiContent[locale]).priceFrom;
  const facts = t.facts;
  const f = (n: number) => fmt(n, t.num);
  const usd = (v: string) => (locale === "en" ? "$" + v : v);
  const [visitors, setVisitors] = useState(3000);
  const [ask, setAsk] = useState(4);
  const [lost, setLost] = useState(40);
  const [check, setCheck] = useState<number>(t.check0);

  const questions = (visitors * ask * lost) / 10000;
  const sales = questions * CONVERSION;
  const money = sales * check;

  return (
    <section id="problem" className={darkOuter}>
      <div className={`relative overflow-hidden bg-ink-2 pt-10 pb-[43px] md:pt-14 md:pb-10 lg:pt-[96px] lg:pb-[73px] ${darkRadius} ${darkInner}`}>
        <Glow src="/images/ai/glow-problem.svg" className="top-[-460px] left-[-366px] h-[1120px] w-[1320px] md:left-[62px] lg:left-[540px]" />
        <SectionHead
          tone="dark"
          tag={t.tag}
          title={
            locale === "en" ? (
              <>
                How many customers
                <br />
                <span className="inline-block pl-[0.06em]">your site loses</span>
              </>
            ) : (
              <>
                Скільки клієнтів
                <br />
                <span className="inline-block pl-[0.06em]">втрачає ваш сайт</span>
              </>
            )
          }
          titleClassName="max-md:!text-[29px]"
          lead={t.lead}
          leadMobile={
            locale === "en" ? (
              <>
                People write evenings and weekends.
                <br />
                No reply — they go to a competitor.
              </>
            ) : (
              <>
                Люди пишуть увечері та у вихідні.
                <br />
                Без відповіді — йдуть до конкурента.
              </>
            )
          }
          leadWidth={284}
          className="relative lg:pr-[100px]"
        />

        <Reveal
          as="ul"
          className="relative mt-9 grid grid-cols-2 rounded-[32px] border border-white/8 bg-white/4 p-[19px] md:p-[31px] lg:mt-[100px] lg:grid-cols-4 lg:p-[35px]"
        >
          {facts.map((f, i) => (
            <li
              key={f.text}
              className={`min-w-0 ${i % 2 === 1 ? "border-l border-white/10 pl-3 md:pl-[30px]" : "pr-3"} ${i < 2 ? "border-b border-white/10 pb-[18px] md:pb-[30px]" : "pt-[18px] md:pt-[30px]"} lg:border-0 lg:p-0 ${i > 0 ? "lg:!border-l lg:!border-white/10 lg:!pl-[35px]" : ""}`}
            >
              <p className="flex items-end gap-[10px]">
                <CountUp to={f.n} className="font-pixel text-[40px] leading-none text-lime" />
                <span className="pb-[3px] font-display text-[14px] font-medium text-white/60">{f.unit}</span>
              </p>
              <p className="mt-5 font-body text-[14px] leading-[1.362] text-white/60 max-md:max-w-[var(--mw)] lg:mt-[21px]" style={{ ["--mw" as string]: `${f.mw}px` }}>
                {f.text}
              </p>
            </li>
          ))}
        </Reveal>

        <Reveal
          delay={80}
          className="relative mt-[18px] rounded-[32px] bg-white p-2 md:mt-4 md:p-5 lg:mt-[30px] lg:grid lg:grid-cols-[1fr_480px] lg:gap-10 lg:p-6 lg:pl-12 xl:grid-cols-[1fr_556px] xl:gap-[60px]"
        >
          <div className="px-3 pt-4 md:px-4 md:pt-5 lg:px-0 lg:pt-7">
            <p className="font-pixel text-[11px] tracking-[0.04em] text-ink-2/50 uppercase">{t.calc}</p>
            <p className="mt-[10px] font-display text-[20px] font-medium tracking-[-0.03em] text-ink-2 md:mt-[14px] md:text-[26px] lg:mt-4 lg:text-[28px]">{t.calcTitle}</p>
            <div className="mt-[22px] flex flex-col gap-2 max-md:-mx-1 md:mt-9 md:gap-[42px] lg:mt-[50px] lg:max-w-[572px]">
              <Slider label={t.visitors} labelMobile={t.visitorsShort} value={visitors} min={100} max={8400} step={100} display={f(visitors)} onChange={setVisitors} />
              <Slider label={t.ask} value={ask} min={1} max={11} step={0.5} display={`${(locale === "en" ? String(ask) : String(ask).replace(".", ","))}%`} onChange={setAsk} />
              <Slider label={t.lost} value={lost} min={10} max={85} step={5} display={`${lost}%`} onChange={setLost} />
              <Slider label={t.check} value={check} min={t.checkRange[0]} max={t.checkRange[1]} step={t.checkRange[2]} display={locale === "en" ? usd(f(check)) : `${f(check)} грн`} onChange={setCheck} />
            </div>
          </div>

          <div
            className="relative mt-4 overflow-hidden rounded-[26px] bg-ink-2 px-5 pt-[26px] pb-5 md:mt-[46px] md:rounded-[24px] md:px-9 md:pt-12 md:pb-10 lg:mt-0 lg:px-10 lg:pb-[62px]"
            aria-live="polite"
          >
            <Glow src="/images/ai/glow-result.svg" className="top-[-30px] left-[-74px] h-[640px] w-[700px] md:top-[-45px] md:left-[248px] lg:top-[60px] lg:left-[120px]" />
            <p className="relative font-pixel text-[10px] tracking-[0.04em] text-white/55 uppercase">{t.youLose}</p>
            <p className="relative mt-[13px] -ml-0.5 font-display text-[46px] leading-[1.24] font-medium tracking-[-0.05em] text-lime md:mt-4 md:-ml-1 md:text-[76px] lg:mt-[22px] lg:text-[84px]">{usd(f(money))}</p>
            <p className="relative font-display text-[15px] font-medium text-white md:text-[18px]">{t.perMonth}</p>
            <p className="relative mt-3 max-w-[440px] font-body text-[14px] leading-[1.55] text-white/65 md:mt-5 md:max-w-none md:text-[15px] lg:mt-6 lg:max-w-[440px]">
              {locale === "en" ? `${f(questions)} unanswered questions — about ${f(sales)} of them could have become sales.` : `${f(questions)} питань без відповіді — з них ~${f(sales)} могли стати продажами.`}
            </p>
            <div className="relative mt-5 flex flex-col gap-[18px] border-t border-white/12 pt-[17px] md:mt-[27px] md:flex-row md:items-center md:justify-between md:gap-5 md:pt-6 lg:mt-[38px] lg:pt-7">
              <div>
                <p className="font-body text-[13px] text-white/55 md:text-[14px]">{t.costs}</p>
                <p className="mt-1 font-display text-[18px] font-semibold text-white">{priceFrom}</p>
              </div>
              <Pill href="#contact" className="max-md:h-[54px] max-md:w-full max-md:!pl-6">
                {t.connect}
              </Pill>
            </div>
          </div>
        </Reveal>

        <p className="relative mt-[23px] font-body text-[12.5px] leading-[1.36] text-white/40 md:mt-5">
          {t.note}
        </p>
      </div>
    </section>
  );
}
