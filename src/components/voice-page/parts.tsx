import type { ReactNode } from "react";
import { darkInner, darkOuter, darkRadius } from "@/components/ai/parts";

/** Layout pieces of the voice-assistant page (Figma «MIROFORM · Голосовий асистент — сторінка (v2, темна)» 575:306, tablet 669:2441, mobile 669:2442). */

export { wrap, SectionHead, Pill, PillArrow } from "@/components/ai/parts";

/** Anchors of the page menu (header, burger menu, footer). */
export const NAV = [
  { label: "Як працює", href: "#how" },
  { label: "Демо", href: "#demo" },
  { label: "Можливості", href: "#features" },
  { label: "Тарифи", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
] as const;

/** Event the tariff buttons send to the contact form. */
export const VOICE_PLAN_EVENT = "mf-voice-plan";

/** Choose a plan in the form and scroll to it. */
export function choosePlan(plan: string) {
  window.dispatchEvent(new CustomEvent(VOICE_PLAN_EVENT, { detail: plan }));
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** H2 on the dark page (Unbounded Medium) and on the light sheets (Unbounded Bold), 390 / 834 / 1440. */
export const h2OnDark = "!font-medium !tracking-[-0.04em]";
export const h2OnSheet = "!font-bold !tracking-[-0.03em] !text-ink-2";

/**
 * Light sheet floating on the dark page: 1376 wide at 1440 (32px in), r48; 802 / r40 at 834; 374 / r28 at 390.
 * Soft violet glow in the top-right corner like the Figma sheets.
 */
export function Sheet({ id, children, className = "", innerClassName = "", decor }: { id?: string; children: ReactNode; className?: string; innerClassName?: string; decor?: ReactNode }) {
  return (
    <section id={id} className={`relative ${darkOuter} scroll-mt-4 ${className}`}>
      {decor}
      <div className={`relative overflow-hidden bg-[#f4f4f2] text-ink-2 ${darkRadius} ${darkInner} ${innerClassName}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[320px] -right-[260px] h-[760px] w-[900px] bg-[radial-gradient(closest-side,rgba(150,140,255,0.42),rgba(150,140,255,0.14)_55%,transparent)] max-md:-top-[200px] max-md:-right-[300px] max-md:h-[520px] max-md:w-[620px]"
        />
        <div className="relative">{children}</div>
      </div>
    </section>
  );
}

/** Dark page section with the 1260 content column. */
export function DarkSection({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative mx-auto w-full max-w-[1440px] scroll-mt-4 px-5 md:px-10 lg:px-[86px] ${className}`}>
      {children}
    </section>
  );
}

/** Small icons used across the page (stroke 1.8, currentColor). */
export function PhoneIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M21.5 16.9v2.6a1.8 1.8 0 0 1-2 1.8 17.8 17.8 0 0 1-7.8-2.8 17.5 17.5 0 0 1-5.4-5.4A17.8 17.8 0 0 1 3.5 5.3a1.8 1.8 0 0 1 1.8-2h2.6a1.8 1.8 0 0 1 1.8 1.6c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L8.8 10.4a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.6 1.8Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HangUpIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3.2 13.6c4.9-4.4 12.7-4.4 17.6 0 .6.6.7 1.6.1 2.2l-1.4 1.5c-.5.5-1.3.6-1.9.2l-2-1.3a1.5 1.5 0 0 1-.7-1.3v-1.7a13 13 0 0 0-5.8 0v1.7c0 .5-.3 1-.7 1.3l-2 1.3c-.6.4-1.4.3-1.9-.2L3 15.8c-.5-.6-.5-1.6.2-2.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function PlayIcon({ playing, size = 16 }: { playing: boolean; size?: number }) {
  return playing ? (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="3.5" y="2.5" width="3" height="11" rx="1" />
      <rect x="9.5" y="2.5" width="3" height="11" rx="1" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M4.5 2.9v10.2a.8.8 0 0 0 1.2.7l8-5.1a.8.8 0 0 0 0-1.4l-8-5.1a.8.8 0 0 0-1.2.7Z" />
    </svg>
  );
}
