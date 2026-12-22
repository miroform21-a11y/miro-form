import type { ClientStatus, PlanId } from "@/agent/plans";

export type Tone = "friendly" | "business" | "fun";

/** What the client's assistant looks like and knows. Editable in the HQ and in the client cabinet. */
export type AgentConfig = {
  /** Name in the chat header, e.g. «Оля» or «Асистент Dental» */
  assistantName: string;
  /** Accent colour #RRGGBB */
  color: string;
  /** 1–2 letters shown in the avatar circle */
  avatar: string;
  greeting: { uk: string; en: string };
  chips: { uk: string[]; en: string[] };
  tone: Tone;
  /** Everything the assistant may answer from: prices, terms, delivery, hours, FAQ… */
  knowledge: string;
  /** Extra rules: what to offer, what never to say */
  rules: string;
  position: "right" | "left";
  /** Seconds before the greeting pops up by itself; 0 = never */
  autoOpenSec: number;
};

export type Owner = { name: string; phone: string; email: string; telegram: string };

export type AgentClient = {
  id: string;
  slug: string;
  name: string;
  origins: string[];
  plan: PlanId;
  status: ClientStatus;
  trialUntil: string | null;
  paidUntil: string | null;
  priceUah: number | null;
  internal: boolean;
  owner: Owner;
  notes: string;
  config: AgentConfig;
  tgChatId: string | null;
  hasCabinetKey: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ClientInput = Omit<AgentClient, "id" | "hasCabinetKey" | "createdAt" | "updatedAt">;

export type LeadData = { name: string; contact: string; summary: string };

export type Conversation = {
  id: string;
  clientId: string;
  startedAt: string;
  lastAt: string;
  locale: "uk" | "en";
  page: string;
  messages: number;
  lead: boolean;
  leadData: LeadData | null;
  model: string;
  costUsd: number;
  /** First visitor message */
  preview: string;
};

/** What a client may see of a conversation: no AI model or cost */
export const forClient = (c: Conversation): Conversation => ({ ...c, model: "", costUsd: 0 });

export type Message = { role: "user" | "assistant"; content: string; createdAt: string };

export type Payment = { id: number; clientId: string; amountUah: number; months: number; paidAt: string; note: string };

/** One conversation row, as much as the stats need */
export type ConvStat = { clientId: string; startedAt: string; lead: boolean; costUsd: number; messages: number };

export const EMPTY_OWNER: Owner = { name: "", phone: "", email: "", telegram: "" };

export const DEFAULT_CONFIG: AgentConfig = {
  assistantName: "AI-асистент",
  color: "#AEEE05",
  avatar: "AI",
  greeting: {
    uk: "Вітаю! Я AI-асистент. Підкажу ціни, терміни та умови — або передам ваш запит менеджеру.",
    en: "Hi! I'm an AI assistant. Ask me about prices, timelines and terms — or I'll pass your request to a manager.",
  },
  chips: { uk: ["Скільки коштує?", "Які терміни?", "Зв'язатися з менеджером"], en: ["How much is it?", "How long does it take?", "Talk to a manager"] },
  tone: "friendly",
  knowledge: "",
  rules: "",
  position: "right",
  autoOpenSec: 0,
};

const str = (v: unknown, max: number, fallback = "") => (typeof v === "string" ? v.slice(0, max) : fallback);
const list = (v: unknown, n: number, max: number) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "").slice(0, n).map((x) => x.trim().slice(0, max)) : [];

/** Any stored / submitted value → a complete, bounded config (unknown keys dropped) */
export function normalizeConfig(v: unknown): AgentConfig {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const g = (o.greeting && typeof o.greeting === "object" ? o.greeting : {}) as Record<string, unknown>;
  const c = (o.chips && typeof o.chips === "object" ? o.chips : {}) as Record<string, unknown>;
  const color = str(o.color, 7);
  return {
    assistantName: str(o.assistantName, 60).trim() || DEFAULT_CONFIG.assistantName,
    color: /^#[0-9a-fA-F]{6}$/.test(color) ? color.toUpperCase() : DEFAULT_CONFIG.color,
    avatar: str(o.avatar, 2).trim() || DEFAULT_CONFIG.avatar,
    greeting: { uk: str(g.uk, 400).trim() || DEFAULT_CONFIG.greeting.uk, en: str(g.en, 400).trim() || DEFAULT_CONFIG.greeting.en },
    chips: { uk: list(c.uk, 4, 60), en: list(c.en, 4, 60) },
    tone: o.tone === "business" || o.tone === "fun" ? o.tone : "friendly",
    knowledge: str(o.knowledge, 40000),
    rules: str(o.rules, 4000),
    position: o.position === "left" ? "left" : "right",
    autoOpenSec: Math.max(0, Math.min(120, Math.round(Number(o.autoOpenSec) || 0))),
  };
}

export function normalizeOwner(v: unknown): Owner {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return { name: str(o.name, 80).trim(), phone: str(o.phone, 40).trim(), email: str(o.email, 120).trim(), telegram: str(o.telegram, 60).trim() };
}
