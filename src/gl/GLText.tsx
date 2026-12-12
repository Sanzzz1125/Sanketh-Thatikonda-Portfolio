import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import type { Mesh } from "three";
import { store } from "../lib/store";
import { clamp, onScreen, pxToWorld } from "./sync";

export const DISPLAY_FONT = "/fonts/unbounded-800.woff";

interface GLTextProps {
    /** Matches the DOM element's data-gl-text attribute. */
    id: string;
    color?: string;
    /** Seconds-like offset into the hero intro (0..1 scale); undefined = no intro. */
    introDelay?: number;
}

interface Metrics {
    text: string;
    fontPx: number;
    lineHeight: number;
    letterSpacing: number;
}

/**
 * Renders the text of a DOM element in WebGL, pinned to that element's
 * on-screen box every frame. The DOM copy stays in the layout (transparent)
 * for accessibility and selection; this copy exists so the glass can refract it.
 */
export default function GLText({ id, color = "#eef0f5", introDelay }: GLTextProps) {
    const ref = useRef<Mesh>(null);
    const elRef = useRef<HTMLElement | null>(null);
    const [m, setM] = useState<Metrics | null>(null);
    const { viewport, size } = useThree();

    useEffect(() => {
        const el = document.querySelector<HTMLElement>(`[data-gl-text="${id}"]`);
        elRef.current = el;
        if (!el) return;
        const measure = () => {
            const cs = getComputedStyle(el);
            const fontPx = parseFloat(cs.fontSize);
            const lh = parseFloat(cs.lineHeight);
            const ls = parseFloat(cs.letterSpacing);
            setM({
                text: el.textContent ?? "",
                fontPx,
                lineHeight: Number.isFinite(lh) ? lh / fontPx : 1.2,
                letterSpacing: Number.isFinite(ls) ? ls / fontPx : 0,
            });
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, [id]);

    useFrame(() => {
        const mesh = ref.current;
        const el = elRef.current;
        if (!mesh || !el) return;
        const rect = el.getBoundingClientRect();
        const visible = onScreen(rect, size);
        mesh.visible = visible;
        if (!visible) return;

        const k = pxToWorld(viewport, size);
        let rise = 0;
        let alpha = 1;
        if (introDelay !== undefined) {
            const t = clamp((store.intro - introDelay) / 0.55, 0, 1);
            const e = 1 - Math.pow(1 - t, 3);
            rise = (1 - e) * rect.height * 0.6;
            alpha = e;
        }
        mesh.position.set(
            (rect.left - size.width / 2) * k,
            (size.height / 2 - rect.top - rise) * k,
            0,
        );
        // troika exposes fillOpacity on the mesh itself
        (mesh as unknown as { fillOpacity: number }).fillOpacity = alpha;
    });

    if (!m) return null;
    const k = pxToWorld(viewport, size);

    return (
        <Text
            ref={ref}
            font={DISPLAY_FONT}
            fontSize={m.fontPx * k}
            lineHeight={m.lineHeight}
            letterSpacing={m.letterSpacing}
            anchorX="left"
            anchorY="top"
            color={color}
            sdfGlyphSize={128}
            material-toneMapped={false}
        >
            {m.text}
        </Text>
    );
}
