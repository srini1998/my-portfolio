/* eslint-disable @next/next/no-html-link-for-pages -- Native navigation, matching the case pages. */
import type { Metadata } from "next";
import { SceneNav } from "@/components/nocturno/SceneNav";
import { CommandPalette } from "@/components/nocturno/CommandPalette";
import { rankedProjects } from "@/lib/project-presentation";

export const metadata: Metadata = {
  title: "Page not found | Krishna Sai Srinivas Venigalla",
};

export default function NotFound() {
  return (
    <div className="nx">
      <SceneNav base="/">
        <CommandPalette base="/" />
      </SceneNav>
      <main id="work" className="nx-404">
        <p className="nx-404-code" aria-hidden="true">
          404
        </p>
        <h1>This page doesn’t exist.</h1>
        <p>
          The link may be old, or the address has a typo. Everything else is
          still here.
        </p>
        <div className="nx-404-links">
          <a className="nx-cta nx-cta-red" href="/#work">
            See the work ↗
          </a>
          <a className="nx-text-link" href="/#folders">
            All {rankedProjects.length} projects
          </a>
          <a className="nx-text-link" href="/#contact">
            Contact
          </a>
        </div>
      </main>
    </div>
  );
}
