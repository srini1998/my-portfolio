"use client";
import { useEffect } from "react";

/**
 * Plays a short (~280 ms) scan-line glitch cut the first time each scene
 * enters the viewport. Purely decorative: content is never hidden, and with
 * reduced motion (or no JavaScript) scenes simply change with no effect.
 */
export function SceneCuts() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const scenes = document.querySelectorAll<HTMLElement>("[data-scene]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const scene = entry.target as HTMLElement;
          observer.unobserve(scene);
          scene.classList.add("nx-cut");
          const done = (event: AnimationEvent) => {
            // Ignore animations bubbling up from children.
            if (event.target !== scene) return;
            scene.classList.remove("nx-cut");
            scene.removeEventListener("animationend", done);
          };
          scene.addEventListener("animationend", done);
        }
      },
      { threshold: 0.12 },
    );
    scenes.forEach((scene, i) => {
      // The hero is already on screen at load; it gets no cut.
      // Scenes entered through a hinge door skip the glitch.
      if (i > 0 && !scene.dataset.cut) observer.observe(scene);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}
