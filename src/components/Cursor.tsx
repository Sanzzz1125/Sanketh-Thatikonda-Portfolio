import { useEffect, useRef, useState } from "react";

/** Dot + lagging ring. Elements with data-cursor="Label" grow the ring into a label. */
export default function Cursor() {
    const dot = useRef<HTMLDivElement>(null);
    const ring = useRef<HTMLDivElement>(null);
    const [label, setLabel] = useState("");
    const [hot, setHot] = useState(false);
    const [down, setDown] = useState(false);

    useEffect(() => {
        document.documentElement.classList.add("has-cursor");
        const pos = { x: -100, y: -100 };
        const lag = { x: -100, y: -100 };
        let frame = 0;

        const move = (e: PointerEvent) => {
            pos.x = e.clientX;
            pos.y = e.clientY;
            if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
        };
        const over = (e: Event) => {
            const t = (e.target as HTMLElement).closest<HTMLElement>("a, button, [data-cursor], [tabindex]");
            setHot(Boolean(t));
            setLabel(t?.dataset.cursor ?? "");
        };
        const loop = () => {
            lag.x += (pos.x - lag.x) * 0.18;
            lag.y += (pos.y - lag.y) * 0.18;
            if (ring.current) ring.current.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`;
            frame = requestAnimationFrame(loop);
        };
        const pd = () => setDown(true);
        const pu = () => setDown(false);

        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("pointerover", over, { passive: true });
        window.addEventListener("pointerdown", pd);
        window.addEventListener("pointerup", pu);
        frame = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(frame);
            document.documentElement.classList.remove("has-cursor");
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerover", over);
            window.removeEventListener("pointerdown", pd);
            window.removeEventListener("pointerup", pu);
        };
    }, []);

    return (
        <>
            <div ref={dot} className="cursor-dot" aria-hidden="true" />
            <div ref={ring} className="cursor-ring-wrap" aria-hidden="true">
                <div className={`cursor-ring ${hot ? "is-hot" : ""} ${label ? "has-label" : ""} ${down ? "is-down" : ""}`}>
                    <span className="mono">{label}</span>
                </div>
            </div>
        </>
    );
}
