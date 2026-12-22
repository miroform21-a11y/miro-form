"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Swipe / drag carousel used below 1024px (Figma 834 and 390: cards centred, 16px gap, dots under).
 * Native scroll-snap for touch, pointer drag for mouse, dots are buttons. Starts on `start`.
 * At lg and up it renders as the plain 3-column grid of the 1440 frame.
 */
export function Carousel({ children, start = 0, label, className = "", en = false }: { children: ReactNode; start?: number; label: string; className?: string; en?: boolean }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(start);
  const items = Children.toArray(children);

  const centre = useCallback((i: number, smooth = true) => {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  }, []);

  useEffect(() => {
    centre(start, false);
  }, [centre, start]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const mid = el.scrollLeft + el.clientWidth / 2;
        let best = 0;
        let dist = Infinity;
        Array.from(el.children).forEach((c, i) => {
          const h = c as HTMLElement;
          const d = Math.abs(h.offsetLeft + h.offsetWidth / 2 - mid);
          if (d < dist) {
            dist = d;
            best = i;
          }
        });
        setActive(best);
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // mouse drag (touch uses native scrolling)
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let x0 = 0;
    let left0 = 0;
    let dragging = false;
    let moved = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || window.innerWidth >= 1024) return;
      dragging = true;
      moved = false;
      x0 = e.clientX;
      left0 = el.scrollLeft;
      el.style.scrollSnapType = "none";
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = left0 - dx;
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      el.style.scrollSnapType = "";
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      Array.from(el.children).forEach((c, i) => {
        const h = c as HTMLElement;
        const d = Math.abs(h.offsetLeft + h.offsetWidth / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      centre(best);
    };
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, [centre]);

  return (
    <div className={className} role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={track}
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 select-none [scrollbar-width:none] md:-mx-10 md:px-10 max-lg:cursor-grab lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((child, i) => (
          <li key={i} className="w-[290px] shrink-0 snap-center md:w-[330px] lg:w-auto" aria-label={`${i + 1} ${en ? "of" : "з"} ${items.length}`}>
            {child}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center justify-center gap-1.5 lg:hidden">
        {items.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${en ? "Show" : "Показати"} ${i + 1}`}
            aria-current={active === i}
            onClick={() => centre(i)}
            className={`h-1.5 rounded-[3px] transition-[width,background-color] duration-300 ${active === i ? "w-[22px] bg-ink-2" : "w-1.5 bg-ink-2/18"}`}
          />
        ))}
      </div>
    </div>
  );
}
