import { useEffect, useMemo, useRef, useState } from "react";
import { CONTACT, NAV_ITEMS, PROJECTS } from "../data/content";
import { scrollToSection, stopScroll } from "../hooks/useSmoothScroll";
import { RESUME_URL as resume } from "../data/content";

interface Action {
    id: string;
    group: string;
    label: string;
    hint?: string;
    run: () => void;
}

const open = (url: string) => window.open(url, "_blank", "noopener,noreferrer");

export default function CommandPalette({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [query, setQuery] = useState("");
    const [index, setIndex] = useState(0);
    const [toast, setToast] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    const actions = useMemo<Action[]>(
        () => [
            ...NAV_ITEMS.map((n) => ({
                id: `go-${n.id}`,
                group: "Go to",
                label: n.label,
                hint: "section",
                run: () => scrollToSection(n.id),
            })),
            ...PROJECTS.map((p) => ({
                id: `p-${p.id}`,
                group: "Projects",
                label: `Open ${p.title}`,
                hint: p.links[0].label.toLowerCase(),
                run: () => open(p.links[0].href),
            })),
            {
                id: "copy-email",
                group: "Contact",
                label: "Copy email address",
                hint: CONTACT.email,
                run: () => {
                    navigator.clipboard?.writeText(CONTACT.email);
                    setToast("Email copied");
                },
            },
            { id: "call", group: "Contact", label: "Call", hint: CONTACT.phone, run: () => (window.location.href = `tel:${CONTACT.phone.replace(/\s/g, "")}`) },
            { id: "linkedin", group: "Contact", label: "LinkedIn", run: () => open(CONTACT.linkedin) },
            { id: "github", group: "Contact", label: "GitHub", run: () => open(CONTACT.github) },
            {
                id: "resume",
                group: "Contact",
                label: "Download résumé",
                hint: "pdf",
                run: () => {
                    const a = document.createElement("a");
                    a.href = resume;
                    a.download = "Sanketh_Thatikonda_Resume.pdf";
                    a.click();
                },
            },
            {
                id: "hire",
                group: "Secret",
                label: "sudo hire sanketh",
                hint: "try it",
                run: () => {
                    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Let's work together")}`;
                },
            },
        ],
        [],
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return actions.filter((a) => a.group !== "Secret");
        return actions.filter((a) => `${a.group} ${a.label} ${a.hint ?? ""}`.toLowerCase().includes(q));
    }, [actions, query]);

    useEffect(() => setIndex(0), [query]);

    useEffect(() => {
        stopScroll(isOpen);
        if (isOpen) {
            setQuery("");
            setToast("");
            window.setTimeout(() => inputRef.current?.focus(), 30);
        }
    }, [isOpen]);

    const runAt = (i: number) => {
        const a = filtered[i];
        if (!a) return;
        if (a.id === "copy-email") {
            a.run();
            return;
        }
        onClose();
        // Scrolling is paused while the menu is open; act once it has resumed.
        window.setTimeout(a.run, 60);
    };

    const onKey = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setIndex((i) => Math.min(i + 1, filtered.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIndex((i) => Math.max(i - 1, 0));
        } else if (e.key === "Enter") {
            e.preventDefault();
            runAt(index);
        } else if (e.key === "Escape") {
            onClose();
        }
    };

    if (!isOpen) return null;

    let lastGroup = "";
    return (
        <div className="palette-backdrop" onMouseDown={onClose}>
            <div className="palette glass" role="dialog" aria-modal="true" aria-label="Command menu" onMouseDown={(e) => e.stopPropagation()}>
                <div className="palette-input">
                    <span className="mono dim">›</span>
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={onKey}
                        placeholder="Type a command or search…"
                        aria-label="Search commands"
                    />
                    <kbd>esc</kbd>
                </div>
                <ul className="palette-list" role="listbox">
                    {filtered.length === 0 && <li className="palette-empty mono dim">No match. Try “sudo”.</li>}
                    {filtered.map((a, i) => {
                        const header = a.group !== lastGroup ? a.group : null;
                        lastGroup = a.group;
                        return (
                            <li key={a.id} role="presentation">
                                {header && <p className="palette-group mono dim">{header}</p>}
                                <button
                                    role="option"
                                    aria-selected={i === index}
                                    className={`palette-item ${i === index ? "is-active" : ""}`}
                                    onMouseEnter={() => setIndex(i)}
                                    onClick={() => runAt(i)}
                                >
                                    <span>{a.label}</span>
                                    {a.hint && <span className="mono dim">{a.hint}</span>}
                                </button>
                            </li>
                        );
                    })}
                </ul>
                <div className="palette-foot mono dim">
                    <span>↑↓ to move · ↵ to run</span>
                    {toast && <span className="palette-toast">{toast}</span>}
                </div>
            </div>
        </div>
    );
}
