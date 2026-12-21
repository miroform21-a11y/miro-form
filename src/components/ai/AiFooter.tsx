import Image from "next/image";
import { socialLinks } from "@/data/navigation";
import { wrap } from "./parts";

/** Page footer (Figma 439:1215..1218): line, logo, product credit, links. */
export function AiFooter() {
  const link = "transition-colors hover:text-ink-2";
  return (
    <footer className={`${wrap} pt-[60px] pb-[38px]`}>
      <div className="h-px bg-ink-2/10" />
      <div className="mt-[30px] flex items-center justify-between gap-6 max-lg:flex-col max-lg:items-start">
        <div className="flex items-center gap-[46px] max-sm:flex-col max-sm:items-start max-sm:gap-4">
          <a href="/" aria-label="MIROFORM — на головну">
            <Image src="/images/hero/logo.png" alt="MIROFORM" width={120} height={52} className="h-[52px] w-auto brightness-0" />
          </a>
          <p className="font-body text-[14px] text-ink-2/60">
            AI-асистент — продукт студії{" "}
            <a href="https://miro-form.com" className="underline-offset-2 hover:underline">
              MIROFORM®
            </a>
          </p>
        </div>
        <nav aria-label="Посилання" className="flex flex-wrap items-center gap-x-8 gap-y-3 font-body text-[14px] text-ink-2/60">
          <a href={socialLinks.telegram} target="_blank" rel="noopener noreferrer" className={link}>
            Telegram
          </a>
          <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className={link}>
            Instagram
          </a>
          <a href="/" className={link}>
            miro-form.com
          </a>
          <span>© 2026</span>
        </nav>
      </div>
    </footer>
  );
}
