import Image from "next/image";
import { socialLinks } from "@/data/navigation";
import { wrap } from "./parts";
import type { Locale } from "@/i18n/locale";

/** Page footer (Figma 439:1215..1218): line, logo, product credit, links. */
export function AiFooter({ locale = "uk" }: { locale?: Locale }) {
  const en = locale === "en";
  const home = en ? "/en" : "/";
  const link = "transition-colors hover:text-ink-2";
  return (
    <footer className={`${wrap} pt-12 pb-[38px] md:pt-16 lg:pt-14`}>
      <div className="h-px bg-ink-2/10" />
      <div className="mt-7 flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:gap-6 lg:gap-[46px]">
          <a href={home} aria-label={en ? "MIROFORM — home" : "MIROFORM — на головну"}>
            <Image src="/images/ai/logo-dark.png" alt="MIROFORM" width={755} height={330} className="h-[41.6px] w-auto md:h-[46.8px] lg:h-[52px]" />
          </a>
          <p className="font-body text-[13px] whitespace-nowrap text-ink-2/60 md:text-[14px]">
            {en ? "AI assistant — a product by" : "AI-асистент — продукт студії"}{" "}
            <a href={en ? "https://www.miro-form.com/en" : "https://miro-form.com"} className="underline-offset-2 hover:underline">
              MIROFORM®
            </a>
          </p>
        </div>
        <nav aria-label={en ? "Links" : "Посилання"} className="flex flex-wrap items-center gap-x-6 gap-y-3 whitespace-nowrap font-body md:flex-nowrap md:gap-x-5 lg:gap-x-8 text-[13px] text-ink-2/60 md:text-[14px] lg:gap-x-8">
          <a href={socialLinks.telegram} target="_blank" rel="noopener noreferrer" className={link}>
            Telegram
          </a>
          <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className={link}>
            Instagram
          </a>
          <a href={home} className={link}>
            miro-form.com
          </a>
          <span>© 2026</span>
        </nav>
      </div>
    </footer>
  );
}
