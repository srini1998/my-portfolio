import { contact, education, experiences } from "@/lib/data";
import { rankedProjects, presentation } from "@/lib/project-presentation";
import { slugify } from "@/lib/project-language";
import { ProjectFolders } from "./ProjectArchive";
import { ProjectPreview } from "./ProjectPreview";
import { SceneNav } from "./nocturno/SceneNav";
import { SceneCuts } from "./nocturno/SceneCuts";
import { FeaturedCarousel } from "./nocturno/FeaturedCarousel";
import { MotionLayer } from "./nocturno/MotionLayer";
import { SceneHinge } from "./nocturno/SceneHinge";
import { CommandPalette } from "./nocturno/CommandPalette";
import { LiveLcp } from "./nocturno/LiveLcp";
import { SceneDoor } from "./nocturno/SceneDoor";

/* One accent per featured project, poster-style (the three-bottles scene). */
const featuredTones = ["red", "cobalt", "mustard", "green", "ink"] as const;

const pillars = [
  [
    "Backend systems",
    "APIs, databases and tools that handle failures and repeated requests.",
  ],
  [
    "Machine learning",
    "Small models trained on real data, with results you can check.",
  ],
  [
    "Data engineering",
    "From raw records to useful answers, with sources and independent checks.",
  ],
];

/* Data periods use en dashes; render them as plain hyphens. */
const range = (s: string) => s.replace(/\s*[–—]\s*/g, " - ");

export function FolderPortfolio() {
  const featured = rankedProjects.slice(0, 5);

  return (
    <div className="nx" id="top">
      <SceneNav>
        <CommandPalette />
      </SceneNav>
      <SceneCuts />
      <MotionLayer />
      <SceneHinge />
      <main>
        {/* Scene 1: hero. Who, what, where the work is, in one viewport. */}
        <section className="nx-scene nx-hero" id="home" data-scene>
          <div className="nx-hero-copy">
            <p className="nx-kicker">
              BACKEND · AI · DATA ENGINEER / JERSEY CITY, NJ
            </p>
            <h1 className="nx-hero-name">
              <span className="nx-name-a">Krishna Sai</span>{" "}
              <span className="nx-name-b">
                Srinivas Venigalla<span className="nx-dot">.</span>
              </span>
            </h1>
            <p className="nx-hero-line">
              I build tools that make complicated systems easier to use and
              trust.
            </p>
            <p className="nx-hero-cred">
              4 years of backend engineering at Accenture · MS Computer Science,
              Stevens (2026)
            </p>
            <div className="nx-hero-actions">
              <a className="nx-badge nx-badge-red" href="#work">
                <svg
                  className="nx-badge-ring"
                  viewBox="0 0 200 200"
                  aria-hidden="true"
                >
                  <defs>
                    <path
                      id="nx-ring-path"
                      d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0"
                    />
                  </defs>
                  <text>
                    {/* textLength = ring circumference (2π·82), so the text
                      always closes the circle exactly without overlapping. */}
                    <textPath
                      href="#nx-ring-path"
                      textLength="515"
                      lengthAdjust="spacing"
                    >
                      {`${rankedProjects.length} PROJECTS • BACKEND • AI • DATA • `}
                    </textPath>
                  </text>
                </svg>
                <span>See the work</span>
                <span className="nx-badge-arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
              <a
                className="nx-resume-link"
                href="/resume.pdf"
                download="Krishna-Sai-Srinivas-Venigalla-Resume.pdf"
              >
                <span>
                  Download résumé <span aria-hidden="true">↓</span>
                </span>
                <small>PDF, 2 pages</small>
              </a>
            </div>
          </div>
          {/* Revealed between the opening hinge leaves (decorative). */}
          <div className="nx-fold-name" aria-hidden="true">
            <span>KRISHNA SAI</span>
            <span>SRINIVAS</span>
            <span>VENIGALLA</span>
          </div>
        </section>

        {/* Scene 2: the five featured projects on one platform. */}
        <section className="nx-scene nx-featured" id="work" data-scene>
          <div className="nx-band nx-band-ink">
            <h2 className="nx-cut-title">Featured projects.</h2>
            <a href="#folders">{rankedProjects.length - 5} more projects ↓</a>
          </div>
          <FeaturedCarousel label="Featured projects">
            {featured.map((p, index) => {
              const v = presentation(p.title);
              const slug = slugify(p.title);
              return (
                <li
                  key={p.title}
                  className={`nx-card nx-tone-${featuredTones[index]}`}
                >
                  <a
                    href={`/projects/${slug}`}
                    className="nx-card-art nx-halftone"
                    // Shared with the case-page hero art: the browser morphs
                    // one into the other on navigation (cross-document VT).
                    style={{ viewTransitionName: `shot-${slug}` }}
                    aria-label={`Read the ${v.name} case study`}
                    data-cursor="View project"
                    draggable={false}
                  >
                    <ProjectPreview title={p.title} />
                  </a>
                  <div className="nx-card-body">
                    <p className="nx-card-meta">
                      {String(index + 1).padStart(2, "0")} / {v.category}
                    </p>
                    <h3>
                      <a href={`/projects/${slug}`} draggable={false}>
                        {v.name}
                      </a>
                    </h3>
                    <p>{v.summary}</p>
                    <div className="nx-card-links">
                      {p.demo && (
                        <a
                          href={p.demo}
                          target="_blank"
                          rel="noreferrer"
                          draggable={false}
                        >
                          Try the project ↗
                        </a>
                      )}
                      {p.github && (
                        <a
                          href={p.github}
                          target="_blank"
                          rel="noreferrer"
                          draggable={false}
                        >
                          Source ↗
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </FeaturedCarousel>
        </section>

        {/* Scene 3: the rest of the collection, dense and scannable. */}
        <SceneDoor
          from="ink"
          lead="MORE"
          word="PROJECTS"
          fact={`${rankedProjects.length - 5} more, all with live demos`}
        />
        <ProjectFolders />

        {/* Scene 4: about, with the three pillars as three columns. */}
        <SceneDoor
          from="paper"
          lead="THE"
          word="ENGINEER"
          fact="4 years at Accenture · MS CS, Stevens"
        />
        <section
          className="nx-scene nx-about"
          id="about"
          data-scene
          data-cut="door"
        >
          <div className="nx-band nx-band-ink">
            <p className="nx-band-title">THE ENGINEER BEHIND THE SYSTEMS</p>
          </div>
          <div className="nx-about-inner">
            <h2 className="nx-cut-title">
              A builder. <br />
              Always curious.
            </h2>
            <div className="nx-about-columns">
              <p>
                I’m Krishna Sai Srinivas (Srinivas for short), a software
                engineer working across backend systems, AI and data. I spent
                four years at Accenture and studied computer science at Stevens
                Institute of Technology.
              </p>
              <p>
                Outside code: sports, anime, travel, movies and gaming. You’ll
                find that curiosity in the soccer models, travel tools and game
                agents in this collection.
              </p>
            </div>
            <ol className="nx-colonnade" aria-label="What I work on">
              {pillars.map(([name, description], i) => (
                <li key={name} className="nx-column">
                  <span className="nx-capital" aria-hidden="true" />
                  <div className="nx-shaft">
                    <span className="nx-column-no">0{i + 1}</span>
                    <h3>{name}</h3>
                    <p>{description}</p>
                  </div>
                  <span className="nx-base" aria-hidden="true" />
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Scene 5: experience and education. Content first, quiet. */}
        <SceneDoor
          from="white"
          lead={"EXPERIENCE &"}
          word="EDUCATION"
          fact={`${experiences.length} roles · ${education.length} degrees`}
        />
        <section
          className="nx-scene nx-record"
          id="experience"
          data-scene
          data-cut="door"
        >
          <div className="nx-record-inner">
            <div>
              <h2 className="nx-cut-title">Experience</h2>
              <ol className="nx-timeline">
                {experiences.map((e) => (
                  <li key={e.company}>
                    <span className="nx-when">{range(e.period)}</span>
                    <h3>{e.role}</h3>
                    <p>
                      {e.company}
                      <br />
                      <small>{e.location}</small>
                    </p>
                    {/* Role detail (4f): real bullets from lib/data.ts.
                        Native <details>: keyboard + screen-reader friendly,
                        works without JS. The main role starts open. */}
                    {e.bullets.length > 0 && (
                      <details
                        className="nx-role-detail"
                        open={e.company.startsWith("Accenture")}
                      >
                        <summary>What I did ({e.bullets.length})</summary>
                        <ul>
                          {e.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </li>
                ))}
              </ol>
            </div>
            <div id="education">
              <h2>Education</h2>
              <ol className="nx-timeline">
                {education.map((e) => (
                  <li key={e.school}>
                    <span className="nx-when">{range(e.period)}</span>
                    <h3>{e.degree}</h3>
                    <p>
                      {e.school}
                      <br />
                      <small>{e.location}</small>
                    </p>
                    <p className="nx-detail">{e.details}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Scene 6: contact. One action. */}
        <SceneDoor
          from="cobalt"
          lead="LET’S"
          word="BUILD"
          fact={contact.email}
        />
        <section
          className="nx-scene nx-contact"
          id="contact"
          data-scene
          data-cut="door"
        >
          <div className="nx-band nx-band-ink">
            <p className="nx-band-title">HAVE SOMETHING IN MIND?</p>
          </div>
          <div className="nx-contact-inner">
            <h2 className="nx-cut-title">
              <span className="nx-sign-a">Let’s build</span>{" "}
              <span className="nx-sign-b">what’s next.</span>
            </h2>
            <a className="nx-cta" href={`mailto:${contact.email}`}>
              Send me an email ↗
            </a>
            <div className="nx-contact-links">
              <a
                href="/resume.pdf"
                download="Krishna-Sai-Srinivas-Venigalla-Resume.pdf"
              >
                Résumé (PDF) ↓
              </a>
              <a href={contact.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
              <a href={contact.linkedin} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
              <span>{contact.location}</span>
            </div>
          </div>
        </section>
      </main>
      {/* Footer reveal (4g): sticky under <main>, uncovered at the end. */}
      <footer className="nx-reveal">
        <p className="nx-reveal-mark" aria-hidden="true">
          Krishna Sai
          <br />
          Srinivas Venigalla<span className="nx-dot">.</span>
        </p>
        {/* Engineering status strip (4e): real build + runtime facts. */}
        <p className="nx-status">
          <LiveLcp />
          <span>
            Build {process.env.NEXT_PUBLIC_BUILD_DATE} ·{" "}
            {process.env.NEXT_PUBLIC_BUILD_SHA}
          </span>
          <span>{rankedProjects.length} projects, all with live demos</span>
          <span>Static HTML · works without JavaScript</span>
        </p>
        <div className="nx-footer">
          <span>KRISHNA SAI SRINIVAS VENIGALLA / 2026</span>
          <a href="#top">Back to the start ↑</a>
        </div>
      </footer>
    </div>
  );
}
