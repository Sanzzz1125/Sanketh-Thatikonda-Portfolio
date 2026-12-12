import { EXPERIENCE } from "../data/content";

export default function Experience() {
    return (
        <section id="experience" className="section experience" data-blob="0.955,0.885,0.05" data-blob-m="0.85,0.5,0">
            <p className="eyebrow mono" data-reveal>
                (03) Experience & education
            </p>
            <h2 className="section-title display" data-reveal>
                Where I’ve <em className="serif">learned</em>
            </h2>
            <ol className="xp-list">
                {EXPERIENCE.map((x, i) => (
                    <li key={x.org} className="xp-row" data-reveal style={{ ["--d" as string]: `${i * 0.06}s` }} tabIndex={0}>
                        <div className="xp-head">
                            <span className="mono dim xp-num">{String(i + 1).padStart(2, "0")}</span>
                            <span className="xp-org">{x.org}</span>
                            <span className="xp-role serif">{x.role}</span>
                            <span className="mono dim xp-period">{x.period}</span>
                        </div>
                        <div className="xp-body">
                            <ul>
                                {x.details.map((d) => (
                                    <li key={d}>{d}</li>
                                ))}
                            </ul>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}
