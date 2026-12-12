import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "../lib/gsap";
import { store, BASE_TINT } from "../lib/store";
import {
    CONTACT,
    HEADLINE_PROJECTS,
    PAIRED_PROJECTS,
    type Project,
} from "../data/content";
import SpinvertDemo from "./demos/SpinvertDemo";
import NotchlyDemo from "./demos/NotchlyDemo";

const PANEL_TINTS = [...HEADLINE_PROJECTS.map((p) => p.color), PAIRED_PROJECTS[0].color];
const PANELS = PANEL_TINTS.length;

// While reading, the glass drop rests small in the bottom-right corner.
const CORNER = "0.955,0.885,0.05";

function setTint(color: string) {
    store.tint = color;
    document.documentElement.style.setProperty("--tint", color);
}

function Links({ project }: { project: Project }) {
    return (
        <div className="links">
            {project.links.map((l) => (
                <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="link-pill glass"
                    data-cursor="Open"
                >
                    {l.label}
                    <ArrowUpRight size={15} strokeWidth={1.8} />
                </a>
            ))}
        </div>
    );
}

function Media({ project }: { project: Project }) {
    if (project.demo) {
        return (
            <div className={`media media-demo media-demo-${project.demo}`}>
                {project.demo === "spinvert" ? <SpinvertDemo /> : <NotchlyDemo />}
            </div>
        );
    }
    if (!project.image) return null;
    return (
        <div className="media" style={{ aspectRatio: String(project.aspect ?? 16 / 10) }}>
            <a
                href={project.links[0].href}
                target="_blank"
                rel="noreferrer"
                className="gl-img media-main"
                data-gl-img={project.image}
                data-radius="16"
                data-cursor="View"
                aria-label={`Open ${project.title}`}
            >
                <img src={project.image} alt={project.imageAlt ?? project.title} loading="lazy" />
            </a>
            {project.detail && (
                <div className="gl-img media-detail" data-gl-img={project.detail} data-radius="12">
                    <img src={project.detail} alt={project.detailAlt ?? ""} loading="lazy" />
                </div>
            )}
        </div>
    );
}

function Index({ n, kind }: { n: number; kind: string }) {
    return (
        <p className="mono panel-index">
            <span className="c">{String(n).padStart(2, "0")}</span>
            <span className="dim"> / {String(PANELS).padStart(2, "0")}</span>
            <span className="panel-kind dim">{kind}</span>
        </p>
    );
}

function Panel({ project, index }: { project: Project; index: number }) {
    return (
        <article className="panel" data-panel={index} style={{ ["--c" as string]: project.color }}>
            <div className="panel-copy">
                <Index n={index + 1} kind={project.kind} />
                <h3 className="panel-title display">{project.title}</h3>
                <p className="panel-tagline serif">{project.tagline}</p>
                <p className="panel-desc">{project.description}</p>
                {project.stats.length > 0 && (
                    <dl className="panel-stats">
                        {project.stats.map((s) => (
                            <div key={s.label}>
                                <dt className="display">{s.value}</dt>
                                <dd className="mono dim">{s.label}</dd>
                            </div>
                        ))}
                    </dl>
                )}
                <ul className="chips">
                    {project.tech.map((t) => (
                        <li key={t} className="chip mono">
                            {t}
                        </li>
                    ))}
                </ul>
                <Links project={project} />
            </div>
            <Media project={project} />
        </article>
    );
}

/** Smaller projects: type only, no screenshots. */
function AlsoBuilt({ projects, index }: { projects: Project[]; index: number }) {
    return (
        <article className="panel panel-also" data-panel={index} style={{ ["--c" as string]: projects[0].color }}>
            <div className="also-head">
                <Index n={index + 1} kind="Also built" />
                <h3 className="also-title display">
                    Smaller builds, <em className="serif">same care.</em>
                </h3>
            </div>
            <div className="also-list">
                {projects.map((p, i) => (
                    <div className="also-item" key={p.id} style={{ ["--c" as string]: p.color }}>
                        <span className="mono dim also-num">{String.fromCharCode(97 + i)}.</span>
                        <div>
                            <p className="mono dim">{p.kind}</p>
                            <h4 className="also-name display">{p.title}</h4>
                            <p className="panel-tagline serif">{p.tagline}</p>
                            <p className="panel-desc">{p.description}</p>
                            <ul className="chips">
                                {p.tech.map((t) => (
                                    <li key={t} className="chip mono">
                                        {t}
                                    </li>
                                ))}
                            </ul>
                            <Links project={p} />
                        </div>
                    </div>
                ))}
            </div>
        </article>
    );
}

export default function Work() {
    const pinRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLSpanElement>(null);
    const [active, setActive] = useState(0);

    // Desktop: pin the section and scroll the track sideways.
    useLayoutEffect(() => {
        const mm = gsap.matchMedia();
        mm.add("(min-width: 900px)", () => {
            const pin = pinRef.current!;
            const track = trackRef.current!;
            const dist = () => track.scrollWidth - window.innerWidth;
            let current = -1;
            gsap.to(track, {
                x: () => -dist(),
                ease: "none",
                scrollTrigger: {
                    trigger: pin,
                    pin: true,
                    scrub: 0.9,
                    start: "top top",
                    end: () => `+=${dist()}`,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => {
                        const idx = Math.min(PANELS - 1, Math.round(self.progress * (PANELS - 1)));
                        if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
                        if (idx !== current) {
                            current = idx;
                            setActive(idx);
                            setTint(PANEL_TINTS[idx]);
                        }
                    },
                    onToggle: (self) => {
                        if (self.isActive) setTint(PANEL_TINTS[Math.max(current, 0)]);
                        else setTint(BASE_TINT);
                    },
                },
            });
        });
        return () => mm.revert();
    }, []);

    // Mobile: panels stack vertically; tint follows whichever is in view.
    useEffect(() => {
        if (window.matchMedia("(min-width: 900px)").matches) return;
        const panels = document.querySelectorAll<HTMLElement>("[data-panel]");
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) setTint(PANEL_TINTS[Number(e.target.getAttribute("data-panel"))]);
                });
            },
            { rootMargin: "-45% 0px -45% 0px" },
        );
        panels.forEach((p) => io.observe(p));
        return () => io.disconnect();
    }, []);

    return (
        <section id="work" className="work" data-blob={CORNER} data-blob-m="0.85,0.5,0">
            <header className="section work-head">
                <p className="eyebrow mono" data-reveal>
                    (02) Selected work
                </p>
                <h2 className="section-title display" data-reveal>
                    Things I’ve <em className="serif">shipped</em>
                </h2>
                <p className="work-note dim" data-reveal>
                    Seven products across the web, the browser, the desktop and the Mac menu bar. Scroll sideways
                    through them, and try the live ones.
                </p>
            </header>

            <div className="work-pin" ref={pinRef}>
                <div className="work-track" ref={trackRef}>
                    {HEADLINE_PROJECTS.map((p, i) => (
                        <Panel key={p.id} project={p} index={i} />
                    ))}
                    <AlsoBuilt projects={PAIRED_PROJECTS} index={HEADLINE_PROJECTS.length} />
                </div>
                <div className="work-progress mono">
                    <span>{String(active + 1).padStart(2, "0")}</span>
                    <span className="work-progress-bar">
                        <span ref={barRef} />
                    </span>
                    <span className="dim">{String(PANELS).padStart(2, "0")}</span>
                </div>
            </div>

            <div className="section more-work">
                <a href={CONTACT.github} target="_blank" rel="noreferrer" className="more-link" data-cursor="GitHub">
                    + more experiments on GitHub <ArrowUpRight size={18} />
                </a>
            </div>
        </section>
    );
}
