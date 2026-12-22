import "server-only";
import { siteUrl } from "@/lib/seo";
import { accessState, chatLimit } from "@/agent/plans";
import { agentStore } from "@/server/agent/store";
import { DEFAULT_CONFIG, type AgentClient, type AgentConfig } from "@/server/agent/types";

/**
 * Sites the AI agent answers for. One endpoint (/api/agent) serves miro-form.com and every client site:
 * the widget sends its `site` id (the client's slug), the request is accepted only from that site's origins,
 * and the agent answers only from that site's knowledge.
 *
 * Clients live in the database (owner HQ /admin/agent). To install on a client site, any engine:
 *   <script src="https://www.miro-form.com/agent/widget.js" data-site="<slug>" defer></script>
 * MIROFORM's own site is also a client row (internal), with a built-in fallback when the database is unavailable.
 */
export type AgentSite = {
  id: string;
  /** Database id; null for the built-in fallback (nothing is logged then) */
  clientId: string | null;
  origins: string[];
  name: string;
  /** "cms" = MIROFORM's own published site content; otherwise the client's knowledge text */
  knowledge: "cms" | string;
  rules: string;
  config: AgentConfig;
  /** Chats a month (-1 = no limit) */
  limit: number;
  /** false = trial ended, unpaid or blocked: the widget stays hidden */
  works: boolean;
  /** Client's own Telegram chat for leads; null = MIROFORM's chat */
  tgChatId: string | null;
  internal: boolean;
};

const vercelOrigins = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
  .filter(Boolean)
  .map((host) => `https://${host}`);

const MIROFORM_RULES = [
  "Ніколи не згадуй Tilda: платформи, з якими ми працюємо, — Figma, Framer, Webflow, Next.js.",
  "Коли людина готова обговорити проєкт, запропонуй залишити ім'я та телефон або Telegram — менеджер напише сам.",
].join("\n");

export const MIROFORM_CONFIG: AgentConfig = {
  ...DEFAULT_CONFIG,
  assistantName: "MIROFORM AI",
  avatar: "M",
  greeting: {
    uk: "Привіт! Я AI-асистент MIROFORM. Підкажу про послуги, терміни та вартість — або передам ваш запит менеджеру.",
    en: "Hi! I'm the MIROFORM AI assistant. Ask me about services, timelines and pricing — or I'll pass your request to a manager.",
  },
  chips: { uk: ["Скільки коштує сайт?", "Які терміни?", "Хочу обговорити проєкт"], en: ["How much is a website?", "How long does it take?", "I want to discuss a project"] },
  // our own site: window D «Синьо-лаймове сяйво», «Спитати AI» pill with the still glow blob and «AI» (Figma 7.5);
  // the logo is the chat header avatar
  theme: "aurora",
  launcher: "pill",
  art: "glow",
  logo: "/agent/miroform-logo.webp",
};

const builtInMiroform: AgentSite = {
  id: "miroform",
  clientId: null,
  origins: [new URL(siteUrl).origin, "https://miro-form.com", ...vercelOrigins],
  name: "MIROFORM",
  knowledge: "cms",
  rules: MIROFORM_RULES,
  config: MIROFORM_CONFIG,
  limit: -1,
  works: true,
  tgChatId: null,
  internal: true,
};

export const TONE_RULE: Record<AgentConfig["tone"], string> = {
  friendly: "Тон: дружній і теплий, звертайся на «ви», без зайвої офіційності.",
  business: "Тон: діловий і стриманий, коротко і по суті, на «ви».",
  fun: "Тон: легкий і з гумором, можна емодзі в міру, але відповідь має бути корисною.",
};

function fromClient(c: AgentClient): AgentSite {
  const extra = [TONE_RULE[c.config.tone], c.config.rules.trim()];
  if (c.internal) {
    // our own site: knowledge from the CMS and origins of every deployment; the row adds settings, Telegram and logging
    const custom = c.config.knowledge.trim();
    return {
      ...builtInMiroform,
      clientId: c.id,
      origins: [...new Set([...builtInMiroform.origins, ...c.origins])],
      rules: [MIROFORM_RULES, ...extra, custom && `Додатково до бази знань:\n${custom}`].filter(Boolean).join("\n"),
      // an untouched row (default name) keeps the MIROFORM look
      config: c.config.assistantName === DEFAULT_CONFIG.assistantName ? MIROFORM_CONFIG : c.config,
      tgChatId: c.tgChatId,
    };
  }
  return {
    id: c.slug,
    clientId: c.id,
    origins: c.origins,
    name: c.name,
    knowledge: c.config.knowledge.trim() || `${c.name}. Детальної інформації поки немає — на всі питання пропонуй залишити контакт менеджеру.`,
    rules: extra.filter(Boolean).join("\n"),
    config: c.config,
    limit: chatLimit(c),
    works: accessState(c).works,
    tgChatId: c.tgChatId,
    internal: false,
  };
}

/** The site for a widget's `site` id; undefined when unknown. Falls back to the built-in MIROFORM site. */
export async function resolveSite(id: unknown): Promise<AgentSite | undefined> {
  if (typeof id !== "string" || !/^[a-z0-9][a-z0-9-]{1,39}$/.test(id)) return undefined;
  const store = agentStore();
  if (store) {
    try {
      const client = await store.clientBySlug(id);
      if (client) return fromClient(client);
    } catch (e) {
      console.error(`[agent] client lookup failed: ${(e as Error).message.slice(0, 120)}`);
    }
  }
  return id === "miroform" ? builtInMiroform : undefined;
}

/** Origin check: the site's own origins; off Vercel (local runs) also localhost. */
export function originAllowed(site: AgentSite, origin: string | null) {
  if (!origin) return false;
  if (site.origins.includes(origin)) return true;
  return !process.env.VERCEL && /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?$/.test(origin);
}
