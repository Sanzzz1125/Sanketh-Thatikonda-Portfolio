import { useEffect, useState } from "react";

function useLocalTime() {
    const fmt = () =>
        new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
        }).format(new Date());
    const [time, setTime] = useState(fmt);
    useEffect(() => {
        const id = window.setInterval(() => setTime(fmt()), 15000);
        return () => window.clearInterval(id);
    }, []);
    return time;
}

export default function Hero() {
    const time = useLocalTime();

    return (
        <section
            id="top"
            className="hero"
            data-blob="0.8,0.34,0.15"
            data-blob-m="0.62,0.26,0.11"
        >
            <div className="hero-meta intro-item" style={{ ["--d" as string]: "0.1s" }}>
                <span className="mono hide-sm">Portfolio ’26</span>
                <span className="mono hide-sm">Full-stack developer · CSE ’27</span>
                <span className="mono">
                    Warangal, IN <span className="dim">{time} IST</span>
                </span>
            </div>

            <h1 className="hero-name" data-lens="0.15" data-cursor="Bend">
                <span className="sr-only">Sanketh Thatikonda</span>
                <span className="hero-line display gl-text" data-gl-text="hero-1" aria-hidden="true">
                    SANKETH
                </span>
                <span className="hero-line display gl-text" data-gl-text="hero-2" aria-hidden="true">
                    THATIKONDA
                </span>
            </h1>

            <div className="hero-foot">
                <p className="hero-lede intro-item" style={{ ["--d" as string]: "0.35s" }}>
                    I design and build software end to end: products that live{" "}
                    <em className="serif">on the web</em>, <em className="serif">in your browser</em>,{" "}
                    <em className="serif">on your desktop</em>, and even{" "}
                    <em className="serif">inside your MacBook’s notch.</em>
                </p>
                <div className="hero-side intro-item" style={{ ["--d" as string]: "0.5s" }}>
                    <span className="status glass">
                        <span className="status-dot" />
                        Open to internships
                    </span>
                    <span className="mono dim scroll-cue">
                        Scroll <span className="scroll-cue-line" />
                    </span>
                </div>
            </div>
        </section>
    );
}
