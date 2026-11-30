"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

const smooth = (): ScrollBehavior =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/** Distance between two neighbouring cards (one "page" of the carousel). */
const cardStep = (list: HTMLElement) => {
  const [a, b] = list.querySelectorAll<HTMLElement>(":scope > li");
  return b ? b.offsetLeft - a.offsetLeft : list.clientWidth;
};

/**
 * Poster-style carousel for the five featured projects.
 * Base layer: a native scroll-snap list (touch, trackpad, keyboard, no JS).
 * Enhancements: previous/next buttons and hold-and-drag for mouse users.
 * The 3D lean of each card is pure CSS (scroll-driven animation), so it
 * costs no JavaScript and disappears under reduced motion.
 */
export function FeaturedCarousel({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const list = track.current,
      wrap = root.current;
    if (!list || !wrap) return;
    wrap.dataset.enhanced = "true";
    const items = list.querySelectorAll<HTMLElement>(":scope > li");
    const first = items[0],
      last = items[items.length - 1];

    // Edge detection without scroll listeners.
    const edges = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const full = entry.intersectionRatio > 0.85;
          if (entry.target === first) setAtStart(full);
          if (entry.target === last) setAtEnd(full);
        }
      },
      { root: list, threshold: [0, 0.85, 1] },
    );
    if (first) edges.observe(first);
    if (last) edges.observe(last);

    // Hold & drag for mouse pointers. Touch already scrolls natively.
    let startX = 0,
      startScroll = 0,
      moved = 0,
      dragging = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      moved = 0;
      startX = e.clientX;
      startScroll = list.scrollLeft;
      wrap.dataset.dragging = "true";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 4 && !list.hasPointerCapture(e.pointerId))
        list.setPointerCapture(e.pointerId);
      list.scrollLeft = startScroll - dx;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (list.hasPointerCapture(e.pointerId))
        list.releasePointerCapture(e.pointerId);
      delete wrap.dataset.dragging;
      // Settle on the nearest card once snapping is restored.
      const step = cardStep(list);
      const target = Math.round(list.scrollLeft / step) * step;
      list.scrollTo({ left: target, behavior: smooth() });
    };
    // A drag must not also open the link under the pointer.
    const click = (e: MouseEvent) => {
      if (moved > 4) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
      }
    };
    // The "Hold & drag" badge trails the mouse while it is over the cards.
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let followFrame = 0;
    const follow = (e: PointerEvent) => {
      if (!fine.matches || e.pointerType !== "mouse") return;
      cancelAnimationFrame(followFrame);
      followFrame = requestAnimationFrame(() => {
        const box = wrap.getBoundingClientRect();
        wrap.dataset.follow = "true";
        wrap.style.setProperty("--bx", `${e.clientX - box.left + 22}px`);
        wrap.style.setProperty("--by", `${e.clientY - box.top + 22}px`);
      });
    };
    const unfollow = () => {
      cancelAnimationFrame(followFrame);
      delete wrap.dataset.follow;
    };
    list.addEventListener("pointermove", follow);
    list.addEventListener("pointerleave", unfollow);
    list.addEventListener("pointerdown", down);
    list.addEventListener("pointermove", move);
    list.addEventListener("pointerup", up);
    list.addEventListener("pointercancel", up);
    list.addEventListener("click", click, true);
    return () => {
      edges.disconnect();
      cancelAnimationFrame(followFrame);
      list.removeEventListener("pointermove", follow);
      list.removeEventListener("pointerleave", unfollow);
      list.removeEventListener("pointerdown", down);
      list.removeEventListener("pointermove", move);
      list.removeEventListener("pointerup", up);
      list.removeEventListener("pointercancel", up);
      list.removeEventListener("click", click, true);
    };
  }, []);

  const go = (direction: 1 | -1) =>
    track.current?.scrollBy({
      left: direction * cardStep(track.current),
      behavior: smooth(),
    });

  return (
    <div className="nx-carousel" ref={root}>
      <ol className="nx-track" ref={track} tabIndex={0} aria-label={label}>
        {children}
      </ol>
      <div className="nx-platform" aria-hidden="true" />
      <div className="nx-carousel-controls">
        <button
          type="button"
          className="nx-round"
          onClick={() => go(-1)}
          disabled={atStart}
          aria-label="Previous project"
        >
          ←
        </button>
        <button
          type="button"
          className="nx-round"
          onClick={() => go(1)}
          disabled={atEnd}
          aria-label="Next project"
        >
          →
        </button>
        <span className="nx-drag-badge" aria-hidden="true">
          <b>Hold</b>
          <b>&amp; drag</b>
        </span>
      </div>
    </div>
  );
}
