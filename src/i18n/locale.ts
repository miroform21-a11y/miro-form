/**
 * Site languages. Ukrainian is the main site (unprefixed URLs); English lives under /en.
 * Components take `locale` with "uk" as the default, so the Ukrainian pages render exactly as before.
 */
export type Locale = "uk" | "en";

/** Page URLs per language */
export const routes = {
  uk: { home: "/", privacy: "/privacy", thankYou: "/thank-you", brief: "/brief", ai: "/ai-asystent", voice: "/holosovyi-asystent" },
  en: { home: "/en", privacy: "/en/privacy-policy", thankYou: "/en/thank-you", brief: "/en/brief", ai: "/en/ai-assistant" },
} as const satisfies Record<Locale, Record<string, string>>;
