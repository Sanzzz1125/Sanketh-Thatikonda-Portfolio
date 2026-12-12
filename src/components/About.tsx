import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsap";
import { ABOUT, STATS } from "../data/content";
import AboutTerminal from "./AboutTerminal";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";

export default function About() {
    const textRef = useRef<HTMLParagraphElement>(null);
    const reducedMotion = usePrefersReducedMotion();

    useEffect(() => {
        const el = textRef.current;
        if (!el) return;
        const words = el.querySelectorAll(".w");
        const tween = gsap.fromTo(
            words,
            { opacity: 0.12 },
            {
                opacity: 1,
                stagger: 0.04,
                ease: "none",
                scrollTrigger: {
                    trigger: el,
                    start: "top 78%",
                    end: "bottom 50%",
                    scrub: true,
                },
            },
        );
        return () => {
            tween.scrollTrigger?.kill();
            tween.kill();
        };
    }, []);

    return (
        <section id="about" className="section about" data-blob="0.955,0.885,0.05" data-blob-m="0.85,0.5,0">
            <p className="eyebrow mono" data-reveal>
                (01) About
            </p>
            <div className="about-grid">
                <div className="about-side" data-reveal>
                    <AboutTerminal reducedMotion={reducedMotion} />
                </div>

                <div className="about-copy">
                    <p ref={textRef} className="statement">
                        {ABOUT.split(" ").map((w, i) => (
                            <span className="w" key={i}>
                                {w}{" "}
                            </span>
                        ))}
                    </p>
                    <dl className="stats">
                        {STATS.map((s, i) => (
                            <div className="stat" key={s.label} data-reveal style={{ ["--d" as string]: `${i * 0.08}s` }}>
                                <dt className="display stat-value">{s.value}</dt>
                                <dd className="mono dim">{s.label}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}
