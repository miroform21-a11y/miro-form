"use client";

import Image from "next/image";
import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ASK_EVENT } from "./parts";

/** RFC 4122 v4 id; crypto.randomUUID needs a secure context, so plain http on a LAN gets the same from getRandomValues */
const newConversationId = () => {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};
import type { Locale } from "@/i18n/locale";

type Turn = { role: "user" | "assistant"; content: string; at?: string };

const hhmmIn = (locale: string, d = new Date()) => d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

const L = {
  uk: {
    greeting: "Привіт! Я AI-асистент MIROFORM. Спитайте що завгодно — про ціни, запуск чи як я працюю.",
    preset: [
      { role: "user", content: "А якщо в мене зміниться ціна?" },
      { role: "assistant", content: "Напишіть нам одне повідомлення — і вже за 2 хвилини я відповідаю клієнтам по-новому. Без програміста." },
    ] as Turn[],
    chips: ["Скільки коштує?", "Як швидко запуск?", "Працює з Telegram?"],
    fail: "Зараз не вдалося відповісти. Напишіть нам у Telegram — @MirooForm, відповімо за 15 хвилин.",
    title: "MIROFORM AI",
    online: "онлайн · відповідає за 2 сек",
    typing: "Асистент друкує",
    label: "Ваше питання асистенту",
    placeholder: "Напишіть своє питання…",
    send: "Надіслати",
    time: "uk-UA",
  },
  en: {
    greeting: "Hi! I'm the MIROFORM AI assistant. Ask me anything — about pricing, launch or how I work.",
    preset: [
      { role: "user", content: "What if my prices change?" },
      { role: "assistant", content: "Send us one message — and within 2 minutes I'm answering customers with the new prices. No developer needed." },
    ] as Turn[],
    chips: ["How much is it?", "How fast is launch?", "Works with Telegram?"],
    fail: "I couldn't answer right now. Message us on Telegram — @MirooForm, we reply within 15 minutes.",
    title: "MIROFORM AI",
    online: "online · replies in 2 sec",
    typing: "The assistant is typing",
    label: "Your question for the assistant",
    placeholder: "Type your question…",
    send: "Send",
    time: "en-US",
  },
} as const;

/** Window D «Синьо-лаймове сяйво» (Figma 540:171), the same look as the floating widget on our site */
const AURORA =
  "radial-gradient(420px 320px at 92% -6%,rgba(47,107,255,.62),transparent 70%),radial-gradient(380px 300px at -8% 96%,rgba(174,238,5,.24),transparent 70%),radial-gradient(340px 260px at 108% 64%,rgba(122,60,255,.32),transparent 70%),#07080C";

/** Dark inner edge, so the glow never reaches the border and the outline reads the same all round */
const EDGE = "inset 0 0 0 1px rgba(255,255,255,.1), inset 0 0 28px 10px #07080C";

/** Renders **bold** and line breaks of a (possibly still streaming) answer. */
function rich(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**") && p.length > 4) return <b key={i}>{p.slice(2, -2)}</b>;
    const lines = p.replace(/\*\*/g, "").split("\n");
    return (
      <Fragment key={i}>
        {lines.map((l, j) => (
          <Fragment key={j}>
            {j > 0 && <br />}
            {l}
          </Fragment>
        ))}
      </Fragment>
    );
  });
}

/**
 * Live assistant embedded in the page (Figma 479:2890 «Живий приклад»): talks to /api/agent like the
 * floating widget, streams the answer in. The two preset turns are sent as history.
 */
export function LiveChat({ locale = "uk" }: { locale?: Locale }) {
  const t = L[locale];
  const hhmm = useCallback((d?: Date) => hhmmIn(t.time, d), [t]);
  const [turns, setTurns] = useState<Turn[]>(t.preset);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [used, setUsed] = useState<string[]>([]);
  const [greetAt, setGreetAt] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  // one conversation per page visit, so the owner sees it as one chat in the cabinet
  const convRef = useRef("");
  const turnsRef = useRef(turns);
  turnsRef.current = turns;

  // preset times are set on the client only, so server and client HTML match
  useEffect(() => {
    const now = Date.now();
    setGreetAt(hhmm(new Date(now - 3 * 60_000)));
    const t = hhmm(new Date(now - 2 * 60_000));
    setTurns((prev) => prev.map((x) => (x.at ? x : { ...x, at: t })));
  }, [hhmm]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, busy]);

  const ask = useCallback(async (raw: string) => {
    const q = raw.trim().slice(0, 1500);
    if (!q || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setDraft("");
    const history: Turn[] = [...turnsRef.current.filter((t) => t.content), { role: "user", content: q, at: hhmm() }];
    setTurns([...history, { role: "assistant", content: "" }]);
    let answer = "";
    const answerAt = hhmm();
    const show = (text: string) => setTurns([...history, { role: "assistant", content: text, at: answerAt }]);
    try {
      const res = await fetch("/api/agent?site=miroform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: locale,
          conversation: (convRef.current ||= newConversationId()),
          page: location.href,
          messages: history.slice(-20).map(({ role, content }) => ({ role, content })),
        }),
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += dec.decode(value, { stream: true });
        if (answer.trim()) show(answer);
      }
      if (!answer.trim()) throw new Error("empty");
      show(answer.trim());
    } catch {
      show(t.fail);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [hhmm, locale, t]);

  useEffect(() => {
    const onAsk = (e: Event) => {
      const q = (e as CustomEvent<string>).detail;
      if (typeof q === "string") void ask(q);
    };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, [ask]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(draft);
    inputRef.current?.focus();
  };

  const all: Turn[] = [{ role: "assistant", content: t.greeting, at: greetAt }, ...turns];
  const typingLabel = t.typing;
  const chips = t.chips.filter((c) => !used.includes(c));

  return (
    <div className="flex h-[548px] flex-col overflow-hidden rounded-[28px] md:h-[512px] md:rounded-[28px] lg:h-[440px] lg:rounded-[24px]" style={{ background: AURORA, boxShadow: EDGE }}>
      <div className="flex h-[68px] shrink-0 items-center gap-3 border-b border-white/8 px-[19px] md:h-[79px] md:px-[22px]">
        <Image src="/images/ai/ig-avatar.png" alt="" width={72} height={72} className="size-9 shrink-0 rounded-full object-cover md:size-[42px] lg:size-9" />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="truncate font-display text-[13px] font-semibold text-white md:text-[15px] lg:text-[13px]">{t.title}</span>
          <span className="flex items-center gap-1.5 font-body text-[12px] text-lime/90 md:text-[14px] lg:text-[12px]">
            <span className="relative grid size-[7px] place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-lime/70" />
              <span className="relative size-[7px] animate-pulse rounded-full bg-lime" />
            </span>
            {t.online}
          </span>
        </span>
      </div>

      <div ref={logRef} data-lenis-prevent className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-[13px] py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:w-0 md:px-[22px] lg:px-[19px]" aria-live="polite">
        {all.map((t, i) =>
          t.role === "assistant" && !t.content ? (
            <span key={i} className="flex w-fit gap-1 rounded-[18px] rounded-bl-md bg-white/9 px-4 py-[15px] backdrop-blur-md" aria-label={typingLabel}>
              {[0, 1, 2].map((d) => (
                <i key={d} className="size-1.5 animate-pulse rounded-full bg-white/60" style={{ animationDelay: `${d * 0.18}s` }} />
              ))}
            </span>
          ) : (
            <p
              key={i}
              className={`w-fit max-w-[82%] rounded-[18px] px-4 py-3 font-body text-[14px] leading-[1.45] md:max-w-[420px] md:text-[16.3px] lg:max-w-[362px] lg:text-[14px] [&_b]:font-bold ${
                t.role === "user" ? "ml-auto rounded-br-md bg-white text-ink-2" : "rounded-bl-md bg-white/9 text-white backdrop-blur-md"
              }`}
            >
              {rich(t.content)}
              {t.at && (
                <span className={`mt-1 block text-right text-[10.5px] leading-none md:text-[12px] lg:text-[10.5px] ${t.role === "user" ? "text-ink-2/55" : "text-white/40"}`}>
                  {t.at}
                </span>
              )}
            </p>
          ),
        )}
      </div>

      <div className="shrink-0 px-[13px] pb-[16px] md:px-[22px] md:pb-6 lg:px-[19px] lg:pb-5">
        {chips.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {chips.map((c) => (
            <button
              key={c}
              type="button"
              disabled={busy}
              onClick={() => {
                setUsed((u) => [...u, c]);
                void ask(c);
              }}
              className="shrink-0 rounded-full bg-white/8 px-3 py-2 font-body text-[12px] whitespace-nowrap text-white md:text-[14px] lg:text-[12px] transition-colors hover:bg-white/14 disabled:opacity-50"
            >
              {c}
            </button>
          ))}
        </div>
        )}
        <form onSubmit={submit} className="flex h-12 items-center md:h-14 lg:h-12 gap-2 rounded-full border border-white/8 bg-white/8 pr-1.5 pl-5">
          <label htmlFor="ai-live-input" className="sr-only">
            {t.label}
          </label>
          <input
            id="ai-live-input"
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={1500}
            autoComplete="off"
            placeholder={t.placeholder}
            className="min-w-0 flex-1 bg-transparent font-body text-[16px] text-white outline-none placeholder:text-white/40 lg:text-[14px]"
          />
          <button
            type="submit"
            disabled={busy || !draft.trim()}
            aria-label={t.send}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-lime transition-opacity disabled:opacity-50"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5" stroke="#0a0a0a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
