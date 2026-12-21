"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { SectionTag } from "@/components/ui/SectionTag";
import { ASK_EVENT, Pill, PillArrow, wrap } from "./parts";

const nav = [
  { label: "Як працює", href: "#how" },
  { label: "Можливості", href: "#features" },
  { label: "Кабінет", href: "#launch" },
  { label: "Тарифи", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const chips = ["Ціни", "Доставка", "Записатися", "Терміни", "Акції"];

/** Sends a question to the live chat further down the page and scrolls to it. */
export function askLiveChat(question: string) {
  window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: question }));
  document.getElementById("live-chat")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

/** Header + first screen (Figma 436:15 … 436:57). */
export function AiHero() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = q.trim() || "Скільки коштує доставка до Львова?";
    askLiveChat(text);
    setQ("");
  };

  return (
    <section id="top" className="relative overflow-x-clip">
      {/* 3D decor (exported with their rotation; positions follow the Figma node centres) */}
      <Image
        src="/images/ai/asterisk.png"
        alt=""
        aria-hidden="true"
        width={559}
        height={679}
        priority
        className="pointer-events-none absolute top-[457px] left-[calc(50%-722px)] w-[279.5px] max-w-none select-none max-lg:top-[520px] max-lg:left-[-60px] max-lg:w-[150px] max-md:hidden"
      />
      <Image
        src="/images/ai/glass-star.png"
        alt=""
        aria-hidden="true"
        width={740}
        height={741}
        priority
        className="pointer-events-none absolute top-[268px] left-[calc(50%+381px)] w-[370px] max-w-none select-none max-lg:top-[150px] max-lg:right-[-40px] max-lg:left-auto max-lg:w-[180px] max-md:top-[110px] max-md:w-[110px]"
      />

      <div className={wrap}>
        <header className="relative z-20 flex h-[122px] items-center justify-between max-md:h-[88px]">
          <a href="/" aria-label="MIROFORM — на головну" className="relative block h-[55px] w-[126px] shrink-0 max-md:h-[40px] max-md:w-[92px]">
            <Image src="/images/hero/logo.png" alt="MIROFORM" fill sizes="126px" className="object-contain object-left brightness-0" />
          </a>
          <nav aria-label="Навігація сторінки" className="absolute left-1/2 -translate-x-1/2 max-lg:hidden">
            <ul className="flex gap-0.5 rounded-full bg-[#f4f4f2] p-1.5">
              {nav.map((l, i) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className={`block rounded-full px-[15px] py-[11px] font-body text-[13px] leading-[1.362] font-medium text-ink-2 transition-colors hover:bg-white ${i === 0 ? "bg-white" : ""}`}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <Pill href="#contact" className="max-md:hidden">
              Підключити
            </Pill>
            <button
              type="button"
              aria-label={open ? "Закрити меню" : "Відкрити меню"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="grid size-12 place-items-center rounded-full border border-ink-2/15 lg:hidden"
            >
              <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true">
                <path d={open ? "M3 1l12 10M15 1L3 11" : "M0 1h18M0 6h18M0 11h18"} stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {open && (
            <div className="absolute top-full right-0 left-0 z-30 rounded-[28px] border border-ink-2/10 bg-white p-3 shadow-[0_24px_60px_rgba(0,0,0,0.12)] lg:hidden">
              <ul className="flex flex-col">
                {nav.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3.5 font-display text-[16px] font-medium text-ink-2 hover:bg-[#f4f4f2]">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              <Pill href="#contact" className="mt-2 w-full" onClick={() => setOpen(false)}>
                Підключити
              </Pill>
            </div>
          )}
        </header>

        <div className="relative z-10 flex flex-col items-center pt-[54px] pb-[85px] text-center max-md:pt-6 max-md:pb-14">
          <SectionTag tone="light" className="max-sm:gap-3 max-sm:text-[10px]">
            AI-асистент для сайту
          </SectionTag>
          <h1 className="mt-[25px] font-display text-[clamp(36px,5.83vw,84px)] leading-[1.05] font-medium tracking-[-0.04em] text-ink-2">
            Відповідає клієнтам,
            <br className="max-sm:hidden" /> поки ви спите
          </h1>
          <p className="mt-7 max-w-[600px] font-body text-[clamp(16px,1.25vw,18px)] leading-[1.55] text-ink-2/62">
            AI-консультант на ваш сайт: знає ціни й умови, відповідає за 3 секунди та надсилає заявки в Telegram.
          </p>

          <form
            onSubmit={submit}
            className="mt-[52px] flex h-[84px] w-full max-w-[760px] items-center gap-4 rounded-[42px] border border-ink-2/10 bg-white py-3 pr-3 pl-[17px] text-left shadow-[0_24px_60px_rgba(0,0,0,0.08)] max-md:mt-9 max-md:h-[68px] max-md:pl-3"
          >
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-lime font-display text-[15px] font-bold text-ink-2 max-md:size-10">
              О
            </span>
            <label className="sr-only" htmlFor="ai-hero-ask">
              Ваше питання асистенту
            </label>
            <input
              id="ai-hero-ask"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Скільки коштує доставка до Львова?"
              maxLength={300}
              className="min-w-0 flex-1 bg-transparent font-body text-[17px] text-ink-2 outline-none placeholder:text-ink-2/45 max-md:text-[16px]"
            />
            <Pill type="submit" className="max-md:hidden">
              Запитати
            </Pill>
            <button type="submit" aria-label="Запитати" className="grid size-12 shrink-0 place-items-center rounded-full bg-lime md:hidden">
              <span className="-rotate-45">
                <PillArrow color="#0A0A0A" />
              </span>
            </button>
          </form>

          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {chips.map((c) => (
              <li key={c}>
                <button
                  type="button"
                  onClick={() => setQ(c === "Ціни" ? "Які у вас ціни?" : c === "Доставка" ? "Скільки коштує доставка?" : c === "Записатися" ? "Хочу записатися" : c === "Терміни" ? "Які терміни?" : "Які зараз акції?")}
                  className="rounded-full bg-[#f4f4f2] px-[18px] py-[11px] font-body text-[14px] leading-[1.362] font-medium text-ink-2 transition-colors hover:bg-lime"
                >
                  {c}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
