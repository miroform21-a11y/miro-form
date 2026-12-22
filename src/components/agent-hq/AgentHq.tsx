"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { PLANS, STATE_LABEL, type AccessState } from "@/agent/plans";
import type { AgentClient, Conversation, Message, Payment } from "@/server/agent/types";
import type { ClientMonth } from "@/server/agent/summary";
import { loadConversation, searchConversations } from "@/app/admin/agent/actions";
import { Bars, Btn, Card, Empty, Input, Kpi, Meter, Select, Sheet, StateBadge, Transcript, cx, fmtDay, fmtWhen, money, num } from "@/components/agent-ui/kit";
import { ConversationList, LeadCard, stateText } from "@/components/agent-ui/conversations";
import { ClientSheet, newClient } from "./ClientSheet";

export type HqRow = { client: AgentClient; month: ClientMonth };
type Totals = {
  income: number;
  received: number;
  costUah: number;
  profit: number;
  chats: number;
  leads: number;
  paying: number;
  trials: number;
  waiting: number;
  clients: number;
};
type Props = {
  clients: HqRow[];
  totals: Totals;
  series: { day: string; chats: number; leads: number }[];
  payments: Payment[];
  recent: Conversation[];
  rate: number;
  widgetSrc: string;
  cabinetUrl: string;
  storeKind: "supabase" | "local";
};

type Tab = "overview" | "clients" | "payments" | "chats" | "plans";
const TABS: [Tab, string][] = [
  ["overview", "Огляд"],
  ["clients", "Клієнти"],
  ["payments", "Оплати"],
  ["chats", "Розмови"],
  ["plans", "Тарифи"],
];

export function AgentHq(p: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const [open, setOpen] = useState<AgentClient | "new" | null>(null);
  const [conv, setConv] = useState<string | null>(null);
  const byId = useMemo(() => new Map(p.clients.map((r) => [r.client.id, r])), [p.clients]);
  const waiting = p.clients.filter((r) => ["soon", "grace", "overdue", "trial-ended"].includes(r.month.state)).length;
  const current = open && open !== "new" ? byId.get(open.id) : undefined;

  return (
    <div className="min-h-dvh bg-[#F6F6F4] font-body text-[#111] lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r border-[#EBEBE7] bg-white px-4 py-6 lg:flex">
        <Brand />
        <nav className="mt-8 space-y-1">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={cx("flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-[15px] font-medium transition", tab === id ? "bg-[#111] text-white" : "text-[#3A3A38] hover:bg-[#F3F3F0]")}>
              {label}
              {id === "payments" && waiting > 0 && <span className={cx("ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold", tab === id ? "bg-white text-[#111]" : "bg-[#E3241B] text-white")}>{waiting}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-2">
          <Btn className="w-full" onClick={() => setOpen("new")}>
            + Клієнт
          </Btn>
          <a href="/admin" className="block rounded-[12px] px-3 py-2.5 text-center text-[13px] text-[#8A8A86] hover:bg-[#F3F3F0]">
            ← Адмін-панель сайту
          </a>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-[#EBEBE7] bg-white/90 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3 px-4 py-2.5">
            <Brand compact />
            <Btn className="ml-auto h-10 min-h-10 px-3.5 text-[13px]" onClick={() => setOpen("new")}>
              + Клієнт
            </Btn>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none]">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTab(id)} className={cx("h-9 shrink-0 rounded-full px-3.5 text-[13px] font-semibold", tab === id ? "bg-[#111] text-white" : "bg-[#F1F1EE] text-[#3A3A38]")}>
                {label}
                {id === "payments" && waiting > 0 ? ` · ${waiting}` : ""}
              </button>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-[1080px] px-4 pt-5 pb-16 md:px-6 lg:px-10 lg:pt-10">
          {p.storeKind === "local" && <p className="mb-4 rounded-[14px] bg-[#FFF3DC] px-4 py-3 text-[13px] text-[#8A5200]">Локальний режим: дані зберігаються у тимчасовому файлі на цьому комп'ютері, не в базі.</p>}
          {tab === "overview" && <Overview {...p} openClient={setOpen} openConv={setConv} />}
          {tab === "clients" && <Clients rows={p.clients} openClient={setOpen} />}
          {tab === "payments" && <Payments rows={p.clients} payments={p.payments} openClient={setOpen} />}
          {tab === "chats" && <Chats initial={p.recent} rows={p.clients} openConv={setConv} />}
          {tab === "plans" && <Plans rate={p.rate} />}
        </main>
      </div>

      {open && (
        <ClientSheet
          key={open === "new" ? "new" : open.id}
          client={open === "new" ? newClient() : (current?.client ?? open)}
          month={current?.month}
          isNew={open === "new"}
          widgetSrc={p.widgetSrc}
          cabinetUrl={p.cabinetUrl}
          payments={open === "new" ? [] : p.payments.filter((x) => x.clientId === open.id)}
          onClose={() => setOpen(null)}
          openConv={setConv}
        />
      )}
      {conv && <ConversationSheet id={conv} rows={byId} onClose={() => setConv(null)} />}
    </div>
  );
}

function Brand({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-[11px] bg-[#111] font-display text-[14px] font-bold text-lime">M</span>
      <div className="leading-tight">
        <p className="font-display text-[14px] font-semibold">MIROFORM</p>
        {!compact && <p className="text-[12px] text-[#8A8A86]">AI-асистент · кабінет</p>}
      </div>
    </div>
  );
}

function Overview({ totals: t, series, clients, recent, rate, openClient, openConv }: Props & { openClient: (c: AgentClient) => void; openConv: (id: string) => void }) {
  const names = new Map(clients.map((r) => [r.client.id, r.client.name]));
  const top = [...clients].filter((r) => !r.client.internal).sort((a, b) => b.month.chats - a.month.chats).slice(0, 6);
  const leads = recent.filter((c) => c.lead).slice(0, 6);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Огляд</h1>
        <p className="mt-0.5 text-[14px] text-[#8A8A86]">Цей місяць · AI за курсом {rate} ₴/$</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Прибуток на місяць" value={money(t.profit)} sub="дохід мінус витрати на AI" tone="dark" />
        <Kpi label="Дохід на місяць" value={money(t.income)} sub={`${t.paying} платних клієнтів`} tone="money" />
        <Kpi label="Витрати на AI" value={money(t.costUah)} sub={`${num(t.chats)} чатів · ${t.chats ? money(t.costUah / t.chats) : "0 ₴"} за чат`} tone={t.costUah > t.income && t.income > 0 ? "bad" : "plain"} />
        <Kpi label="Отримано цього місяця" value={money(t.received)} sub="записані оплати" />
        <Kpi label="Клієнтів" value={num(t.clients)} sub={`${t.trials} на пробному`} />
        <Kpi label="Чекають оплату" value={num(t.waiting)} tone={t.waiting ? "warn" : "plain"} sub="скоро, прострочено, пробний минув" />
        <Kpi label="Чатів за місяць" value={num(t.chats)} sub="усі сайти разом" />
        <Kpi label="Заявок за місяць" value={num(t.leads)} sub={t.chats ? `${Math.round((t.leads / t.chats) * 100)}% чатів` : "—"} />
      </div>
      <Card title="Чати за 30 днів">
        <Bars data={series} />
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Найактивніші клієнти">
          {top.length ? (
            <ul className="divide-y divide-[#F0F0EC]">
              {top.map((r) => (
                <li key={r.client.id}>
                  <button type="button" onClick={() => openClient(r.client)} className="flex w-full items-center gap-3 py-2.5 text-left">
                    <Dot color={r.client.config.color} />
                    <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{r.client.name}</span>
                    <span className="text-[13px] text-[#8A8A86] tabular-nums">
                      {num(r.month.chats)} чатів · {num(r.month.leads)} заявок
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-[13px] text-[#8A8A86]">Ще немає клієнтів.</p>
          )}
        </Card>
        <Card title="Останні заявки">
          {leads.length ? (
            <ul className="divide-y divide-[#F0F0EC]">
              {leads.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => openConv(c.id)} className="w-full py-2.5 text-left">
                    <p className="truncate text-[14px] font-medium">
                      {c.leadData?.name ?? "Гість"} · {c.leadData?.contact ?? ""}
                    </p>
                    <p className="truncate text-[12.5px] text-[#8A8A86]">
                      {names.get(c.clientId)} · {fmtWhen(c.lastAt)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-[13px] text-[#8A8A86]">Заявок поки немає.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

const Dot = ({ color }: { color: string }) => <span className="size-3 shrink-0 rounded-full" style={{ background: color }} />;

type Filter = "all" | "active" | "trial" | "pay" | "blocked";
const FILTERS: [Filter, string][] = [
  ["all", "Усі"],
  ["active", "Активні"],
  ["trial", "Пробні"],
  ["pay", "Оплата"],
  ["blocked", "Вимкнені"],
];
const inFilter = (s: AccessState, f: Filter) =>
  f === "all" ||
  (f === "active" && (s === "active" || s === "internal")) ||
  (f === "trial" && s === "trial") ||
  (f === "pay" && (s === "soon" || s === "grace" || s === "overdue" || s === "trial-ended")) ||
  (f === "blocked" && (s === "blocked" || s === "overdue" || s === "trial-ended"));

function Clients({ rows, openClient }: { rows: HqRow[]; openClient: (c: AgentClient) => void }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filter>("all");
  const s = q.trim().toLowerCase();
  const shown = rows.filter(
    (r) => inFilter(r.month.state, f) && (!s || [r.client.name, r.client.slug, r.client.owner.name, r.client.owner.phone, r.client.owner.email, ...r.client.origins].some((x) => x.toLowerCase().includes(s))),
  );
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Клієнти</h1>
        <p className="mt-0.5 text-[14px] text-[#8A8A86]">Сайти, на яких працює асистент</p>
      </div>
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Назва, сайт, телефон чи пошта" />
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map(([k, l]) => (
          <button key={k} type="button" onClick={() => setF(k)} className={cx("h-10 rounded-full px-4 text-[13px] font-semibold transition", f === k ? "bg-[#111] text-white" : "bg-white text-[#111] shadow-[0_0_0_1px_#EBEBE7]")}>
            {l}
          </button>
        ))}
      </div>
      {shown.length ? (
        <ul className="grid gap-2 lg:grid-cols-2">
          {shown.map((r) => (
            <li key={r.client.id}>
              <ClientRow r={r} onClick={() => openClient(r.client)} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{rows.length ? "Нічого не знайшли." : "Ще немає клієнтів. Натисніть «+ Клієнт»."}</Empty>
      )}
    </div>
  );
}

function ClientRow({ r, onClick, right }: { r: HqRow; onClick: () => void; right?: React.ReactNode }) {
  const c = r.client;
  const m = r.month;
  return (
    <button type="button" onClick={onClick} className="flex w-full items-start gap-3 rounded-[18px] bg-white p-3.5 text-left shadow-[0_0_0_1px_#EBEBE7] transition hover:shadow-[0_0_0_1px_#CFCFCA]">
      <span className="grid size-11 shrink-0 place-items-center rounded-[13px] text-[14px] font-bold" style={{ background: c.config.color, color: "#111" }}>
        {c.config.avatar}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cx("truncate text-[15px] font-semibold", !m.works && "text-[#8A8A86]")}>{c.name}</p>
        <p className="mt-0.5 truncate text-[12.5px] text-[#8A8A86]">
          {c.internal ? "наш сайт" : `${PLANS[c.plan].name} · ${money(m.priceUah)}/міс`} · {c.origins[0]?.replace(/^https?:\/\//, "") ?? "сайт не вказано"}
        </p>
        <div className="mt-2">
          <Meter used={m.chats} limit={m.limit} />
        </div>
        <p className="mt-1 text-[12px] text-[#8A8A86] tabular-nums">
          {num(m.leads)} заявок · AI {money(m.costUah)}
          {m.marginUah !== null && <span className={m.marginUah < 0 ? "text-[#B3261E]" : "text-[#1E7B34]"}> · маржа {money(m.marginUah)}</span>}
        </p>
      </div>
      {right ?? <StateBadge state={m.state} label={stateText(m)} />}
    </button>
  );
}

function Payments({ rows, payments, openClient }: { rows: HqRow[]; payments: Payment[]; openClient: (c: AgentClient) => void }) {
  const paying = rows.filter((r) => !r.client.internal && r.client.status !== "blocked");
  const groups: [string, HqRow[]][] = [
    ["Прострочено або вимкнено", paying.filter((r) => ["grace", "overdue", "trial-ended"].includes(r.month.state))],
    ["Цього тижня", paying.filter((r) => r.month.state === "soon")],
    ["Пробний період", paying.filter((r) => r.month.state === "trial")],
    ["Пізніше", paying.filter((r) => r.month.state === "active").sort((a, b) => (a.client.paidUntil ?? "").localeCompare(b.client.paidUntil ?? ""))],
  ];
  const names = new Map(rows.map((r) => [r.client.id, r.client.name]));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Оплати</h1>
        <p className="mt-0.5 text-[14px] text-[#8A8A86]">Хто і коли платить. Оплату записуйте в картці клієнта — період продовжиться сам.</p>
      </div>
      {groups.map(([title, list]) =>
        list.length ? (
          <section key={title}>
            <h2 className="mb-2 text-[13px] font-semibold tracking-[0.06em] text-[#8A8A86] uppercase">
              {title} · {list.length}
            </h2>
            <ul className="grid gap-2 lg:grid-cols-2">
              {list.map((r) => (
                <li key={r.client.id}>
                  <ClientRow
                    r={r}
                    onClick={() => openClient(r.client)}
                    right={
                      <div className="text-right">
                        <StateBadge state={r.month.state} label={stateText(r.month)} />
                        <p className="mt-1.5 text-[12px] text-[#8A8A86]">до {fmtDay(r.client.status === "trial" ? r.client.trialUntil : r.client.paidUntil)}</p>
                      </div>
                    }
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
      <Card title="Історія оплат">
        {payments.length ? (
          <ul className="divide-y divide-[#F0F0EC]">
            {payments.slice(0, 40).map((x) => (
              <li key={x.id} className="flex items-center gap-3 py-2.5 text-[14px]">
                <span className="w-24 shrink-0 text-[#8A8A86]">{fmtDay(x.paidAt)}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{names.get(x.clientId) ?? "—"}</span>
                <span className="text-[#8A8A86]">{x.months} міс.</span>
                <span className="w-24 text-right font-semibold tabular-nums">{money(x.amountUah)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-4 text-[13px] text-[#8A8A86]">Оплат ще не записано.</p>
        )}
      </Card>
    </div>
  );
}

function Chats({ initial, rows, openConv }: { initial: Conversation[]; rows: HqRow[]; openConv: (id: string) => void }) {
  const [list, setList] = useState(initial);
  const [q, setQ] = useState("");
  const [client, setClient] = useState("");
  const [leads, setLeads] = useState(false);
  const [pending, start] = useTransition();
  const names = new Map(rows.map((r) => [r.client.id, r.client.name]));
  const run = (next: { q?: string; client?: string; leads?: boolean }) => {
    const v = { q, client, leads, ...next };
    start(async () => setList(await searchConversations({ clientId: v.client, q: v.q, leadsOnly: v.leads })));
  };
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Розмови</h1>
        <p className="mt-0.5 text-[14px] text-[#8A8A86]">Усі чати на всіх сайтах</p>
      </div>
      <form
        className="grid gap-2 md:grid-cols-[1fr_220px_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          run({});
        }}
      >
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Пошук по тексту розмов" />
        <Select
          value={client}
          onChange={(e) => {
            setClient(e.target.value);
            run({ client: e.target.value });
          }}
        >
          <option value="">Усі клієнти</option>
          {rows.map((r) => (
            <option key={r.client.id} value={r.client.id}>
              {r.client.name}
            </option>
          ))}
        </Select>
        <div className="flex gap-2">
          <Btn
            kind={leads ? "lime" : "soft"}
            onClick={() => {
              setLeads(!leads);
              run({ leads: !leads });
            }}
          >
            Лише заявки
          </Btn>
          <Btn type="submit" disabled={pending}>
            Знайти
          </Btn>
        </div>
      </form>
      <ConversationList list={list} names={names} onOpen={openConv} loading={pending} />
    </div>
  );
}

function ConversationSheet({ id, rows, onClose }: { id: string; rows: Map<string, HqRow>; onClose: () => void }) {
  const [data, setData] = useState<{ conversation: Conversation; messages: Message[] } | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    loadConversation(id)
      .then((d) => alive && setData(d))
      .catch(() => alive && setData(null));
    return () => {
      alive = false;
    };
  }, [id]);
  const c = data?.conversation;
  const client = c ? rows.get(c.clientId)?.client : undefined;
  return (
    <Sheet title={client ? `Розмова · ${client.name}` : "Розмова"} onClose={onClose}>
      {data === undefined ? (
        <p className="py-6 text-center text-[13px] text-[#8A8A86]">Завантаження…</p>
      ) : !data || !c ? (
        <p className="py-6 text-center text-[13px] text-[#8A8A86]">Розмову не знайдено.</p>
      ) : (
        <>
          {c.leadData && <LeadCard lead={c.leadData} />}
          <p className="text-[12.5px] text-[#8A8A86]">
            {fmtWhen(c.startedAt)} · {c.locale.toUpperCase()} · {c.model || "—"} · AI ${c.costUsd.toFixed(4)}
            {c.page ? ` · ${c.page}` : ""}
          </p>
          <Transcript messages={data.messages} color={client?.config.color} />
        </>
      )}
    </Sheet>
  );
}

function Plans({ rate }: { rate: number }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Тарифи</h1>
        <p className="mt-0.5 text-[14px] text-[#8A8A86]">Ліміт — нові чати за календарний місяць (Київ). Пробний: 100 чатів, 14 днів.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {Object.values(PLANS).map((pl) => (
          <Card key={pl.name}>
            <p className="text-[18px] font-semibold">{pl.name}</p>
            <p className="mt-2 text-[26px] font-semibold tracking-[-0.02em]">{money(pl.priceUah)}</p>
            <p className="text-[13px] text-[#8A8A86]">на місяць · до {num(pl.chats)} чатів</p>
            <p className="mt-3 text-[13px] text-[#6B6B67]">{money(pl.priceUah / pl.chats)} доходу за чат при повному ліміті</p>
          </Card>
        ))}
      </div>
      <Card title="Витрати на AI">
        <p className="text-[14px] leading-[1.55] text-[#3A3A38]">
          Кожна відповідь рахується за реальними токенами моделі (з кешем), курс {rate} ₴/$. Модель задається змінною AGENT_MODEL на сервері. Свою ціну для клієнта можна поставити в його картці — вона замінить ціну тарифу.
        </p>
      </Card>
    </div>
  );
}
