import type { Metadata } from "next";
import { requireAdminPage } from "@/server/cms/dal";
import { agentStore } from "@/server/agent/store";
import { clientMonth, series, totals, usdUah } from "@/server/agent/summary";
import { siteUrl } from "@/lib/seo";
import { AgentHq } from "@/components/agent-hq/AgentHq";

export const metadata: Metadata = { title: "AI-асистент · клієнти — MIROFORM", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Owner HQ of the AI-assistant platform: income, AI cost, profit, clients, payments, every conversation. */
export default async function AgentHqPage() {
  await requireAdminPage();
  const store = agentStore();
  if (!store) return <Notice text="База даних не підключена: на сервері не задані SUPABASE_URL і SUPABASE_SECRET_KEY." />;
  let data;
  try {
    const since = new Date(Date.now() - 62 * 86400e3).toISOString();
    const [clients, stats, payments, recent] = await Promise.all([store.listClients(), store.convStats(since), store.payments(), store.conversations({ limit: 60 })]);
    const rate = usdUah();
    data = {
      clients: clients.map((c) => ({ client: c, month: clientMonth(c, stats, rate) })),
      totals: totals(clients, stats, payments, rate),
      series: series(stats, 30),
      payments,
      recent,
      rate,
      widgetSrc: `${new URL(siteUrl).origin}/agent/widget.js`,
      cabinetUrl: `${new URL(siteUrl).origin}/cabinet`,
      storeKind: store.kind,
    };
  } catch (e) {
    const msg = (e as Error).message;
    console.error(`[agent-hq] ${msg.slice(0, 200)}`);
    return (
      <Notice
        text={
          /relation|does not exist|schema cache/i.test(msg)
            ? "Таблиці платформи ще не створені в базі. Потрібно виконати міграцію supabase/migrations/20261222_0001_agent.sql."
            : "Не вдалося завантажити дані з бази. Оновіть сторінку."
        }
      />
    );
  }
  return <AgentHq {...data} />;
}

function Notice({ text }: { text: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#F6F6F4] px-4 font-body text-[#111]">
      <div className="max-w-[480px] rounded-[20px] bg-white p-6 text-[14px] leading-relaxed shadow-[0_0_0_1px_#EBEBE7]">
        <p className="font-semibold">AI-асистент: кабінет недоступний</p>
        <p className="mt-2 text-[#6B6B67]">{text}</p>
        <a href="/admin" className="mt-4 inline-block font-semibold underline">
          ← До адмін-панелі
        </a>
      </div>
    </main>
  );
}
