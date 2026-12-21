import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { AiHero } from "@/components/ai/AiHero";
import { AiProblem } from "@/components/ai/AiProblem";
import { AiFeatures } from "@/components/ai/AiFeatures";
import { AiBrand } from "@/components/ai/AiBrand";
import { AiChanges } from "@/components/ai/AiChanges";
import { AiLaunch } from "@/components/ai/AiLaunch";
import { AiLeadFlow } from "@/components/ai/AiLeadFlow";
import { AiPricing } from "@/components/ai/AiPricing";
import { AiFaq } from "@/components/ai/AiFaq";
import { AiContact } from "@/components/ai/AiContact";
import { AiFooter } from "@/components/ai/AiFooter";

export const revalidate = 600;

export const metadata: Metadata = pageMetadata({
  title: "AI-асистент для сайту — відповідає клієнтам 24/7 — MIROFORM",
  description:
    "AI-асистент MIROFORM відповідає клієнтам на сайті за 3 секунди, уточнює деталі й надсилає готові заявки в Telegram. Запуск за добу, від 990 грн/міс.",
  path: "/ai-asystent",
});

/** Product page of the MIROFORM AI-assistant (Figma «MIROFORM · AI-асистент — сторінка (v3)»). */
export default function AiAssistantPage() {
  return (
    <div className="overflow-x-clip bg-white text-ink-2">
      {/* this page has its own inline live chat: hide the site-wide floating agent widget here */}
      <style>{`[data-mf-agent]{display:none!important}`}</style>
      <main>
        <AiHero />
        <AiProblem />
        <AiFeatures />
        <AiBrand />
        <AiChanges />
        <AiLaunch />
        <AiLeadFlow />
        <AiPricing />
        <AiFaq />
        <AiContact />
      </main>
      <AiFooter />
    </div>
  );
}
