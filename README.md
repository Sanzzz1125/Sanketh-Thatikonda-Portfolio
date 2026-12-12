# Sanketh Thatikonda — Portfolio

A liquid-glass portfolio: React 19 + TypeScript + Vite, with a React Three
Fiber scene (refractive glass drop, WebGL text and images), GSAP
ScrollTrigger and Lenis smooth scroll.

The previous design lives on the `old-design` branch.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run lint     # type-check
npm run build    # production build in dist/
```

## Edit content

Everything you'd want to change is in **`src/data/content.ts`**: projects
(order, copy, stats, links, colours), the About paragraph, stats, skills,
experience and contact details. Project screenshots live in
`public/projects/`.

## How it's built

- `src/gl/` — the fixed WebGL layer behind the page
  - `Stage.tsx` mounts the canvas, environment and everything below
  - `LiquidGlass.tsx` the glass drop: noise wobble, pointer pull, click ripple.
    Sections declare where it rests with `data-blob="x,y,radius"`, elements
    with `data-lens` make it follow the cursor, and `data-blob-dock` slots
    (the Spinvert ring) pull it in
  - `GLText.tsx` / `GLImage.tsx` mirror DOM elements marked `data-gl-text` /
    `data-gl-img` into WebGL so the glass can refract them
  - `Backdrop.tsx` the flowing background, tinted per project
- `src/components/` — page sections, plus the live product demos in
  `demos/` (Spinvert ring, Notchly notch), the About terminal, the ⌘K command
  palette, cursor, loader and logo
- `src/lib/store.ts` — shared state between the page and the WebGL layer

## Notes

- With `prefers-reduced-motion` or no WebGL, the site falls back to a plain
  DOM version with the same content.
- Phones get a lighter scene; the glass hides between hero and contact.
- The logo (`ST_`) and favicon are drawn from the Unbounded font outlines in
  `src/components/logoPaths.ts` and `public/favicon.svg`.
