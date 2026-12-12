import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CONTACT } from "../data/content";
import { scrollToSection } from "../hooks/useSmoothScroll";
import { RESUME_URL as resume } from "../data/content";

type Kind = "cmd" | "out" | "ls" | "ok" | "err" | "hint";
interface Line {
    kind: Kind;
    text: string;
}

const BOOT: { cmd: string; out: Line[] }[] = [
    { cmd: "whoami", out: [{ kind: "out", text: "sanketh thatikonda · full-stack developer" }] },
    {
        cmd: "cat now.txt",
        out: [
            { kind: "out", text: "final-year CSE student, graduating 2027" },
            { kind: "ok", text: "open to internships" },
        ],
    },
    {
        cmd: "ls interests/",
        out: [{ kind: "ls", text: "dsa/  interfaces/  privacy-first/  indian-languages/  desktop-apps/" }],
    },
    { cmd: "leetcode --stats", out: [{ kind: "out", text: "400+ solved · every solve auto-synced to GitHub" }] },
];

const HELP: Line[] = [
    { kind: "out", text: "whoami      who's behind this site" },
    { kind: "out", text: "projects    jump to the work" },
    { kind: "out", text: "contact     email, phone, links" },
    { kind: "out", text: "resume      download my résumé" },
    { kind: "out", text: "clear       clean the screen" },
    { kind: "hint", text: "…and maybe one with sudo." },
];

function run(input: string): { lines: Line[]; clear?: boolean } {
    const cmd = input.trim().toLowerCase();
    switch (cmd) {
        case "":
            return { lines: [] };
        case "help":
            return { lines: HELP };
        case "whoami":
            return { lines: BOOT[0].out };
        case "projects":
        case "work":
            window.setTimeout(() => scrollToSection("work"), 350);
            return { lines: [{ kind: "ok", text: "→ taking you to the work…" }] };
        case "contact":
            return {
                lines: [
                    { kind: "out", text: `mail   ${CONTACT.email}` },
                    { kind: "out", text: `phone  ${CONTACT.phone}` },
                    { kind: "out", text: "links  github.com/Sanzzz1125 · linkedin" },
                ],
            };
        case "resume": {
            const a = document.createElement("a");
            a.href = resume;
            a.download = "Sanketh_Thatikonda_Resume.pdf";
            a.click();
            return { lines: [{ kind: "ok", text: "↓ downloading résumé…" }] };
        }
        case "clear":
            return { lines: [], clear: true };
        case "sudo hire sanketh":
            window.setTimeout(() => {
                window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Let's work together")}`;
            }, 700);
            return { lines: [{ kind: "ok", text: "permission granted ✓ opening your mail app…" }] };
        default:
            if (cmd.startsWith("sudo")) return { lines: [{ kind: "err", text: "nice try. the only sudo here is `sudo hire sanketh`" }] };
            return { lines: [{ kind: "err", text: `command not found: ${cmd}. try \`help\`` }] };
    }
}

/**
 * Stands in for a photo: a small terminal that introduces me when it scrolls
 * into view, then lets visitors type a few commands of their own.
 */
export default function AboutTerminal({ reducedMotion }: { reducedMotion: boolean }) {
    const [lines, setLines] = useState<Line[]>([]);
    const [typing, setTyping] = useState("");
    const [ready, setReady] = useState(false);
    const [input, setInput] = useState("");
    const rootRef = useRef<HTMLDivElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Boot sequence, typed out once the terminal scrolls into view.
    useEffect(() => {
        const el = rootRef.current;
        if (!el) return;
        const finish: Line[] = [{ kind: "hint", text: "type `help` and press enter, it's real" }];
        if (reducedMotion) {
            setLines([...BOOT.flatMap((b) => [{ kind: "cmd" as Kind, text: b.cmd }, ...b.out]), ...finish]);
            setReady(true);
            return;
        }
        const timers: number[] = [];
        const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
        const io = new IntersectionObserver(
            (entries) => {
                if (!entries[0].isIntersecting) return;
                io.disconnect();
                let t = 300;
                BOOT.forEach((b) => {
                    for (let i = 1; i <= b.cmd.length; i++) {
                        const part = b.cmd.slice(0, i);
                        at(t, () => setTyping(part));
                        t += 55;
                    }
                    t += 260;
                    at(t, () => {
                        setTyping("");
                        setLines((l) => [...l, { kind: "cmd", text: b.cmd }, ...b.out]);
                    });
                    t += 520;
                });
                at(t, () => {
                    setLines((l) => [...l, ...finish]);
                    setReady(true);
                });
            },
            { threshold: 0.4 },
        );
        io.observe(el);
        return () => {
            io.disconnect();
            timers.forEach((id) => window.clearTimeout(id));
        };
    }, [reducedMotion]);

    useEffect(() => {
        const body = bodyRef.current;
        if (body) body.scrollTop = body.scrollHeight;
    }, [lines, typing]);

    const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== "Enter") return;
        const res = run(input);
        setLines((l) => (res.clear ? [] : [...l, { kind: "cmd", text: input }, ...res.lines]));
        setInput("");
    };

    return (
        <div
            ref={rootRef}
            className="term glass"
            onClick={() => inputRef.current?.focus()}
            data-cursor="Type"
        >
            <div className="term-bar">
                <span className="term-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                </span>
                <span className="mono dim">sanketh@portfolio — zsh</span>
            </div>
            <div className="term-body" ref={bodyRef} data-lenis-prevent aria-live="polite">
                {lines.map((l, i) =>
                    l.kind === "cmd" ? (
                        <p key={i} className="term-line">
                            <span className="term-prompt">~ $</span> {l.text}
                        </p>
                    ) : (
                        <p key={i} className={`term-line term-${l.kind}`}>
                            {l.text}
                        </p>
                    ),
                )}
                <p className="term-line term-live">
                    <span className="term-prompt">~ $</span>{" "}
                    {ready ? (
                        <>
                            <input
                                ref={inputRef}
                                className="term-input"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={onKey}
                                spellCheck={false}
                                autoComplete="off"
                                aria-label="Terminal command"
                                size={Math.max(1, input.length)}
                            />
                        </>
                    ) : (
                        typing
                    )}
                    <span className="term-caret" aria-hidden="true" />
                </p>
            </div>
        </div>
    );
}
