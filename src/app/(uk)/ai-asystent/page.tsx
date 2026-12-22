import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getSiteContent } from "@/server/cms/published";
import { AiPage } from "@/components/ai/AiPage";

export const revalidate = 600;

export const metadata: Metadata = pageMetadata({
  title: "AI-асистент для сайту — відповідає клієнтам 24/7 — MIROFORM",
  description:
    "AI-асистент MIROFORM відповідає клієнтам на сайті за 3 секунди, уточнює деталі й надсилає готові заявки в Telegram. Запуск за добу, від 990 грн/міс.",
  path: "/ai-asystent",
});

/** Product page of the MIROFORM AI-assistant (Figma «MIROFORM · AI-асистент — сторінка (v3)»). */
export default async function AiAssistantPage() {
  const c = await getSiteContent("uk");
  return <AiPage locale="uk" content={c.ai} />;
}
