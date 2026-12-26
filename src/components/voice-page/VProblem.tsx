"use client";

import { useId, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Pill, SectionHead, Sheet, h2OnSheet } from "./parts";

const FACTS = [
  { n: "3", u: "з 10", d: "пропущені або поза графіком" },
  { n: "30", u: "сек", d: "чекають гудків і кладуть трубку" },
  { n: "60", u: "%", d: "не передзвонюють удруге" },
  { n: "1", u: "з 2", d: "одразу дзвонить конкуренту" },
];

/** Share of missed callers who wanted to book (the footnote of the calculator). */
const WANTED = 0.4;
const PRICE = 1599;

const fmt = (n: number) => Math.round(n).toLocaleString("uk-UA").replace(/\u00a0|\u202f/g, " ");

function Slider({ label, value, min, max, step, display, onChange }: { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void }) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-body text-[14px] font-medium text-white/75 md:text-[14.5px]">
          {label}
        </label>
        <span className="font-display text-[15px] font-semibold whitespace-nowrap text-white tabular-nums">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="voice-range mt-3 w-full" style={{ ["--fill" as string]: `${pct}%` }} />
    </div>
  );
}

/** «Проблема» (Figma 575:350): facts + the loss calculator. 390 drops the facts and the extra notes. */
export function VProblem() {
  const [calls, setCalls] = useState(300);
  const [missed, setMissed] = useState(25);
  const [check, setCheck] = useState(800);
  const lostCalls = (calls * missed) / 100;
  const bookings = lostCalls * WANTED;
  const money = bookings * check;
  const payback = Math.max(1, Math.ceil(PRICE / check));

  return (
    <Sheet id="problem" className="pt-14 md:pt-[100px]" innerClassName="pt-10 pb-5 md:pt-14 md:pb-10 lg:pt-[96px] lg:pb-[48px]">
      <SectionHead
        tone="light"
        tag="Проблема"
        title={
          <>
            Скільки дзвінків
            <br />
            ви не берете
          </>
        }
        titleClassName={h2OnSheet}
        lead="Клієнт дзвонить, коли ви з іншим клієнтом, за кермом чи вже вдома. Не додзвонився — набирає конкурента."
        leadWidth={366}
      />

      <Reveal className="mt-12 grid grid-cols-2 rounded-[24px] border border-ink-2/8 bg-white/60 max-md:hidden lg:mt-[58px] lg:grid-cols-4">
        {FACTS.map((f, i) => (
          <div key={f.d} className={`px-7 py-7 lg:px-9 lg:py-8 ${i % 2 ? "md:border-l md:border-ink-2/8" : ""} ${i > 1 ? "max-lg:border-t max-lg:border-ink-2/8" : ""} ${i === 2 ? "lg:border-l lg:border-ink-2/8" : ""}`}>
            <p className="flex items-baseline gap-2">
              <span className="font-pixel text-[40px] leading-none text-ink-2">{f.n}</span>
              <span className="font-display text-[14px] font-medium text-ink-2/55">{f.u}</span>
            </p>
            <p className="mt-4 font-body text-[14px] leading-[1.45] text-ink-2/62">{f.d}</p>
          </div>
        ))}
      </Reveal>

      <Reveal className="mt-8 grid grid-cols-1 gap-3 rounded-[28px] bg-ink-2 p-3 md:mt-4 md:p-4 lg:mt-5 lg:grid-cols-[1fr_520px] lg:gap-10 lg:rounded-[32px] lg:p-[14px] lg:pl-[48px]">
        <div className="px-3 pt-5 pb-3 md:px-5 md:pt-6 lg:px-0 lg:pt-8 lg:pb-8">
          <p className="font-pixel text-[11px] text-white/45">Калькулятор втрат</p>
          <h3 className="mt-3 font-display text-[22px] leading-[1.15] font-medium tracking-[-0.02em] text-white md:text-[28px]">Порахуйте свої цифри</h3>
          <div className="mt-7 flex flex-col gap-6 md:mt-9 md:gap-7">
            <Slider label="Дзвінків на місяць" value={calls} min={50} max={2000} step={10} display={fmt(calls)} onChange={setCalls} />
            <Slider label="Пропущені або поза графіком" value={missed} min={5} max={60} step={1} display={`${missed}%`} onChange={setMissed} />
            <Slider label="Середній чек" value={check} min={100} max={10000} step={50} display={`${fmt(check)} грн`} onChange={setCheck} />
          </div>
          <p className="mt-8 font-body text-[13px] leading-[1.5] text-white/45 max-md:hidden">Рахуємо, що 4 з 10 пропущених хотіли записатися. Решта питали ціну чи адресу.</p>
        </div>

        <div className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(165deg,#ffffff_45%,#eef9cf)] p-6 text-ink-2 md:p-8 lg:rounded-[24px] lg:p-[30px]">
          <p className="font-pixel text-[10px] text-ink-2/55">Ви втрачаєте приблизно</p>
          <p className="mt-4 font-display text-[52px] leading-none font-medium tracking-[-0.04em] tabular-nums md:text-[72px] lg:text-[84px]" aria-live="polite">
            {fmt(money)}
          </p>
          <p className="mt-3 font-display text-[16px] font-medium md:text-[18px]">грн на місяць</p>
          <p className="mt-4 font-body text-[15px] leading-[1.5] text-ink-2/62 max-md:hidden">
            {fmt(lostCalls)} пропущених дзвінків, з них ~{fmt(bookings)} могли стати записами.
          </p>
          <div className="mt-6 flex flex-col gap-5 border-t border-ink-2/10 pt-6 md:mt-10 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-body text-[14px] text-ink-2/62">Асистент коштує</p>
              <p className="mt-1 font-display text-[18px] font-semibold">від {fmt(PRICE)} грн / міс</p>
              <p className="mt-1 font-body text-[12.5px] text-ink-2/50 max-md:hidden">
                Окупається з {payback} {payback === 1 ? "запису" : "записів"} на місяць
              </p>
            </div>
            <Pill href="#contact" className="max-md:w-full max-md:!pl-6">
              Підключити
            </Pill>
          </div>
        </div>
      </Reveal>
      <p className="mt-5 pl-1 font-body text-[12.5px] text-ink-2/45 max-md:hidden">* Приклад розрахунку. Ваші цифри порахуємо на безкоштовному демо.</p>
    </Sheet>
  );
}
