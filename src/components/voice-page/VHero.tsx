"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { SectionTag } from "@/components/ui/SectionTag";
import { Pinned } from "@/components/ui/Pinned";
import { Parallax } from "@/components/ai/motion";
import { social } from "@/components/ai/social";
import { NAV, Pill, PhoneIcon, HangUpIcon } from "./parts";
import { callHint, useDemoCall } from "./call";

const CHIPS = ["Запис на час", "Ціни", "Вільні вікна", "24/7", "Українською"];

/** Header + first screen (Figma 575:306 top, tablet / mobile hero of 669:2441 / 669:2442). */
export function VHero() {
  const call = useDemoCall();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let raf = 0;
    const spy = () => {
      raf = 0;
      setScrolled(window.scrollY > 80);
      const line = window.innerHeight * 0.4;
      let cur = -1;
      let best = -Infinity;
      NAV.forEach((l, i) => {
        const el = document.querySelector(l.href);
        const top = el ? el.getBoundingClientRect().top : Infinity;
        if (top <= line && top > best) {
          best = top;
          cur = i;
        }
      });
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(spy);
    };
    spy();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const live = call.status === "live" || call.status === "connecting";
  const hint = callHint(call);

  return (
    <section id="top" className="relative overflow-x-clip">
      {/* glows: violet behind the title, lime under the call bar */}
      <div aria-hidden="true" className="pointer-events-none absolute top-[40px] left-1/2 h-[360px] w-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(96,72,255,0.5),rgba(96,72,255,0.16)_60%,transparent)] blur-[30px] md:h-[460px] md:w-[900px] lg:h-[520px] lg:w-[1180px]" />
      <div aria-hidden="true" className="pointer-events-none absolute top-[330px] left-1/2 h-[180px] w-[420px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(174,238,5,0.22),transparent)] blur-[30px] md:top-[420px] md:h-[220px] md:w-[700px] lg:top-[470px] lg:h-[260px] lg:w-[900px]" />

      <Parallax speed={0.1} className="absolute top-[96px] left-[-44px] z-0 w-[104px] md:top-[330px] md:left-[-34px] md:w-[150px] lg:top-[480px] lg:left-[calc(50%-640px)] lg:w-[210px]">
        <Image src="/images/ai/asterisk.png" alt="" width={559} height={679} priority className="float w-full select-none" />
      </Parallax>
      <Image src="/images/ai/glass-star.png" alt="" aria-hidden="true" width={740} height={741} priority className="pointer-events-none absolute top-[62px] left-[calc(50%+142px)] z-0 w-[60px] select-none md:hidden" />
      <Parallax speed={0.16} className="absolute z-0 max-md:hidden md:top-[60px] md:left-[calc(50%+250px)] md:w-[160px] lg:top-[293px] lg:left-[calc(50%+400px)] lg:w-[300px]">
        <Image src="/images/ai/glass-star.png" alt="" width={740} height={741} priority className="float w-full select-none [animation-delay:-3s]" />
      </Parallax>

      <header className="relative z-20 mx-auto h-[80px] max-w-[1440px] md:h-[110px] lg:h-[122px]">
        <a
          href="/"
          aria-label="MIROFORM — на головну"
          className="absolute top-[14px] left-1/2 block h-[52px] w-[119px] -translate-x-1/2 md:top-[28px] md:left-[40px] md:h-[44px] md:w-[100px] md:translate-x-0 lg:top-[30px] lg:left-[84px] lg:h-[55px] lg:w-[126px]"
        >
          <Image src="/images/voice/logo-white.png" alt="MIROFORM" fill sizes="126px" priority className="object-contain" />
        </a>
        <nav aria-label="Навігація сторінки" className="absolute top-[36px] left-1/2 -translate-x-1/2 max-xl:hidden">
          <Pinned className="max-xl:hidden">
            <ul
              className={`flex gap-0.5 rounded-full border p-1.5 transition-[background-color,box-shadow,border-color] duration-400 ${
                scrolled ? "border-white/12 bg-[#161616]/85 shadow-[0_8px_24px_rgba(0,0,0,0.4)] backdrop-blur-md" : "border-white/8 bg-white/6"
              }`}
            >
              {NAV.map((l, i) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={i === active ? "true" : undefined}
                    className={`block rounded-full px-[15px] py-[11px] font-body text-[13px] leading-[1.362] font-medium text-white transition-colors duration-300 hover:bg-white/10 ${i === active ? "bg-white/14" : ""}`}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </Pinned>
        </nav>
        <div className="absolute top-[26px] right-[104px] max-md:hidden lg:top-[34px] lg:right-[112px] xl:right-[90px]">
          <Pill href="#contact">Підключити</Pill>
        </div>
        <div className="absolute top-[18px] right-5 md:top-[31px] md:right-10 lg:top-[38px] xl:hidden">
          <Pinned className="xl:hidden">
            <button
              type="button"
              aria-label="Відкрити меню"
              aria-expanded={open}
              aria-controls="voice-menu"
              onClick={() => setOpen(true)}
              className={`grid size-11 place-items-center rounded-full border transition-[background-color,box-shadow] duration-400 hover:bg-white/10 md:size-12 ${
                scrolled ? "border-white/12 bg-[#161616]/90 shadow-[0_8px_24px_rgba(0,0,0,0.4)] backdrop-blur-md" : "border-white/20"
              } ${open ? "invisible" : ""}`}
            >
              <svg width="18" height="11" viewBox="0 0 18 11" fill="none" aria-hidden="true">
                <path d="M.9 1h16.2M.9 5.5h16.2M.9 10h16.2" stroke="#fff" strokeWidth="1.83" strokeLinecap="round" />
              </svg>
            </button>
          </Pinned>
        </div>
      </header>

      {/* burger menu (same as the chat-assistant page) */}
      <div
        id="voice-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Меню"
        className={`fixed inset-0 z-[60] overflow-y-auto bg-ink-2 text-white transition-[opacity,visibility] duration-300 xl:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <div aria-hidden="true" className="pointer-events-none absolute top-[430px] left-[-60px] h-[600px] w-[740px] bg-[radial-gradient(closest-side,rgba(173,237,5,0.18),transparent)] blur-[40px]" />
        <div className="relative mx-auto flex min-h-full max-w-[640px] flex-col px-5 pt-[26px] pb-[30px] md:px-10">
          <div className="flex h-[22px] items-center justify-between">
            <a href="/" className="font-display text-[17px] font-semibold tracking-[-0.02em]">
              MIROFORM®
            </a>
            <button type="button" aria-label="Закрити меню" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full border border-white/20 transition-colors hover:bg-white/10">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1 1l12 12M13 1L1 13" stroke="#fff" strokeWidth="1.83" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <p className="mt-[62px] font-pixel text-[10px] leading-none text-white/40">МЕНЮ</p>
          <ul className="mt-[10px]">
            {NAV.map((l, i) => (
              <li key={l.href} className="border-b border-white/10">
                <a href={l.href} onClick={() => setOpen(false)} className="flex h-[70px] items-center justify-between font-display text-[30px] font-medium transition-colors hover:text-lime">
                  {l.label}
                  <span className="font-pixel text-[10px] text-white/35">{String(i + 1).padStart(2, "0")}</span>
                </a>
              </li>
            ))}
          </ul>
          <Pill href="#contact" onClick={() => setOpen(false)} className="mt-10 w-full !pl-6">
            Підключити
          </Pill>
          <ul className="mt-5 flex gap-2">
            {social.map((s) => (
              <li key={s.label} className="flex-1">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-[39px] items-center justify-center rounded-full border border-white/30 font-display text-[10.3px] font-medium transition-colors hover:border-lime hover:text-lime"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-auto pt-16 font-body text-[13px] text-white/45">Голосовий асистент — продукт студії MIROFORM®</p>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col items-center px-5 pt-3 pb-11 text-center md:pt-10 md:pb-[60px] lg:pt-[54px] lg:pb-[85px]">
        <SectionTag tone="dark" className="max-md:!gap-[12px] max-md:!pt-[9px] max-md:!pr-3 max-md:!pb-2 max-md:!pl-[14px] max-md:!text-[9.84px]">
          Голосовий AI-асистент
        </SectionTag>
        <h1 className="mt-[21px] font-display text-[36px] leading-[1.05] font-medium tracking-[-0.04em] text-white md:mt-[25px] md:text-[56px] lg:text-[84px]">
          Бере трубку
          <br />
          і записує <br className="md:hidden" />
          клієнтів
        </h1>
        <p className="mt-4 max-w-[350px] font-body text-[16px] leading-[1.55] text-white/62 md:mt-6 md:max-w-[640px] md:text-[17px] lg:mt-[42px] lg:text-[18px]">
          AI-адміністратор відповідає на дзвінки живим голосом 24/7, знає ціни й вільні вікна, записує клієнта й одразу надсилає запис вам.
        </p>

        {/* call bar: starts the live demo call with the «АвтоДім» assistant */}
        <div className="mt-6 flex h-[68px] w-full max-w-[350px] items-center gap-3 rounded-[34px] border border-white/10 bg-[#141414]/90 py-2 pr-2 pl-5 text-left shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur md:mt-[35px] md:h-[84px] md:max-w-[680px] md:gap-[18px] md:rounded-[42px] md:py-3 md:pr-3 md:pl-[17px] lg:mt-[38px] lg:max-w-[760px]">
          <span aria-hidden="true" className={`relative grid size-10 shrink-0 place-items-center rounded-full bg-lime text-ink-2 max-md:hidden md:size-12 ${live ? "call-pulse" : ""}`}>
            <PhoneIcon size={20} />
          </span>
          <p className="min-w-0 flex-1 truncate font-body text-[15px] text-white/55 md:text-[17px]" aria-live="polite">
            {hint || (
              <>
                <span className="lg:hidden">Подзвоніть демо-асистенту</span>
                <span className="max-lg:hidden">Подзвоніть демо-асистенту СТО чи салону</span>
              </>
            )}
          </p>
          <Pill onClick={call.toggle} variant={live ? "dark" : "lime"} className={`max-md:hidden ${live ? "!bg-white !text-ink-2" : ""}`}>
            {live ? "Завершити" : "Подзвонити"}
          </Pill>
          <button
            type="button"
            onClick={call.toggle}
            aria-label={live ? "Завершити дзвінок" : "Подзвонити демо-асистенту"}
            className={`grid size-12 shrink-0 place-items-center rounded-full transition-transform hover:scale-105 md:hidden ${live ? "bg-[#ff5c39] text-white" : "bg-lime text-ink-2"}`}
          >
            {live ? <HangUpIcon size={22} /> : <PhoneIcon size={20} />}
          </button>
        </div>

        <ul className="mt-[14px] flex max-w-[330px] flex-wrap justify-center gap-x-2.5 gap-y-2 md:mt-5 md:max-w-none" aria-label="Що вміє асистент">
          {CHIPS.map((c) => (
            <li key={c}>
              <a href="#features" className="block rounded-full bg-white/8 px-[18px] py-[11px] font-body text-[14px] leading-[1.362] font-medium text-white transition-colors hover:bg-lime hover:text-ink-2">
                {c}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
