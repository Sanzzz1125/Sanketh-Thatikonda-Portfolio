import type { Size, Viewport } from "@react-three/fiber";

/** World units per CSS pixel on the z=0 plane. */
export function pxToWorld(viewport: Viewport, size: Size) {
    return viewport.width / size.width;
}

/** Center + size of a DOM rect, in world units on the z=0 plane. */
export function rectToWorld(rect: DOMRect, viewport: Viewport, size: Size) {
    const k = pxToWorld(viewport, size);
    return {
        x: (rect.left + rect.width / 2 - size.width / 2) * k,
        y: (size.height / 2 - (rect.top + rect.height / 2)) * k,
        w: rect.width * k,
        h: rect.height * k,
        k,
    };
}

/** True when the rect is within `margin` px of the viewport. */
export function onScreen(rect: DOMRect, size: Size, margin = 150) {
    return (
        rect.bottom > -margin &&
        rect.top < size.height + margin &&
        rect.right > -margin &&
        rect.left < size.width + margin
    );
}

export const clamp = (v: number, a: number, b: number) =>
    Math.min(b, Math.max(a, v));
