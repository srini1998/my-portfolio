"use client";
import { useEffect } from "react";

/**
 * Scroll choreography for the scenes, built on GSAP ScrollTrigger.
 * Progressive enhancement only:
 *  - GSAP loads lazily after hydration, so it never delays first paint.
 *  - Nothing here touches above-the-fold hero text visibility (the hero
 *    intro is pure CSS and keeps the name readable from the first frame).
 *  - Under prefers-reduced-motion nothing runs; without JS nothing is hidden.
 * Every tween has a job: exits feel like cuts, items arrive in reading order,
 * and the pillars rise because they are "columns".
 */
export function MotionLayer() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let revert: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const q = <T extends Element = HTMLElement>(s: string) =>
        gsap.utils.toArray<T>(s);
      const below = (el: Element) =>
        el.getBoundingClientRect().top > innerHeight * 0.92;

      const ctx = gsap.context(() => {
        /* Hero exit is now the hinge (SceneHinge.tsx). */

        /* Title bands wipe across as their scene arrives. */
        q(".nx-band").forEach((band) => {
          if (!below(band)) return;
          gsap.from(band, {
            clipPath: "inset(0 100% 0 0)",
            duration: 0.7,
            ease: "expo.out",
            scrollTrigger: { trigger: band, start: "top 88%" },
          });
        });

        /* Featured cards are "placed" on the platform one after another. */
        const cards = q(".nx-card");
        if (cards.length && below(cards[0])) {
          gsap.from(cards, {
            y: -140,
            rotateX: 18,
            opacity: 0,
            duration: 0.9,
            ease: "back.out(1.4)",
            stagger: 0.09,
            scrollTrigger: { trigger: ".nx-track", start: "top 80%" },
          });
          gsap.from(".nx-platform", {
            scaleX: 0.6,
            opacity: 0,
            duration: 0.8,
            ease: "expo.out",
            scrollTrigger: { trigger: ".nx-track", start: "top 80%" },
          });
        }

        /* Section titles: words rise out of a per-line mask (SplitText,
           feature 4b). aria:"auto" keeps the heading readable as whole
           words; autoSplit re-splits after font load / resize. */
        q(
          ".nx-collection > h2, .nx-about h2, .nx-record h2, .nx-featured .nx-band h2",
        ).forEach((h) => {
          if (!below(h)) return;
          SplitText.create(h, {
            type: "lines,words",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.words, {
                yPercent: 115,
                rotate: 4,
                duration: 0.9,
                ease: "expo.out",
                stagger: 0.06,
                scrollTrigger: { trigger: h, start: "top 88%" },
              }),
          });
        });

        /* Stripe blind cuts (4c): bars in the previous scene's colour
           open top-to-bottom as the next scene scrolls in. */
        q(".nx-blinds").forEach((blinds) => {
          gsap.fromTo(
            blinds.children,
            { scaleY: 1 },
            {
              scaleY: 0,
              ease: "none",
              stagger: 0.08,
              scrollTrigger: {
                trigger: blinds.parentElement,
                start: "top bottom",
                end: "top 30%",
                scrub: 0.4,
              },
            },
          );
        });

        /* Generic reveals in reading order: folders, paragraphs, timeline. */
        ScrollTrigger.batch(
          q(
            ".project-folder, .nx-about-columns p, .nx-collection .archive-deck, .nx-collection .filters",
          ).filter(below),
          {
            start: "top 92%",
            onEnter: (batch) =>
              gsap.fromTo(
                batch,
                { y: 70, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.8,
                  ease: "expo.out",
                  stagger: 0.08,
                  overwrite: true,
                },
              ),
          },
        );
        q(".project-folder, .nx-about-columns p")
          .filter(below)
          .forEach((el) => gsap.set(el, { opacity: 0 }));

        /* The three pillars grow up from the floor while you scroll. */
        q(".nx-column").forEach((col, i) => {
          gsap.fromTo(
            col.querySelector(".nx-shaft"),
            { scaleY: 0.35 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: ".nx-colonnade",
                start: `top ${95 - i * 4}%`,
                end: `top ${45 - i * 4}%`,
                scrub: 0.5,
              },
            },
          );
          gsap.fromTo(
            col.querySelector(".nx-capital"),
            { y: 260 - i * 0 },
            {
              y: 0,
              ease: "none",
              scrollTrigger: {
                trigger: ".nx-colonnade",
                start: `top ${95 - i * 4}%`,
                end: `top ${45 - i * 4}%`,
                scrub: 0.5,
              },
            },
          );
          gsap.from(col.querySelectorAll(".nx-shaft > *"), {
            opacity: 0,
            y: 24,
            stagger: 0.06,
            duration: 0.6,
            ease: "expo.out",
            scrollTrigger: { trigger: col, start: "top 60%" },
          });
        });

        /* Timeline: the line draws itself, entries slide in beside it. */
        q(".nx-timeline").forEach((list) => {
          gsap.fromTo(
            list,
            { "--nx-line": 0 },
            {
              "--nx-line": 1,
              ease: "none",
              scrollTrigger: {
                trigger: list,
                start: "top 80%",
                end: "bottom 60%",
                scrub: 0.4,
              },
            },
          );
          gsap.from(list.querySelectorAll("li"), {
            x: -40,
            opacity: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: "expo.out",
            scrollTrigger: { trigger: list, start: "top 78%" },
          });
        });

        /* Contact: the two halves of the sign-off slide in from opposite sides. */
        const contact = document.querySelector(".nx-contact");
        if (contact) {
          const enter = {
            trigger: contact,
            start: "top 85%",
            end: "top 25%",
            scrub: 0.6,
          };
          gsap.fromTo(
            ".nx-sign-a",
            { xPercent: -45 },
            { xPercent: 0, ease: "none", scrollTrigger: enter },
          );
          gsap.fromTo(
            ".nx-sign-b",
            { xPercent: 45 },
            { xPercent: 0, ease: "none", scrollTrigger: enter },
          );
          gsap.from(".nx-contact .nx-cta", {
            scale: 0.6,
            opacity: 0,
            duration: 0.7,
            ease: "back.out(2)",
            scrollTrigger: { trigger: ".nx-contact .nx-cta", start: "top 92%" },
          });
        }
      });
      // Fonts and images change layout; recompute trigger positions once settled.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      revert = () => ctx.revert();
    })();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);
  return null;
}
