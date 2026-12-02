import { contact } from "@/lib/data";
import { rankedProjects, presentation } from "@/lib/project-presentation";
import { slugify } from "@/lib/project-language";
import { PaletteClient, type PaletteItem } from "./PaletteClient";

/**
 * ⌘K command palette (feature 4d). This server component builds the item
 * list from lib/data so the client bundle only receives the small slice it
 * needs (title, group, keywords, href), not the whole data file.
 */
export function CommandPalette({ base = "" }: { base?: "" | "/" }) {
  const projects: PaletteItem[] = rankedProjects.map((p) => {
    const v = presentation(p.title);
    return {
      id: `p-${slugify(p.title)}`,
      group: "Projects",
      label: v.name,
      hint: v.category,
      keywords: [p.title, v.category, ...p.tags].join(" ").toLowerCase(),
      href: `/projects/${slugify(p.title)}`,
    };
  });
  const links: PaletteItem[] = [
    {
      id: "l-resume",
      group: "Links",
      label: "Résumé (PDF)",
      hint: "2 pages",
      keywords: "resume cv pdf download",
      href: "/resume.pdf",
    },
    {
      id: "l-email",
      group: "Links",
      label: "Email",
      hint: contact.email,
      keywords: "email contact mail hire",
      href: `mailto:${contact.email}`,
    },
    {
      id: "l-github",
      group: "Links",
      label: "GitHub",
      hint: "github.com/srini1998",
      keywords: "github code source repositories",
      href: contact.github,
    },
    {
      id: "l-linkedin",
      group: "Links",
      label: "LinkedIn",
      hint: "Profile",
      keywords: "linkedin profile",
      href: contact.linkedin,
    },
  ];
  const sections: PaletteItem[] = [
    ["work", "Featured projects"],
    ["folders", "All projects"],
    ["about", "About"],
    ["experience", "Experience & education"],
    ["contact", "Contact"],
  ].map(([id, label]) => ({
    id: `s-${id}`,
    group: "Sections",
    label,
    hint: "Jump to",
    keywords: `${id} ${label}`.toLowerCase(),
    href: `${base}#${id}`,
  }));
  return (
    <PaletteClient
      items={[...projects, ...links, ...sections]}
      fallbackHref={`${base}#folders`}
    />
  );
}
