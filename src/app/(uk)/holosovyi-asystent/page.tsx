import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getSiteContent } from "@/server/cms/published";
import { VoicePage } from "@/components/voice-page/VoicePage";

export const revalidate = 600;

export const metadata: Metadata = pageMetadata({
  title: "Голосовий AI-асистент — бере трубку й записує клієнтів 24/7 — MIROFORM",
  description:
    "Голосовий AI-адміністратор MIROFORM відповідає на дзвінки живим голосом 24/7, знає ціни й вільні вікна, записує клієнтів у календар і одразу надсилає запис вам. Демо — безкоштовно.",
  path: "/holosovyi-asystent",
});

/** Product page of the MIROFORM voice assistant (Figma «MIROFORM · Голосовий асистент — сторінка (v2, темна)»). */
export default async function VoiceAssistantPage() {
  const c = await getSiteContent("uk");
  return <VoicePage footer={c.footer} />;
}
