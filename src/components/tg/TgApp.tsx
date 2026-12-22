"use client";

import { useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PLANS, PLAN_IDS, kyivDay, type PlanId } from "@/agent/plans";
import type { HqData } from "@/server/agent/hq-data";
import type { AgentClient, Conversation, Message } from "@/server/agent/types";
import type { ClientMonth } from "@/server/agent/summary";
import { issueKey, loadConversation, recordPayment, saveClient, searchConversations, setBlocked, setTrial, type ActionResult } from "@/app/admin/agent/actions";
import { stateText } from "@/components/agent-ui/conversations";

/** The owner HQ mini app in Telegram (Figma «MIROFORM HQ · mini app», board 547:14) */

type Tab = "home" | "projects" | "ai" | "pay" | "me";
type Row = { client: AgentClient; month: ClientMonth };
type Layer = { kind: "client"; id: string } | { kind: "conv"; id: string } | { kind: "new" };

type TgBack = { show: () => void; hide: () => void; onClick: (f: () => void) => void; offClick: (f: () => void) => void };
type TgWeb = { BackButton?: TgBack; HapticFeedback?: { impactOccurred: (s: string) => void }; initDataUnsafe?: { user?: { first_name?: string; username?: string; photo_url?: string } }; openTelegramLink?: (u: string) => void; openLink?: (u: string) => void; ready?: () => void; expand?: () => void };
const tg = () => (typeof window === "undefined" ? undefined : (window as unknown as { Telegram?: { WebApp?: TgWeb } }).Telegram?.WebApp);
const tap = () => tg()?.HapticFeedback?.impactOccurred("light");

const uah = (n: number) => `${Math.round(n).toLocaleString("uk-UA")} ₴`;
const KYIV = { timeZone: "Europe/Kyiv" } as const;
const day = (iso: string | null) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString("uk-UA", { ...KYIV, day: "numeric", month: "short" }) : "—");
const when = (iso: string) => new Date(iso).toLocaleString("uk-UA", { ...KYIV, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const MONTHS = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
const MON_S = ["січ", "лют", "бер", "кві", "тра", "чер", "лип", "сер", "вер", "жов", "лис", "гру"];
const BAD = new Set(["grace", "overdue", "trial-ended", "blocked"]);
const WAIT = new Set(["soon", "grace", "overdue", "trial-ended"]);

/* ---------- small pieces ---------- */

const Pixel = ({ children, className }: { children: ReactNode; className?: string }) => <p className={cx("font-pixel text-[9px] leading-[1.6] tracking-[0.04em] uppercase", className)}>{children}</p>;

function Panel({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  const C = onClick ? "button" : "div";
  return (
    <C type={onClick ? "button" : undefined} onClick={onClick} className={cx("block w-full rounded-[26px] bg-[#161618] p-4 text-left", onClick && "active:scale-[0.99] transition", className)}>
      {children}
    </C>
  );
}

function Badge({ state, text }: { state: string; text: string }) {
  const tone = BAD.has(state) ? "bg-[#FF5A47]/15 text-[#FF8A7A]" : state === "soon" ? "bg-[#FFB547]/15 text-[#FFC877]" : state === "trial" ? "bg-white/10 text-white/80" : "bg-lime/15 text-lime";
  return <span className={cx("inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[12px] font-semibold whitespace-nowrap", tone)}>{text}</span>;
}

function Meter({ used, limit }: { used: number; limit: number }) {
  const p = limit > 0 ? Math.min(1, used / limit) : 0;
  return (
    <div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className={cx("h-full rounded-full", p >= 0.9 ? "bg-[#FF8A7A]" : "bg-lime")} style={{ width: `${Math.max(p * 100, used ? 3 : 0)}%` }} />
      </div>
      <p className="mt-1.5 text-[12px] text-white/45">
        {used} з {limit} чатів
      </p>
    </div>
  );
}

function Chips<T extends string | number>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-1 rounded-full bg-[#1E1F21] p-1">
      {options.map(([v, l]) => (
        <button key={String(v)} type="button" onClick={() => (tap(), onChange(v))} className={cx("h-9 flex-1 rounded-full px-3 text-[14px] font-semibold whitespace-nowrap transition", v === value ? "bg-white text-[#111]" : "text-white/55")}>
          {l}
        </button>
      ))}
    </div>
  );
}

function Btn({ children, onClick, kind = "soft", disabled, className }: { children: ReactNode; onClick?: () => void; kind?: "lime" | "soft" | "white" | "bad"; disabled?: boolean; className?: string }) {
  const tone = kind === "lime" ? "bg-lime text-[#111]" : kind === "white" ? "bg-white text-[#111]" : kind === "bad" ? "bg-[#FF5A47]/15 text-[#FF8A7A]" : "bg-white/8 text-white";
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={cx("inline-flex h-12 items-center justify-center rounded-full px-5 text-[15px] font-semibold transition active:scale-[0.98] disabled:opacity-40", tone, className)}>
      {children}
    </button>
  );
}

const Mini = ({ label, value, accent }: { label: string; value: string; accent?: boolean }) => (
  <div className="min-w-0 flex-1 rounded-[20px] bg-[#161618] px-3.5 py-3">
    <p className="text-[12px] text-white/45">{label}</p>
    <p className={cx("mt-1 truncate font-display text-[19px] font-semibold", accent && "text-lime")}>{value}</p>
  </div>
);

function ProjectMark({ kind }: { kind: "shchuka" | "ai" }) {
  return kind === "ai" ? (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-lime font-display text-[15px] font-bold text-[#111]">AI</span>
  ) : (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#FF7A2F] font-display text-[18px] font-bold text-[#111]">Щ</span>
  );
}

/* ---------- nav icons (exported from the Figma nav, 24×24) ---------- */

const I = {
  home: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M4 10.2L12 4L20 10.2V19C20 19.55 19.55 20 19 20H5C4.45 20 4 19.55 4 19V10.2Z" fill="currentColor" />
      <path d="M9.5 15.2C10.9 16.3 13.1 16.3 14.5 15.2" stroke="#1E1F21" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  grid: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="4" width="7" height="7" rx="2" />
      <rect x="13" y="4" width="7" height="7" rx="2" />
      <rect x="4" y="13" width="7" height="7" rx="2" />
      <circle cx="16.5" cy="16.5" r="3.5" />
    </svg>
  ),
  card: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <path d="M6 5.5H18C19.4 5.5 20.5 6.6 20.5 8V16C20.5 17.4 19.4 18.5 18 18.5H6C4.6 18.5 3.5 17.4 3.5 16V8C3.5 6.6 4.6 5.5 6 5.5Z" />
      <path d="M3.5 10H20.5M7.5 14.5H11.5" />
    </svg>
  ),
  person: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M5 20C5.8 16.4 8.6 14.5 12 14.5C15.4 14.5 18.2 16.4 19 20" />
    </svg>
  ),
  plus: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M11 3V19M3 11H19" />
    </svg>
  ),
};

function Nav({ tab, onTab, onPlus }: { tab: Tab; onTab: (t: Tab) => void; onPlus: () => void }) {
  const item = (t: Tab, icon: ReactNode, label: string) => (
    <button key={t} type="button" aria-label={label} aria-current={tab === t ? "page" : undefined} onClick={() => (tap(), onTab(t))} className={cx("flex h-[50px] w-[50px] items-center justify-center rounded-full transition", tab === t ? "bg-white text-[#111]" : "text-[#9A9A9E]")}>
      {icon}
    </button>
  );
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-[max(env(safe-area-inset-bottom),16px)]">
      <div className="pointer-events-auto flex w-[348px] items-center gap-2">
        <div className="flex h-16 flex-1 items-center justify-between rounded-full bg-[#1E1F21] px-[6px] shadow-[0_10px_30px_rgba(0,0,0,.45)]">
          {item("home", I.home, "Огляд")}
          {item("projects", I.grid, "Проєкти")}
          <button type="button" aria-label="AI-помічник" aria-current={tab === "ai" ? "page" : undefined} onClick={() => (tap(), onTab("ai"))} className={cx("h-[56px] w-[56px] overflow-hidden border-2 transition", tab === "ai" ? "border-lime" : "border-transparent")} style={{ borderRadius: "50% 34% 50% 34%" }}>
            <img src="/agent/glow.webp" alt="" width={56} height={56} className="h-full w-full object-cover" />
          </button>
          {item("pay", I.card, "Оплати")}
          {item("me", I.person, "Профіль")}
        </div>
        <button type="button" aria-label="Новий клієнт" onClick={() => (tap(), onPlus())} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-lime text-[#111] shadow-[0_10px_30px_rgba(0,0,0,.45)] active:scale-95">
          {I.plus}
        </button>
      </div>
    </nav>
  );
}

/* ---------- full-screen layer with the Telegram back button ---------- */

function Layer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const b = tg()?.BackButton;
    const f = () => close.current();
    b?.show();
    b?.onClick(f);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && f();
    window.addEventListener("keydown", esc);
    return () => {
      b?.offClick(f);
      b?.hide();
      window.removeEventListener("keydown", esc);
    };
  }, []);
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#0B0B0C]" data-lenis-prevent>
      <div className="mx-auto max-w-[480px] px-4 pt-[max(env(safe-area-inset-top),14px)] pb-16">
        <div className="mb-4 flex h-12 items-center gap-3">
          <button type="button" onClick={onClose} aria-label="Назад" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/8 text-[20px]">
            ‹
          </button>
          <h2 className="min-w-0 flex-1 truncate font-display text-[18px] font-semibold">{title}</h2>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- app ---------- */

export function TgApp({ data }: { data: HqData }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("home");
  const [stack, setStack] = useState<Layer[]>([]);
  const [user, setUser] = useState<{ first_name?: string; username?: string; photo_url?: string }>({});
  const top = stack[stack.length - 1];
  const push = (l: Layer) => setStack((s) => [...s, l]);
  const pop = () => setStack((s) => s.slice(0, -1));

  useEffect(() => {
    const app = tg();
    app?.ready?.();
    app?.expand?.();
    setUser(app?.initDataUnsafe?.user ?? {});
  }, []);

  const rows = useMemo(() => data.clients.filter((r) => !r.client.internal), [data.clients]);
  const names = useMemo(() => new Map(data.clients.map((r) => [r.client.id, r.client.name])), [data.clients]);
  const refresh = () => router.refresh();

  return (
    <>
      <main className="mx-auto max-w-[480px] px-4 pt-[max(env(safe-area-inset-top),18px)] pb-[120px]">
        {tab === "home" && <Home data={data} rows={rows} name={user.first_name || "Максим"} onOpen={(id) => push({ kind: "client", id })} onTab={setTab} />}
        {tab === "projects" && <Projects data={data} rows={rows} names={names} onClient={(id) => push({ kind: "client", id })} onConv={(id) => push({ kind: "conv", id })} />}
        {tab === "ai" && <Assistant />}
        {tab === "pay" && <Payments data={data} rows={rows} names={names} onOpen={(id) => push({ kind: "client", id })} />}
        {tab === "me" && <Profile data={data} user={user} />}
      </main>
      <Nav tab={tab} onTab={(t) => (setStack([]), setTab(t))} onPlus={() => push({ kind: "new" })} />
      {top?.kind === "client" && <ClientLayer key={top.id} row={rows.find((r) => r.client.id === top.id)} onClose={pop} onConv={(id) => push({ kind: "conv", id })} onChanged={refresh} />}
      {top?.kind === "conv" && <ConvLayer key={top.id} id={top.id} names={names} onClose={pop} />}
      {top?.kind === "new" && (
        <NewClient
          onClose={pop}
          onCreated={(id) => {
            refresh();
            setStack([{ kind: "client", id }]);
          }}
        />
      )}
    </>
  );
}

/* ---------- 1 · Огляд ---------- */

function useMonthly(payments: HqData["payments"]) {
  return useMemo(() => {
    const [y, m] = kyivDay().split("-").map(Number);
    const out: { key: string; label: string; sum: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(Date.UTC(y, m - 1 - i, 15));
      const key = d.toISOString().slice(0, 7);
      out.push({ key, label: MON_S[d.getUTCMonth()], sum: 0 });
    }
    const idx = new Map(out.map((o, i) => [o.key, i]));
    for (const p of payments) {
      const i = idx.get(p.paidAt.slice(0, 7));
      if (i !== undefined) out[i].sum += p.amountUah;
    }
    return out;
  }, [payments]);
}

function greeting() {
  const h = Number(new Date().toLocaleString("en-GB", { ...KYIV, hour: "2-digit", hour12: false }));
  return h < 5 ? "Доброї ночі" : h < 12 ? "Доброго ранку" : h < 18 ? "Добрий день" : "Добрий вечір";
}

function Home({ data, rows, name, onOpen, onTab }: { data: HqData; rows: Row[]; name: string; onOpen: (id: string) => void; onTab: (t: Tab) => void }) {
  const [mode, setMode] = useState<"month" | "year">("month");
  const monthly = useMonthly(data.payments);
  const t = data.totals;
  const year = monthly.reduce((a, b) => a + b.sum, 0);
  const max = Math.max(1, ...monthly.map((m) => m.sum));
  const prev = monthly[10]?.sum ?? 0;
  const cur = monthly[11]?.sum ?? 0;
  const growth = prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null;
  const waiting = rows.filter((r) => WAIT.has(r.month.state));
  const [, mm] = kyivDay().split("-").map(Number);

  return (
    <div className="space-y-3">
      <header className="flex items-center justify-between gap-3 pt-1 pb-2">
        <div className="min-w-0">
          <p className="text-[14px] text-white/45">{MONTHS[mm - 1]}</p>
          <h1 className="truncate font-display text-[22px] font-semibold">
            {greeting()}, {name}
          </h1>
        </div>
      </header>
      <Chips value={mode} options={[["month", "Місяць"], ["year", "Рік"]]} onChange={setMode} />

      <Panel className="p-5">
        <Pixel className="text-white/50">{mode === "month" ? "Прибуток за місяць" : "Отримано за 12 місяців"}</Pixel>
        <p className="mt-3 font-display text-[38px] leading-none font-semibold tracking-[-0.02em]">{uah(mode === "month" ? t.profit : year)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-white/55">
          {mode === "month" ? (
            <span>
              дохід {uah(t.income)} · AI −{uah(t.costUah)}
            </span>
          ) : (
            <span>оплати всіх клієнтів</span>
          )}
          {mode === "month" && growth !== null && <span className={cx("rounded-full px-2 py-0.5 text-[12px] font-semibold", growth >= 0 ? "bg-lime/15 text-lime" : "bg-[#FF5A47]/15 text-[#FF8A7A]")}>{`${growth >= 0 ? "+" : ""}${growth}% до ${MON_S[(mm + 10) % 12]}`}</span>}
        </div>
        <div className="mt-5 flex h-[92px] items-end gap-[5px]">
          {monthly.map((m, i) => (
            <div key={m.key} className="flex flex-1 flex-col items-center gap-1.5">
              <div className={cx("w-full rounded-[6px]", i === 11 ? "bg-lime" : "bg-white/12")} style={{ height: `${Math.max(4, (m.sum / max) * 72)}px` }} title={uah(m.sum)} />
              <span className="text-[9px] text-white/35">{m.label}</span>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-3">
        <Panel onClick={() => onTab("projects")}>
          <ProjectMark kind="shchuka" />
          <p className="mt-3 font-display text-[15px] font-semibold">Щука</p>
          <p className="mt-0.5 text-[13px] text-white/45">підключимо скоро</p>
        </Panel>
        <Panel onClick={() => onTab("projects")}>
          <ProjectMark kind="ai" />
          <p className="mt-3 font-display text-[15px] font-semibold">AI-асистент</p>
          <p className="mt-0.5 text-[13px] text-white/45">
            {t.clients} клієнт. · {uah(t.income)}
          </p>
        </Panel>
      </div>

      <section className="pt-2">
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="font-display text-[17px] font-semibold">Чекають оплату</h2>
          {waiting.length > 0 && <span className="text-[13px] text-white/45">{waiting.length}</span>}
        </div>
        {waiting.length ? (
          <div className="space-y-2">
            {waiting.map((r) => (
              <ClientLine key={r.client.id} row={r} onClick={() => onOpen(r.client.id)} right={uah(r.month.priceUah)} />
            ))}
          </div>
        ) : (
          <Panel>
            <p className="text-[14px] text-white/50">Усі оплатили вчасно 👌</p>
          </Panel>
        )}
      </section>
    </div>
  );
}

function ClientLine({ row, onClick, right }: { row: Row; onClick: () => void; right?: string }) {
  return (
    <Panel onClick={onClick} className="flex items-center gap-3 py-3">
      <ProjectMark kind="ai" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold">{row.client.name}</p>
        <p className="mt-0.5 truncate text-[13px] text-white/45">{stateText(row.month)}</p>
      </div>
      {right && <span className="font-display text-[15px] font-semibold">{right}</span>}
    </Panel>
  );
}

/* ---------- 3 · Проєкти ---------- */

function Projects({ data, rows, names, onClient, onConv }: { data: HqData; rows: Row[]; names: Map<string, string>; onClient: (id: string) => void; onConv: (id: string) => void }) {
  const [p, setP] = useState<"ai" | "shchuka">("ai");
  const t = data.totals;
  const leads = data.recent.filter((c) => c.lead).slice(0, 6);
  return (
    <div className="space-y-3">
      <h1 className="pt-1 pb-2 font-display text-[22px] font-semibold">Проєкти</h1>
      <Chips value={p} options={[["shchuka", "Щука · 0"], ["ai", `AI-асистент · ${rows.length}`]]} onChange={setP} />
      {p === "shchuka" ? (
        <Panel className="p-5">
          <ProjectMark kind="shchuka" />
          <p className="mt-3 font-display text-[17px] font-semibold">Щука — QR-меню</p>
          <p className="mt-2 text-[14px] leading-[1.5] text-white/55">Заклади, оплати й замовлення Щуки з’являться тут, коли підключимо її базу.</p>
        </Panel>
      ) : (
        <>
          <div className="flex gap-2">
            <Mini label="Чатів" value={String(t.chats)} />
            <Mini label="Заявок" value={String(t.leads)} accent />
            <Mini label="AI ₴" value={uah(t.costUah)} />
          </div>
          {rows.length ? (
            rows.map((r) => (
              <Panel key={r.client.id} onClick={() => onClient(r.client.id)}>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[16px] font-semibold">{r.client.name}</p>
                    <p className="mt-0.5 text-[13px] text-white/45">
                      {PLANS[r.client.plan].name} · {uah(r.month.priceUah)}/міс · {r.month.leads} заявок
                    </p>
                  </div>
                  <Badge state={r.month.state} text={stateText(r.month)} />
                </div>
                <div className="mt-3">
                  <Meter used={r.month.chats} limit={r.month.limit} />
                </div>
              </Panel>
            ))
          ) : (
            <Panel>
              <p className="text-[14px] text-white/50">Клієнтів ще немає. Натисніть «+», щоб додати першого.</p>
            </Panel>
          )}
          {leads.length > 0 && (
            <section className="pt-2">
              <h2 className="mb-2 px-1 font-display text-[17px] font-semibold">Останні заявки</h2>
              <div className="space-y-2">
                {leads.map((c) => (
                  <ConvLine key={c.id} c={c} name={names.get(c.clientId)} onClick={() => onConv(c.id)} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function ConvLine({ c, name, onClick }: { c: Conversation; name?: string; onClick: () => void }) {
  return (
    <Panel onClick={onClick} className="py-3">
      <div className="flex items-center gap-2 text-[12px] text-white/45">
        <span className="truncate">{name ?? "—"}</span>
        <span>·</span>
        <span className="shrink-0">{when(c.startedAt)}</span>
        {c.lead && <span className="ml-auto shrink-0 rounded-full bg-lime px-2 py-0.5 text-[11px] font-bold text-[#111]">заявка</span>}
      </div>
      <p className="mt-1 line-clamp-2 text-[14px] leading-[1.4]">{c.leadData ? `${c.leadData.name} · ${c.leadData.contact}` : c.preview || "Без повідомлень"}</p>
    </Panel>
  );
}

/* ---------- client card ---------- */

function useAct(onChanged: () => void) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const run = (f: () => Promise<ActionResult>, ok: string, after?: (r: ActionResult) => void) =>
    start(async () => {
      const r = await f();
      setMsg(r.ok ? { ok: true, text: ok } : { ok: false, text: r.error });
      if (r.ok) {
        tap();
        onChanged();
        after?.(r);
      }
    });
  return { pending, msg, run };
}

function ClientLayer({ row, onClose, onConv, onChanged }: { row?: Row; onClose: () => void; onConv: (id: string) => void; onChanged: () => void }) {
  const { pending, msg, run } = useAct(onChanged);
  const [months, setMonths] = useState(1);
  const [key, setKey] = useState("");
  const [convs, setConvs] = useState<Conversation[] | null>(null);
  const id = row?.client.id;
  useEffect(() => {
    if (id) searchConversations({ clientId: id }).then(setConvs, () => setConvs([]));
  }, [id]);
  if (!row) return <Layer title="Клієнт" onClose={onClose}><p className="text-white/50">Клієнта не знайдено.</p></Layer>;
  const { client: c, month: m } = row;
  const price = m.priceUah;
  const cabinet = typeof window !== "undefined" ? `${window.location.origin}/cabinet` : "/cabinet";
  const contact = c.owner.telegram.trim().replace(/^@/, "");

  return (
    <Layer title={c.name} onClose={onClose}>
      <div className="space-y-3">
        <Panel className="p-5">
          <div className="flex items-center justify-between gap-2">
            <Pixel className="text-white/50">{PLANS[c.plan].name}</Pixel>
            <Badge state={m.state} text={stateText(m)} />
          </div>
          <p className="mt-3 font-display text-[30px] leading-none font-semibold">{uah(price)}<span className="text-[15px] text-white/45"> / міс</span></p>
          <p className="mt-2 text-[13px] text-white/45">{m.state === "trial" ? `Пробний до ${day(c.trialUntil)}` : `Оплачено до ${day(c.paidUntil)}`}</p>
          <div className="mt-4">
            <Meter used={m.chats} limit={m.limit} />
          </div>
        </Panel>
        <div className="flex gap-2">
          <Mini label="Заявок" value={String(m.leads)} accent />
          <Mini label="AI ₴" value={uah(m.costUah)} />
          <Mini label="Маржа" value={m.marginUah === null ? "—" : uah(m.marginUah)} />
        </div>

        <Panel>
          <p className="font-display text-[15px] font-semibold">Записати оплату</p>
          <div className="mt-3">
            <Chips value={months} options={[[1, "1 міс"], [3, "3"], [6, "6"], [12, "12"]]} onChange={setMonths} />
          </div>
          <Btn kind="lime" className="mt-3 w-full" disabled={pending} onClick={() => run(() => recordPayment(c.id, months, null, "Telegram HQ"), `Оплату ${uah(price * months)} записано`)}>
            Отримано {uah(price * months)}
          </Btn>
        </Panel>

        <div className="grid grid-cols-2 gap-2">
          <Btn disabled={pending} onClick={() => run(() => setTrial(c.id, 7, true), "Пробний +7 днів")}>
            Пробний +7 дн.
          </Btn>
          {m.state === "trial" ? (
            <Btn disabled={pending} onClick={() => run(() => setTrial(c.id, null), "Пробний вимкнено")}>
              Вимкнути пробний
            </Btn>
          ) : (
            <Btn kind={c.status === "blocked" ? "soft" : "bad"} disabled={pending} onClick={() => run(() => setBlocked(c.id, c.status !== "blocked"), c.status === "blocked" ? "Розблоковано" : "Заблоковано")}>
              {c.status === "blocked" ? "Розблокувати" : "Заблокувати"}
            </Btn>
          )}
        </div>
        {m.state === "trial" && (
          <Btn kind={c.status === "blocked" ? "soft" : "bad"} className="w-full" disabled={pending} onClick={() => run(() => setBlocked(c.id, c.status !== "blocked"), c.status === "blocked" ? "Розблоковано" : "Заблоковано")}>
            {c.status === "blocked" ? "Розблокувати" : "Заблокувати"}
          </Btn>
        )}
        {msg && <p className={cx("px-1 text-[14px]", msg.ok ? "text-lime" : "text-[#FF8A7A]")}>{msg.text}</p>}

        <Panel>
          <p className="font-display text-[15px] font-semibold">Кабінет клієнта</p>
          <p className="mt-1 text-[13px] leading-[1.45] text-white/45">{c.hasCabinetKey ? "Ключ видано. Новий ключ вимкне старий." : "Ключ ще не видано."}</p>
          {key ? (
            <KeyBox value={key} cabinet={cabinet} name={c.name} />
          ) : (
            <Btn kind="white" className="mt-3 w-full" disabled={pending} onClick={() => run(() => issueKey(c.id), "Новий ключ готовий", (r) => r.ok && r.key && setKey(r.key))}>
              {c.hasCabinetKey ? "Видати новий ключ" : "Видати ключ"}
            </Btn>
          )}
        </Panel>

        {(c.owner.phone || contact) && (
          <div className="grid grid-cols-2 gap-2">
            {c.owner.phone && <Btn onClick={() => tg()?.openLink?.(`tel:${c.owner.phone.replace(/[^\d+]/g, "")}`) ?? window.open(`tel:${c.owner.phone}`)}>Подзвонити</Btn>}
            {contact && <Btn onClick={() => (tg()?.openTelegramLink ? tg()!.openTelegramLink!(`https://t.me/${contact}`) : window.open(`https://t.me/${contact}`))}>Написати</Btn>}
          </div>
        )}

        <section className="pt-2">
          <h3 className="mb-2 px-1 font-display text-[16px] font-semibold">Розмови</h3>
          {convs === null ? (
            <p className="px-1 text-[14px] text-white/45">Завантажуємо…</p>
          ) : convs.length ? (
            <div className="space-y-2">
              {convs.slice(0, 30).map((cv) => (
                <ConvLine key={cv.id} c={cv} name={c.name} onClick={() => onConv(cv.id)} />
              ))}
            </div>
          ) : (
            <p className="px-1 text-[14px] text-white/45">Розмов ще немає.</p>
          )}
        </section>
      </div>
    </Layer>
  );
}

function KeyBox({ value, cabinet, name }: { value: string; cabinet: string; name: string }) {
  const [copied, setCopied] = useState(false);
  const text = `Кабінет AI-асистента «${name}»: ${cabinet}\nКлюч входу: ${value}`;
  return (
    <div className="mt-3 space-y-2">
      <p className="rounded-[16px] bg-black/40 px-4 py-3 font-mono text-[14px] break-all text-lime select-all">{value}</p>
      <p className="text-[12px] text-white/40">Ключ показується лише один раз.</p>
      <div className="grid grid-cols-2 gap-2">
        <Btn onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true))}>{copied ? "Скопійовано" : "Скопіювати"}</Btn>
        <Btn onClick={() => tg()?.openTelegramLink?.(`https://t.me/share/url?url=${encodeURIComponent(cabinet)}&text=${encodeURIComponent(text)}`)}>Переслати</Btn>
      </div>
    </div>
  );
}

/* ---------- 10 · Розмова з сайту ---------- */

function ConvLayer({ id, names, onClose }: { id: string; names: Map<string, string>; onClose: () => void }) {
  const [d, setD] = useState<{ conversation: Conversation; messages: Message[] } | null | undefined>(undefined);
  useEffect(() => {
    loadConversation(id).then(setD, () => setD(null));
  }, [id]);
  const lead = d?.conversation.leadData;
  const contact = lead?.contact.trim() ?? "";
  const isTg = contact.startsWith("@");
  return (
    <Layer title="Розмова з сайту" onClose={onClose}>
      {d === undefined ? (
        <p className="text-white/45">Завантажуємо…</p>
      ) : d === null ? (
        <p className="text-white/45">Розмову не знайдено.</p>
      ) : (
        <div className="space-y-3">
          <p className="px-1 text-[13px] text-white/45">
            {names.get(d.conversation.clientId) ?? "—"} · {when(d.conversation.startedAt)}
            {d.conversation.page ? ` · ${d.conversation.page}` : ""}
          </p>
          {lead && (
            <div className="rounded-[26px] bg-lime p-5 text-[#111]">
              <Pixel className="opacity-60">Заявка</Pixel>
              <p className="mt-2 font-display text-[18px] font-semibold">{lead.name}</p>
              <p className="mt-0.5 text-[15px] font-semibold">{lead.contact}</p>
              <p className="mt-2 text-[14px] leading-[1.45]">{lead.summary}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {!isTg && (
                  <a href={`tel:${contact.replace(/[^\d+]/g, "")}`} className="flex h-12 items-center justify-center rounded-full bg-[#111] text-[15px] font-semibold text-white">
                    Подзвонити
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const u = isTg ? `https://t.me/${contact.slice(1)}` : `https://t.me/+${contact.replace(/\D/g, "")}`;
                    if (tg()?.openTelegramLink) tg()!.openTelegramLink!(u);
                    else window.open(u);
                  }}
                  className={cx("flex h-12 items-center justify-center rounded-full bg-white/60 text-[15px] font-semibold", isTg && "col-span-2")}
                >
                  Написати
                </button>
              </div>
            </div>
          )}
          <div className="space-y-2">
            {d.messages.map((msg, i) => (
              <div key={i} className={cx("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                <p className={cx("max-w-[85%] rounded-[20px] px-4 py-2.5 text-[15px] leading-[1.45] whitespace-pre-wrap", msg.role === "user" ? "rounded-br-[6px] bg-white text-[#111]" : "rounded-bl-[6px] bg-[#1E1F21]")}>{msg.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layer>
  );
}

/* ---------- 8 · AI-помічник ---------- */

type Turn = { role: "user" | "assistant"; content: string };
const SUGGEST = ["Хто має заплатити цього тижня?", "Скільки я заробив цього місяця?", "Де найбільше витрат на AI?"];

function Assistant() {
  const [turns, setTurns] = useState<Turn[]>([{ role: "assistant", content: "Привіт! Я бачу ваших клієнтів, оплати й заявки. Що підказати?" }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, busy]);

  const send = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    tap();
    const next = [...turns, { role: "user" as const, content: question }];
    setTurns(next);
    setText("");
    setBusy(true);
    try {
      const res = await fetch("/api/tg/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(1) }) });
      const body = (await res.json().catch(() => ({}))) as { answer?: string };
      setTurns([...next, { role: "assistant", content: body.answer || (res.status === 401 ? "Сесія закінчилась. Закрийте і відкрийте застосунок." : "Не вдалося відповісти. Спробуйте ще раз.") }]);
    } catch {
      setTurns([...next, { role: "assistant", content: "Немає зв’язку з сервером." }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100dvh-160px)] flex-col">
      <header className="flex items-center gap-3 pt-1 pb-4">
        <img src="/agent/glow.webp" alt="" width={44} height={44} className="h-11 w-11" style={{ borderRadius: "50% 34% 50% 34%" }} />
        <div>
          <h1 className="font-display text-[20px] font-semibold">AI-помічник</h1>
          <p className="text-[13px] text-white/45">знає ваші цифри</p>
        </div>
      </header>
      <div className="flex-1 space-y-2">
        {turns.map((t, i) => (
          <div key={i} className={cx("flex", t.role === "user" ? "justify-end" : "justify-start")}>
            <p className={cx("max-w-[88%] rounded-[20px] px-4 py-2.5 text-[15px] leading-[1.45] whitespace-pre-wrap", t.role === "user" ? "rounded-br-[6px] bg-white text-[#111]" : "rounded-bl-[6px] bg-[#1E1F21]")}>{t.content}</p>
          </div>
        ))}
        {busy && <p className="px-2 text-[14px] text-white/45">Думаю…</p>}
        <div ref={end} />
      </div>
      {turns.length === 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGEST.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} className="rounded-full bg-white/8 px-4 py-2 text-[14px] text-white/85">
              {s}
            </button>
          ))}
        </div>
      )}
      <form
        className="sticky bottom-[96px] mt-4 flex items-center gap-2 rounded-full bg-[#1E1F21] p-1.5 pl-5"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Спитати про бізнес…" className="h-11 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-white/35" />
        <button type="submit" disabled={busy || !text.trim()} aria-label="Надіслати" className="flex h-11 w-11 items-center justify-center rounded-full bg-lime text-[18px] font-bold text-[#111] disabled:opacity-40">
          ↑
        </button>
      </form>
    </div>
  );
}

/* ---------- Оплати ---------- */

function Payments({ data, rows, names, onOpen }: { data: HqData; rows: Row[]; names: Map<string, string>; onOpen: (id: string) => void }) {
  const t = data.totals;
  const overdue = rows.filter((r) => r.month.state === "grace" || r.month.state === "overdue" || r.month.state === "trial-ended");
  const soon = rows.filter((r) => r.month.state === "soon");
  return (
    <div className="space-y-3">
      <h1 className="pt-1 pb-2 font-display text-[22px] font-semibold">Оплати</h1>
      <div className="flex gap-2">
        <Mini label="Очікуємо / міс" value={uah(t.income)} />
        <Mini label="Отримано" value={uah(t.received)} accent />
      </div>
      <Group title="Прострочено" list={overdue} onOpen={onOpen} />
      <Group title="Найближчим часом" list={soon} onOpen={onOpen} />
      <section className="pt-2">
        <h2 className="mb-2 px-1 font-display text-[17px] font-semibold">Історія</h2>
        {data.payments.length ? (
          <Panel className="divide-y divide-white/6 py-1">
            {data.payments.slice(0, 40).map((p) => (
              <div key={p.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold">{names.get(p.clientId) ?? "—"}</p>
                  <p className="text-[12px] text-white/45">
                    {day(p.paidAt)} · {p.months} міс.
                  </p>
                </div>
                <span className="font-display text-[15px] font-semibold text-lime">+{uah(p.amountUah)}</span>
              </div>
            ))}
          </Panel>
        ) : (
          <Panel>
            <p className="text-[14px] text-white/50">Оплат ще не було.</p>
          </Panel>
        )}
      </section>
    </div>
  );
}

function Group({ title, list, onOpen }: { title: string; list: Row[]; onOpen: (id: string) => void }) {
  if (!list.length) return null;
  return (
    <section className="pt-2">
      <h2 className="mb-2 px-1 font-display text-[17px] font-semibold">{title}</h2>
      <div className="space-y-2">
        {list.map((r) => (
          <ClientLine key={r.client.id} row={r} onClick={() => onOpen(r.client.id)} right={uah(r.month.priceUah)} />
        ))}
      </div>
    </section>
  );
}

/* ---------- Профіль ---------- */

function Profile({ data, user }: { data: HqData; user: { first_name?: string; username?: string; photo_url?: string } }) {
  const link = (href: string, label: string, sub: string) => (
    <a href={href} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 py-3.5">
      <span>
        <span className="block text-[15px] font-semibold">{label}</span>
        <span className="block text-[12px] text-white/45">{sub}</span>
      </span>
      <span className="text-white/35">›</span>
    </a>
  );
  return (
    <div className="space-y-3">
      <Panel className="flex items-center gap-4 p-5">
        {user.photo_url ? <img src={user.photo_url} alt="" className="h-16 w-16 rounded-full object-cover" /> : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lime font-display text-[24px] font-bold text-[#111]">{(user.first_name || "М")[0]}</span>}
        <div className="min-w-0">
          <p className="truncate font-display text-[19px] font-semibold">{user.first_name || "Максим"}</p>
          <p className="text-[13px] text-white/45">{user.username ? `@${user.username} · ` : ""}власник MIROFORM</p>
        </div>
      </Panel>
      <div className="flex gap-2">
        <Mini label="Клієнтів" value={String(data.totals.clients)} />
        <Mini label="Платять" value={String(data.totals.paying)} accent />
        <Mini label="Пробні" value={String(data.totals.trials)} />
      </div>
      <Panel className="divide-y divide-white/6 py-1">
        {link("/admin/agent", "Повна адмінка", "налаштування асистентів, тексти, віджет")}
        {link(data.cabinetUrl, "Кабінет клієнта", "так його бачать клієнти")}
        {link("https://www.miro-form.com/ai-asystent", "Сторінка AI-асистента", "miro-form.com")}
      </Panel>
      <p className="px-1 text-[12px] text-white/30">Курс {data.rate} ₴/$ · база {data.storeKind}</p>
    </div>
  );
}

/* ---------- 9 · «+» Новий клієнт ---------- */

const slugFrom = (s: string) =>
  s
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split(/[/.]/)[0]
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

function NewClient({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const [name, setName] = useState("");
  const [site, setSite] = useState("");
  const [tgName, setTgName] = useState("");
  const [phone, setPhone] = useState("");
  const [plan, setPlan] = useState<PlanId>("start");
  const [trial, setTrialOn] = useState(true);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const slug = slugFrom(site) || slugFrom(name.normalize("NFKD")) || "";

  const submit = () =>
    start(async () => {
      setErr("");
      const origin = site.trim() ? (/^https?:\/\//.test(site.trim()) ? site.trim() : `https://${site.trim()}`) : "";
      const r = await saveClient(null, {
        name,
        slug: slug.length >= 2 ? slug : `client-${Date.now().toString(36)}`,
        origins: origin ? [origin] : [],
        plan,
        status: trial ? "trial" : "active",
        owner: { name: "", phone, email: "", telegram: tgName },
      });
      if (!r.ok) return setErr(r.error);
      tap();
      if (r.id) onCreated(r.id);
    });

  const field = (label: string, value: string, set: (v: string) => void, ph: string, type = "text") => (
    <label className="block">
      <span className="mb-1.5 block px-1 text-[13px] text-white/50">{label}</span>
      <input type={type} value={value} onChange={(e) => set(e.target.value)} placeholder={ph} className="h-13 w-full rounded-[18px] bg-[#1E1F21] px-4 text-[16px] outline-none placeholder:text-white/25 focus:ring-2 focus:ring-lime/60" />
    </label>
  );

  return (
    <Layer title="Новий клієнт" onClose={onClose}>
      <div className="space-y-4">
        {field("Назва бізнесу", name, setName, "Кав’ярня «Зерно»")}
        {field("Сайт", site, setSite, "zerno.com.ua", "url")}
        <div className="grid grid-cols-2 gap-2">
          {field("Telegram власника", tgName, setTgName, "@zerno")}
          {field("Телефон", phone, setPhone, "+380…", "tel")}
        </div>
        <div>
          <span className="mb-1.5 block px-1 text-[13px] text-white/50">Тариф</span>
          <div className="grid grid-cols-3 gap-2">
            {PLAN_IDS.map((p) => (
              <button key={p} type="button" onClick={() => (tap(), setPlan(p))} className={cx("rounded-[18px] px-3 py-3 text-left transition", p === plan ? "bg-lime text-[#111]" : "bg-[#1E1F21]")}>
                <span className="block text-[14px] font-semibold">{PLANS[p].name}</span>
                <span className={cx("block text-[12px]", p === plan ? "text-[#111]/60" : "text-white/45")}>{uah(PLANS[p].priceUah)}</span>
              </button>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => (tap(), setTrialOn(!trial))} className="flex w-full items-center justify-between rounded-[18px] bg-[#1E1F21] px-4 py-3.5 text-left">
          <span>
            <span className="block text-[15px] font-semibold">Пробний період</span>
            <span className="block text-[12px] text-white/45">14 днів безкоштовно</span>
          </span>
          <span className={cx("flex h-7 w-12 items-center rounded-full p-1 transition", trial ? "bg-lime" : "bg-white/15")}>
            <span className={cx("h-5 w-5 rounded-full bg-white transition", trial && "translate-x-5 bg-[#111]")} />
          </span>
        </button>
        <p className="px-1 text-[12px] text-white/35">Код віджета: {slug.length >= 2 ? slug : "створиться автоматично"}</p>
        {err && <p className="px-1 text-[14px] text-[#FF8A7A]">{err}</p>}
        <Btn kind="lime" className="w-full" disabled={pending || !name.trim()} onClick={submit}>
          {pending ? "Створюємо…" : "Створити клієнта"}
        </Btn>
        <p className="px-1 text-[12px] leading-[1.45] text-white/35">Після створення видайте ключ кабінету в картці клієнта і перешліть його власнику.</p>
      </div>
    </Layer>
  );
}


