import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { store } from "../lib/store";

const fragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTint;
  uniform vec2 uAspect;
  uniform vec2 uPointer;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uAspect;
    float t = uTime * 0.045;

    // Two layers of slow domain-warped noise make the "aurora".
    vec2 q = vec2(fbm(p * 1.3 + t), fbm(p * 1.3 - t + 4.2));
    float n = fbm(p * 1.6 + q * 1.8 + vec2(t * 0.6, -t));

    vec3 ink = vec3(0.018, 0.02, 0.034);
    vec3 cool = vec3(0.16, 0.2, 0.55);
    vec3 col = ink;
    float coolAmt = smoothstep(0.5, 1.0, q.x) * 0.22;
    col += cool * coolAmt;
    col = mix(col, uTint * 0.62, smoothstep(0.42, 0.98, n) * 0.85);

    // Soft glow that leans toward the pointer.
    float glow = exp(-3.2 * length(p - vec2(0.35, 0.05) - uPointer * 0.12));
    col += uTint * glow * 0.12;

    // Dot grid: gives the glass something crisp to bend.
    vec2 g = fract(p * 26.0) - 0.5;
    float dots = smoothstep(0.07, 0.0, length(g));
    col += dots * 0.07;

    // Vignette
    col *= smoothstep(1.25, 0.25, length(p * vec2(0.85, 1.1)));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const DEPTH = -6;

export default function Backdrop() {
    const { camera, viewport } = useThree();
    const tint = useMemo(() => new THREE.Color(store.tint), []);
    const target = useMemo(() => new THREE.Color(), []);

    const material = useMemo(
        () =>
            new THREE.ShaderMaterial({
                vertexShader: vertex,
                fragmentShader: fragment,
                depthWrite: false,
                uniforms: {
                    uTime: { value: 0 },
                    uTint: { value: tint },
                    uAspect: { value: new THREE.Vector2(1, 1) },
                    uPointer: { value: new THREE.Vector2() },
                },
            }),
        [tint],
    );

    const vp = viewport.getCurrentViewport(camera, [0, 0, DEPTH]);

    useFrame((state, dt) => {
        const u = material.uniforms;
        u.uTime.value = state.clock.elapsedTime;
        u.uAspect.value.set(vp.width / vp.height, 1);
        target.set(store.tint);
        tint.lerp(target, Math.min(dt * 2.2, 1));
        u.uPointer.value.x += (store.pointer.x - u.uPointer.value.x) * 0.04;
        u.uPointer.value.y += (store.pointer.y - u.uPointer.value.y) * 0.04;
    });

    return (
        <mesh position={[0, 0, DEPTH]} scale={[vp.width * 1.05, vp.height * 1.05, 1]} material={material} renderOrder={-1}>
            <planeGeometry args={[1, 1]} />
        </mesh>
    );
}
