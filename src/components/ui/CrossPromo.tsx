"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Cross-promo popup (Figma 660:306, v3 cards 667:306 / 667:365 / 667:424).
 * Opens once per session when the visitor reaches the FAQ block (#faq).
 * «Не цікаво» hides it for 30 days, ✕ / Esc / backdrop — for this session.
 */
type Target = "voice" | "voice-from-chat" | "chat";

const VOICE_URL = "/holosovyi-asystent";
const CHAT_URL = "/ai-asystent";

const CONTENT: Record<Target, { href: string; tag: string; title: [string, string]; text: string; kicker: string; stat: string; statNote: [string, string]; art: string; widget: "call" | "chat" }> = {
  voice: {
    href: VOICE_URL,
    tag: "Нове · голосовий асистент",
    title: ["Бере трубку,", "поки ви зайняті"],
    text: "AI-адміністратор відповідає на дзвінки, записує клієнтів і одразу надсилає запис вам.",
    kicker: "На лінії",
    stat: "24/7",
    statNote: ["без вихідних, обідів", "і пропущених дзвінків"],
    art: "/images/ai/glass-star.png",
    widget: "call",
  },
  "voice-from-chat": {
    href: VOICE_URL,
    tag: "Ще один канал",
    title: ["А якщо клієнт", "дзвонить?"],
    text: "Той самий асистент — тепер і на телефоні. Відповідає голосом і записує клієнтів навіть уночі.",
    kicker: "Пропущених дзвінків",
    stat: "0",
    statNote: ["асистент відповідає", "з першого гудка"],
    art: "/images/ai/glass-star.png",
    widget: "call",
  },
  chat: {
    href: CHAT_URL,
    tag: "Для вашого сайту",
    title: ["Асистент і в чаті", "на сайті"],
    text: "Відповідає відвідувачам, підбирає послугу й передає заявку вам у Telegram.",
    kicker: "Відповідь на сайті",
    stat: "3 сек",
    statNote: ["і відвідувач уже", "не йде до конкурента"],
    art: "/images/ai/asterisk.png",
    widget: "chat",
  },
};

const WAVE = [8, 16, 26, 12, 30, 20, 36, 24, 14, 28, 18, 32, 10, 22, 16, 8, 20, 12, 26, 14];

function CallWidget() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-full bg-white/6 py-[11px] pr-4 pl-[11px] ring-1 ring-white/10">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-lime text-ink-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M21.5 16.9v2.6a1.8 1.8 0 0 1-2 1.8A17.8 17.8 0 0 1 3.5 5.3a1.8 1.8 0 0 1 1.8-2h2.6a1.8 1.8 0 0 1 1.8 1.6c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L8.8 10.4a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.6 1.8Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="flex h-9 flex-1 items-center gap-[3px]" aria-hidden="true">
          {WAVE.map((h, i) => (
            <span key={i} className="promo-wave w-1 rounded-full bg-lime" style={{ height: h, animationDelay: `${(i % 7) * -0.13}s` }} />
          ))}
        </span>
        <span className="font-display text-[14px] font-medium text-white tabular-nums">00:47</span>
      </div>
      <p className="flex items-center gap-2.5 font-body text-[13px] font-medium text-white/80">
        <span className="grid size-[18px] place-items-center rounded-full bg-lime text-ink-2" aria-hidden="true">
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="m1 4 2.6 2.6L9 1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        Запис на завтра, 12:00 — вам надіслано
      </p>
    </div>
  );
}

function ChatWidget() {
  return (
    <div className="space-y-2 font-body text-[13px] leading-[1.4]">
      <p className="ml-auto w-fit rounded-[14px] rounded-br-[4px] bg-white/10 px-3.5 py-2 text-white/85">Скільки коштує стрижка?</p>
      <p className="w-[80%] rounded-[14px] rounded-bl-[4px] bg-lime px-3.5 py-2 font-medium text-ink-2">Від 450 грн. Завтра о 12:00 є вільне вікно — записати?</p>
      <p className="ml-auto w-fit rounded-[14px] rounded-br-[4px] bg-white/10 px-3.5 py-2 text-white/85">Так, давайте</p>
    </div>
  );
}

const SNOOZE_KEY = (t: Target) => `mf-promo-${t}-snooze`;
const SEEN_KEY = (t: Target) => `mf-promo-${t}-seen`;
const SNOOZE_MS = 30 * 24 * 3600 * 1000;

export function CrossPromo({ target }: { target: Target }) {
  const c = CONTENT[target];
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const goRef = useRef<HTMLAnchorElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY(target))) return;
      const until = Number(localStorage.getItem(SNOOZE_KEY(target)) || 0);
      if (until > Date.now()) return;
    } catch {
      /* storage off: still show once per page view */
    }
    const faq = document.getElementById("faq");
    if (!faq) return;
    let timer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          timer = window.setTimeout(() => {
            // never on top of an open menu / dialog
            if (document.documentElement.style.overflow === "hidden") return;
            try {
              sessionStorage.setItem(SEEN_KEY(target), "1");
            } catch {}
            lastFocus.current = document.activeElement as HTMLElement | null;
            setShown(true);
            requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
          }, 900);
        }
      },
      { threshold: 0.15 },
    );
    io.observe(faq);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [target]);

  const close = useCallback((snooze = false) => {
    if (snooze) {
      try {
        localStorage.setItem(SNOOZE_KEY(target), String(Date.now() + SNOOZE_MS));
      } catch {}
    }
    setOpen(false);
    window.setTimeout(() => setShown(false), 350);
    lastFocus.current?.focus?.({ preventScroll: true });
  }, [target]);

  useEffect(() => {
    if (!open) return;
    goRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!shown) return null;

  return (
    <div
      className={`fixed inset-0 z-[2147483100] flex items-end justify-center p-3 transition-[opacity,visibility] duration-300 md:items-center md:p-6 ${open ? "visible opacity-100" : "invisible opacity-0"}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mf-promo-title"
      data-lenis-prevent
    >
      <button type="button" aria-label="Закрити" tabIndex={-1} onClick={() => close()} className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[6px]" />
      <div
        className={`relative w-full max-w-[960px] rounded-[28px] bg-white p-2 text-[#0a0a0a] shadow-[0_40px_100px_rgba(0,0,0,0.35)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:grid md:grid-cols-[1fr_420px] md:rounded-[32px] md:p-4 ${
          open ? "translate-y-0 scale-100 opacity-100" : "translate-y-6 scale-[0.98] opacity-0"
        }`}
      >
        <Image src={c.art} alt="" aria-hidden="true" width={400} height={400} className="pointer-events-none absolute -top-[54px] -right-[10px] w-[110px] select-none md:-top-[86px] md:-right-[16px] md:w-[200px]" />

        {/* text */}
        <div className="order-2 px-4 pt-6 pb-4 md:order-1 md:px-11 md:pt-[86px] md:pb-[70px]">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-[#0a0a0a] px-4 py-[11px] font-pixel text-[9px] leading-none uppercase md:text-[10px]">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#aeee05] ring-1 ring-[#0a0a0a]" />
            {c.tag}
          </span>
          <h2 id="mf-promo-title" className="mt-5 font-display text-[28px] leading-[1.06] font-medium tracking-[-0.04em] md:mt-[26px] md:text-[42px]">
            {c.title[0]}
            <br />
            {c.title[1]}
          </h2>
          <p className="mt-3 max-w-[400px] font-body text-[15px] leading-[1.55] text-[#0a0a0a]/60 md:mt-[18px] md:text-[16px]">{c.text}</p>
          <div className="mt-6 flex gap-2.5 md:mt-9">
            <a
              ref={goRef}
              href={c.href}
              onClick={() => {
                try {
                  localStorage.setItem(SNOOZE_KEY(target), String(Date.now() + SNOOZE_MS));
                } catch {}
              }}
              className="group/pill inline-flex h-[58px] flex-1 items-center justify-between gap-3 rounded-full bg-[#aeee05] pr-2 pl-[22px] whitespace-nowrap md:gap-5 md:pl-[26px] font-display text-[15px] font-medium transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-10px_rgba(174,238,5,0.7)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8cc700] md:flex-none"
            >
              Перейти
              <span className="grid size-11 place-items-center rounded-full bg-[#0a0a0a] transition-transform duration-300 group-hover/pill:rotate-45">
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                  <path d="M6.41667 15.5833L15.5833 6.41667M15.5833 13.75V6.41667H8.25" stroke="#AEEE05" strokeWidth="2.01667" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </a>
            <button
              type="button"
              onClick={() => close(true)}
              className="h-[58px] shrink-0 rounded-full border border-[#0a0a0a]/15 px-5 font-display whitespace-nowrap text-[15px] font-medium transition-colors hover:border-[#0a0a0a]/40 hover:bg-[#f4f4f2] md:px-[30px]"
            >
              Не цікаво
            </button>
          </div>
        </div>

        {/* dark panel */}
        <div className="relative order-1 overflow-hidden rounded-[22px] bg-[#0a0a0a] p-5 text-white md:order-2 md:rounded-[24px] md:p-9">
          <div aria-hidden="true" className="pointer-events-none absolute -right-[160px] -bottom-[160px] h-[420px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(174,238,5,0.55),rgba(174,238,5,0.12)_55%,transparent)] blur-[10px]" />
          <div className="relative">
            <p className="font-pixel text-[9px] text-white/55 uppercase md:text-[10px]">{c.kicker}</p>
            <div className="mt-2 flex items-end gap-4 md:block">
              <p className="shrink-0 font-display text-[48px] leading-none font-medium tracking-[-0.05em] whitespace-nowrap text-[#aeee05] md:mt-5 md:text-[88px]">{c.stat}</p>
              <p className="min-w-0 pb-1 font-body text-[13px] leading-[1.45] text-white/65 md:mt-4 md:pb-0 md:text-[15px]">
                {c.statNote[0]}
                <br />
                {c.statNote[1]}
              </p>
            </div>
            <div className="mt-8 border-t border-white/10 pt-8 max-md:hidden">{c.widget === "call" ? <CallWidget /> : <ChatWidget />}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => close()}
          aria-label="Закрити"
          className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-white/90 text-[#0a0a0a] shadow-sm transition-colors hover:bg-white md:top-6 md:right-auto md:left-[calc(100%-500px)] md:bg-[#f4f4f2] md:shadow-none md:hover:bg-[#ebebe8]"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
