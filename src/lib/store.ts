// Plain mutable state shared between the DOM and the WebGL layer. Written
// from event handlers / scroll callbacks and read every frame in useFrame,
// so it deliberately lives outside React to avoid re-renders.

export const store = {
    /** Pointer in normalized device coords (-1..1, y up). */
    pointer: { x: 0, y: 0, active: false },
    /** Lenis scroll velocity (px per frame, signed). */
    velocity: 0,
    /** Hero intro progress 0..1, animated after the loader finishes. */
    intro: 0,
    /** Tint the backdrop glows toward (hex). */
    tint: "#6c7bff",
    /** Increments on every click; the glass blob ripples when it changes. */
    clicks: 0,
};

export const BASE_TINT = "#6c7bff";
