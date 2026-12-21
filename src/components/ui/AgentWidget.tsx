import Script from "next/script";

/**
 * AI-agent chat widget (public/agent/widget.js, API in app/api/agent). The same script is what client
 * sites embed. It stays invisible until the server has ANTHROPIC_API_KEY, so deploying without the key
 * changes nothing on the page.
 */
export function AgentWidget({ lang }: { lang: "uk" | "en" }) {
  return <Script id="mf-agent" src="/agent/widget.js" data-site="miroform" data-lang={lang} strategy="afterInteractive" />;
}
