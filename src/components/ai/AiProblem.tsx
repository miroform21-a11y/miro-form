"use client";

import { useId, useState } from "react";
import { SectionHead, Glow, Pill, darkInner, darkOuter } from "./parts";

const facts = [
  { n: "7", unit: "з 10", text: "звернень — поза робочим часом" },
  { n: "5", unit: "хв", text: "люди чекають на відповідь" },
  { n: "40", unit: "%", text: "питань лишаються без відповіді" },
  { n: "1", unit: "з 3", text: "відкриває сайт конкурента" },
];

/** Conversion of an answered question into a sale used by the calculator (footnote: 10%). */
const CONVERSION = 0.1;

const fmt = (n: number) => Math.round(n).toLocaleString("uk-UA").replace(/\u00a0|\u202f/g, " ");

type SliderProps = { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void };

function Slider({ label, value, min, max, step, display, onChange }: SliderProps) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-body text-[14.5px] font-medium text-ink-2/70">
          {label}
        </label>
        <span className="font-display text-[15px] font-semibold whitespace-nowrap text-ink-2">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ai-range mt-[11px] w-full"
        style={{ ["--fill" as string]: `${pct}%` }}
      />
    </div>
  );
}

/** DARK 1 · Проблема (Figma 436:58): heading, four facts and the loss calculator. */
export function AiProblem() {
  const [visitors, setVisitors] = useState(3000);
  const [ask, setAsk] = useState(4);
  const [lost, setLost] = useState(40);
  const [check, setCheck] = useState(8000);

  const questions = (visitors * ask * lost) / 10000;
  const sales = questions * CONVERSION;
  const money = sales * check;

  return (
    <section id="problem" className={darkOuter}>
      <div className={`relative overflow-hidden rounded-[clamp(28px,3.33vw,48px)] bg-ink-2 pt-[96px] pb-[73px] max-md:pt-14 max-md:pb-10 ${darkInner}`}>
        <Glow src="/images/ai/glow-problem.svg" className="top-[-460px] left-[540px] h-[1120px] w-[1320px] max-lg:left-[20%]" />
        <SectionHead
          tone="dark"
          tag="Проблема"
          title={
            <>
              Скільки клієнтів
              <br />
              <span className="inline-block pl-[0.06em]">втрачає ваш сайт</span>
            </>
          }
          lead="Люди пишуть увечері та у вихідні. Не отримавши відповіді за кілька хвилин — йдуть до конкурента."
          leadWidth={284}
          className="relative lg:pr-[100px]"
        />

        <ul className="relative mt-[100px] grid grid-cols-4 rounded-[32px] border border-white/8 bg-white/4 px-[35px] py-[35px] max-lg:mt-14 max-lg:grid-cols-2 max-lg:gap-y-8 max-md:px-6 max-md:py-6">
          {facts.map((f, i) => (
            <li key={f.text} className={`min-w-0 ${i % 4 !== 0 ? "lg:border-l lg:border-white/10 lg:pl-[35px]" : ""} ${i % 2 === 1 ? "max-lg:border-l max-lg:border-white/10 max-lg:pl-6" : ""}`}>
              <p className="flex items-end gap-[10px]">
                <span className="font-pixel text-[40px] leading-none text-lime max-md:text-[32px]">{f.n}</span>
                <span className="pb-[3px] font-display text-[14px] font-medium text-white/60">{f.unit}</span>
              </p>
              <p className="mt-[21px] font-body text-[14px] leading-[1.362] text-white/60">{f.text}</p>
            </li>
          ))}
        </ul>

        <div className="relative mt-[30px] grid grid-cols-[1fr_556px] gap-[60px] rounded-[32px] bg-white p-6 pl-12 max-xl:grid-cols-[1fr_480px] max-xl:gap-10 max-lg:grid-cols-1 max-md:p-3 max-md:pl-3">
          <div className="pt-7 max-md:px-3 max-md:pt-5">
            <p className="font-pixel text-[11px] tracking-[0.04em] text-ink-2/50 uppercase">Калькулятор втрат</p>
            <p className="mt-4 font-display text-[clamp(22px,1.95vw,28px)] font-medium tracking-[-0.03em] text-ink-2">Порахуйте свої цифри</p>
            <div className="mt-[50px] flex max-w-[572px] flex-col gap-[42px] max-md:mt-8 max-md:gap-8">
              <Slider label="Відвідувачів сайту на місяць" value={visitors} min={100} max={8400} step={100} display={fmt(visitors)} onChange={setVisitors} />
              <Slider label="Хочуть щось запитати" value={ask} min={1} max={11} step={0.5} display={`${String(ask).replace(".", ",")}%`} onChange={setAsk} />
              <Slider label="Залишаються без відповіді" value={lost} min={10} max={85} step={5} display={`${lost}%`} onChange={setLost} />
              <Slider label="Середній чек" value={check} min={1000} max={16500} step={500} display={`${fmt(check)} грн`} onChange={setCheck} />
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[24px] bg-ink-2 px-10 pt-12 pb-[62px] max-md:px-6 max-md:pt-8 max-md:pb-6" aria-live="polite">
            <Glow src="/images/ai/glow-result.svg" className="top-[60px] left-[120px] h-[640px] w-[700px]" />
            <p className="relative font-pixel text-[10px] tracking-[0.04em] text-white/55 uppercase">Ви втрачаєте приблизно</p>
            <p className="relative mt-[22px] -ml-1 font-display text-[clamp(52px,5.83vw,84px)] leading-[1.24] font-medium tracking-[-0.05em] text-lime">{fmt(money)}</p>
            <p className="relative font-display text-[18px] font-medium text-white">грн на місяць</p>
            <p className="relative mt-6 max-w-[440px] font-body text-[15px] leading-[1.55] text-white/65">
              {fmt(questions)} питань без відповіді — з них ~{fmt(sales)} могли стати продажами.
            </p>
            <div className="relative mt-[38px] flex flex-wrap items-center justify-between gap-5 border-t border-white/12 pt-7">
              <div>
                <p className="font-body text-[14px] text-white/55">Асистент коштує</p>
                <p className="mt-1 font-display text-[18px] font-semibold text-white">від 990 грн / міс</p>
              </div>
              <Pill href="#contact" className="max-sm:w-full">
                Підключити
              </Pill>
            </div>
          </div>
        </div>

        <p className="relative mt-5 font-body text-[12.5px] text-white/40">
          * Розрахунок за конверсії 10% зі звернення в продаж. Ваші цифри порахуємо на безкоштовному демо.
        </p>
      </div>
    </section>
  );
}
