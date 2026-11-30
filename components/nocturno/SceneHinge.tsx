"use client";
import { useEffect } from "react";

/**
 * The reversible "unfold" from the previous portfolio, rebuilt for the
 * scene layout (hinge maths ported from FoldPhoneHero: smoothstep easing,
 * angle = 180 * (1 - eased), snapped endpoints).
 *
 *  - Opening hinge: the hero is pinned while two leaves (visual clones of
 *    the hero, aria-hidden + inert) swing open from the centre line,
 *    revealing the full name centred between them. Scrolling up closes them.
 *  - Section doors (SceneDoor) between the other scenes open the same way,
 *    revealing the next scene's name; they reverse on the way back up.
 *
 * Progressive enhancement: without JS or under reduced motion there is no
 * pin and no clone; the real hero is always the interactive layer
 * underneath (leaves never take pointer events).
 */
const smoothstep = (t: number) => t * t * (3 - 2 * t);

export function SceneHinge() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let revert: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const hero = document.querySelector<HTMLElement>(".nx-hero");
      const copy = hero?.querySelector<HTMLElement>(".nx-hero-copy");
      const name = hero?.querySelector<HTMLElement>(".nx-fold-name");
      if (!hero || !copy || !name) return;

      // Build the two leaves from a visual clone of the hero content.
      const leaves = document.createElement("div");
      leaves.className = "nx-leaves";
      leaves.setAttribute("aria-hidden", "true");
      for (const side of ["left", "right"] as const) {
        const leaf = document.createElement("div");
        leaf.className = `nx-hero nx-leaf nx-leaf-${side}`;
        const clone = copy.cloneNode(true) as HTMLElement;
        // Duplicate ids would break the badge ring's textPath reference.
        clone.querySelectorAll("[id]").forEach((el) => {
          const id = el.id;
          el.id = `${id}-${side}`;
          clone
            .querySelectorAll(`[href="#${id}"]`)
            .forEach((ref) => ref.setAttribute("href", `#${id}-${side}`));
        });
        // The real buttons stay on top during the hinge, so the leaves
        // must not carry copies of them.
        clone.querySelector(".nx-hero-actions")?.remove();
        // Keep exactly one <h1> on the page: clones get a plain element.
        clone.querySelectorAll("h1").forEach((h) => {
          const d = document.createElement("div");
          d.className = h.className;
          d.innerHTML = h.innerHTML;
          h.replaceWith(d);
        });
        leaf.appendChild(clone);
        const shade = document.createElement("span");
        shade.className = "nx-leaf-shade";
        leaf.appendChild(shade);
        leaf.inert = true;
        leaves.appendChild(leaf);
      }
      hero.appendChild(leaves);
      hero.dataset.hinge = "ready";

      // Everything in the real hero except the buttons hides under the
      // leaves; "See the work" and "Download résumé" stay usable throughout.
      const fading = Array.from(copy.children).filter(
        (el) => !el.classList.contains("nx-hero-actions"),
      );
      const ease = (t: number) => smoothstep(t);
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 761px)",
          mobile: "(max-width: 760px)",
        },
        (context) => {
          const mobile = !!context.conditions?.mobile;
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: mobile ? "+=45%" : "+=60%",
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
            },
          });
          // Real content hides the moment the leaves start to move, and
          // returns when they close again (a scrubbed set reverses).
          // opacity (not visibility) keeps the real links in the a11y tree;
          // pointer-events:none stops clicks on the invisible copy.
          tl.set(fading, { opacity: 0, pointerEvents: "none" }, 0.001);
          tl.fromTo(
            ".nx-leaf-left",
            { rotateY: 0 },
            { rotateY: -180 * 0.62, ease, duration: 0.7 },
            0,
          );
          tl.fromTo(
            ".nx-leaf-right",
            { rotateY: 0 },
            { rotateY: 180 * 0.62, ease, duration: 0.7 },
            0,
          );
          tl.fromTo(
            ".nx-leaf-shade",
            { opacity: 0 },
            { opacity: 0.55, ease, duration: 0.7 },
            0,
          );
          tl.fromTo(
            name,
            { autoAlpha: 0, scale: 0.82 },
            { autoAlpha: 1, scale: 1, ease, duration: 0.55 },
            0.12,
          );
          tl.fromTo(
            name.children,
            { yPercent: 40 },
            { yPercent: 0, stagger: 0.06, ease, duration: 0.5 },
            0.12,
          );
          // Hold the name briefly before the pin releases.
          tl.to({}, { duration: 0.15 });
        },
      );

      const ctx = gsap.context(() => {
        // Section doors: each door's leaves (the outgoing scene's colour)
        // swing open from the centre as it scrolls through, revealing the
        // next scene's name. Scrubbed, so it reverses on the way back up.
        // Show the doors first so their trigger positions are measured
        // with their real height.
        document.querySelector(".nx")?.setAttribute("data-doors", "on");
        gsap.utils.toArray<HTMLElement>(".nx-door").forEach((door) => {
          const scroll = {
            trigger: door,
            // Leaves stay closed (continuing the scene above) until the door
            // is well on screen, then swing open around mid-viewport.
            start: "top 70%",
            end: "bottom 10%",
            scrub: 0.5,
          };
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: scroll,
          });
          tl.fromTo(
            door.querySelector(".nx-door-left"),
            { rotateY: 0 },
            { rotateY: -112, ease, duration: 0.55 },
            0.05,
          );
          tl.fromTo(
            door.querySelector(".nx-door-right"),
            { rotateY: 0 },
            { rotateY: 112, ease, duration: 0.55 },
            0.05,
          );
          tl.fromTo(
            door.querySelector(".nx-door-title"),
            { autoAlpha: 0, scale: 0.8 },
            { autoAlpha: 1, scale: 1, ease, duration: 0.4 },
            0.2,
          );
          tl.fromTo(
            door.querySelectorAll(".nx-door-title > *"),
            { yPercent: 45 },
            { yPercent: 0, stagger: 0.06, ease, duration: 0.35 },
            0.2,
          );
          // Drift up and fade as the next scene takes over.
          // Hold the title, then drift up and fade late, as the next
          // scene takes over (held longer for readability).
          tl.to(
            door.querySelector(".nx-door-title"),
            { yPercent: -20, autoAlpha: 0, duration: 0.15 },
            0.85,
          );
        });
      });
      // The pin adds scroll length after first paint: once positions are
      // final, re-land any #hash target (cold loads of /#contact etc.).
      const settle = () => {
        ScrollTrigger.refresh();
        const id = location.hash.slice(1);
        const target = id && document.getElementById(id);
        if (target) target.scrollIntoView({ behavior: "instant" });
      };
      document.fonts?.ready.then(settle);
      if (document.readyState === "complete") settle();
      else addEventListener("load", settle, { once: true });
      revert = () => {
        mm.revert();
        ctx.revert();
        document.querySelector(".nx")?.removeAttribute("data-doors");
        leaves.remove();
        delete hero.dataset.hinge;
        gsap.set(fading, { clearProps: "opacity,pointerEvents" });
        removeEventListener("load", settle);
      };
    })();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);
  return null;
}
