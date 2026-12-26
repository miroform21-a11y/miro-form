import type { Locale } from "@/i18n/locale";
import { getPublishedOrBuiltIn } from "@/server/cms/published";
import type { AgentSite } from "./sites";
import { VOICE_KNOWLEDGE } from "./voice";

/** Sections of the published site the agent may answer from (forms, SEO, privacy texts are left out). */
const SECTIONS = ["hero", "services", "works", "about", "facts", "process", "pricing", "reviews", "faq", "contact", "footer", "ai"] as const;

/** Keys that only carry media, layout or styling — no facts for the agent, only tokens. */
const SKIP_KEY = /(image|img|src|photo|video|poster|icon|logo|alt|width|height|color|class|style|anim|href|url|slug|id)$/i;

function strip(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(strip).filter((v) => v !== undefined);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (SKIP_KEY.test(k)) continue;
      const s = strip(v);
      if (s !== undefined && s !== "" && !(Array.isArray(s) && s.length === 0)) out[k] = s;
    }
    return Object.keys(out).length ? out : undefined;
  }
  if (typeof value === "string") return /^(\/|https?:\/\/)\S+\.(png|jpe?g|webp|svg|gif|mp4|webm)$/i.test(value) ? undefined : value;
  return value;
}

/** The knowledge text for one site and language. Deterministic, so the system prompt stays cacheable. */
export async function knowledgeFor(site: AgentSite, locale: Locale): Promise<string> {
  if (site.knowledge !== "cms") return site.knowledge;

  const content = (await getPublishedOrBuiltIn()).snapshot.site;
  const page = content[locale];
  const pricesHidden = !!content.uk.pricing.hidePrices;
  const picked: Record<string, unknown> = {};
  for (const key of SECTIONS) {
    if (key === "pricing" && pricesHidden) continue;
    picked[key] = strip(page[key]);
  }
  const note = pricesHidden
    ? "\n\nЦіни на сайті зараз приховані: не називай сум, скажи, що вартість рахуємо під задачу після короткого брифу."
    : "";
  return JSON.stringify(picked) + note + "\n\n" + VOICE_KNOWLEDGE;
}
