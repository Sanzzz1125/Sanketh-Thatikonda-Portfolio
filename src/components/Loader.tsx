import { useEffect, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import Logo from "./Logo";

interface LoaderProps {
    /** Wait for WebGL textures (desktop only); otherwise just fonts. */
    waitForAssets: boolean;
    onDone: () => void;
}

const MIN_MS = 900;
const MAX_MS = 7000;
const EXIT_MS = 1000;

/**
 * Real loader: waits for textures (drei's loading manager) and web fonts,
 * with a short minimum so the reveal never flashes, and a hard cap so a
 * slow image can never trap the visitor.
 */
export default function Loader({ waitForAssets, onDone }: LoaderProps) {
    const { progress, active, total } = useProgress();
    const [shown, setShown] = useState(0);
    const [leaving, setLeaving] = useState(false);
    const [gone, setGone] = useState(false);
    const live = useRef({ progress, active, total });
    live.current = { progress, active, total };
    const onDoneRef = useRef(onDone);
    onDoneRef.current = onDone;

    useEffect(() => {
        let fontsReady = false;
        document.fonts.ready.then(() => (fontsReady = true));
        const start = performance.now();
        let value = 0;
        let frame = 0;
        let finished = false;

        const tick = (now: number) => {
            const elapsed = now - start;
            const p = live.current;
            const assetsDone = !waitForAssets || (p.total > 0 && !p.active);
            const target = waitForAssets ? (assetsDone ? 100 : Math.min(p.progress, 96)) : 100;
            value += (target - value) * 0.08;
            setShown(Math.round(value));

            const ready = assetsDone && fontsReady && elapsed > MIN_MS && value > 99;
            if (!finished && (ready || elapsed > MAX_MS)) {
                finished = true;
                setShown(100);
                setLeaving(true);
                onDoneRef.current();
                window.setTimeout(() => setGone(true), EXIT_MS);
                return;
            }
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [waitForAssets]);

    if (gone) return null;

    return (
        <div className={`loader ${leaving ? "is-leaving" : ""}`} aria-hidden="true">
            <div className="loader-inner">
                <span className="loader-brand">
                    <Logo className="loader-logo" />
                    <span className="mono dim">Sanketh Thatikonda</span>
                </span>
                <span className="loader-count display">{String(shown).padStart(3, "0")}</span>
                <span className="mono dim">Portfolio ’26</span>
            </div>
            <div className="loader-bar">
                <span style={{ transform: `scaleX(${shown / 100})` }} />
            </div>
        </div>
    );
}
