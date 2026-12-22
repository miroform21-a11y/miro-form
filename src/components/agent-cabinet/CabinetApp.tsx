"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AccessState } from "@/agent/plans";
import type { AgentClient, AgentConfig, Conversation, Message, Payment } from "@/server/agent/types";
import { cabinetConversation, cabinetConversations, cabinetLogout, saveAssistant } from "@/app/cabinet/actions";
import { AssistantForm } from "@/components/agent-ui/AssistantForm";
import { ConversationList, LeadCard, stateText } from "@/components/agent-ui/conversations";
import { Bars, Btn, Card, CopyBox, Empty, Input, Kpi, Meter, Sheet, StateBadge, Transcript, cx, fmtDay, fmtWhen, money, num } from "@/components/agent-ui/kit";

type Month = { chats: number; leads: number; messages: number; limit: number; state: AccessState; days: number | null; works: boolean; priceUah: number };
type Props = {
  client: AgentClient;
  month: Month;
  series: { day: string; chats: number; leads: number }[];
  recent: Conversation[];
  leads: Conversation[];
  payments: Payment[];
  planName: string;
  trialChats: number;
  widgetSrc: string;
  managerUrl: string;
};

type Tab = "overview" | "chats" | "leads" | "assistant" | "install" | "plan";
const TABS: [Tab, string][] = [
  ["overview", "Огляд"],
  ["chats", "Розмови"],
  ["leads", "Заявки"],
  ["assistant", "Асистент"],
  ["install", "Встановлення"],
  ["plan", "Тариф"],
];

export function CabinetApp(p: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const [conv, setConv] = useState<string | null>(null);
  const { client, month } = p;
  return (
    <div className="min-h-dvh bg-[#F6F6F4] font-body text-[#111] lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r border-[#EBEBE7] bg-white px-4 py-6 lg:flex">
        <ClientBrand client={client} />
        <nav className="mt-8 space-y-1">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={cx("flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-[15px] font-medium transition", tab === id ? "bg-[#111] text-white" : "text-[#3A3A38] hover:bg-[#F3F3F0]")}>
              {label}
              {id === "leads" && month.leads > 0 && <span className={cx("ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold", tab === id ? "bg-lime text-[#111]" : "bg-[#111] text-lime")}>{month.leads}</span>}
            </button>
          ))}
        </nav>
        <form action={cabinetLogout} className="mt-auto">
          <button type="submit" className="w-full rounded-[12px] px-3 py-2.5 text-[13px] text-[#8A8A86] hover:bg-[#F3F3F0]">
            Вийти
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] text-[#B4B4AF]">
          Розроблено{" "}
          <a href="https://www.miro-form.com" target="_blank" rel="noreferrer" className="font-semibold">
            MIROFORM®
          </a>
        </p>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-[#EBEBE7] bg-white/90 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3 px-4 py-2.5">
            <ClientBrand client={client} compact />
            <form action={cabinetLogout} className="ml-auto">
              <button type="submit" className="h-10 rounded-[10px] px-3 text-[13px] text-[#6B6B67] hover:bg-[#F1F1EE]">
                Вийти
              </button>
            </form>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none]">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTab(id)} className={cx("h-9 shrink-0 rounded-full px-3.5 text-[13px] font-semibold", tab === id ? "bg-[#111] text-white" : "bg-[#F1F1EE] text-[#3A3A38]")}>
                {label}
              </button>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-[1080px] px-4 pt-5 pb-16 md:px-6 lg:px-10 lg:pt-10">
          <StatusBanner {...p} goPlan={() => setTab("plan")} />
          {tab === "overview" && <Overview {...p} openConv={setConv} />}
          {tab === "chats" && <Chats initial={p.recent} openConv={setConv} />}
          {tab === "leads" && <Leads leads={p.leads} openConv={setConv} />}
          {tab === "assistant" && <Assistant client={client} />}
          {tab === "install" && <Install slug={client.slug} widgetSrc={p.widgetSrc} origins={client.origins} managerUrl={p.managerUrl} />}
          {tab === "plan" && <Plan {...p} />}
        </main>
      </div>
      {conv && <ConversationSheet id={conv} color={client.config.color} onClose={() => setConv(null)} />}
    </div>
  );
}

function ClientBrand({ client, compact }: { client: AgentClient; compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-[11px] text-[13px] font-bold" style={{ background: client.config.color }}>
        {client.config.avatar}
      </span>
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[14.5px] font-semibold">{client.name}</p>
        {!compact && <p className="text-[12px] text-[#8A8A86]">AI-асистент · кабінет</p>}
      </div>
    </div>
  );
}

/** Trial days left, payment soon, switched off — always on top, with the way out */
function StatusBanner({ month, managerUrl, goPlan }: Props & { goPlan: () => void }) {
  const s = month.state;
  if (s === "active" || s === "internal") return null;
  const tone = s === "trial" ? "bg-[#EAF2FF] text-[#1F4FA8]" : s === "soon" ? "bg-[#FFF3DC] text-[#8A5200]" : "bg-[#FDECEA] text-[#9B1F17]";
  const text =
    s === "trial"
      ? `Пробний період${month.days !== null ? `: залишилось ${month.days} дн.` : ""}. Щоб асистент працював далі, оберіть тариф.`
      : s === "soon"
        ? `Оплата через ${month.days ?? 0} дн. Продовжте, щоб асистент не вимкнувся.`
        : s === "grace"
          ? "Оплата прострочена. Асистент скоро вимкнеться на сайті."
          : "Асистент на сайті вимкнений. Напишіть нам, щоб увімкнути.";
  return (
    <div className={cx("mb-4 flex flex-wrap items-center gap-3 rounded-[16px] px-4 py-3 text-[14px]", tone)}>
      <span className="min-w-0 flex-1">{text}</span>
      <Btn kind="primary" className="min-h-10 text-[13px]" onClick={goPlan}>
        Тариф
      </Btn>
      <a href={managerUrl} target="_blank" rel="noreferrer" className="text-[13px] font-semibold underline">
        Написати нам
      </a>
    </div>
  );
}

function Overview({ month, series, recent, leads, openConv }: Props & { openConv: (id: string) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Огляд</h1>
        <p className="mt-0.5 text-[14px] text-[#8A8A86]">Цей місяць</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Розмов" value={num(month.chats)} sub={month.limit < 0 ? "без ліміту" : `з ${num(month.limit)} за тарифом`} tone="dark" />
        <Kpi label="Заявок" value={num(month.leads)} tone="money" sub="ім'я і контакт клієнта" />
        <Kpi label="Конверсія в заявку" value={month.chats ? `${Math.round((month.leads / month.chats) * 100)}%` : "—"} />
        <Kpi label="Відповідей асистента" value={num(Math.floor(month.messages / 2))} sub="усі питання — з відповіддю" />
      </div>
      {month.limit >= 0 && (
        <Card title="Ліміт місяця">
          <Meter used={month.chats} limit={month.limit} />
          {month.chats >= month.limit * 0.8 && <p className="mt-2 text-[13px] text-[#B86E00]">Ліміт майже вичерпано — коли він закінчиться, асистент попросить відвідувачів залишити контакт у формі. Перейдіть на більший тариф.</p>}
        </Card>
      )}
      <Card title="Розмови за 30 днів">
        <Bars data={series} />
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Нові заявки">
          {leads.length ? (
            <ul className="divide-y divide-[#F0F0EC]">
              {leads.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => openConv(c.id)} className="w-full py-2.5 text-left">
                    <p className="truncate text-[14px] font-medium">
                      {c.leadData?.name ?? "Гість"} · {c.leadData?.contact}
                    </p>
                    <p className="truncate text-[12.5px] text-[#8A8A86]">
                      {fmtWhen(c.lastAt)} · {c.leadData?.summary}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-[13px] text-[#8A8A86]">Заявок поки немає — вони з'являться тут і в Telegram.</p>
          )}
        </Card>
        <Card title="Останні розмови">
          {recent.length ? (
            <ul className="divide-y divide-[#F0F0EC]">
              {recent.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => openConv(c.id)} className="flex w-full items-center gap-2 py-2.5 text-left">
                    <span className="min-w-0 flex-1 truncate text-[14px]">{c.preview || "Без тексту"}</span>
                    <span className="shrink-0 text-[12px] text-[#8A8A86]">{fmtWhen(c.lastAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-[13px] text-[#8A8A86]">Розмов поки немає.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function Chats({ initial, openConv }: { initial: Conversation[]; openConv: (id: string) => void }) {
  const [list, setList] = useState(initial);
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Розмови</h1>
        <p className="mt-0.5 text-[14px] text-[#8A8A86]">Усе, що питали відвідувачі вашого сайту, і що відповів асистент</p>
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => setList(await cabinetConversations({ q })));
        }}
      >
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Пошук: ціна, доставка, ім'я…" />
        <Btn type="submit" disabled={pending}>
          Знайти
        </Btn>
      </form>
      <ConversationList list={list} onOpen={openConv} loading={pending} />
    </div>
  );
}

function Leads({ leads, openConv }: { leads: Conversation[]; openConv: (id: string) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Заявки</h1>
        <p className="mt-0.5 text-[14px] text-[#8A8A86]">Люди, які залишили контакт у чаті</p>
      </div>
      {leads.length ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {leads.map((c) => (
            <li key={c.id} className="space-y-2">
              {c.leadData && <LeadCard lead={c.leadData} />}
              <button type="button" onClick={() => openConv(c.id)} className="text-[13px] font-semibold text-[#3A3A38] underline">
                Розмова · {fmtWhen(c.lastAt)}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>Заявок поки немає. Щойно відвідувач залишить ім'я і телефон, заявка з'явиться тут і прийде в Telegram.</Empty>
      )}
    </div>
  );
}

function Assistant({ client }: { client: AgentClient }) {
  const router = useRouter();
  const [cfg, setCfg] = useState<AgentConfig>(client.config);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(cfg) !== JSON.stringify(client.config);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Асистент</h1>
          <p className="mt-0.5 text-[14px] text-[#8A8A86]">Зміни з'являються на сайті одразу після збереження</p>
        </div>
        <Btn
          disabled={pending || !dirty}
          onClick={() =>
            start(async () => {
              const r = await saveAssistant(cfg);
              setMsg(r.ok ? { ok: true, text: "Збережено. Асистент уже відповідає по-новому." } : { ok: false, text: r.error });
              if (r.ok) router.refresh();
            })
          }
        >
          {pending ? "Зберігаємо…" : "Зберегти"}
        </Btn>
      </div>
      {msg && <p className={cx("rounded-[14px] px-4 py-3 text-[13.5px]", msg.ok ? "bg-[#E7F6EA] text-[#1E7B34]" : "bg-[#FDECEA] text-[#B3261E]")}>{msg.text}</p>}
      <Card>
        <AssistantForm value={cfg} onChange={(c) => (setCfg(c), setMsg(null))} businessName={client.name} />
      </Card>
    </div>
  );
}

function Install({ slug, widgetSrc, origins, managerUrl }: { slug: string; widgetSrc: string; origins: string[]; managerUrl: string }) {
  const code = `<script src="${widgetSrc}" data-site="${slug}" defer></script>`;
  const steps: [string, string][] = [
    ["WordPress", "Зовнішній вигляд → Редактор тем → footer.php, перед </body>. Або плагін «Insert Headers and Footers» → Footer."],
    ["Webflow", "Project Settings → Custom Code → Footer Code → вставити → Publish."],
    ["Framer", "Site Settings → General → Custom Code → End of <body> tag → Publish."],
    ["Shopify", "Online Store → Themes → Edit code → theme.liquid, перед </body>."],
    ["Wix", "Settings → Custom Code → + Add Custom Code → Body - end → All pages."],
    ["Свій сайт / HTML", "Вставте рядок перед </body> на кожній сторінці (або в загальний шаблон)."],
  ];
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Встановлення</h1>
        <p className="mt-0.5 text-[14px] text-[#8A8A86]">Один рядок коду — і асистент з'явиться на сайті</p>
      </div>
      <Card title="Код для сайту">
        <CopyBox value={code} />
        <p className="mt-3 text-[13px] text-[#6B6B67]">
          Працює на адресах: <b>{origins.length ? origins.map((o) => o.replace(/^https?:\/\//, "")).join(", ") : "ще не вказано — напишіть нам"}</b>
        </p>
      </Card>
      <Card title="Куди вставити">
        <ul className="divide-y divide-[#F0F0EC]">
          {steps.map(([t, d]) => (
            <li key={t} className="py-3">
              <p className="text-[14.5px] font-semibold">{t}</p>
              <p className="mt-0.5 text-[13.5px] leading-[1.5] text-[#6B6B67]">{d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-[#6B6B67]">
          Не виходить? Ми встановимо самі —{" "}
          <a href={managerUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#111] underline">
            напишіть нам
          </a>
          .
        </p>
      </Card>
    </div>
  );
}

function Plan({ client, month, planName, trialChats, payments, managerUrl }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Тариф</h1>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Kpi label="Ваш тариф" value={client.status === "trial" ? "Пробний" : planName} sub={client.status === "trial" ? `${trialChats} розмов, далі — ${planName}` : `${money(month.priceUah)} на місяць`} tone="dark" />
        <Kpi label={client.status === "trial" ? "Пробний до" : "Оплачено до"} value={fmtDay(client.status === "trial" ? client.trialUntil : client.paidUntil)} sub={month.days !== null ? (month.days >= 0 ? `ще ${month.days} дн.` : `прострочено ${-month.days} дн.`) : undefined} />
        <div className="rounded-[18px] bg-white p-4 shadow-[0_0_0_1px_#EBEBE7]">
          <p className="text-[12.5px] font-medium text-[#8A8A86]">Стан</p>
          <div className="mt-2">
            <StateBadge state={month.state} label={stateText(month)} />
          </div>
        </div>
      </div>
      {month.limit >= 0 && (
        <Card title="Розмов цього місяця">
          <Meter used={month.chats} limit={month.limit} />
        </Card>
      )}
      <Card title="Продовжити або змінити тариф">
        <p className="text-[14px] leading-[1.5] text-[#3A3A38]">Напишіть нам — надішлемо рахунок і продовжимо період. Оплата за рік — два місяці у подарунок.</p>
        <a href={managerUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center rounded-[12px] bg-lime px-4 text-[14px] font-semibold text-[#111]">
          Написати в Telegram
        </a>
      </Card>
      <Card title="Оплати">
        {payments.length ? (
          <ul className="divide-y divide-[#F0F0EC]">
            {payments.map((x) => (
              <li key={x.id} className="flex gap-3 py-2.5 text-[14px]">
                <span className="w-28 text-[#8A8A86]">{fmtDay(x.paidAt)}</span>
                <span className="flex-1">{x.note || `${x.months} міс.`}</span>
                <span className="font-semibold tabular-nums">{money(x.amountUah)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-2 text-[13px] text-[#8A8A86]">Оплат ще не було.</p>
        )}
      </Card>
    </div>
  );
}

function ConversationSheet({ id, color, onClose }: { id: string; color: string; onClose: () => void }) {
  const [data, setData] = useState<{ conversation: Conversation; messages: Message[] } | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    cabinetConversation(id)
      .then((d) => alive && setData(d))
      .catch(() => alive && setData(null));
    return () => {
      alive = false;
    };
  }, [id]);
  const c = data?.conversation;
  return (
    <Sheet title="Розмова" onClose={onClose}>
      {data === undefined ? (
        <p className="py-6 text-center text-[13px] text-[#8A8A86]">Завантаження…</p>
      ) : !c || !data ? (
        <p className="py-6 text-center text-[13px] text-[#8A8A86]">Розмову не знайдено.</p>
      ) : (
        <>
          {c.leadData && <LeadCard lead={c.leadData} />}
          <p className="text-[12.5px] text-[#8A8A86]">
            {fmtWhen(c.startedAt)} · {c.locale.toUpperCase()}
            {c.page ? ` · ${c.page.replace(/^https?:\/\/(www\.)?/, "")}` : ""}
          </p>
          <Transcript messages={data.messages} color={color} />
        </>
      )}
    </Sheet>
  );
}
