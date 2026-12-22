"use client";

import type { AgentConfig } from "@/server/agent/types";
import { Field, Input, Segmented, Textarea, cx } from "./kit";

const PRESETS = ["#AEEE05", "#FF5C39", "#2F6BFF", "#111111", "#E94E8B", "#13A36E", "#8B5CF6", "#F5B700"];

const KNOWLEDGE_HINT =
  "Пишіть простими словами все, що питають клієнти: послуги і ціни, терміни, доставка, оплата, адреса і графік, гарантії, часті питання. Асистент відповідає тільки з цього тексту — чого тут немає, він не вигадує, а пропонує залишити контакт.";

const KNOWLEDGE_TEMPLATE = `Хто ми: …
Послуги і ціни:
- … — від … грн
Терміни: …
Доставка / запис: …
Оплата: …
Адреса і графік: …
Гарантія: …
Часті питання:
- Питання? — Відповідь.`;

const lines = (s: string) =>
  s
    .split(/\n/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 4);

/** Look, voice and knowledge of one assistant, with a live preview of the chat */
export function AssistantForm({ value, onChange, businessName }: { value: AgentConfig; onChange: (v: AgentConfig) => void; businessName: string }) {
  const set = <K extends keyof AgentConfig>(k: K, v: AgentConfig[K]) => onChange({ ...value, [k]: v });
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4">
        <div className="grid grid-cols-[1fr_96px] gap-3">
          <Field label="Ім'я асистента" hint="Видно в шапці чату">
            <Input value={value.assistantName} maxLength={60} onChange={(e) => set("assistantName", e.target.value)} placeholder="Оля · Dental Studio" />
          </Field>
          <Field label="Аватар" hint="1–2 літери">
            <Input value={value.avatar} maxLength={2} onChange={(e) => set("avatar", e.target.value)} className="text-center font-semibold" />
          </Field>
        </div>

        <Field label="Колір">
          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((c) => (
              <button key={c} type="button" aria-label={`Колір ${c}`} onClick={() => set("color", c)} className={cx("size-9 rounded-full ring-offset-2 transition", value.color.toUpperCase() === c && "ring-2 ring-[#111]")} style={{ background: c }} />
            ))}
            <input type="color" aria-label="Свій колір" value={value.color} onChange={(e) => set("color", e.target.value.toUpperCase())} className="h-9 w-12 cursor-pointer rounded-[10px] border border-[#E4E4E0] bg-white p-1" />
          </div>
        </Field>

        <Field label="Тон спілкування">
          <Segmented
            value={value.tone}
            onChange={(v) => set("tone", v)}
            options={[
              ["friendly", "Дружній"],
              ["business", "Діловий"],
              ["fun", "З гумором"],
            ]}
          />
        </Field>

        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Привітання (UA)">
            <Textarea value={value.greeting.uk} maxLength={400} onChange={(e) => set("greeting", { ...value.greeting, uk: e.target.value })} />
          </Field>
          <Field label="Привітання (EN)">
            <Textarea value={value.greeting.en} maxLength={400} onChange={(e) => set("greeting", { ...value.greeting, en: e.target.value })} />
          </Field>
          <Field label="Швидкі питання (UA)" hint="Кожне з нового рядка, до 4">
            <Textarea value={value.chips.uk.join("\n")} onChange={(e) => set("chips", { ...value.chips, uk: lines(e.target.value) })} className="min-h-20" />
          </Field>
          <Field label="Швидкі питання (EN)" hint="Кожне з нового рядка, до 4">
            <Textarea value={value.chips.en.join("\n")} onChange={(e) => set("chips", { ...value.chips, en: lines(e.target.value) })} className="min-h-20" />
          </Field>
        </div>

        <Field
          label="База знань"
          hint={
            <>
              {KNOWLEDGE_HINT}{" "}
              {!value.knowledge.trim() && (
                <button type="button" className="font-semibold text-[#111] underline" onClick={() => set("knowledge", KNOWLEDGE_TEMPLATE)}>
                  Вставити шаблон
                </button>
              )}
            </>
          }
        >
          <Textarea value={value.knowledge} maxLength={40000} onChange={(e) => set("knowledge", e.target.value)} className="min-h-64 font-mono text-[14px]" />
        </Field>
        <Field label="Правила" hint="Що пропонувати, про що не говорити. Наприклад: «Знижок не обіцяй», «На запис пропонуй найближчий вільний день».">
          <Textarea value={value.rules} maxLength={4000} onChange={(e) => set("rules", e.target.value)} />
        </Field>

        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Кнопка чату">
            <Segmented
              value={value.position}
              onChange={(v) => set("position", v)}
              options={[
                ["right", "Праворуч"],
                ["left", "Ліворуч"],
              ]}
            />
          </Field>
          <Field label="Привітання само через, сек" hint="0 — не показувати">
            <Input type="number" min={0} max={120} value={value.autoOpenSec} onChange={(e) => set("autoOpenSec", Math.max(0, Math.min(120, Number(e.target.value) || 0)))} />
          </Field>
        </div>
      </div>
      <Preview c={value} businessName={businessName} />
    </div>
  );
}

const ink = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150 ? "#000" : "#fff";
};

/** How the chat looks on the client's site */
export function Preview({ c, businessName }: { c: AgentConfig; businessName: string }) {
  const fg = ink(c.color);
  return (
    <div className="lg:sticky lg:top-4 lg:self-start">
      <p className="mb-2 text-[12px] font-semibold tracking-[0.06em] text-[#8A8A86] uppercase">Так бачить клієнт</p>
      <div className="overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d0d] text-white shadow-[0_20px_50px_rgba(0,0,0,0.25)]">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-bold" style={{ background: c.color, color: fg }}>
            {c.avatar || "AI"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-bold">{c.assistantName || businessName}</p>
            <p className="text-[11.5px]" style={{ color: c.color }}>
              ● онлайн 24/7
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 px-3.5 py-3.5">
          <p className="max-w-[88%] rounded-[18px] rounded-bl-[6px] bg-[#1f1f1f] px-3.5 py-2.5 text-[13px] leading-[1.45]">{c.greeting.uk}</p>
          <p className="max-w-[80%] self-end rounded-[18px] rounded-br-[6px] px-3.5 py-2.5 text-[13px] leading-[1.45]" style={{ background: c.color, color: fg }}>
            {c.chips.uk[0] || "Скільки коштує?"}
          </p>
          <p className="max-w-[88%] rounded-[18px] rounded-bl-[6px] bg-[#1f1f1f] px-3.5 py-2.5 text-[13px] leading-[1.45] text-white/80">…</p>
        </div>
        <div className="flex flex-wrap gap-1.5 px-3.5 pb-3">
          {c.chips.uk.slice(0, 3).map((x) => (
            <span key={x} className="rounded-full border border-white/25 px-3 py-1.5 text-[11.5px]">
              {x}
            </span>
          ))}
        </div>
        <div className="flex gap-2 border-t border-white/10 px-3 py-2.5">
          <span className="flex-1 rounded-full bg-[#1f1f1f] px-4 py-2.5 text-[12.5px] text-white/40">Напишіть питання…</span>
          <span className="grid size-10 place-items-center rounded-full" style={{ background: c.color, color: fg }}>
            ↑
          </span>
        </div>
      </div>
      <div className={cx("mt-3 flex", c.position === "left" ? "justify-start" : "justify-end")}>
        <span className="grid size-14 place-items-center rounded-full text-[22px] shadow-[0_10px_30px_rgba(0,0,0,0.25)]" style={{ background: c.color, color: fg }}>
          💬
        </span>
      </div>
    </div>
  );
}
