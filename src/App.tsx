import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Loader from "./components/Loader";
import Nav from "./components/Nav";
import Cursor from "./components/Cursor";
import CommandPalette from "./components/CommandPalette";
import Hero from "./components/Hero";
import About from "./components/About";
import Work from "./components/Work";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import Contact from "./components/Contact";
import { useIsCoarsePointer, useIsLite, usePrefersReducedMotion } from "./hooks/useMediaQuery";
import { scrollToSection, useSmoothScroll } from "./hooks/useSmoothScroll";
import { gsap, ScrollTrigger } from "./lib/gsap";
import { store } from "./lib/store";

const Stage = lazy(() => import("./gl/Stage"));

function supportsWebGL() {
    try {
        const c = document.createElement("canvas");
        return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
        return false;
    }
}

export default function App() {
    const reducedMotion = usePrefersReducedMotion();
    const lite = useIsLite();
    const coarse = useIsCoarsePointer();
    const glEnabled = useMemo(() => !reducedMotion && supportsWebGL(), [reducedMotion]);
    const [paletteOpen, setPaletteOpen] = useState(false);

    useSmoothScroll(!reducedMotion);

    // Pointer + click feed the glass drop.
    useEffect(() => {
        const move = (e: PointerEvent) => {
            store.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
            store.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
            store.pointer.active = true;
        };
        const leave = () => (store.pointer.active = false);
        const down = () => {
            store.clicks += 1;
        };
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("pointerdown", down, { passive: true });
        document.documentElement.addEventListener("pointerleave", leave);
        return () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerdown", down);
            document.documentElement.removeEventListener("pointerleave", leave);
        };
    }, []);

    // ⌘K / Ctrl+K opens the command palette.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setPaletteOpen((o) => !o);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    // In-page anchors go through Lenis so they glide instead of jumping.
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
            if (!a) return;
            e.preventDefault();
            scrollToSection(a.getAttribute("href")!.slice(1));
        };
        document.addEventListener("click", onClick);
        return () => document.removeEventListener("click", onClick);
    }, []);

    // Fade-up for anything marked data-reveal.
    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) =>
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add("is-in");
                        io.unobserve(e.target);
                    }
                }),
            { rootMargin: "0px 0px -8% 0px" },
        );
        document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);

    const onLoaded = useCallback(() => {
        document.documentElement.classList.add("is-ready");
        gsap.to(store, { intro: 1, duration: 1.9, ease: "power1.out", delay: 0.25 });
        ScrollTrigger.refresh();
    }, []);

    return (
        <>
            {glEnabled && (
                <Suspense fallback={null}>
                    <Stage lite={lite} />
                </Suspense>
            )}
            {!glEnabled && <div className="static-bg" aria-hidden="true" />}
            <div className="grain" aria-hidden="true" />
            {!coarse && !reducedMotion && <Cursor />}

            <Nav onOpenPalette={() => setPaletteOpen(true)} />

            <main>
                <Hero />
                <About />
                <Work />
                <Experience />
                <Skills />
                <Contact />
            </main>

            <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
            <Loader waitForAssets={glEnabled && !lite} onDone={onLoaded} />
        </>
    );
}
