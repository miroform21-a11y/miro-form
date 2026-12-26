import type { FooterContent } from "@/content/types";
import { Footer } from "@/components/sections/Footer";
import { CrossPromo } from "@/components/ui/CrossPromo";
import { CallProvider } from "./call";
import { NAV } from "./parts";
import { VHero } from "./VHero";
import { VHow } from "./VHow";
import { VDemo } from "./VDemo";
import { VMorning } from "./VMorning";
import { VProblem } from "./VProblem";
import { VCalendar } from "./VCalendar";
import { VFeatures } from "./VFeatures";
import { VLaunch } from "./VLaunch";
import { VPricing } from "./VPricing";
import { VFaq } from "./VFaq";
import { VContact } from "./VContact";

/** Footer of the main site with this page's anchors (same block as miro-form.com). */
function voiceFooter(f: FooterContent): FooterContent {
  return {
    ...f,
    nav: [...NAV.filter((l) => l.href !== "#features").map((l) => ({ label: l.label === "Демо" ? "Послухайте дзвінки" : l.label === "Як працює" ? "Як це працює" : l.label, href: l.href })), { label: "Контакти", href: "#contact" }],
    services: ["Голосовий асистент", "AI-асистенти", "Landing Page", "Інтернет-магазини", "Telegram-боти"],
    servicesHref: "/#services",
  };
}

/** The voice-assistant product page (/holosovyi-asystent): dark page with light sheets, one live demo call shared by the hero and the demo cover. */
export function VoicePage({ footer }: { footer: FooterContent }) {
  return (
    <div className="overflow-x-clip bg-ink-2 text-white">
      <CallProvider>
        <main>
          <VHero />
          <VHow />
          <VDemo />
          <VMorning />
          <VProblem />
          <VCalendar />
          <VFeatures />
          <VLaunch />
          <VPricing />
          <VFaq />
          <VContact />
        </main>
      </CallProvider>
      <div className="pt-14 md:pt-[60px]">
        <Footer locale="uk" content={voiceFooter(footer)} />
      </div>
      <CrossPromo target="chat" />
    </div>
  );
}
