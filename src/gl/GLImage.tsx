import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { clamp, onScreen, rectToWorld } from "./sync";

const vertex = /* glsl */ `
  uniform vec2 uBend;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Jelly drag: the middle of the plane lags behind its edges.
    p.x -= uBend.x * sin(uv.y * 3.14159);
    p.y += uBend.y * sin(uv.x * 3.14159);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uImg;
  uniform vec2 uSize;
  uniform float uHover;
  uniform float uShift;
  uniform float uRadius;
  uniform float uGray;
  uniform float uAlpha;
  varying vec2 vUv;

  vec2 cover(vec2 uv) {
    float ra = uSize.x / uSize.y;
    float ri = uImg.x / uImg.y;
    vec2 s = ra > ri ? vec2(1.0, ri / ra) : vec2(ra / ri, 1.0);
    return (uv - 0.5) * s + 0.5;
  }

  float sdRound(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = cover(vUv);
    uv = (uv - 0.5) * (1.0 - 0.05 * uHover) + 0.5;
    vec2 s = vec2(uShift, 0.0);
    vec3 col = vec3(
      texture2D(uTex, uv + s).r,
      texture2D(uTex, uv).g,
      texture2D(uTex, uv - s).b
    );
    float g = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, vec3(g) * vec3(0.92, 0.95, 1.05), uGray);

    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRound(p, uSize * 0.5, uRadius);
    float a = 1.0 - smoothstep(-1.0, 1.0, d);
    gl_FragColor = vec4(col, a * uAlpha);
    #include <colorspace_fragment>
  }
`;

interface GLImageProps {
    src: string;
    /** Start desaturated and color in on hover (used for the portrait). */
    gray?: boolean;
}

/**
 * A WebGL plane that tracks the DOM element marked data-gl-img={src}. Living
 * in WebGL lets the liquid glass refract it, and lets it bend with scroll.
 */
export default function GLImage({ src, gray = false }: GLImageProps) {
    const tex = useTexture(src);
    const mesh = useRef<THREE.Mesh>(null);
    const el = useRef<HTMLElement | null>(null);
    const last = useRef<{ x: number; y: number } | null>(null);
    const vel = useRef({ x: 0, y: 0 });
    const hover = useRef(0);
    const { viewport, size } = useThree();

    const material = useMemo(() => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        const img = tex.image as { width: number; height: number };
        return new THREE.ShaderMaterial({
            vertexShader: vertex,
            fragmentShader: fragment,
            transparent: true,
            uniforms: {
                uTex: { value: tex },
                uImg: { value: new THREE.Vector2(img.width, img.height) },
                uSize: { value: new THREE.Vector2(1, 1) },
                uBend: { value: new THREE.Vector2() },
                uHover: { value: 0 },
                uShift: { value: 0 },
                uRadius: { value: 14 },
                uGray: { value: gray ? 1 : 0 },
                uAlpha: { value: 1 },
            },
        });
    }, [tex, gray]);

    useEffect(() => () => material.dispose(), [material]);

    useEffect(() => {
        el.current = document.querySelector<HTMLElement>(`[data-gl-img="${src}"]`);
    }, [src]);

    useFrame((_, dt) => {
        const m = mesh.current;
        const node = el.current;
        if (!m || !node) return;
        const rect = node.getBoundingClientRect();
        const visible = onScreen(rect, size, 200) && rect.width > 0;
        m.visible = visible;
        if (!visible) {
            last.current = null;
            return;
        }

        const w = rectToWorld(rect, viewport, size);
        m.position.set(w.x, w.y, 0);
        m.scale.set(w.w, w.h, 1);

        // Velocity from how far the element moved since last frame.
        const step = Math.min(dt * 60, 3);
        if (last.current) {
            const vx = (rect.left - last.current.x) / step;
            const vy = (rect.top - last.current.y) / step;
            vel.current.x += (vx - vel.current.x) * 0.2;
            vel.current.y += (vy - vel.current.y) * 0.2;
        }
        last.current = { x: rect.left, y: rect.top };

        const isHover = node.matches(":hover");
        hover.current += ((isHover ? 1 : 0) - hover.current) * Math.min(dt * 6, 1);

        const u = material.uniforms;
        u.uSize.value.set(rect.width, rect.height);
        u.uBend.value.set(
            clamp((vel.current.x / rect.width) * 1.4, -0.12, 0.12),
            clamp((vel.current.y / rect.height) * 1.4, -0.12, 0.12),
        );
        const speed = Math.hypot(vel.current.x, vel.current.y);
        u.uShift.value = Math.min(speed * 0.0002, 0.01) + hover.current * 0.0012;
        u.uHover.value = hover.current;
        if (gray) u.uGray.value = 1 - hover.current;
        const cs = node.dataset.radius;
        if (cs) u.uRadius.value = parseFloat(cs);
    });

    return (
        <mesh ref={mesh} material={material}>
            <planeGeometry args={[1, 1, 24, 24]} />
        </mesh>
    );
}
