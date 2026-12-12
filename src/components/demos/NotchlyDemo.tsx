import { useEffect, useState } from "react";

const SCREENS = [
    { src: "/projects/notchly-p-home.png", label: "Now playing" },
    { src: "/projects/notchly-p-controls.png", label: "Controls" },
    { src: "/projects/notchly-p-calendar.png", label: "Calendar" },
];

const DOCK = [
    "linear-gradient(160deg,#5ac8fa,#007aff)",
    "linear-gradient(160deg,#ffd60a,#ff9f0a)",
    "linear-gradient(160deg,#34c759,#248a3d)",
    "linear-gradient(160deg,#ff6b9a,#ff2d55)",
    "linear-gradient(160deg,#bf5af2,#5e5ce6)",
    "linear-gradient(160deg,#8e8e93,#3a3a3c)",
    "linear-gradient(160deg,#64d2ff,#30b0c7)",
];

/**
 * A MacBook with Notchly living in its notch, at true-to-life proportions:
 * a small notch that springs open into a modest panel at the top of the
 * screen, cycling through real captures of the app. Hovering opens it.
 */
export default function NotchlyDemo() {
    const [open, setOpen] = useState(false);
    const [screen, setScreen] = useState(0);
    const [hover, setHover] = useState(false);
    const [time, setTime] = useState("9:41");

    useEffect(() => {
        setTime(
            new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
                .format(new Date())
                .replace(/\s?[ap]m/i, ""),
        );
    }, []);

    useEffect(() => {
        if (hover) {
            setOpen(true);
            return;
        }
        let id = 0;
        let isOpen = false;
        const tick = () => {
            isOpen = !isOpen;
            setOpen(isOpen);
            if (!isOpen) setScreen((s) => (s + 1) % SCREENS.length);
            id = window.setTimeout(tick, isOpen ? 3200 : 1600);
        };
        id = window.setTimeout(tick, 900);
        return () => window.clearTimeout(id);
    }, [hover]);

    return (
        <div className="ntc">
            <div
                className="ntc-laptop"
                onPointerEnter={() => setHover(true)}
                onPointerLeave={() => setHover(false)}
                onClick={() => setScreen((s) => (s + 1) % SCREENS.length)}
                data-cursor={hover ? "Next" : "Hover"}
            >
                <div className="ntc-lid">
                    <div className="ntc-display">
                        <div className="ntc-menubar">
                            <span className="ntc-apple" />
                            <span>Finder</span>
                            <span className="dimmed">File</span>
                            <span className="dimmed">Edit</span>
                            <span className="dimmed">View</span>
                            <span className="ntc-right">{time}</span>
                        </div>

                        <div className={`ntc-notch ${open ? "is-open" : ""}`}>
                            <div className="ntc-ears" aria-hidden="true">
                                <span className="ntc-art" />
                                <span className="ntc-bars">
                                    <i />
                                    <i />
                                    <i />
                                    <i />
                                </span>
                            </div>
                            {SCREENS.map((s, i) => (
                                <img
                                    key={s.src}
                                    src={s.src}
                                    alt={`Notchly ${s.label}`}
                                    className={`ntc-screen ${open && i === screen ? "is-shown" : ""}`}
                                    loading="lazy"
                                />
                            ))}
                        </div>

                        <div className="ntc-dock" aria-hidden="true">
                            {DOCK.map((bg, i) => (
                                <span key={i} style={{ background: bg }} />
                            ))}
                        </div>
                    </div>
                </div>
                <div className="ntc-base" />
            </div>

            <div className="ntc-tabs mono">
                {SCREENS.map((s, i) => (
                    <span key={s.label} className={i === screen ? "is-on" : ""}>
                        {s.label}
                    </span>
                ))}
            </div>
        </div>
    );
}
