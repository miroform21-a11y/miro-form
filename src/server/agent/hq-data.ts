import "server-only";
import { agentStore } from "./store";
import { clientMonth, series, totals, usdUah } from "./summary";
import { siteUrl } from "@/lib/seo";

/** Everything the owner HQ shows (web /admin/agent and the Telegram mini app /tg) */
export async function loadHqData() {
  const store = agentStore();
  if (!store) return { error: "База даних не підключена: на сервері не задані SUPABASE_URL і SUPABASE_SECRET_KEY." } as const;
  try {
    const since = new Date(Date.now() - 62 * 86400e3).toISOString();
    const [clients, stats, payments, recent] = await Promise.all([store.listClients(), store.convStats(since), store.payments(), store.conversations({ limit: 60 })]);
    const rate = usdUah();
    return {
      data: {
        clients: clients.map((c) => ({ client: c, month: clientMonth(c, stats, rate) })),
        totals: totals(clients, stats, payments, rate),
        series: series(stats, 30),
        payments,
        recent,
        rate,
        widgetSrc: `${new URL(siteUrl).origin}/agent/widget.js`,
        cabinetUrl: `${new URL(siteUrl).origin}/cabinet`,
        storeKind: store.kind,
      },
    } as const;
  } catch (e) {
    const msg = (e as Error).message;
    console.error(`[agent-hq] ${msg.slice(0, 200)}`);
    return {
      error: /relation|does not exist|schema cache/i.test(msg)
        ? "Таблиці платформи ще не створені в базі. Потрібно виконати міграцію supabase/migrations/20261222_0001_agent.sql."
        : "Не вдалося завантажити дані з бази. Оновіть сторінку.",
    } as const;
  }
}

export type HqData = Extract<Awaited<ReturnType<typeof loadHqData>>, { data: unknown }>["data"];

/** Plain-text digest of the HQ numbers: the context of the owner's AI helper, and its answer without a key */
export function hqSummary(d: HqData): string {
  const m = (n: number) => `${Math.round(n).toLocaleString("uk-UA")} грн`;
  const t = d.totals;
  const lines = [
    `Місяць: дохід ${m(t.income)}, отримано оплат ${m(t.received)}, витрати на AI ${m(t.costUah)}, прибуток ${m(t.profit)}.`,
    `Клієнтів AI-асистента: ${t.clients} (платять ${t.paying}, на пробному ${t.trials}, чекають оплату ${t.waiting}). Чатів за місяць ${t.chats}, заявок ${t.leads}.`,
  ];
  for (const { client: c, month: x } of d.clients) {
    if (c.internal) continue;
    const until = x.state === "trial" ? c.trialUntil : c.paidUntil;
    lines.push(`- ${c.name} (${c.plan}, ${x.state}${until ? ` до ${until}` : ""}): ${x.chats}/${x.limit} чатів, ${x.leads} заявок, AI ${m(x.costUah)}, ціна ${m(x.priceUah)}.`);
  }
  const leads = d.recent.filter((r) => r.lead && r.leadData).slice(0, 5);
  if (leads.length) lines.push("Останні заявки:", ...leads.map((r) => `- ${r.startedAt.slice(0, 10)} ${r.leadData!.name} · ${r.leadData!.contact}: ${r.leadData!.summary.slice(0, 120)}`));
  return lines.join("\n");
}
