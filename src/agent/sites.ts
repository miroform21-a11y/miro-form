import { siteUrl } from "@/lib/seo";

/**
 * Sites the AI agent answers for. One endpoint (/api/agent) serves miro-form.com and any client site:
 * the widget sends its `site` id, the request is accepted only from that site's origins,
 * and the agent answers only from that site's knowledge.
 *
 * To add a client site: add an entry with its origins, name and knowledge text,
 * then put on the client site (any engine — Tilda, Framer, Webflow, WordPress, plain HTML):
 *   <script src="https://www.miro-form.com/agent/widget.js" data-site="<id>" defer></script>
 */
export type AgentSite = {
  id: string;
  /** Exact origins allowed to call the agent, e.g. "https://client.com" */
  origins: string[];
  /** Business name the agent speaks for */
  name: string;
  /** "cms" = MIROFORM's own published site content; otherwise a fixed text written for the client */
  knowledge: "cms" | string;
  /** Extra rules for this business (tone, what to offer, what never to say) */
  rules?: string;
};

const vercelOrigins = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
  .filter(Boolean)
  .map((host) => `https://${host}`);

export const agentSites: AgentSite[] = [
  {
    id: "miroform",
    origins: [new URL(siteUrl).origin, "https://miro-form.com", ...vercelOrigins],
    name: "MIROFORM",
    knowledge: "cms",
    rules: [
      "Ніколи не згадуй Tilda: платформи, з якими ми працюємо, — Figma, Framer, Webflow, Next.js.",
      "Коли людина готова обговорити проєкт, запропонуй залишити ім'я та телефон або Telegram — менеджер напише сам.",
    ].join("\n"),
  },
];

export const findSite = (id: unknown) => (typeof id === "string" ? agentSites.find((s) => s.id === id) : undefined);

/** Origin check: the site's own origins; off Vercel (local runs) also localhost. */
export function originAllowed(site: AgentSite, origin: string | null) {
  if (!origin) return false;
  if (site.origins.includes(origin)) return true;
  return !process.env.VERCEL && /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?$/.test(origin);
}
