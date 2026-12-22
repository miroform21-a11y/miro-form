/**
 * AI-assistant subscription: plans, limits, access state and AI cost. Shared by the server, the owner HQ
 * (/admin/agent) and the client cabinet (/cabinet); nothing secret here.
 */

export type PlanId = "start" | "business" | "pro";
export type ClientStatus = "trial" | "active" | "blocked";

export const PLANS: Record<PlanId, { name: string; priceUah: number; chats: number }> = {
  start: { name: "Старт", priceUah: 399, chats: 300 },
  business: { name: "Бізнес", priceUah: 1199, chats: 1000 },
  pro: { name: "Про", priceUah: 2199, chats: 3000 },
};
export const PLAN_IDS = Object.keys(PLANS) as PlanId[];

/** Chats a month on the trial, whatever the plan */
export const TRIAL_CHATS = 100;
export const TRIAL_DAYS = 14;
/** Days a client keeps working after paid_until before the widget switches off */
export const GRACE_DAYS = 5;

/** Hryvnias per dollar for the AI cost (AGENT_USD_UAH on the server can override it). */
export const USD_UAH = 41.5;

/** Dollars per million tokens. Cache writes are 5-minute ephemeral (1.25x input). */
const MODEL_PRICES: { match: RegExp; input: number; output: number; cacheRead: number; cacheWrite: number }[] = [
  { match: /fable-5-2|mythos-5-2/, input: 8, output: 40, cacheRead: 0.2, cacheWrite: 10 },
  { match: /opus-5-5/, input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
  { match: /opus/, input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
  { match: /sonnet-5-5/, input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  { match: /sonnet/, input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 },
  { match: /haiku-5-5/, input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
  { match: /haiku/, input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 },
];

export type Usage = { input: number; output: number; cacheRead: number; cacheWrite: number };

export function costUsd(model: string, u: Usage): number {
  const p = MODEL_PRICES.find((m) => m.match.test(model)) ?? MODEL_PRICES[1];
  return (u.input * p.input + u.output * p.output + u.cacheRead * p.cacheRead + u.cacheWrite * p.cacheWrite) / 1e6;
}

/** Calendar day in Kyiv as YYYY-MM-DD */
export function kyivDay(d = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kyiv", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** First day of the current month in Kyiv, as an ISO instant (matches agent_month_start() in SQL) */
export function monthStartIso(now = new Date()): string {
  const [y, m] = kyivDay(now).split("-").map(Number);
  const noon = new Date(Date.UTC(y, m - 1, 1, 12));
  // "GMT+02:00" / "GMT+03:00": Kyiv's offset on the 1st (DST never switches at midnight of the 1st)
  const name = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Kyiv", timeZoneName: "longOffset" }).formatToParts(noon).find((p) => p.type === "timeZoneName")?.value ?? "GMT+02:00";
  const [, sign, hh, mm] = /GMT([+-])(\d{2}):?(\d{2})?/.exec(name) ?? ["", "+", "02", "00"];
  const offset = (sign === "-" ? -1 : 1) * (Number(hh) * 60 + Number(mm ?? 0));
  return new Date(Date.UTC(y, m - 1, 1) - offset * 60e3).toISOString();
}

export const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const addMonths = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`);
  const date = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(date, last));
  return d.toISOString().slice(0, 10);
};
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86400e3);

export type AccessState = "internal" | "trial" | "trial-ended" | "active" | "soon" | "grace" | "overdue" | "blocked";

export type BillingFields = { status: ClientStatus; internal: boolean; trialUntil: string | null; paidUntil: string | null };

/** Where a client stands today. `works` = the widget answers. */
export function accessState(c: BillingFields, today = kyivDay()): { state: AccessState; works: boolean; days: number | null } {
  if (c.internal) return { state: "internal", works: true, days: null };
  if (c.status === "blocked") return { state: "blocked", works: false, days: null };
  if (c.status === "trial") {
    if (!c.trialUntil) return { state: "trial", works: true, days: null };
    const days = daysBetween(today, c.trialUntil);
    return days >= 0 ? { state: "trial", works: true, days } : { state: "trial-ended", works: false, days };
  }
  if (!c.paidUntil) return { state: "overdue", works: false, days: null };
  const days = daysBetween(today, c.paidUntil);
  if (days > 3) return { state: "active", works: true, days };
  if (days >= 0) return { state: "soon", works: true, days };
  if (days >= -GRACE_DAYS) return { state: "grace", works: true, days };
  return { state: "overdue", works: false, days };
}

export const STATE_LABEL: Record<AccessState, string> = {
  internal: "Наш сайт",
  trial: "Пробний",
  "trial-ended": "Пробний закінчився",
  active: "Активний",
  soon: "Скоро оплата",
  grace: "Прострочено",
  overdue: "Вимкнено: не оплачено",
  blocked: "Заблоковано",
};

/** Chats a month this client may start */
export function chatLimit(c: { plan: PlanId; status: ClientStatus; internal: boolean }): number {
  if (c.internal) return -1;
  return c.status === "trial" ? TRIAL_CHATS : PLANS[c.plan].chats;
}

/** Monthly price in UAH (custom price wins) */
export const monthlyPrice = (c: { plan: PlanId; priceUah: number | null }) => c.priceUah ?? PLANS[c.plan].priceUah;

/** Counts towards the monthly income: a paying client (not ours, not on trial, not blocked or switched off) */
export function countsAsIncome(c: BillingFields) {
  const s = accessState(c).state;
  return s === "active" || s === "soon" || s === "grace";
}
