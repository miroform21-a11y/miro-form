"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { SectionTag } from "@/components/ui/SectionTag";
import { ASK_EVENT, Pill, PillArrow } from "./parts";
import { Parallax } from "./motion";
import { social } from "./social";
import { routes, type Locale } from "@/i18n/locale";
import { Pinned } from "@/components/ui/Pinned";
import { LangSwitch } from "@/components/ui/LangSwitch";

const T = {
  uk: {
    home: "/",
    nav: [
      { label: "Як працює", href: "#how" },
      { label: "Можливості", href: "#features" },
      { label: "Кабінет", href: "#launch" },
      { label: "Тарифи", href: "#pricing" },
      { label: "FAQ", href: "#faq" },
    ],
    chips: [
      ["Ціни", "Скільки коштує AI-асистент?"],
      ["Доставка", "Скільки коштує доставка до Львова?"],
      ["Записатися", "Хочу записатися на демо"],
      ["Терміни", "Як швидко ви запускаєте асистента?"],
      ["Акції", "Чи є зараз акції?"],
    ],
    ask: "Скільки коштує доставка до Львова?",
    askShort: "Скільки коштує доставка?",
    toHome: "MIROFORM — на головну",
    pageNav: "Навігація сторінки",
    connect: "Підключити",
    openMenu: "Відкрити меню",
    closeMenu: "Закрити меню",
    menu: "Меню",
    menuCaps: "МЕНЮ",
    credit: "AI-асистент — продукт студії MIROFORM®",
    tagShort: "AI-асистент",
    tag: "AI-асистент для сайту",
    lead: "AI-консультант на ваш сайт: знає ціни й умови, відповідає за 3 секунди та надсилає заявки в Telegram.",
    yourQuestion: "Ваше питання асистенту",
    askBtn: "Запитати",
  },
  en: {
    home: "/en",
    nav: [
      { label: "How it works", href: "#how" },
      { label: "Features", href: "#features" },
      { label: "Dashboard", href: "#launch" },
      { label: "Pricing", href: "#pricing" },
      { label: "FAQ", href: "#faq" },
    ],
    chips: [
      ["Prices", "How much does the AI assistant cost?"],
      ["Delivery", "How much is delivery to Austin?"],
      ["Book", "I'd like to book a demo"],
      ["Timing", "How fast can you launch the assistant?"],
      ["Deals", "Do you have any deals right now?"],
    ],
    ask: "How much is delivery to Austin?",
    askShort: "How much is delivery?",
    toHome: "MIROFORM — home",
    pageNav: "Page navigation",
    connect: "Get started",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menu: "Menu",
    menuCaps: "MENU",
    credit: "AI assistant — a product by MIROFORM®",
    tagShort: "AI assistant",
    tag: "AI assistant for your website",
    lead: "An AI consultant for your website: knows your prices and terms, replies in 3 seconds and sends leads to Telegram.",
    yourQuestion: "Your question for the assistant",
    askBtn: "Ask",
  },
} as const;

/** Sends a question to the live chat further down the page and scrolls to it. */
export function askLiveChat(question: string) {
  window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: question }));
  document.getElementById("live-chat")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

/** Header + first screen (Figma 436:15 … 436:57). */
export function AiHero({ locale = "uk" }: { locale?: Locale }) {
  const t = T[locale];
  const nav = t.nav;
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  // pinned menu / language switch / burger get a solid background once the page scrolls under them (as on the home page)
  const [scrolled, setScrolled] = useState(false);
  const langHrefs = { uk: routes.uk.ai, en: routes.en.ai };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // the menu item of the section in view lights up (scroll spy); none above the first section
  const [active, setActive] = useState(-1);
  useEffect(() => {
    let raf = 0;
    const spy = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      // the section that starts closest above the line (menu order differs from page order)
      let cur = -1;
      let best = -Infinity;
      nav.forEach((l, i) => {
        const el = document.querySelector(l.href);
        const top = el ? el.getBoundingClientRect().top : Infinity;
        if (top <= line && top > best) {
          best = top;
          cur = i;
        }
      });
      setActive(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(spy); };
    spy();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [nav]);
  const [placeholder, setPlaceholder] = useState<string>(t.ask);

  // Figma mobile uses the shorter example question
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const set = () => setPlaceholder(mq.matches ? t.askShort : t.ask);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, [t]);

  // full-screen menu: lock the page (Lenis pauses while <html> has overflow hidden), Esc closes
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

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = q.trim() || t.ask;
    askLiveChat(text);
    setQ("");
  };

  return (
    <section id="top" className="relative overflow-x-clip">
      {/* 3D decor: Figma 1440 / 834 / 390 positions, scroll parallax like the home hero */}
      <Parallax speed={0.1} className="absolute top-[71px] left-[-56px] z-0 w-[121px] md:top-[273px] md:left-[-30px] md:w-[167.5px] lg:top-[423px] lg:left-[calc(50%-685px)] lg:w-[279.5px]">
        <Image src="/images/ai/asterisk.png" alt="" width={559} height={679} priority className="float w-full select-none" />
      </Parallax>
      {/* 390: static (no float / parallax, which made it shake on scroll), pushed to the screen edge clear of the title */}
      <Image src="/images/ai/glass-star.png" alt="" aria-hidden="true" width={740} height={741} priority className="pointer-events-none absolute top-[84px] left-[calc(50%+128px)] z-0 w-[84px] select-none md:hidden" />
      <Parallax speed={0.16} className="absolute z-0 max-md:hidden md:top-[55px] md:left-[calc(50%+292px)] md:w-[203.7px] lg:top-[293px] lg:left-[calc(50%+350px)] lg:w-[370.4px]">
        <Image src="/images/ai/glass-star.png" alt="" width={740} height={741} priority className="float w-full select-none [animation-delay:-3s]" />
      </Parallax>

      <header className="relative z-20 mx-auto h-[80px] max-w-[1440px] md:h-[110px] lg:h-[122px]">
        <a
          href={t.home}
          aria-label={t.toHome}
          className="absolute top-px left-1/2 block h-[77px] w-[176px] -translate-x-1/2 md:top-[28px] md:left-[40px] md:h-[44px] md:w-[100px] md:translate-x-0 lg:top-[30px] lg:left-[84px] lg:h-[55px] lg:w-[126px]"
        >
          <Image src="/images/ai/logo-dark.png" alt="MIROFORM" fill sizes="176px" priority className="object-contain" />
        </a>
        <nav aria-label={t.pageNav} className="absolute top-[36px] left-1/2 -translate-x-1/2 max-xl:hidden">
          <Pinned className="max-xl:hidden">
          <ul
            className={`flex gap-0.5 rounded-full border p-1.5 transition-[background-color,box-shadow,border-color] duration-400 ${
              scrolled ? "border-ink-2/8 bg-white/85 shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md" : "border-transparent bg-[#f4f4f2]"
            }`}
          >
            {nav.map((l, i) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={i === active ? "true" : undefined}
                  className={`block rounded-full px-[15px] py-[11px] font-body text-[13px] leading-[1.362] font-medium text-ink-2 transition-colors duration-300 ${
                    scrolled ? "hover:bg-ink-2/6" : "hover:bg-white"
                  } ${i === active ? (scrolled ? "bg-ink-2/8" : "bg-white") : ""}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          </Pinned>
        </nav>
        {/* 390: language switch on the left, pinned while scrolling */}
        <div className="absolute top-[19px] left-5 md:hidden">
          <Pinned className="md:hidden">
            {/* the centred logo takes the top of the screen: the switch shows up once the page scrolls (it is in the menu too) */}
            <LangSwitch
              size="sm"
              tone="light"
              solid={scrolled}
              locale={locale}
              hrefs={langHrefs}
              className={`transition-[opacity,visibility] duration-300 ${open || !scrolled ? "invisible opacity-0" : ""}`}
            />
          </Pinned>
        </div>
        <div className="absolute top-[26px] right-[104px] flex items-center gap-3 max-md:hidden lg:top-[34px] lg:right-[112px] xl:right-[90px]">
          <Pinned className="max-md:hidden">
            <LangSwitch size="sm" tone="light" solid={scrolled} locale={locale} hrefs={langHrefs} className="lg:!h-[52px]" />
          </Pinned>
          <Pill href="#contact">{t.connect}</Pill>
        </div>
        <div className="absolute top-[18px] right-5 md:top-[31px] md:right-10 lg:top-[38px] xl:hidden">
          <Pinned className="xl:hidden">
            <button
              type="button"
              aria-label={t.openMenu}
              aria-expanded={open}
              aria-controls="ai-menu"
              onClick={() => setOpen(true)}
              className={`grid size-11 place-items-center rounded-full border transition-[background-color,box-shadow] duration-400 hover:bg-[#f4f4f2] md:size-12 ${
                scrolled ? "border-ink-2/8 bg-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.1)] backdrop-blur-md" : "border-ink-2/15"
              } ${open ? "invisible" : ""}`}
            >
              <svg width="18" height="11" viewBox="0 0 18 11" fill="none" aria-hidden="true">
                <path d="M.9 1h16.2M.9 5.5h16.2M.9 10h16.2" stroke="#0A0A0A" strokeWidth="1.83" strokeLinecap="round" />
              </svg>
            </button>
          </Pinned>
        </div>
      </header>

      {/* Mobile / tablet menu (Figma «Mobile 390 — меню відкрите») */}
      <div
        id="ai-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t.menu}
        className={`fixed inset-0 z-[60] overflow-y-auto bg-ink-2 text-white transition-[opacity,visibility] duration-300 xl:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <div aria-hidden="true" className="pointer-events-none absolute top-[430px] left-[-60px] h-[600px] w-[740px] bg-[radial-gradient(closest-side,rgba(173,237,5,0.18),transparent)] blur-[40px]" />
        <div className="relative mx-auto flex min-h-full max-w-[640px] flex-col px-5 pt-[26px] pb-[30px] md:px-10">
          <div className="flex h-[22px] items-center justify-between">
            <a href={t.home} className="font-display text-[17px] font-semibold tracking-[-0.02em]">
              MIROFORM®
            </a>
            <LangSwitch size="sm" locale={locale} hrefs={langHrefs} className="ml-auto mr-3" />
            <button
              type="button"
              aria-label={t.closeMenu}
              onClick={() => setOpen(false)}
              className="grid size-11 place-items-center rounded-full border border-white/20 transition-colors hover:bg-white/10"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1 1l12 12M13 1L1 13" stroke="#fff" strokeWidth="1.83" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <p className="mt-[62px] font-pixel text-[10px] leading-none text-white/40">{t.menuCaps}</p>
          <ul className="mt-[10px]">
            {nav.map((l, i) => (
              <li key={l.href} className="border-b border-white/10">
                <a href={l.href} onClick={() => setOpen(false)} className="flex h-[70px] items-center justify-between font-display text-[30px] font-medium transition-colors hover:text-lime">
                  {l.label}
                  <span className="font-pixel text-[10px] text-white/35">{String(i + 1).padStart(2, "0")}</span>
                </a>
              </li>
            ))}
          </ul>
          <Pill href="#contact" onClick={() => setOpen(false)} className="mt-10 w-full !pl-6">
            {t.connect}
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
          <p className="mt-auto pt-16 font-body text-[13px] text-white/45">{t.credit}</p>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col items-center px-5 pt-3 pb-11 text-center md:pt-10 md:pb-[60px] lg:pt-[54px] lg:pb-[85px]">
        <SectionTag tone="light" className="!gap-[14px] !pt-[9px] !pr-3 !pb-2 !pl-[14px] !text-[9.84px] md:hidden">
          {t.tagShort}
        </SectionTag>
        <SectionTag tone="light" className="max-md:hidden">
          {t.tag}
        </SectionTag>
        <h1 className="mt-[21px] font-display text-[36px] leading-[1.05] font-medium tracking-[-0.04em] text-ink-2 md:mt-[25px] md:text-[56px] lg:text-[84px]">
          {locale === "en" ? (
            <>
              Answers<br className="md:hidden" /> customers<br className="max-md:hidden" /> while<br className="md:hidden" /> you sleep
            </>
          ) : (
            <>
              Відповідає<br className="md:hidden" /> клієнтам,<br className="max-md:hidden" /> поки<br className="md:hidden" /> ви спите
            </>
          )}
        </h1>
        <p className="mt-[17px] max-w-[350px] font-body text-[16px] leading-[1.55] text-ink-2/62 md:mt-6 md:max-w-[620px] md:text-[17px] lg:mt-7 lg:max-w-[600px] lg:text-[18px]">
          {t.lead}
        </p>

        <form
          onSubmit={submit}
          className="mt-6 flex h-[68px] w-full max-w-[350px] items-center gap-3 rounded-[34px] border border-ink-2/10 bg-white py-2 pr-2 pl-[13px] text-left shadow-[0_24px_60px_rgba(0,0,0,0.08)] md:mt-[35px] md:h-[84px] md:max-w-[680px] md:gap-[18px] md:rounded-[42px] md:py-3 md:pr-3 md:pl-[17px] lg:mt-[52px] lg:max-w-[760px]"
        >
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-lime font-display text-[15px] font-bold text-ink-2 md:size-12">
            О
          </span>
          <label className="sr-only" htmlFor="ai-hero-ask">
            {t.yourQuestion}
          </label>
          <input
            id="ai-hero-ask"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            maxLength={300}
            className="min-w-0 flex-1 bg-transparent font-body text-[16px] text-ink-2 outline-none placeholder:text-ink-2/45 md:text-[17px]"
          />
          <Pill type="submit" className="max-md:hidden">
            {t.askBtn}
          </Pill>
          <button type="submit" aria-label={t.askBtn} className="grid size-12 shrink-0 place-items-center rounded-full bg-lime transition-transform hover:scale-105 md:hidden">
            <PillArrow color="#0A0A0A" />
          </button>
        </form>

        <ul className="mt-[14px] flex max-w-[310px] flex-wrap justify-center gap-x-2.5 gap-y-2 md:mt-5 md:max-w-none">
          {t.chips.map(([c, question]) => (
            <li key={c}>
              <button
                type="button"
                onClick={() => askLiveChat(question)}
                className="rounded-full bg-[#f4f4f2] px-[18px] py-[11px] font-body text-[14px] leading-[1.362] font-medium text-ink-2 transition-colors hover:bg-lime"
              >
                {c}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
