import { LOGO_BOX, LOGO_CURSOR, LOGO_S, LOGO_T } from "./logoPaths";

// Glyph space is y-up; flip it into the SVG's y-down viewBox.
const { x, y, w, h } = LOGO_BOX;
const VIEWBOX = `${x} ${-(y + h)} ${w} ${h}`;

/**
 * "ST_": initials in the site's display font, followed by a terminal cursor
 * that blinks softly. Monochrome, using the page's text colour.
 */
export default function Logo({ className = "" }: { className?: string }) {
    return (
        <svg viewBox={VIEWBOX} className={`logo ${className}`} aria-hidden="true">
            <g transform="scale(1 -1)">
                <path className="logo-letter" d={LOGO_S.d} transform={`translate(${LOGO_S.x} 0)`} />
                <path className="logo-letter" d={LOGO_T.d} transform={`translate(${LOGO_T.x} 0)`} />
                <path className="logo-cursor" d={LOGO_CURSOR.d} transform={`translate(${LOGO_CURSOR.x} 0)`} />
            </g>
        </svg>
    );
}
