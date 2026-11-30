/* eslint-disable @next/next/no-html-link-for-pages -- Native navigation prevents stale cached case content on browser Back. */
import type { Project } from "@/lib/data";
import { presentation, rankedProjects } from "@/lib/project-presentation";
import { ProjectPreview } from "./ProjectPreview";
import { slugify } from "@/lib/project-language";
import { SceneNav } from "./nocturno/SceneNav";
import { CommandPalette } from "./nocturno/CommandPalette";

export function ProjectCase({ project: p }: { project: Project }) {
  const v = presentation(p.title);
  return (
    <div className="nx nx-case" id="top">
      <SceneNav base="/">
        <CommandPalette base="/" />
      </SceneNav>
      <main id="work">
        <section className="nx-scene nx-case-hero">
          <div>
            <p className="nx-kicker">
              {String(rankedProjects.indexOf(p) + 1).padStart(2, "0")} /{" "}
              {v.category}
            </p>
            <h1>{v.name}</h1>
            <p className="nx-hero-line">{v.summary}</p>
            <div className="nx-case-actions">
              {p.demo && (
                <a className="nx-cta nx-cta-red" href={p.demo}>
                  Try the project ↗
                </a>
              )}
              {p.github && (
                <a className="nx-text-link" href={p.github}>
                  View source ↗
                </a>
              )}
            </div>
          </div>
          {/* Hold first render until the shared-element target is parsed,
              so the cross-document morph can pair it (React hoists this
              <link> into <head>). */}
          <link rel="expect" href="#case-art" blocking="render" />
          <div
            id="case-art"
            className="nx-case-art nx-halftone"
            style={{ viewTransitionName: `shot-${slugify(p.title)}` }}
          >
            <ProjectPreview title={p.title} />
          </div>
        </section>
        <section className="nx-scene nx-case-notes">
          <div className="nx-band nx-band-ink">
            <p className="nx-band-title">CASE NOTES</p>
          </div>
          <p className="nx-access">
            {p.access ??
              "Source project. See the repository for setup instructions."}
          </p>
          <div className="nx-case-grid">
            {[
              ["What it helps with", p.problem],
              ["Try this example", p.example],
              ["Data and model", p.dataSource],
              ["How I checked it", p.verification],
              ["Current limitations", p.limitations],
            ].map(([label, value]) => (
              <section key={label}>
                <h2>{label}</h2>
                <p>
                  {value ?? "See the linked source for implementation details."}
                </p>
              </section>
            ))}
          </div>
          <section className="nx-built">
            <h2>Built with</h2>
            <ul>
              {p.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
          <footer className="nx-footer">
            <a href="/#work">← Back to projects</a>
            <a href="/#folders">More project folders ↗</a>
          </footer>
        </section>
      </main>
    </div>
  );
}
