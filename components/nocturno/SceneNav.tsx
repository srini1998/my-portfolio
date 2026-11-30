"use client";
import { useEffect, useState, type ReactNode } from "react";

// [anchor id, visible label]. Ids stay stable for existing links (#folders).
const destinations = [
  ["home", "Home"],
  ["work", "Work"],
  ["folders", "More projects"],
  ["about", "About"],
  ["contact", "Contact"],
] as const;

/**
 * Wordmark + pill navigation shared by the home page and case pages.
 * On the home page it tracks the scene in view with an IntersectionObserver;
 * without JavaScript it is a plain list of anchor links.
 */
export function SceneNav({
  base = "",
  children,
}: {
  base?: "" | "/";
  /** Rendered first inside the pill nav (the ⌘K search trigger). */
  children?: ReactNode;
}) {
  const [active, setActive] = useState<string>(base ? "" : "home");

  useEffect(() => {
    if (base) return;
    const scenes = destinations
      .map(([id]) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          setActive(id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    scenes.forEach((scene) => observer.observe(scene));
    return () => observer.disconnect();
  }, [base]);

  return (
    <>
      <a className="nx-skip" href="#work">
        Skip to projects
      </a>
      <a className="nx-wordmark" href={base || "#top"}>
        SV<span> / ENGINEER</span>
      </a>
      <nav className="nx-pill-nav" aria-label="Portfolio navigation">
        {children}
        {destinations.map(([id, label]) => (
          <a
            key={id}
            href={`${base}#${id}`}
            aria-current={active === id ? "location" : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
    </>
  );
}
