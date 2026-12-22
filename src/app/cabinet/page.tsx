import { requireClientPage } from "@/server/agent/cabinet-auth";
import { agentStore } from "@/server/agent/store";
import { clientMonth, series } from "@/server/agent/summary";
import { PLANS, TRIAL_CHATS } from "@/agent/plans";
import { siteUrl } from "@/lib/seo";
import { socialLinks } from "@/data/navigation";
import { forClient } from "@/server/agent/types";
import { CabinetApp } from "@/components/agent-cabinet/CabinetApp";

/** The client's own cabinet: their chats, leads, limit and assistant settings. */
export default async function CabinetPage() {
  const client = await requireClientPage();
  const store = agentStore()!;
  const since = new Date(Date.now() - 62 * 86400e3).toISOString();
  const [stats, recent, leads, payments] = await Promise.all([
    store.convStats(since, client.id),
    store.conversations({ clientId: client.id, limit: 50 }),
    store.conversations({ clientId: client.id, leadsOnly: true, limit: 50 }),
    store.payments(client.id),
  ]);
  const month = clientMonth(client, stats);
  return (
    <CabinetApp
      // owner notes are private to MIROFORM
      client={{ ...client, notes: "" }}
      // the client sees chats and leads, not our AI cost or margin
      month={{ chats: month.chats, leads: month.leads, messages: month.messages, limit: month.limit, state: month.state, days: month.days, works: month.works, priceUah: month.priceUah }}
      series={series(stats, 30)}
      recent={recent.map(forClient)}
      leads={leads.map(forClient)}
      payments={payments}
      planName={PLANS[client.plan].name}
      trialChats={TRIAL_CHATS}
      widgetSrc={`${new URL(siteUrl).origin}/agent/widget.js`}
      managerUrl={socialLinks.telegram}
    />
  );
}
