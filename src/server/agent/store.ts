import "server-only";
import { promises as fs } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/server/cms/env";
import { kyivDay, type ClientStatus, type PlanId } from "@/agent/plans";
import {
  normalizeConfig,
  normalizeOwner,
  type AgentClient,
  type ClientInput,
  type Conversation,
  type ConvStat,
  type LeadData,
  type Message,
  type Payment,
} from "./types";

/**
 * Storage of the AI-assistant platform. Two implementations behind one interface:
 *   - Supabase (production): tables from supabase/migrations/20261222_0001_agent.sql, secret key, server only;
 *   - a JSON file in the temp folder (AGENT_STORE=local, local machine only) to try everything without a database.
 *
 * This module does no authorization. Callers decide: the HQ calls it after requireAdmin(), the cabinet after
 * requireClient() and only with that client's id, the public chat API only beginTurn/endTurn for the client it
 * resolved from the widget's site id and origin.
 */

export type TurnStart = "ok" | "limit" | "foreign";
export type TurnEnd = {
  conversationId: string;
  user: string;
  assistant: string;
  model: string;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  costUsd: number;
  lead: LeadData | null;
};
export type ConvQuery = { clientId?: string; q?: string; leadsOnly?: boolean; limit?: number; since?: string };

export interface AgentStore {
  kind: "supabase" | "local";
  listClients(): Promise<AgentClient[]>;
  getClient(id: string): Promise<AgentClient | null>;
  clientBySlug(slug: string): Promise<AgentClient | null>;
  clientByKeyHash(hash: string): Promise<AgentClient | null>;
  createClient(input: ClientInput): Promise<AgentClient>;
  updateClient(id: string, patch: Partial<ClientInput>): Promise<AgentClient>;
  deleteClient(id: string): Promise<void>;
  setKeyHash(id: string, hash: string | null): Promise<void>;
  /** sha256 of the client's cabinet key (only to bind cabinet sessions to the current key) */
  keyHashOf(id: string): Promise<string | null>;
  beginTurn(clientId: string, conversationId: string, limit: number, locale: string, page: string, visitor: string): Promise<TurnStart>;
  endTurn(t: TurnEnd): Promise<void>;
  conversations(q: ConvQuery): Promise<Conversation[]>;
  conversation(id: string): Promise<Conversation | null>;
  messages(conversationId: string): Promise<Message[]>;
  convStats(since: string, clientId?: string): Promise<ConvStat[]>;
  payments(clientId?: string): Promise<Payment[]>;
  addPayment(p: Omit<Payment, "id">): Promise<void>;
}

/* ---------------- row mapping ---------------- */

type ClientRow = {
  id: string;
  slug: string;
  name: string;
  origins: string[] | null;
  plan: PlanId;
  status: ClientStatus;
  trial_until: string | null;
  paid_until: string | null;
  price_uah: number | null;
  internal: boolean;
  owner: unknown;
  notes: string;
  config: unknown;
  tg_chat_id: string | null;
  cabinet_key_hash: string | null;
  created_at: string;
  updated_at: string;
};

const CLIENT_COLUMNS = "id,slug,name,origins,plan,status,trial_until,paid_until,price_uah,internal,owner,notes,config,tg_chat_id,cabinet_key_hash,created_at,updated_at";

function toClient(r: ClientRow): AgentClient {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    origins: r.origins ?? [],
    plan: r.plan,
    status: r.status,
    trialUntil: r.trial_until,
    paidUntil: r.paid_until,
    priceUah: r.price_uah,
    internal: r.internal,
    owner: normalizeOwner(r.owner),
    notes: r.notes ?? "",
    config: normalizeConfig(r.config),
    tgChatId: r.tg_chat_id,
    hasCabinetKey: !!r.cabinet_key_hash,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function toRow(p: Partial<ClientInput>): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  if (p.slug !== undefined) r.slug = p.slug;
  if (p.name !== undefined) r.name = p.name;
  if (p.origins !== undefined) r.origins = p.origins;
  if (p.plan !== undefined) r.plan = p.plan;
  if (p.status !== undefined) r.status = p.status;
  if (p.trialUntil !== undefined) r.trial_until = p.trialUntil;
  if (p.paidUntil !== undefined) r.paid_until = p.paidUntil;
  if (p.priceUah !== undefined) r.price_uah = p.priceUah;
  if (p.internal !== undefined) r.internal = p.internal;
  if (p.owner !== undefined) r.owner = p.owner;
  if (p.notes !== undefined) r.notes = p.notes;
  if (p.config !== undefined) r.config = p.config;
  if (p.tgChatId !== undefined) r.tg_chat_id = p.tgChatId;
  return r;
}

type ConvRow = {
  id: string;
  client_id: string;
  started_at: string;
  last_at: string;
  locale: "uk" | "en";
  page: string;
  messages: number;
  lead: boolean;
  lead_data: LeadData | null;
  model: string;
  cost_usd: number | string;
};
const CONV_COLUMNS = "id,client_id,started_at,last_at,locale,page,messages,lead,lead_data,model,cost_usd";
const toConv = (r: ConvRow, preview = ""): Conversation => ({
  id: r.id,
  clientId: r.client_id,
  startedAt: r.started_at,
  lastAt: r.last_at,
  locale: r.locale,
  page: r.page,
  messages: r.messages,
  lead: r.lead,
  leadData: r.lead_data,
  model: r.model,
  costUsd: Number(r.cost_usd) || 0,
  preview,
});

/* ---------------- Supabase ---------------- */

class DbError extends Error {}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new DbError(`agent db: ${res.error.message}`);
  return res.data;
}

/** Characters that mean something to PostgREST filters / LIKE are removed from a search string. */
const searchable = (q: string) => q.replace(/[%_,()*\\:."']/g, " ").trim().slice(0, 80);

function supabaseStore(db: SupabaseClient): AgentStore {
  const one = async (column: string, value: string) => {
    const row = check(await db.from("agent_clients").select(CLIENT_COLUMNS).eq(column, value).maybeSingle()) as ClientRow | null;
    return row ? toClient(row) : null;
  };

  const previews = async (ids: string[]) => {
    const map = new Map<string, string>();
    if (!ids.length) return map;
    const rows = check(await db.from("agent_messages").select("conversation_id,content,id").in("conversation_id", ids).eq("role", "user").order("id", { ascending: true }).limit(ids.length * 4)) as {
      conversation_id: string;
      content: string;
    }[];
    for (const r of rows) if (!map.has(r.conversation_id)) map.set(r.conversation_id, r.content.slice(0, 160));
    return map;
  };

  return {
    kind: "supabase",
    async listClients() {
      const rows = check(await db.from("agent_clients").select(CLIENT_COLUMNS).order("created_at", { ascending: false })) as ClientRow[];
      return rows.map(toClient);
    },
    getClient: (id) => one("id", id),
    clientBySlug: (slug) => one("slug", slug),
    clientByKeyHash: (hash) => one("cabinet_key_hash", hash),
    async createClient(input) {
      const row = check(await db.from("agent_clients").insert(toRow(input)).select(CLIENT_COLUMNS).single()) as ClientRow;
      return toClient(row);
    },
    async updateClient(id, patch) {
      const row = check(await db.from("agent_clients").update({ ...toRow(patch), updated_at: new Date().toISOString() }).eq("id", id).select(CLIENT_COLUMNS).single()) as ClientRow;
      return toClient(row);
    },
    async deleteClient(id) {
      check(await db.from("agent_clients").delete().eq("id", id).eq("internal", false));
    },
    async setKeyHash(id, hash) {
      check(await db.from("agent_clients").update({ cabinet_key_hash: hash, updated_at: new Date().toISOString() }).eq("id", id));
    },
    async keyHashOf(id) {
      const row = check(await db.from("agent_clients").select("cabinet_key_hash").eq("id", id).maybeSingle()) as { cabinet_key_hash: string | null } | null;
      return row?.cabinet_key_hash ?? null;
    },
    async beginTurn(clientId, conversationId, limit, locale, page, visitor) {
      const res = check(
        await db.rpc("agent_begin_turn", { p_client: clientId, p_conversation: conversationId, p_limit: limit, p_locale: locale, p_page: page, p_visitor: visitor }),
      ) as string;
      return res === "limit" || res === "foreign" ? res : "ok";
    },
    async endTurn(t) {
      check(
        await db.rpc("agent_end_turn", {
          p_conversation: t.conversationId,
          p_user: t.user,
          p_assistant: t.assistant,
          p_model: t.model,
          p_input: t.input,
          p_output: t.output,
          p_cache_read: t.cacheRead,
          p_cache_write: t.cacheWrite,
          p_cost: t.costUsd,
          p_lead: t.lead,
        }),
      );
    },
    async conversations({ clientId, q, leadsOnly, limit = 50, since }) {
      let query = db.from("agent_conversations").select(CONV_COLUMNS).order("last_at", { ascending: false }).limit(Math.min(limit, 200));
      if (clientId) query = query.eq("client_id", clientId);
      if (leadsOnly) query = query.eq("lead", true);
      if (since) query = query.gte("started_at", since);
      const s = q ? searchable(q) : "";
      if (s) {
        const hits = check(await db.from("agent_messages").select("conversation_id").ilike("content", `%${s}%`).order("id", { ascending: false }).limit(500)) as { conversation_id: string }[];
        const ids = [...new Set(hits.map((h) => h.conversation_id))];
        if (!ids.length) return [];
        query = query.in("id", ids.slice(0, 300));
      }
      const rows = check(await query) as ConvRow[];
      const pv = await previews(rows.map((r) => r.id));
      return rows.map((r) => toConv(r, pv.get(r.id)));
    },
    async conversation(id) {
      const row = check(await db.from("agent_conversations").select(CONV_COLUMNS).eq("id", id).maybeSingle()) as ConvRow | null;
      if (!row) return null;
      return toConv(row, (await previews([id])).get(id));
    },
    async messages(conversationId) {
      const rows = check(await db.from("agent_messages").select("role,content,created_at").eq("conversation_id", conversationId).order("id", { ascending: true }).limit(400)) as {
        role: "user" | "assistant";
        content: string;
        created_at: string;
      }[];
      return rows.map((r) => ({ role: r.role, content: r.content, createdAt: r.created_at }));
    },
    async convStats(since, clientId) {
      let query = db.from("agent_conversations").select("client_id,started_at,lead,cost_usd,messages").gte("started_at", since).limit(50000);
      if (clientId) query = query.eq("client_id", clientId);
      const rows = check(await query) as { client_id: string; started_at: string; lead: boolean; cost_usd: number | string; messages: number }[];
      return rows.map((r) => ({ clientId: r.client_id, startedAt: r.started_at, lead: r.lead, costUsd: Number(r.cost_usd) || 0, messages: r.messages }));
    },
    async payments(clientId) {
      let query = db.from("agent_payments").select("id,client_id,amount_uah,months,paid_at,note").order("paid_at", { ascending: false }).order("id", { ascending: false }).limit(500);
      if (clientId) query = query.eq("client_id", clientId);
      const rows = check(await query) as { id: number; client_id: string; amount_uah: number; months: number; paid_at: string; note: string }[];
      return rows.map((r) => ({ id: r.id, clientId: r.client_id, amountUah: r.amount_uah, months: r.months, paidAt: r.paid_at, note: r.note }));
    },
    async addPayment(p) {
      check(await db.from("agent_payments").insert({ client_id: p.clientId, amount_uah: p.amountUah, months: p.months, paid_at: p.paidAt, note: p.note }));
    },
  };
}

/* ---------------- local JSON file (development only) ---------------- */

type LocalData = {
  clients: (ClientRow & { cabinet_key_hash: string | null })[];
  conversations: (ConvRow & { visitor: string })[];
  messages: { id: number; conversation_id: string; role: "user" | "assistant"; content: string; created_at: string }[];
  payments: { id: number; client_id: string; amount_uah: number; months: number; paid_at: string; note: string }[];
  seq: number;
};

const LOCAL_FILE = join(tmpdir(), "miroform-agent-local.json");

function localStore(): AgentStore {
  let chain: Promise<unknown> = Promise.resolve();
  const read = async (): Promise<LocalData> => {
    try {
      return JSON.parse(await fs.readFile(LOCAL_FILE, "utf8")) as LocalData;
    } catch {
      const now = new Date().toISOString();
      const seed: LocalData = {
        clients: [
          {
            id: randomUUID(),
            slug: "miroform",
            name: "MIROFORM",
            origins: ["https://www.miro-form.com", "https://miro-form.com"],
            plan: "pro",
            status: "active",
            trial_until: null,
            paid_until: null,
            price_uah: null,
            internal: true,
            owner: {},
            notes: "",
            config: {},
            tg_chat_id: null,
            cabinet_key_hash: null,
            created_at: now,
            updated_at: now,
          },
        ],
        conversations: [],
        messages: [],
        payments: [],
        seq: 1,
      };
      // persisted at once, so every later read sees the same MIROFORM id
      await fs.writeFile(LOCAL_FILE, JSON.stringify(seed));
      return seed;
    }
  };
  /** Serialized read-modify-write, so parallel requests of one dev server don't lose writes */
  const tx = <T>(fn: (d: LocalData) => T | Promise<T>, write = true): Promise<T> => {
    const run = chain.then(async () => {
      const d = await read();
      const out = await fn(d);
      if (write) await fs.writeFile(LOCAL_FILE, JSON.stringify(d));
      return out;
    });
    chain = run.catch(() => undefined);
    return run;
  };
  const view = <T>(fn: (d: LocalData) => T) => tx(fn, false);
  const preview = (d: LocalData, id: string) => d.messages.find((m) => m.conversation_id === id && m.role === "user")?.content.slice(0, 160) ?? "";

  return {
    kind: "local",
    listClients: () => view((d) => [...d.clients].sort((a, b) => b.created_at.localeCompare(a.created_at)).map(toClient)),
    getClient: (id) => view((d) => d.clients.find((c) => c.id === id)).then((r) => (r ? toClient(r) : null)),
    clientBySlug: (slug) => view((d) => d.clients.find((c) => c.slug === slug)).then((r) => (r ? toClient(r) : null)),
    clientByKeyHash: (hash) => view((d) => d.clients.find((c) => c.cabinet_key_hash === hash)).then((r) => (r ? toClient(r) : null)),
    createClient: (input) =>
      tx((d) => {
        if (d.clients.some((c) => c.slug === input.slug)) throw new DbError("agent db: duplicate key value violates unique constraint slug");
        const now = new Date().toISOString();
        const row = { id: randomUUID(), cabinet_key_hash: null, created_at: now, updated_at: now, ...(toRow(input) as Omit<ClientRow, "id" | "created_at" | "updated_at" | "cabinet_key_hash">) } as ClientRow;
        d.clients.push(row);
        return toClient(row);
      }),
    updateClient: (id, patch) =>
      tx((d) => {
        const row = d.clients.find((c) => c.id === id);
        if (!row) throw new DbError("agent db: not found");
        if (patch.slug && d.clients.some((c) => c.slug === patch.slug && c.id !== id)) throw new DbError("agent db: duplicate key value violates unique constraint slug");
        Object.assign(row, toRow(patch), { updated_at: new Date().toISOString() });
        return toClient(row);
      }),
    deleteClient: (id) =>
      tx((d) => {
        if (d.clients.find((c) => c.id === id)?.internal) return;
        const convs = new Set(d.conversations.filter((c) => c.client_id === id).map((c) => c.id));
        d.clients = d.clients.filter((c) => c.id !== id);
        d.conversations = d.conversations.filter((c) => c.client_id !== id);
        d.messages = d.messages.filter((m) => !convs.has(m.conversation_id));
        d.payments = d.payments.filter((p) => p.client_id !== id);
      }),
    setKeyHash: (id, hash) =>
      tx((d) => {
        const row = d.clients.find((c) => c.id === id);
        if (row) row.cabinet_key_hash = hash;
      }),
    keyHashOf: (id) => view((d) => d.clients.find((c) => c.id === id)?.cabinet_key_hash ?? null),
    beginTurn: (clientId, conversationId, limit, locale, page, visitor) =>
      tx((d): TurnStart => {
        const existing = d.conversations.find((c) => c.id === conversationId);
        if (existing) return existing.client_id === clientId ? "ok" : "foreign";
        const month = kyivDay().slice(0, 7);
        const used = d.conversations.filter((c) => c.client_id === clientId && kyivDay(new Date(c.started_at)).slice(0, 7) === month).length;
        if (limit >= 0 && used >= limit) return "limit";
        const now = new Date().toISOString();
        d.conversations.push({ id: conversationId, client_id: clientId, started_at: now, last_at: now, locale: locale === "en" ? "en" : "uk", page, visitor, messages: 0, lead: false, lead_data: null, model: "", cost_usd: 0 });
        return "ok";
      }),
    endTurn: (t) =>
      tx((d) => {
        const c = d.conversations.find((x) => x.id === t.conversationId);
        if (!c) return;
        const now = new Date().toISOString();
        d.messages.push({ id: d.seq++, conversation_id: c.id, role: "user", content: t.user, created_at: now });
        if (t.assistant) d.messages.push({ id: d.seq++, conversation_id: c.id, role: "assistant", content: t.assistant, created_at: now });
        c.last_at = now;
        c.messages += t.assistant ? 2 : 1;
        c.model = t.model || c.model;
        c.cost_usd = Number(c.cost_usd) + t.costUsd;
        if (t.lead) {
          c.lead = true;
          c.lead_data = t.lead;
        }
      }),
    conversations: ({ clientId, q, leadsOnly, limit = 50, since }) =>
      view((d) => {
        const s = q?.trim().toLowerCase();
        return d.conversations
          .filter((c) => (!clientId || c.client_id === clientId) && (!leadsOnly || c.lead) && (!since || c.started_at >= since))
          .filter((c) => !s || d.messages.some((m) => m.conversation_id === c.id && m.content.toLowerCase().includes(s)))
          .sort((a, b) => b.last_at.localeCompare(a.last_at))
          .slice(0, Math.min(limit, 200))
          .map((c) => toConv(c, preview(d, c.id)));
      }),
    conversation: (id) =>
      view((d) => {
        const c = d.conversations.find((x) => x.id === id);
        return c ? toConv(c, preview(d, c.id)) : null;
      }),
    messages: (id) => view((d) => d.messages.filter((m) => m.conversation_id === id).map((m) => ({ role: m.role, content: m.content, createdAt: m.created_at }))),
    convStats: (since, clientId) =>
      view((d) =>
        d.conversations
          .filter((c) => c.started_at >= since && (!clientId || c.client_id === clientId))
          .map((c) => ({ clientId: c.client_id, startedAt: c.started_at, lead: c.lead, costUsd: Number(c.cost_usd) || 0, messages: c.messages })),
      ),
    payments: (clientId) =>
      view((d) =>
        d.payments
          .filter((p) => !clientId || p.client_id === clientId)
          .sort((a, b) => b.paid_at.localeCompare(a.paid_at) || b.id - a.id)
          .map((r) => ({ id: r.id, clientId: r.client_id, amountUah: r.amount_uah, months: r.months, paidAt: r.paid_at, note: r.note })),
      ),
    addPayment: (p) =>
      tx((d) => {
        d.payments.push({ id: d.seq++, client_id: p.clientId, amount_uah: p.amountUah, months: p.months, paid_at: p.paidAt, note: p.note });
      }),
  };
}

/* ---------------- choice ---------------- */

let cached: AgentStore | null | undefined;

/** The store, or null when none is available (production without Supabase). */
export function agentStore(): AgentStore | null {
  if (cached !== undefined) return cached;
  if (process.env.AGENT_STORE === "local" && !process.env.VERCEL) return (cached = localStore());
  const cfg = supabaseConfig();
  if (cfg) {
    const db = createClient(cfg.url, cfg.secretKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
    return (cached = supabaseStore(db));
  }
  return (cached = process.env.VERCEL ? null : localStore());
}

/** "Unique slug taken" from either store, for a friendly message */
export const isDuplicateSlug = (e: unknown) => e instanceof Error && /duplicate key|unique/i.test(e.message);
