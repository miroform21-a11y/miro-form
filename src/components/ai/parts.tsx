import type { CSSProperties, ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTag } from "@/components/ui/SectionTag";

/** Shared layout pieces of the AI-assistant product page (Figma: «MIROFORM · AI-асистент — сторінка (v3)», 1440). */

/** Light sections: 1260px content column at 1440 (90px side padding). */
export const wrap = "mx-auto w-full max-w-[1440px] px-5 md:px-10 lg:px-[90px]";

/** Dark sheets sit 32px inside the page at 1440; their content has 58px inner padding. */
export const darkOuter = "mx-auto w-full max-w-[1440px] px-2 md:px-4 lg:px-8";
export const darkInner = "px-5 md:px-10 lg:px-[58px]";
/** Dark sheet corner radius at 390 / 834 / 1440 */
export const darkRadius = "rounded-[28px] md:rounded-[40px] lg:rounded-[48px]";

/** H2: Medium -4% on light sheets, Bold -3% on dark ones; 390 / 834 / 1440 sizes from the Figma frames */
export const h2Light = "font-display text-[28px] leading-[1.05] font-medium tracking-[-0.04em] text-ink-2 md:text-[48px] lg:text-[64px]";
export const h2Dark = "font-display text-[30px] leading-[1.05] font-bold tracking-[-0.03em] text-white md:text-[48px] lg:text-[64px]";

type HeadProps = {
  tag: string;
  tone: "light" | "dark";
  title: ReactNode;
  titleClassName?: string;
  /** Lead of the 834 / 1440 frames */
  lead: string;
  /** Shorter mobile lead (Figma 390); null hides it there */
  leadMobile?: ReactNode | null;
  /** Right column width at 1440 (Figma: 380px, some leads are narrower) */
  leadWidth?: number;
  /** Lead width at 834 */
  leadWidthTablet?: number;
  hideTagMobile?: boolean;
  className?: string;
};

/**
 * Section header. 1440: tag + H2 left, lime quote mark + lead in the right column.
 * 834: quote + lead stacked under the H2. 390: no quote mark, shorter lead.
 */
export function SectionHead({ tag, tone, title, titleClassName, lead, leadMobile, leadWidth = 380, leadWidthTablet = 460, hideTagMobile, className = "" }: HeadProps) {
  const dark = tone === "dark";
  const leadCls = `font-body text-[15.5px] leading-[1.6] ${dark ? "text-white/62" : "text-ink-2/62"}`;
  return (
    <Reveal className={`flex flex-col lg:flex-row lg:items-start lg:justify-between ${className}`}>
      <div className="min-w-0">
        <SectionTag tone={dark ? "dark" : "light"} className={hideTagMobile ? "max-md:hidden" : ""}>
          {tag}
        </SectionTag>
        <h2 className={`-ml-[0.06em] ${hideTagMobile ? "md:mt-[19px]" : "mt-[18px] md:mt-[19px]"} ${dark ? h2Dark : h2Light} ${titleClassName ?? ""}`}>{title}</h2>
      </div>
      {leadMobile !== undefined && leadMobile !== null && <p className={`mt-5 md:hidden ${leadCls} !text-[16px] !leading-[1.55]`}>{leadMobile}</p>}
      <div className={`shrink-0 md:mt-6 lg:mt-0 lg:pt-[52px] lg:!max-w-[var(--lw)] ${leadMobile !== undefined ? "max-md:hidden" : "max-md:mt-5"}`} style={{ width: "100%", maxWidth: leadWidthTablet, "--lw": `${leadWidth}px` } as CSSProperties}>
        <p aria-hidden="true" className={`h-[46px] font-display text-[40px] leading-none font-bold max-md:hidden ${dark ? "text-[#aeee05]" : "text-[#8cbf05]"}`}>
          “
        </p>
        <p className={leadCls}>{lead}</p>
      </div>
    </Reveal>
  );
}

/** Arrow icon in the round badge of the lime / dark pills (22px, from Figma). */
export function PillArrow({ color = "#AEEE05" }: { color?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M6.41667 15.5833L15.5833 6.41667M15.5833 13.75V6.41667H8.25" stroke={color} strokeWidth="2.01667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type PillProps = {
  children: ReactNode;
  href?: string;
  variant?: "lime" | "dark";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  external?: boolean;
};

/** Figma «btn …»: 58px pill, label 15px Unbounded Medium, 44px round arrow badge (pl 29, pr 8). */
export function Pill({ children, href, variant = "lime", className = "", onClick, type = "button", disabled, external }: PillProps) {
  const lime = variant === "lime";
  const cls = `group/pill inline-flex h-[58px] items-center justify-between gap-6 rounded-full pr-2 pl-[29px] font-display text-[15px] leading-none font-medium whitespace-nowrap transition-[translate,box-shadow] duration-300 ease-(--ease-smooth) hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-10px_rgba(174,238,5,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8cc700] disabled:opacity-60 ${
    lime ? "bg-lime text-ink-2" : "bg-ink-2 text-white"
  } ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      <span className={`grid size-11 shrink-0 place-items-center rounded-full transition-transform duration-300 group-hover/pill:rotate-45 ${lime ? "bg-ink-2" : "bg-lime"}`}>
        <PillArrow color={lime ? "#AEEE05" : "#0A0A0A"} />
      </span>
    </>
  );
  if (href)
    return (
      <a href={href} className={cls} onClick={onClick} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {inner}
      </a>
    );
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  );
}

/** Glow ellipses exported from Figma (blurred SVG), positioned like the Figma node incl. its blur bleed. */
export function Glow({ src, className }: { src: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" aria-hidden="true" className={`pointer-events-none absolute max-w-none select-none ${className}`} />;
}

/** Event used by the hero ask bar and the pricing buttons to talk to the live chat / form. */
export const ASK_EVENT = "mf-ai-ask";
export const PLAN_EVENT = "mf-ai-plan";
