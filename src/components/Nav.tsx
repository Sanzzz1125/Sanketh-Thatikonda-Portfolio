import { useEffect, useState } from "react";
import { NAV_ITEMS } from "../data/content";
import { scrollToSection } from "../hooks/useSmoothScroll";
import { RESUME_URL as resume } from "../data/content";
import Logo from "./Logo";

export default function Nav({ onOpenPalette }: { onOpenPalette: () => void }) {
    const [active, setActive] = useState<string>("");
    const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) setActive(e.target.id);
                });
            },
            { rootMargin: "-50% 0px -50% 0px" },
        );
        ["top", "about", "work", "experience", "skills", "contact"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) io.observe(el);
        });
        return () => io.disconnect();
    }, []);

    return (
        <header className="nav intro-item" style={{ ["--d" as string]: "0.2s" }}>
            <button className="nav-logo" onClick={() => scrollToSection("top")} aria-label="Back to top" data-cursor="Top">
                <Logo />
            </button>

            <nav className="nav-pill glass hide-sm" aria-label="Sections">
                {NAV_ITEMS.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => scrollToSection(item.id)}
                        className={`nav-link ${active === item.id || (item.id === "experience" && active === "skills") ? "is-active" : ""}`}
                    >
                        {item.label}
                    </button>
                ))}
            </nav>

            <div className="nav-right">
                <button className="nav-k glass" onClick={onOpenPalette} aria-label="Open command menu" data-cursor="Menu">
                    <span className="hide-sm">
                        <kbd>{isMac ? "⌘" : "Ctrl"}</kbd>
                        <kbd>K</kbd>
                    </span>
                    <span className="show-sm mono">Menu</span>
                </button>
                <a className="nav-cta hide-sm" href={resume} download="Sanketh_Thatikonda_Resume.pdf" data-cursor="Save">
                    Résumé
                </a>
            </div>
        </header>
    );
}
