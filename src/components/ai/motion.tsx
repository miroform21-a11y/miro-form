"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Scroll parallax for the 3D decor, same technique as the home hero (HeroParallax):
 * rAF-throttled translate3d driven by the scroll position, off for prefers-reduced-motion.
 * `speed` is the share of the element's distance to the viewport centre it drifts by.
 */
export function Parallax({ children, className = "", speed = 0.12, style }: { children: ReactNode; className?: string; speed?: number; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let cur = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const top = r.top - cur;
      if (top + r.height < -400 || top > window.innerHeight + 400) return;
      cur = (top + r.height / 2 - window.innerHeight / 2) * -speed;
      el.style.transform = `translate3d(0, ${cur.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [speed]);

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none will-change-transform ${className}`} style={style}>
      {children}
    </div>
  );
}

/**
 * Renders a fixed-size Figma canvas (`w` × `h`, the 1440 frame) scaled to the box width, so cards
 * drawn once keep their exact composition in the 834 / 390 frames (which are uniform scales of it).
 */
export function ScaleBox({ w, h, className = "", style, children }: { w: number; h: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      el.style.setProperty("--s", String(entry.contentRect.width / w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ aspectRatio: `${w} / ${h}`, ...style }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: w, height: h, transform: "scale(var(--s, 1))" }}>
        {children}
      </div>
    </div>
  );
}
