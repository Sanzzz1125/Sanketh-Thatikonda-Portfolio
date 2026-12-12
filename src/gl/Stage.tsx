import { Component, Suspense, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import Backdrop from "./Backdrop";
import LiquidGlass from "./LiquidGlass";
import GLText from "./GLText";
import GLImage from "./GLImage";
import { PROJECTS } from "../data/content";

export const GL_TEXTS = [
    { id: "hero-1", introDelay: 0 },
    { id: "hero-2", introDelay: 0.12 },
    { id: "contact-1" },
    { id: "contact-2" },
];

const IMAGES = PROJECTS.flatMap((p) => [p.image, p.detail]).filter((s): s is string => Boolean(s));

/** If WebGL fails for any reason, drop back to the plain DOM version. */
class GLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    componentDidCatch(error: Error) {
        console.warn("WebGL layer disabled:", error.message);
        document.documentElement.classList.remove("gl-on");
    }
    render() {
        return this.state.failed ? null : this.props.children;
    }
}

export default function Stage({ lite }: { lite: boolean }) {
    // Desktop mirrors the hero/contact text and screenshots into WebGL so the
    // glass can bend them. Touch devices keep them as plain DOM (no lag).
    const mirror = !lite;
    return (
        <GLBoundary>
            <div className="stage" aria-hidden="true">
                <Canvas
                    flat
                    dpr={[1, lite ? 1.5 : 1.75]}
                    camera={{ position: [0, 0, 10], fov: 30 }}
                    gl={{ antialias: true, powerPreference: "high-performance" }}
                    onCreated={() => {
                        document.documentElement.classList.add("gl-on");
                        if (mirror) document.documentElement.classList.add("gl-mirror");
                    }}
                >
                    <color attach="background" args={["#05060a"]} />
                    <Suspense fallback={null}>
                        <Backdrop />
                        <Environment resolution={256}>
                            <Lightformer form="rect" intensity={3} position={[0, 5, -2]} scale={[12, 2, 1]} />
                            <Lightformer form="rect" intensity={1.2} color="#c4ceff" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
                            <Lightformer form="rect" intensity={1.2} color="#ffd6f0" position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
                            <Lightformer form="ring" intensity={2.5} position={[2, 2, 6]} scale={2} />
                        </Environment>
                        {mirror && GL_TEXTS.map((t) => (
                            <GLText key={t.id} id={t.id} introDelay={t.introDelay} />
                        ))}
                        {mirror && IMAGES.map((src) => (
                            <GLImage key={src} src={src} />
                        ))}
                        <LiquidGlass mobile={lite} />
                    </Suspense>
                </Canvas>
            </div>
        </GLBoundary>
    );
}
