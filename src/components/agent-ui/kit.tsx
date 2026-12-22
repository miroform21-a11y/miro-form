"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import type { AccessState } from "@/agent/plans";

/** Small UI kit of the owner HQ (/admin/agent) and the client cabinet (/cabinet): light, calm, one accent. */

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const money = (n: number) => `${Math.round(n).toLocaleString("uk-UA")} ₴`;
export const num = (n: number) => Math.round(n).toLocaleString("uk-UA");

const KYIV = { timeZone: "Europe/Kyiv" } as const;
export const fmtDay = (iso: string | null) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString("uk-UA", { ...KYIV, day: "numeric", month: "short", year: "numeric" }) : "—");
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("uk-UA", { ...KYIV, hour: "2-digit", minute: "2-digit" });
export const fmtWhen = (iso: string) => {
  const d = new Date(iso);
  const today = new Date().toLocaleDateString("uk-UA", KYIV);
  return d.toLocaleDateString("uk-UA", KYIV) === today ? fmtTime(iso) : `${d.toLocaleDateString("uk-UA", { ...KYIV, day: "numeric", month: "short" })}, ${fmtTime(iso)}`;
};

export function Btn({ kind = "primary", className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "soft" | "ghost" | "danger" | "lime" }) {
  return (
    <button
      type="button"
      {...p}
      className={cx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] px-4 text-[14px] font-semibold transition disabled:cursor-default disabled:opacity-45",
        kind === "primary" && "bg-[#111] text-white hover:bg-[#2a2a2a]",
        kind === "lime" && "bg-lime text-[#111] hover:brightness-95",
        kind === "soft" && "bg-[#F1F1EE] text-[#111] hover:bg-[#E8E8E4]",
        kind === "ghost" && "text-[#3A3A38] hover:bg-[#F1F1EE]",
        kind === "danger" && "bg-[#FDECEA] text-[#B3261E] hover:bg-[#FAD9D5]",
        className,
      )}
    />
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-[13px] font-semibold text-[#3A3A38]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[12px] leading-[1.4] text-[#8A8A86]">{hint}</span>}
    </label>
  );
}

const control = "w-full rounded-[12px] border border-[#E4E4E0] bg-white px-3.5 text-[16px] text-[#111] outline-none transition placeholder:text-[#B4B4AF] focus:border-[#111]";
export const Input = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx(control, "h-12", className)} />;
export const Textarea = ({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cx(control, "min-h-24 py-3 leading-[1.45]", className)} />;
export const Select = ({ className, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cx(control, "h-12", className)} />;

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-[14px] bg-[#F1F1EE] p-1">
      {options.map(([v, l]) => (
        <button key={v} type="button" onClick={() => onChange(v)} className={cx("min-h-10 flex-1 rounded-[11px] px-3 text-[13px] font-semibold whitespace-nowrap transition", value === v ? "bg-white text-[#111] shadow-[0_1px_3px_rgba(0,0,0,0.1)]" : "text-[#6B6B67] hover:text-[#111]")}>
          {l}
        </button>
      ))}
    </div>
  );
}

export function Card({ children, className, title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) {
  return (
    <section className={cx("rounded-[20px] bg-white p-4 shadow-[0_0_0_1px_#EBEBE7] md:p-5", className)}>
      {(title || action) && (
        <div className="mb-3 flex items-center gap-3">
          {title && <h2 className="text-[13px] font-semibold tracking-[0.06em] text-[#8A8A86] uppercase">{title}</h2>}
          {action && <div className="ml-auto">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Kpi({ label, value, sub, tone = "plain" }: { label: string; value: string; sub?: string; tone?: "plain" | "money" | "warn" | "dark" | "bad" }) {
  return (
    <div className={cx("min-w-0 rounded-[18px] p-4 shadow-[0_0_0_1px_#EBEBE7]", tone === "dark" ? "bg-[#111] text-white shadow-none" : "bg-white")}>
      <p className={cx("text-[12.5px] leading-[1.3] font-medium", tone === "dark" ? "text-white/60" : "text-[#8A8A86]")}>{label}</p>
      <p
        className={cx(
          "mt-1.5 truncate text-[24px] leading-none font-semibold tracking-[-0.02em] tabular-nums",
          tone === "money" && "text-[#1E7B34]",
          tone === "warn" && "text-[#B86E00]",
          tone === "bad" && "text-[#B3261E]",
          tone === "dark" && "text-lime",
        )}
      >
        {value}
      </p>
      {sub && <p className={cx("mt-1.5 text-[12px] leading-[1.35]", tone === "dark" ? "text-white/50" : "text-[#8A8A86]")}>{sub}</p>}
    </div>
  );
}

const STATE_TONE: Record<AccessState, string> = {
  internal: "bg-[#111] text-lime",
  trial: "bg-[#EAF2FF] text-[#1F5FD1]",
  "trial-ended": "bg-[#FDECEA] text-[#B3261E]",
  active: "bg-[#E7F6EA] text-[#1E7B34]",
  soon: "bg-[#FFF3DC] text-[#B86E00]",
  grace: "bg-[#FFE7D6] text-[#B4470B]",
  overdue: "bg-[#FDECEA] text-[#B3261E]",
  blocked: "bg-[#EDEDEA] text-[#6B6B67]",
};

export function StateBadge({ state, label }: { state: AccessState; label: string }) {
  return <span className={cx("inline-flex h-7 shrink-0 items-center rounded-full px-2.5 text-[12px] font-semibold whitespace-nowrap", STATE_TONE[state])}>{label}</span>;
}

/** Chats used of the monthly limit */
export function Meter({ used, limit }: { used: number; limit: number }) {
  if (limit < 0) return <p className="text-[12px] text-[#8A8A86]">{num(used)} чатів · без ліміту</p>;
  const p = limit ? Math.min(100, (used / limit) * 100) : 100;
  return (
    <div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[#EFEFEB]">
        <div className={cx("h-full rounded-full", p >= 100 ? "bg-[#E3241B]" : p >= 80 ? "bg-[#E89B00]" : "bg-[#111]")} style={{ width: `${p}%` }} />
      </div>
      <p className="mt-1 text-[12px] text-[#8A8A86] tabular-nums">
        {num(used)} з {num(limit)} чатів
      </p>
    </div>
  );
}

/** Bars of chats per day, leads in lime on top */
export function Bars({ data }: { data: { day: string; chats: number; leads: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.chats));
  return (
    <div>
      <div className="flex h-[120px] items-end gap-[3px]" role="img" aria-label="Чати по днях">
        {data.map((d) => (
          <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end" title={`${fmtDay(d.day)}: ${d.chats} чатів, ${d.leads} заявок`}>
            <div className="w-full rounded-t-[4px] bg-[#111]" style={{ height: `${(d.chats / max) * 100}%`, minHeight: d.chats ? 3 : 1, opacity: d.chats ? 1 : 0.12 }}>
              {d.leads > 0 && <div className="w-full rounded-t-[4px] bg-lime" style={{ height: `${(d.leads / Math.max(1, d.chats)) * 100}%`, minHeight: 3 }} />}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-[#8A8A86]">
        <span>{fmtDay(data[0]?.day ?? null)}</span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <i className="size-2 rounded-full bg-[#111]" /> чати
          </span>
          <span className="flex items-center gap-1">
            <i className="size-2 rounded-full bg-lime" /> заявки
          </span>
        </span>
        <span>сьогодні</span>
      </div>
    </div>
  );
}

/** Right-side sheet (bottom sheet on phones) */
export function Sheet({ title, onClose, children, footer, wide }: { title: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" className={cx("flex h-full w-full flex-col bg-[#F6F6F4] shadow-2xl outline-none", wide ? "max-w-[760px]" : "max-w-[560px]")}>
        <header className="flex items-center gap-3 border-b border-[#EBEBE7] bg-white px-4 py-3 md:px-6">
          <div className="min-w-0 flex-1 text-[17px] font-semibold">{title}</div>
          <button type="button" onClick={onClose} aria-label="Закрити" className="grid size-10 place-items-center rounded-full text-[20px] text-[#6B6B67] hover:bg-[#F1F1EE]">
            ×
          </button>
        </header>
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 md:px-6 md:py-5">{children}</div>
        {footer && <footer className="flex flex-wrap items-center gap-2 border-t border-[#EBEBE7] bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] md:px-6">{footer}</footer>}
      </div>
    </div>
  );
}

/** One conversation as chat bubbles */
export function Transcript({ messages, color = "#AEEE05" }: { messages: { role: "user" | "assistant"; content: string; createdAt: string }[]; color?: string }) {
  if (!messages.length) return <p className="py-6 text-center text-[13px] text-[#8A8A86]">Повідомлень немає.</p>;
  return (
    <div className="flex flex-col gap-2 rounded-[20px] bg-[#0d0d0d] p-3 md:p-4">
      {messages.map((m, i) => (
        <div key={i} className={cx("max-w-[86%] rounded-[18px] px-3.5 py-2.5 text-[14px] leading-[1.45] whitespace-pre-wrap", m.role === "user" ? "self-end rounded-br-[6px] text-[#111]" : "self-start rounded-bl-[6px] bg-[#1f1f1f] text-white")} style={m.role === "user" ? { background: color } : undefined}>
          {m.content.replace(/\*\*/g, "")}
          <span className={cx("mt-1 block text-right text-[10.5px]", m.role === "user" ? "text-black/45" : "text-white/40")}>{fmtTime(m.createdAt)}</span>
        </div>
      ))}
    </div>
  );
}

export function CopyBox({ value, label = "Скопіювати" }: { value: string; label?: string }) {
  return (
    <div className="flex items-stretch gap-2">
      <code className="min-w-0 flex-1 overflow-x-auto rounded-[12px] bg-[#111] px-3.5 py-3 font-mono text-[12.5px] leading-[1.5] whitespace-pre text-lime">{value}</code>
      <Btn kind="soft" className="shrink-0" onClick={() => navigator.clipboard?.writeText(value)}>
        {label}
      </Btn>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-[18px] bg-white px-4 py-10 text-center text-[14px] text-[#8A8A86] shadow-[0_0_0_1px_#EBEBE7]">{children}</p>;
}
