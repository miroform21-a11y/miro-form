"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/cms/dal";
import { agentStore, isDuplicateSlug } from "@/server/agent/store";
import { parseClientInput } from "@/server/agent/validate";
import { newCabinetKey, hashCabinetKey } from "@/server/agent/cabinet-auth";
import { TRIAL_DAYS, addDays, addMonths, kyivDay, monthlyPrice } from "@/agent/plans";
import type { Conversation, Message } from "@/server/agent/types";

/** Owner HQ of the AI-assistant platform. Every action checks the admin session first. */

export type ActionResult = { ok: true; id?: string; key?: string } | { ok: false; error: string };

function store() {
  const s = agentStore();
  if (!s) throw new Error("База даних не підключена.");
  return s;
}

const fail = (e: unknown): ActionResult => {
  if (isDuplicateSlug(e)) return { ok: false, error: "Такий код віджета вже зайнятий іншим клієнтом." };
  console.error(`[agent-hq] ${(e as Error).message.slice(0, 200)}`);
  return { ok: false, error: /relation|does not exist|schema cache/i.test((e as Error).message) ? "Таблиці платформи ще не створені в базі (міграція 20261222_0001_agent.sql)." : "Не вдалося зберегти. Спробуйте ще раз." };
};

const done = (r: ActionResult) => {
  revalidatePath("/admin/agent");
  return r;
};

export async function saveClient(id: string | null, raw: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = parseClientInput(raw);
  if (!parsed.ok) return parsed;
  try {
    const s = store();
    if (id) {
      const before = await s.getClient(id);
      if (!before) return { ok: false, error: "Клієнта не знайдено." };
      // status and dates change only through their own actions (trial, payment, block), never from a stale form
      const value = { ...parsed.value, status: before.status, trialUntil: before.trialUntil, paidUntil: before.paidUntil, ...(before.internal ? { slug: before.slug, internal: true } : {}) };
      await s.updateClient(id, value);
      return done({ ok: true, id });
    }
    const value = { ...parsed.value };
    if (value.status === "trial" && !value.trialUntil) value.trialUntil = addDays(kyivDay(), TRIAL_DAYS);
    // paid from today: works through the grace days until the first payment is recorded
    if (value.status === "active" && !value.paidUntil) value.paidUntil = kyivDay();
    const c = await s.createClient(value);
    return done({ ok: true, id: c.id });
  } catch (e) {
    return fail(e);
  }
}

export async function deleteClient(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await store().deleteClient(id);
    return done({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

/** Trial on for `days` from today, or off (back to active if paid, else waits for payment) */
export async function setTrial(id: string, days: number | null, extend = false): Promise<ActionResult> {
  await requireAdmin();
  try {
    const s = store();
    const c = await s.getClient(id);
    if (!c || c.internal) return { ok: false, error: "Клієнта не знайдено." };
    if (days && days > 0) {
      const today = kyivDay();
      const from = extend && c.trialUntil && c.trialUntil > today ? c.trialUntil : today;
      const limit = addDays(today, 90);
      const until = addDays(from, Math.round(days));
      await s.updateClient(id, { status: "trial", trialUntil: until > limit ? limit : until });
    }
    else await s.updateClient(id, { status: "active", trialUntil: null });
    return done({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

export async function setBlocked(id: string, blocked: boolean): Promise<ActionResult> {
  await requireAdmin();
  try {
    const s = store();
    const c = await s.getClient(id);
    if (!c || c.internal) return { ok: false, error: "Клієнта не знайдено." };
    await s.updateClient(id, { status: blocked ? "blocked" : c.paidUntil ? "active" : "trial" });
    return done({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

/** Payment received: logged, and the paid period extended from today or from the current end, whichever is later */
export async function recordPayment(id: string, months: number, amount: number | null, note: string): Promise<ActionResult> {
  await requireAdmin();
  const m = Math.round(months);
  if (!(m >= 1 && m <= 36)) return { ok: false, error: "Термін оплати: від 1 до 36 місяців." };
  try {
    const s = store();
    const c = await s.getClient(id);
    if (!c || c.internal) return { ok: false, error: "Клієнта не знайдено." };
    const today = kyivDay();
    const from = c.paidUntil && c.paidUntil > today ? c.paidUntil : today;
    const sum = amount !== null && Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : monthlyPrice(c) * m;
    await s.addPayment({ clientId: id, amountUah: sum, months: m, paidAt: today, note: note.slice(0, 300) });
    await s.updateClient(id, { status: "active", paidUntil: addMonths(from, m), trialUntil: null });
    return done({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

/** A new cabinet key: shown once, the old key and every open session stop working */
export async function issueKey(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const key = newCabinetKey();
    await store().setKeyHash(id, hashCabinetKey(key));
    return done({ ok: true, key });
  } catch (e) {
    return fail(e);
  }
}

export async function revokeKey(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await store().setKeyHash(id, null);
    return done({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

export async function loadConversation(id: string): Promise<{ conversation: Conversation; messages: Message[] } | null> {
  await requireAdmin();
  const s = store();
  const conversation = await s.conversation(id);
  if (!conversation) return null;
  return { conversation, messages: await s.messages(id) };
}

export async function searchConversations(q: { clientId?: string; q?: string; leadsOnly?: boolean }): Promise<Conversation[]> {
  await requireAdmin();
  return store().conversations({ clientId: q.clientId || undefined, q: q.q?.slice(0, 80), leadsOnly: !!q.leadsOnly, limit: 100 });
}
