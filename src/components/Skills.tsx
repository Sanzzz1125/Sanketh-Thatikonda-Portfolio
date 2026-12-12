import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsap";
import { store } from "../lib/store";
import { MARQUEE_WORDS, SKILLS } from "../data/content";

/** Giant outline marquee whose speed and skew follow your scroll speed. */
function VelocityMarquee() {
    const trackRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        let x = 0;
        let skew = 0;
        let dir = -1;
        const tick = (_t: number, dtMs: number) => {
            const v = store.velocity;
            if (Math.abs(v) > 0.5) dir = v > 0 ? -1 : 1;
            const speed = (0.6 + Math.min(Math.abs(v) * 0.35, 18)) * (dtMs / 16.7);
            x += speed * dir;
            const half = track.scrollWidth / 2;
            if (x <= -half) x += half;
            if (x > 0) x -= half;
            skew += (Math.max(-14, Math.min(14, -v * 0.7)) - skew) * 0.12;
            track.style.transform = `translate3d(${x}px,0,0) skewX(${skew}deg)`;
        };
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
    }, []);

    const words = [...MARQUEE_WORDS, ...MARQUEE_WORDS];
    return (
        <div className="marquee" aria-hidden="true">
            <div className="marquee-track" ref={trackRef}>
                {words.map((w, i) => (
                    <span key={i} className="marquee-word display">
                        {w}
                        <span className="marquee-star">✦</span>
                    </span>
                ))}
            </div>
        </div>
    );
}

export default function Skills() {
    return (
        <section id="skills" className="skills" data-blob="0.955,0.885,0.05" data-blob-m="0.85,0.5,0">
            <VelocityMarquee />
            <div className="section">
                <p className="eyebrow mono" data-reveal>
                    (04) Toolbox
                </p>
                <div className="skills-grid">
                    {SKILLS.map((g, i) => (
                        <div key={g.group} className="skill-group" data-reveal style={{ ["--d" as string]: `${i * 0.08}s` }}>
                            <h3 className="mono skill-group-title">
                                <span className="dim">0{i + 1}</span> {g.group}
                            </h3>
                            <ul>
                                {g.items.map((s) => (
                                    <li key={s} className="skill glass">
                                        {s}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
