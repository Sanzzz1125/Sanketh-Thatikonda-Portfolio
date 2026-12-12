import { useEffect, useRef, useState } from "react";

type LevelId = "lobby" | "photo" | "video" | "compress";

interface Slice {
    label: string;
    sub?: string;
    color?: string;
    hi?: string;
    to?: LevelId;
}

const DARK = "#2a2638";

const LEVELS: Record<LevelId, { center: [string, string]; slices: Slice[] }> = {
    lobby: {
        center: ["Convert", "3 files · hold ⌥"],
        slices: [
            { label: "Photo", color: "#5b3a2e", hi: "#8a5a45", to: "photo" },
            { label: "Office", color: "#2b3a5e", hi: "#435a8e" },
            { label: "Video", color: "#5a2838", hi: "#8a3d55", to: "video" },
            { label: "Music", color: "#25473a", hi: "#386b58" },
        ],
    },
    photo: {
        center: ["Pick a format", "3 files · hold ⌥"],
        slices: [
            { label: "‹ Back", color: "#3a3646", to: "lobby" },
            { label: "JPG" },
            { label: "PNG", hi: "#ff8a1f" },
            { label: "WEBP", hi: "#4f7bff" },
            { label: "HEIC" },
            { label: "PDF" },
            { label: "Formats", sub: "•••", color: "#5b3a2e" },
            { label: "Tools", sub: "✦", color: "#5b3a2e" },
        ],
    },
    video: {
        center: ["Pick a tool", "3 files · hold ⌥"],
        slices: [
            { label: "1080p" },
            { label: "720p" },
            { label: "Subtitles", sub: "✦", color: "#4a2434" },
            { label: "‹ Back", color: "#3a3646", to: "lobby" },
            { label: "Compress", hi: "#5b4bd6", to: "compress" },
            { label: "Mute" },
            { label: "Extract audio", hi: "#f0476b" },
        ],
    },
    compress: {
        center: ["4.2 MB", "hold ⌥ to compress"],
        slices: [
            { label: "Light", sub: "2.9 MB" },
            { label: "Balanced", sub: "1.6 MB", hi: "#4f7bff" },
            { label: "Strong", sub: "610 KB", hi: "#8b5cf6" },
            { label: "Extreme", sub: "240 KB" },
            { label: "50%", sub: "720 KB" },
            { label: "1080p", sub: "980 KB" },
            { label: "720p", sub: "450 KB" },
            { label: "Lossless", sub: "3.9 MB" },
        ],
    },
};

interface Step {
    level: LevelId;
    active: string | null;
    done?: [string, string];
    file?: string;
    t: number;
}

// The demo the ring plays on its own: a photo to PNG, then a video compressed.
const SCRIPT: Step[] = [
    { level: "lobby", active: null, file: "holiday.heic", t: 1500 },
    { level: "lobby", active: "Photo", t: 900 },
    { level: "photo", active: null, t: 650 },
    { level: "photo", active: "WEBP", t: 550 },
    { level: "photo", active: "PNG", t: 1000 },
    { level: "photo", active: "PNG", done: ["✓ Converted", "holiday.png · 1.2 MB"], t: 1700 },
    { level: "lobby", active: null, file: "clip.mp4", t: 1300 },
    { level: "lobby", active: "Video", t: 850 },
    { level: "video", active: null, t: 650 },
    { level: "video", active: "Compress", t: 900 },
    { level: "compress", active: null, t: 650 },
    { level: "compress", active: "Balanced", t: 550 },
    { level: "compress", active: "Strong", t: 1100 },
    { level: "compress", active: "Strong", done: ["✓ 610 KB", "−85% · clip.mp4"], t: 1900 },
];

const R1 = 86;
const R2 = 178;
const rad = (a: number) => (a * Math.PI) / 180;
const pt = (r: number, a: number) => `${(r * Math.cos(rad(a))).toFixed(2)} ${(r * Math.sin(rad(a))).toFixed(2)}`;

function slicePath(a0: number, a1: number) {
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M ${pt(R2, a0)} A ${R2} ${R2} 0 ${large} 1 ${pt(R2, a1)} L ${pt(R1, a1)} A ${R1} ${R1} 0 ${large} 0 ${pt(R1, a0)} Z`;
}

export default function SpinvertDemo() {
    const [level, setLevel] = useState<LevelId>("lobby");
    const [active, setActive] = useState<string | null>(null);
    const [done, setDone] = useState<[string, string] | null>(null);
    const [file, setFile] = useState<{ name: string; key: number } | null>(null);
    const [paused, setPaused] = useState(false);
    const hoverTimer = useRef<number>(0);

    // Autoplay loop (paused while the visitor drives the ring).
    useEffect(() => {
        if (paused) return;
        let i = 0;
        let id = 0;
        const run = () => {
            const s = SCRIPT[i];
            setLevel(s.level);
            setActive(s.active);
            setDone(s.done ?? null);
            if (s.file) setFile({ name: s.file, key: Date.now() });
            id = window.setTimeout(() => {
                i = (i + 1) % SCRIPT.length;
                run();
            }, s.t);
        };
        id = window.setTimeout(run, 400);
        return () => window.clearTimeout(id);
    }, [paused]);

    const def = LEVELS[level];
    const n = def.slices.length;
    const span = 360 / n;
    const activeSlice = def.slices.find((s) => s.label === active);

    let center: [string, string] = def.center;
    if (done) center = done;
    else if (activeSlice && level === "compress") center = [activeSlice.sub ?? "", "from 4.2 MB"];
    else if (activeSlice && !activeSlice.to && level !== "lobby") center = [`→ ${activeSlice.label}`, "3 files · hold ⌥"];

    const enter = (s: Slice) => {
        setDone(null);
        setActive(s.label);
        window.clearTimeout(hoverTimer.current);
        if (s.to) {
            const to = s.to;
            hoverTimer.current = window.setTimeout(() => {
                setLevel(to);
                setActive(null);
            }, 380);
        }
    };

    return (
        <div
            className="spv"
            onPointerEnter={() => {
                setPaused(true);
                setDone(null);
            }}
            onPointerLeave={() => {
                window.clearTimeout(hoverTimer.current);
                setPaused(false);
            }}
        >
            <div className="spv-bg" aria-hidden="true" />
            <div className="spv-stage">
                <svg viewBox="-200 -200 400 400" className="spv-svg" role="img" aria-label="Spinvert conversion ring, interactive">
                    <g key={level} className="spv-ring">
                        {def.slices.map((s, i) => {
                            const c = -90 + i * span;
                            const isActive = s.label === active;
                            const fill = isActive ? s.hi ?? "#4a4560" : s.color ?? DARK;
                            const lr = (R1 + R2) / 2;
                            const [lx, ly] = [lr * Math.cos(rad(c)), lr * Math.sin(rad(c))];
                            return (
                                <g
                                    key={s.label}
                                    className={`spv-slice ${isActive ? "is-active" : ""}`}
                                    onPointerEnter={() => enter(s)}
                                    onClick={() => enter(s)}
                                    style={{ ["--i" as string]: i }}
                                >
                                    <path d={slicePath(c - span / 2, c + span / 2)} fill={fill} />
                                    <text x={lx} y={s.sub ? ly - 5 : ly + 5} textAnchor="middle" className="spv-label">
                                        {s.label}
                                    </text>
                                    {s.sub && (
                                        <text x={lx} y={ly + 14} textAnchor="middle" className="spv-sub">
                                            {s.sub}
                                        </text>
                                    )}
                                </g>
                            );
                        })}
                    </g>
                </svg>

                {/* The glass drop docks into this hole and becomes Spinvert's circle. */}
                <div className="spv-hole" data-blob-dock>
                    <div className="spv-ball" />
                    <div className={`spv-center ${done ? "is-done" : ""}`} key={center[0]}>
                        <strong>{center[0]}</strong>
                        <span>{center[1]}</span>
                    </div>
                </div>

                {file && (
                    <div className="spv-file mono" key={file.key}>
                        <span className="spv-file-icon" />
                        {file.name}
                    </div>
                )}
            </div>
            <p className="spv-hint mono">{paused ? "Hover a slice. It’s the real interaction." : "Hover the ring to try it"}</p>
        </div>
    );
}
