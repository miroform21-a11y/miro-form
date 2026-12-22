import "server-only";
import { PLAN_IDS, type ClientStatus, type PlanId } from "@/agent/plans";
import { normalizeConfig, normalizeOwner, type ClientInput } from "./types";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const day = (v: unknown) => (typeof v === "string" && DAY.test(v) && !Number.isNaN(Date.parse(v)) ? v : null);

/** "client.com, https://www.client.com/page" → ["https://client.com", "https://www.client.com"] (www added both ways) */
export function parseOrigins(v: unknown): string[] {
  const parts = (Array.isArray(v) ? v.join(",") : typeof v === "string" ? v : "").split(/[\s,;]+/).filter(Boolean);
  const out = new Set<string>();
  for (const raw of parts.slice(0, 10)) {
    try {
      const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      if (u.protocol !== "https:" && u.protocol !== "http:") continue;
      if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname) && u.hostname !== "localhost") continue;
      const host = u.hostname.toLowerCase();
      const port = u.port ? `:${u.port}` : "";
      out.add(`${u.protocol}//${host}${port}`);
      if (u.protocol === "https:" && !port) out.add(`https://${host.startsWith("www.") ? host.slice(4) : `www.${host}`}`);
    } catch {
      /* skip */
    }
  }
  return [...out].slice(0, 20);
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

export type InputResult = { ok: true; value: ClientInput } | { ok: false; error: string };

/** Everything the HQ form sends → a checked client */
export function parseClientInput(raw: unknown): InputResult {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const name = typeof o.name === "string" ? o.name.trim().slice(0, 120) : "";
  if (!name) return { ok: false, error: "Вкажіть назву клієнта." };
  const slug = typeof o.slug === "string" ? slugify(o.slug) : "";
  if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(slug)) return { ok: false, error: "Код для віджета: 2–40 латинських літер, цифр або дефісів." };
  const plan: PlanId = PLAN_IDS.includes(o.plan as PlanId) ? (o.plan as PlanId) : "start";
  const status: ClientStatus = o.status === "active" || o.status === "blocked" ? o.status : "trial";
  const price = o.priceUah === null || o.priceUah === "" || o.priceUah === undefined ? null : Math.round(Number(o.priceUah));
  if (price !== null && (!Number.isFinite(price) || price < 0 || price > 1_000_000)) return { ok: false, error: "Своя ціна: число від 0 до 1 000 000 грн." };
  const tg = typeof o.tgChatId === "string" ? o.tgChatId.trim() : "";
  if (tg && !/^-?\d{3,20}$/.test(tg)) return { ok: false, error: "ID чату Telegram — число, наприклад -1001234567890." };
  return {
    ok: true,
    value: {
      slug,
      name,
      origins: parseOrigins(o.origins),
      plan,
      status,
      trialUntil: day(o.trialUntil),
      paidUntil: day(o.paidUntil),
      priceUah: price,
      internal: false,
      owner: normalizeOwner(o.owner),
      notes: typeof o.notes === "string" ? o.notes.slice(0, 4000) : "",
      config: normalizeConfig(o.config),
      tgChatId: tg || null,
    },
  };
}
