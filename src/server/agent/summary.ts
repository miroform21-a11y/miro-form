import "server-only";
import { USD_UAH, accessState, chatLimit, countsAsIncome, kyivDay, monthStartIso, monthlyPrice, type AccessState } from "@/agent/plans";
import type { AgentClient, ConvStat, Payment } from "./types";

/** Numbers for one client this month */
export type ClientMonth = {
  chats: number;
  leads: number;
  messages: number;
  costUah: number;
  limit: number;
  state: AccessState;
  works: boolean;
  days: number | null;
  priceUah: number;
  /** price − AI cost, for paying clients */
  marginUah: number | null;
};

export const usdUah = () => {
  const v = Number(process.env.AGENT_USD_UAH);
  return Number.isFinite(v) && v > 10 && v < 200 ? v : USD_UAH;
};

/** Per-day chats and leads for the last `days` days (Kyiv calendar), oldest first */
export function series(stats: ConvStat[], days: number, today = kyivDay()) {
  const out: { day: string; chats: number; leads: number }[] = [];
  const index = new Map<string, number>();
  const base = new Date(`${today}T12:00:00Z`);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() - i);
    const day = d.toISOString().slice(0, 10);
    index.set(day, out.length);
    out.push({ day, chats: 0, leads: 0 });
  }
  for (const s of stats) {
    const i = index.get(kyivDay(new Date(s.startedAt)));
    if (i === undefined) continue;
    out[i].chats++;
    if (s.lead) out[i].leads++;
  }
  return out;
}

export function clientMonth(c: AgentClient, stats: ConvStat[], rate = usdUah()): ClientMonth {
  const since = monthStartIso();
  const mine = stats.filter((s) => s.clientId === c.id && s.startedAt >= since);
  const costUah = mine.reduce((a, s) => a + s.costUsd, 0) * rate;
  const a = accessState(c);
  const priceUah = c.internal ? 0 : monthlyPrice(c);
  return {
    chats: mine.length,
    leads: mine.filter((s) => s.lead).length,
    messages: mine.reduce((a, s) => a + s.messages, 0),
    costUah,
    limit: chatLimit(c),
    state: a.state,
    works: a.works,
    days: a.days,
    priceUah,
    marginUah: countsAsIncome(c) ? priceUah - costUah : null,
  };
}

/** The owner's totals: income, AI cost, profit, chats, leads, who waits for payment */
export function totals(clients: AgentClient[], stats: ConvStat[], payments: Payment[], rate = usdUah()) {
  const since = monthStartIso();
  const month = kyivDay().slice(0, 7);
  const months = clients.map((c) => ({ c, m: clientMonth(c, stats, rate) }));
  const income = months.reduce((a, { c, m }) => a + (countsAsIncome(c) ? m.priceUah : 0), 0);
  const thisMonth = stats.filter((s) => s.startedAt >= since);
  const costUah = thisMonth.reduce((a, s) => a + s.costUsd, 0) * rate;
  const received = payments.filter((p) => p.paidAt.slice(0, 7) === month).reduce((a, p) => a + p.amountUah, 0);
  const waiting = months.filter(({ m }) => m.state === "soon" || m.state === "grace" || m.state === "overdue" || m.state === "trial-ended").length;
  return {
    income,
    received,
    costUah,
    profit: income - costUah,
    chats: thisMonth.length,
    leads: thisMonth.filter((s) => s.lead).length,
    paying: months.filter(({ c }) => countsAsIncome(c)).length,
    trials: months.filter(({ m }) => m.state === "trial").length,
    waiting,
    clients: clients.filter((c) => !c.internal).length,
  };
}
