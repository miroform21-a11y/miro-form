import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getSiteContent } from "@/server/cms/published";
import { AiPage } from "@/components/ai/AiPage";

export const revalidate = 600;

export const metadata: Metadata = pageMetadata({
  title: "AI assistant for your website — answers customers 24/7 — MIROFORM",
  description:
    "The MIROFORM AI assistant answers your website visitors in 3 seconds, asks the right questions and sends ready leads to Telegram. Live in one day, from $29/month.",
  path: "/en/ai-assistant",
  locale: "en",
});

/** English version of the AI-assistant product page. */
export default async function AiAssistantPageEn() {
  const c = await getSiteContent("en");
  return <AiPage locale="en" content={c.ai} />;
}
