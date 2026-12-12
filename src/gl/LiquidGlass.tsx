import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createNoise3D } from "simplex-noise";
import { store } from "../lib/store";
import { pxToWorld } from "./sync";

interface Target {
    fx: number;
    fy: number;
    r: number;
}

const HERO: Target = { fx: 0.8, fy: 0.34, r: 0.15 };

function parseTarget(v: string | undefined): Target | null {
    if (!v) return null;
    const [fx, fy, r] = v.split(",").map(Number);
    return Number.isFinite(fx) ? { fx, fy, r } : null;
}

/**
 * The glass drop. A smooth icosphere displaced on the CPU every frame: slow
 * simplex noise for the liquid wobble, a pull toward the pointer so it
 * stretches like goo, and a ripple on click. Each page section can declare
 * where the drop should sit with data-blob="fx,fy,radius" (fractions of the
 * viewport), and it glides between them as you scroll.
 */
export default function LiquidGlass({ mobile }: { mobile: boolean }) {
    const mesh = useRef<THREE.Mesh>(null);
    const { viewport, size } = useThree();
    const noise3D = useMemo(() => createNoise3D(), []);

    const { geometry, base } = useMemo(() => {
        let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, mobile ? 20 : 34);
        g.deleteAttribute("uv");
        g.deleteAttribute("normal");
        g = mergeVertices(g);
        g.computeVertexNormals();
        const base = Float32Array.from(g.attributes.position.array as Float32Array);
        return { geometry: g, base };
    }, [mobile]);

    const s = useRef({
        x: 0,
        y: 0,
        r: 0.5,
        pull: 0,
        ripple: 0,
        rippleT: 0,
        clicks: 0,
        rdir: new THREE.Vector3(1, 0, 0),
        sections: [] as HTMLElement[],
        lenses: [] as HTMLElement[],
        docks: [] as HTMLElement[],
        lastQuery: -1,
        init: false,
        mode: "rest" as "rest" | "lens" | "dock",
    });
    const tmp = useMemo(
        () => ({ v: new THREE.Vector3(), q: new THREE.Quaternion() }),
        [],
    );

    useFrame((state, dt) => {
        const m = mesh.current;
        if (!m) return;
        const st = s.current;
        const t = state.clock.elapsedTime;
        const k = pxToWorld(viewport, size);

        // ---- where should the drop be? ------------------------------------
        // Priority: lens (pointer over a [data-lens] element) > dock (a
        // [data-blob-dock] slot fully on screen) > the section's resting spot.
        if (t - st.lastQuery > 1) {
            st.sections = Array.from(document.querySelectorAll<HTMLElement>("[data-blob]"));
            st.lenses = Array.from(document.querySelectorAll<HTMLElement>("[data-lens]"));
            st.docks = Array.from(document.querySelectorAll<HTMLElement>("[data-blob-dock]"));
            st.lastQuery = t;
        }
        const W = size.width;
        const H = size.height;
        const toWX = (px: number) => (px - W / 2) * k;
        const toWY = (py: number) => (H / 2 - py) * k;

        let tx = 0;
        let ty = 0;
        let tr = 0;
        let mode: "rest" | "lens" | "dock" = "rest";

        const pxp = ((store.pointer.x + 1) / 2) * W;
        const pyp = ((1 - store.pointer.y) / 2) * H;
        if (store.pointer.active && !mobile) {
            for (const el of st.lenses) {
                const r = el.getBoundingClientRect();
                if (pxp >= r.left && pxp <= r.right && pyp >= r.top && pyp <= r.bottom) {
                    mode = "lens";
                    tx = toWX(pxp);
                    ty = toWY(pyp);
                    tr = parseFloat(el.dataset.lens ?? "0.14") * H * k;
                    break;
                }
            }
        }
        if (mode === "rest") {
            for (const el of st.docks) {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && r.left >= 0 && r.right <= W && r.top >= 0 && r.bottom <= H) {
                    mode = "dock";
                    tx = toWX(r.left + r.width / 2);
                    ty = toWY(r.top + r.height / 2);
                    tr = (r.width / 2) * k * 0.94;
                    break;
                }
            }
        }
        if (mode === "rest") {
            let target = HERO;
            const mid = H / 2;
            for (const el of st.sections) {
                const r = el.getBoundingClientRect();
                if (r.top <= mid && r.bottom >= mid) {
                    target =
                        (mobile ? parseTarget(el.dataset.blobM) : null) ??
                        parseTarget(el.dataset.blob) ??
                        target;
                    break;
                }
            }
            tx = toWX(target.fx * W);
            ty = toWY(target.fy * H);
            tr = target.r * H * k;
        }

        // Intro: the drop is born over the name, then glides off to reveal it.
        if (!st.init) {
            const name = document.querySelector<HTMLElement>(".hero-name");
            if (name) {
                const r = name.getBoundingClientRect();
                st.x = toWX(r.left + r.width * 0.42);
                st.y = toWY(r.top + r.height / 2);
                st.r = tr * 1.25;
            }
            st.init = true;
        }

        const speed = mode === "rest" ? 2.4 : mode === "lens" ? 7 : 4;
        const ease = 1 - Math.exp(-dt * speed);
        // Hold the drop over the name until the intro is well underway.
        if (store.intro > 0.45 || mode !== "rest") {
            st.x += (tx - st.x) * ease;
            st.y += (ty - st.y) * ease;
            st.r += (tr - st.r) * ease;
        }
        st.mode = mode;

        const intro = store.intro;
        const introScale = intro <= 0 ? 0.0001 : 1 - Math.pow(1 - Math.min(intro * 1.15, 1), 4);

        // Stretch with scroll speed, like a drop being dragged.
        const v = THREE.MathUtils.clamp(store.velocity * 0.006, -0.35, 0.35);
        // Fully shrunk = skip rendering (and the costly transmission pass).
        m.visible = st.r * introScale > 0.004;
        if (!m.visible) return;
        m.position.set(st.x, st.y, 0.6);
        m.scale.set(st.r * introScale * (1 - Math.abs(v) * 0.35), st.r * introScale * (1 + Math.abs(v)), st.r * introScale);
        m.rotation.y = t * 0.12;
        m.rotation.x = Math.sin(t * 0.21) * 0.25;

        // ---- pointer pull ---------------------------------------------------
        const px = store.pointer.x * (viewport.width / 2);
        const py = store.pointer.y * (viewport.height / 2);
        const dx = px - st.x;
        const dy = py - st.y;
        const dist = Math.hypot(dx, dy);
        const reach = st.r * 3.2;
        const want = store.pointer.active && st.mode === "rest"
            ? THREE.MathUtils.smoothstep(reach - dist, 0, reach - st.r * 0.8) * 0.5
            : 0;
        st.pull += (want - st.pull) * Math.min(dt * 5, 1);

        // Pointer direction in the drop's local (rotated) space.
        tmp.q.copy(m.quaternion).invert();
        const local = tmp.v.set(dx, dy, 0.35 * st.r).normalize().applyQuaternion(tmp.q);

        // ---- click ripple ---------------------------------------------------
        if (store.clicks !== st.clicks) {
            st.clicks = store.clicks;
            st.ripple = 0.16;
            st.rippleT = 0;
            st.rdir.copy(local);
        }
        st.ripple *= Math.exp(-dt * 2.2);
        st.rippleT += dt;

        // ---- displace -------------------------------------------------------
        const pos = geometry.attributes.position.array as Float32Array;
        const f = 1.25;
        const ts = t * 0.32;
        const amp = 0.1;
        const { x: lx, y: ly, z: lz } = local;
        const { x: rx, y: ry, z: rz } = st.rdir;
        const pull = st.pull;
        const ripple = st.ripple;
        const rt = st.rippleT * 13;
        for (let i = 0; i < base.length; i += 3) {
            const x = base[i];
            const y = base[i + 1];
            const z = base[i + 2];
            let d = noise3D(x * f + ts, y * f - ts * 0.8, z * f + ts * 0.6) * amp;
            const facing = x * lx + y * ly + z * lz;
            if (facing > 0 && pull > 0.001) {
                const f2 = facing * facing;
                d += f2 * f2 * pull;
            }
            if (ripple > 0.002) {
                d += Math.sin((x * rx + y * ry + z * rz) * 7 - rt) * ripple * 0.5;
            }
            const sc = 1 + d;
            pos[i] = x * sc;
            pos[i + 1] = y * sc;
            pos[i + 2] = z * sc;
        }
        geometry.attributes.position.needsUpdate = true;
        geometry.computeVertexNormals();
    });

    return (
        <mesh ref={mesh} geometry={geometry} scale={0.0001}>
            <MeshTransmissionMaterial
                backside={!mobile}
                backsideThickness={0.2}
                samples={mobile ? 4 : 8}
                resolution={mobile ? 384 : 1024}
                transmission={1}
                thickness={0.55}
                roughness={0.02}
                ior={1.2}
                chromaticAberration={0.45}
                anisotropicBlur={0.06}
                distortion={0.12}
                distortionScale={0.35}
                temporalDistortion={0.08}
                clearcoat={1}
                clearcoatRoughness={0.05}
                envMapIntensity={0.9}
                color="#ffffff"
                attenuationDistance={2.5}
                attenuationColor="#e9ecff"
            />
        </mesh>
    );
}
