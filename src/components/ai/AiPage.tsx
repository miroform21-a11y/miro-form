import type { Locale } from "@/i18n/locale";
import type { AiContent } from "@/content/types";
import { AiHero } from "./AiHero";
import { AiProblem } from "./AiProblem";
import { AiFeatures } from "./AiFeatures";
import { AiBrand } from "./AiBrand";
import { AiChanges } from "./AiChanges";
import { AiLaunch } from "./AiLaunch";
import { AiLeadFlow } from "./AiLeadFlow";
import { AiPricing } from "./AiPricing";
import { AiFaq } from "./AiFaq";
import { AiContact } from "./AiContact";
import { AiFooter } from "./AiFooter";
import { CrossPromo } from "@/components/ui/CrossPromo";

/** The AI-assistant product page in one language (/ai-asystent, /en/ai-assistant); `content` is the published «AI-асистент» section. */
export function AiPage({ locale, content }: { locale: Locale; content: AiContent }) {
  return (
    <div className="overflow-x-clip bg-white text-ink-2">
      <main>
        <AiHero locale={locale} />
        <AiProblem locale={locale} content={content} />
        <AiFeatures locale={locale} />
        <AiBrand locale={locale} />
        <AiChanges locale={locale} />
        <AiLaunch locale={locale} />
        <AiLeadFlow locale={locale} />
        <AiPricing locale={locale} content={content} />
        <AiFaq locale={locale} content={content} />
        <AiContact locale={locale} content={content} />
      </main>
      <AiFooter locale={locale} />
      {locale === "uk" && <CrossPromo target="voice-from-chat" />}
    </div>
  );
}
