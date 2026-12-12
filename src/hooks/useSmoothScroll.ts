import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "../lib/gsap";
import { store } from "../lib/store";

/** Live Lenis instance while smooth scroll is active. */
export const lenisRef: { current: Lenis | null } = { current: null };

export function useSmoothScroll(enabled: boolean) {
    useEffect(() => {
        if (!enabled) return;

        const lenis = new Lenis({
            duration: 1.15,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
        });
        lenisRef.current = lenis;

        lenis.on("scroll", (l: Lenis) => {
            store.velocity = l.velocity;
            ScrollTrigger.update();
        });

        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(tick);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [enabled]);
}

export function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: 0, duration: 1.4, force: true });
        return;
    }
    el.scrollIntoView({ behavior: "smooth" });
}

export function stopScroll(stop: boolean) {
    if (!lenisRef.current) return;
    if (stop) lenisRef.current.stop();
    else lenisRef.current.start();
}
