import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { Cup, makeBeanGeometry, mulberry32 } from "@/components/three/coffee";

/* ------------------------------------------------------------------ */
/*  Scroll helpers                                                     */
/* ------------------------------------------------------------------ */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 0 → 1 as p moves from a to b. */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Chapter boundaries, shared with the text overlay. */
export const CHAPTERS = {
  origin: [0, 0.33],
  roast: [0.33, 0.66],
  brew: [0.66, 1],
} as const;

/* ------------------------------------------------------------------ */
/*  01 — Origin: dotted globe with the coffee belt lit up              */
/* ------------------------------------------------------------------ */
const ORIGINS = [
  { lat: 6.2, lon: 38.2 }, // Yirgacheffe, Ethiopia
  { lat: 2.5, lon: -75.6 }, // Huila, Colombia
  { lat: 4.7, lon: 96.7 }, // Aceh, Sumatra
];

function latLon(lat: number, lon: number, r: number) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

function makeGlobePoints(radius: number, count: number) {
  const belt: number[] = [];
  const rest: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = golden * i;
    const lat = THREE.MathUtils.radToDeg(Math.asin(y));
    const arr = Math.abs(lat) <= 23.5 ? belt : rest;
    arr.push(Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius);
  }
  const toGeo = (a: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3));
    return g;
  };
  return { belt: toGeo(belt), rest: toGeo(rest) };
}

function Globe({ progress }: { progress: MotionValue<number> }) {
  const group = useRef<THREE.Group>(null);
  const R = 1.5;
  const { belt, rest } = useMemo(() => makeGlobePoints(R, 3200), []);
  const pins = useMemo(() => ORIGINS.map((o) => latLon(o.lat, o.lon, R)), []);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const idle = useRef(0);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const p = progress.get();
    idle.current += dt * 0.08;
    const enter = smooth(seg(p, 0, 0.06));
    const exit = smooth(seg(p, 0.28, 0.38));
    const s = (0.5 + enter * 0.12) * (1 - exit);
    g.visible = s > 0.001;
    g.scale.setScalar(Math.max(s, 0.0001));
    g.rotation.y = -1.2 + seg(p, 0, 0.33) * Math.PI * 1.6 + idle.current;
    g.rotation.x = 0.25;
    g.position.y = exit * 0.6;
    rings.current.forEach((m, i) => {
      if (!m) return;
      const t = (idle.current * 12 + i * 0.33) % 1;
      m.scale.setScalar(1 + t * 2.2);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.7;
    });
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[R * 0.985, 64, 48]} />
        <meshStandardMaterial color="#1c0f09" roughness={0.9} transparent opacity={0.85} />
      </mesh>
      <points geometry={rest}>
        <pointsMaterial size={0.026} color="#faf7f2" transparent opacity={0.16} sizeAttenuation depthWrite={false} />
      </points>
      <points geometry={belt}>
        <pointsMaterial size={0.04} color="#f0bf86" transparent opacity={1} toneMapped={false} sizeAttenuation depthWrite={false} />
      </points>
      {pins.map((v, i) => {
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.clone().normalize());
        return (
          <group key={i} position={v} quaternion={q}>
            <mesh>
              <sphereGeometry args={[0.055, 20, 20]} />
              <meshBasicMaterial color="#c85a3e" toneMapped={false} />
            </mesh>
            <mesh ref={(m) => (rings.current[i] = m)} position={[0, 0, 0.005]}>
              <ringGeometry args={[0.07, 0.09, 40]} />
              <meshBasicMaterial color="#e07a5a" transparent side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, 0.18]}>
              <cylinderGeometry args={[0.006, 0.006, 0.36, 6]} />
              <meshBasicMaterial color="#c85a3e" toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  02 — Roast: hero bean that browns with scroll, plus embers         */
/* ------------------------------------------------------------------ */
const ROAST_STOPS = ["#6c8a45", "#b3a463", "#b07a43", "#6b3a1c", "#2a150b"].map((c) => new THREE.Color(c));

export function roastColor(t: number, out: THREE.Color) {
  const x = clamp01(t) * (ROAST_STOPS.length - 1);
  const i = Math.min(Math.floor(x), ROAST_STOPS.length - 2);
  return out.copy(ROAST_STOPS[i]).lerp(ROAST_STOPS[i + 1], x - i);
}

function Embers({ count, progress }: { count: number; progress: MotionValue<number> }) {
  const ref = useRef<THREE.Points>(null);
  const seeds = useMemo(() => {
    const rnd = mulberry32(11);
    return Array.from({ length: count }, () => ({
      x: (rnd() - 0.5) * 3.4,
      z: (rnd() - 0.5) * 2,
      speed: 0.25 + rnd() * 0.5,
      off: rnd() * 4,
    }));
  }, [count]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  const t = useRef(0);

  useFrame((_, dt) => {
    const pts = ref.current;
    if (!pts) return;
    t.current += dt;
    const p = progress.get();
    const heat = seg(p, 0.4, 0.6) * (1 - seg(p, 0.62, 0.68));
    (pts.material as THREE.PointsMaterial).opacity = heat * 0.9;
    pts.visible = heat > 0.01;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    seeds.forEach((s, i) => {
      const y = ((t.current * s.speed + s.off) % 4) - 2;
      pos.setXYZ(i, s.x + Math.sin(t.current + s.off) * 0.1, y, s.z);
    });
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.045} color="#ff8a4c" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
}

function RoastBean({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshPhysicalMaterial>(null);
  const geo = useMemo(makeBeanGeometry, []);
  const spin = useRef(0);

  useFrame((_, dt) => {
    const m = ref.current;
    if (!m || !mat.current) return;
    const p = progress.get();
    spin.current += dt * 0.35;
    const enter = smooth(seg(p, 0.3, 0.42));
    const fall = smooth(seg(p, 0.62, 0.74));
    const visible = enter > 0 && fall < 1;
    m.visible = visible;
    if (!visible) return;

    m.scale.setScalar(1.05 * enter * (1 - fall * 0.85));
    m.position.set(0, (1 - enter) * -1.5 + fall * -1.6, fall * -0.5);
    m.rotation.set(0.5 + p * 4, spin.current + p * 6, 0.3);

    const roast = seg(p, 0.4, 0.62);
    roastColor(roast, mat.current.color);
    mat.current.roughness = 0.92 - roast * 0.55; // oils surface as it darkens
    mat.current.clearcoat = roast * 0.8;
    mat.current.emissive.setRGB(0.9, 0.3, 0.05);
    mat.current.emissiveIntensity = Math.sin(roast * Math.PI) * 0.12;
  });

  return (
    <mesh ref={ref} geometry={geo}>
      <meshPhysicalMaterial ref={mat} color="#7f9156" roughness={0.75} sheen={0.5} sheenColor="#d4a574" />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  03 — Brew: the cup rises and the camera dives into the latte       */
/* ------------------------------------------------------------------ */
function BrewCup({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const p = progress.get();
    const enter = smooth(seg(p, 0.6, 0.72));
    g.visible = enter > 0.001;
    g.position.y = -0.55 - (1 - enter) * 2.2;
    g.rotation.y = -0.5 + seg(p, 0.66, 1) * 0.9;
  });
  return (
    <group ref={ref}>
      <Cup />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Camera director                                                    */
/* ------------------------------------------------------------------ */
const camFar = new THREE.Vector3(0, 0.4, 6.2);
const camCupHigh = new THREE.Vector3(0, 2.2, 4.2);
const camInCup = new THREE.Vector3(0, 1.6, 0.02);
const lookCentre = new THREE.Vector3(0, 0, 0);
const lookCupTop = new THREE.Vector3(0, 0.37, 0);
const tmpPos = new THREE.Vector3();
const tmpLook = new THREE.Vector3();

function Director({ progress, compact }: { progress: MotionValue<number>; compact: boolean }) {
  const { camera, size } = useThree();
  useFrame(() => {
    const p = progress.get();
    const toCup = smooth(seg(p, 0.64, 0.76));
    const dive = smooth(seg(p, 0.8, 1));
    tmpPos.copy(camFar).lerp(camCupHigh, toCup).lerp(camInCup, dive);
    tmpLook.copy(lookCentre).lerp(lookCupTop, toCup);
    if (compact) tmpPos.z += 1.6 * (1 - dive);
    // on desktop the text sits on the left, so frame the subject right of centre
    camera.position.lerp(tmpPos, 0.12);
    camera.lookAt(tmpLook);
    if (!compact) {
      const w = size.width, h = size.height;
      camera.setViewOffset(w, h, -w * 0.2 * (1 - dive), 0, w, h);
    }
  });
  return null;
}

/* ------------------------------------------------------------------ */
export interface StorySceneProps {
  progress: MotionValue<number>;
  compact: boolean;
  active: boolean;
}

export default function StoryScene({ progress, compact, active }: StorySceneProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={compact ? [1, 1.5] : [1, 1.8]}
      camera={{ position: [0, 0.4, 6.2], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className={`transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
    >
      <ambientLight intensity={0.35} />
      <spotLight position={[3, 5, 4]} angle={0.5} penumbra={0.8} intensity={55} color="#ffd9b0" />
      <pointLight position={[-3, 1, -2]} intensity={12} color="#d4a574" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffe6cc" position={[2, 3, 3]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#c85a3e" position={[-4, 1, -1]} scale={[3, 3, 1]} />
        <Lightformer form="ring" intensity={2} color="#fff4e6" position={[0, 4, -3]} scale={2} />
      </Environment>
      <Director progress={progress} compact={compact} />
      <Globe progress={progress} />
      <RoastBean progress={progress} />
      <Embers progress={progress} count={compact ? 70 : 140} />
      <BrewCup progress={progress} />
    </Canvas>
  );
}
