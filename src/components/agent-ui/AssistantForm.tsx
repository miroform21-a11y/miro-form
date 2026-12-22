"use client";

import { useRef, useState } from "react";
import { ARTS, LAUNCHERS, THEMES, type AgentConfig } from "@/server/agent/types";
import { Field, Input, Segmented, Textarea, cx } from "./kit";

/** A picked image → a small square webp/png data URL (fits in the settings, no file storage needed) */
async function toLogo(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => bad(new Error("bad image"));
      i.src = url;
    });
    const size = 160;
    const cv = document.createElement("canvas");
    cv.width = cv.height = size;
    const ctx = cv.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    // cover: fill the square, crop the longer side
    const k = Math.max(size / img.width, size / img.height);
    const w = img.width * k, h = img.height * k;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    let out = cv.toDataURL("image/webp", 0.86);
    if (!out.startsWith("data:image/webp")) out = cv.toDataURL("image/png");
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Logo picker: upload, preview, remove */
function LogoField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState("");
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-[18px] bg-[#0a0a0a] text-[11px] text-white/40 ring-1 ring-[#E4E4E0]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={value} alt="" className="size-full object-cover" /> : "лого"}
      </span>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => ref.current?.click()} className="rounded-full bg-[#111] px-4 py-2 text-[13px] font-semibold text-white">
          {value ? "Замінити" : "Завантажити логотип"}
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")} className="rounded-full bg-[#EFEFEB] px-4 py-2 text-[13px] font-semibold text-[#111]">
            Прибрати
          </button>
        )}
        {err && <p className="w-full text-[12px] text-[#D92D20]">{err}</p>}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setErr("");
          try {
            const logo = await toLogo(f);
            if (logo.length > 80_000) throw new Error("big");
            onChange(logo);
          } catch {
            setErr("Не вдалося прочитати картинку. Спробуйте PNG або JPG.");
          }
        }}
      />
    </div>
  );
}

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

        <div className="space-y-4 rounded-[20px] p-4 ring-1 ring-[#EBEBE7]">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[#8A8A86] uppercase">Вигляд на сайті</p>
          <Field label="Вікно чату">
            <Segmented value={value.theme} onChange={(v) => set("theme", v)} options={THEMES.map((t) => [t.id, t.label] as [typeof t.id, string])} />
          </Field>
          <Field label="Кнопка">
            <Segmented value={value.launcher} onChange={(v) => set("launcher", v)} options={LAUNCHERS.map((t) => [t.id, t.label] as [typeof t.id, string])} />
          </Field>
          {value.launcher !== "classic" && (
            <Field label="Всередині кнопки">
              <Segmented value={value.art} onChange={(v) => set("art", v)} options={ARTS.map((t) => [t.id, t.label] as [typeof t.id, string])} />
            </Field>
          )}
          <Field label="Логотип" hint="Квадратний або круглий. Буде в кнопці (якщо обрано «Ваш логотип») і в шапці чату.">
            <LogoField value={value.logo} onChange={(v) => onChange({ ...value, logo: v, art: v ? "logo" : value.art === "logo" ? "glow" : value.art })} />
          </Field>
        </div>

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

const AURORA =
  "radial-gradient(260px 220px at 92% -4%,rgba(47,107,255,.62),transparent 70%),radial-gradient(240px 200px at -8% 92%,rgba(174,238,5,.26),transparent 70%),radial-gradient(220px 180px at 108% 62%,rgba(122,60,255,.32),transparent 70%),#07080C";

/** The launcher blob (Figma 7.5): still shape, glow with «AI» / turning liquid metal / logo / letters, white online dot */
export function BlobPreview({ c, size }: { c: AgentConfig; size: number }) {
  const art = c.art === "logo" && c.logo ? "logo" : c.art === "letters" || c.art === "liquid" ? c.art : "glow";
  return (
    <span className="relative block shrink-0" style={{ width: size, height: size }}>
      <span className="absolute inset-0 overflow-hidden bg-[#0a0a0a]" style={{ borderRadius: "50% 34% 50% 34%" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {art === "glow" && <img src="/agent/glow.webp" alt="" className="absolute inset-0 size-full object-cover" />}
        {art === "glow" && (
          <span className="absolute inset-0 grid place-items-center font-display font-bold text-white" style={{ fontSize: Math.round(size * 0.3) }}>
            AI
          </span>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {art === "logo" && <img src={c.logo} alt="" className="absolute inset-0 size-full object-cover" />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {art === "liquid" && <img src="/agent/liquid.webp" alt="" className="mf-spin absolute top-[-25%] left-[-25%] h-[150%] w-[150%] max-w-none object-cover" />}
        {art === "letters" && (
          <span className="absolute inset-0 grid place-items-center text-[15px] font-bold" style={{ background: c.color, color: ink(c.color) }}>
            {c.avatar || "AI"}
          </span>
        )}
        <span className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ boxShadow: `inset 0 0 0 2px ${c.color}` }} />
      </span>
      <span className="absolute -top-px -right-px size-3.5 rounded-full bg-white shadow-[0_0_0_2.5px_#0a0a0a]">
        <span className="absolute inset-[3.5px] rounded-full" style={{ background: c.color }} />
      </span>
    </span>
  );
}

const ANIM = `.mf-spin{animation:mfspin 14s linear infinite}
@keyframes mfspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.mf-spin{animation:none}}`;

/** How the chat looks on the client's site */
export function Preview({ c, businessName }: { c: AgentConfig; businessName: string }) {
  const fg = ink(c.color);
  const aurora = c.theme === "aurora";
  const bot = aurora ? "bg-white/9" : "bg-[#1f1f1f]";
  return (
    <div className="lg:sticky lg:top-4 lg:self-start">
      <style>{ANIM}</style>
      <p className="mb-2 text-[12px] font-semibold tracking-[0.06em] text-[#8A8A86] uppercase">Так бачить клієнт</p>
      <div className="overflow-hidden rounded-[24px] border border-white/10 text-white shadow-[0_20px_50px_rgba(0,0,0,0.25)]" style={{ background: aurora ? AURORA : "#0d0d0d" }}>
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          {c.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.logo} alt="" className="size-10 shrink-0 rounded-full bg-[#0a0a0a] object-cover" />
          ) : (
            <span className="grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-bold" style={{ background: c.color, color: fg }}>
              {c.avatar || "AI"}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-[14px] font-bold">{c.assistantName || businessName}</p>
            <p className="text-[11.5px]" style={{ color: c.color }}>
              ● онлайн 24/7
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 px-3.5 py-3.5">
          <p className={cx("max-w-[88%] rounded-[18px] rounded-bl-[6px] px-3.5 py-2.5 text-[13px] leading-[1.45]", bot)}>
            {c.greeting.uk}
            <span className="float-right mt-1.5 ml-3 text-[10px] opacity-50">11:24</span>
          </p>
          <p className="max-w-[80%] self-end rounded-[18px] rounded-br-[6px] px-3.5 py-2.5 text-[13px] leading-[1.45]" style={aurora ? { background: "#fff", color: "#0a0a0a" } : { background: c.color, color: fg }}>
            {c.chips.uk[0] || "Скільки коштує?"}
            <span className="float-right mt-1.5 ml-3 text-[10px] opacity-50">11:24</span>
          </p>
          <p className={cx("max-w-[88%] rounded-[18px] rounded-bl-[6px] px-3.5 py-2.5 text-[13px] leading-[1.45] text-white/80", bot)}>…</p>
        </div>
        <div className="flex flex-wrap gap-1.5 px-3.5 pb-3">
          {c.chips.uk.slice(0, 3).map((x) => (
            <span key={x} className={cx("rounded-full px-3 py-1.5 text-[11.5px]", aurora ? "bg-white/8" : "border border-white/25")}>
              {x}
            </span>
          ))}
        </div>
        <div className="flex gap-2 border-t border-white/10 px-3 py-2.5">
          <span className={cx("flex-1 rounded-full px-4 py-2.5 text-[12.5px] text-white/40", aurora ? "bg-white/8" : "bg-[#1f1f1f]")}>Напишіть питання…</span>
          <span className="grid size-10 place-items-center rounded-full" style={{ background: c.color, color: fg }}>
            ↑
          </span>
        </div>
      </div>
      <div className={cx("mt-3 flex", c.position === "left" ? "justify-start" : "justify-end")}>
        {c.launcher === "pill" ? (
          <span className="flex items-center gap-3 rounded-full border border-white/14 bg-[#0a0a0a] py-[7px] pr-5 pl-[7px] text-white shadow-[0_14px_40px_rgba(0,0,0,0.3)]">
            <BlobPreview c={c} size={44} />
            <span className="flex flex-col gap-0.5">
              <b className="font-display text-[14px] leading-tight font-medium">Спитати AI</b>
              <small className="text-[11px] opacity-55">онлайн · відповім за 3 с</small>
            </span>
          </span>
        ) : c.launcher === "blob" ? (
          <span className="drop-shadow-[0_10px_22px_rgba(0,0,0,0.35)]">
            <BlobPreview c={c} size={58} />
          </span>
        ) : (
          <span className="grid size-14 place-items-center rounded-full text-[22px] shadow-[0_10px_30px_rgba(0,0,0,0.25)]" style={{ background: c.color, color: fg }}>
            💬
          </span>
        )}
      </div>
    </div>
  );
}
