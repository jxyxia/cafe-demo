import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mulberry32 } from "@/components/three/coffee";

const GRID = 5; // blocks per side
const BLOCK = 1; // block size
const ROAD = 0.32; // road width
const STEP = BLOCK + ROAD;
const CAFE = { x: 2, z: 2 }; // centre block

function City() {
  const blocks = useMemo(() => {
    const rnd = mulberry32(21);
    const out: { x: number; z: number; w: number; d: number; h: number; tone: string }[] = [];
    const tones = ["#e9dccb", "#dccbb4", "#cdb89c", "#f2e8da"];
    for (let i = 0; i < GRID; i++)
      for (let j = 0; j < GRID; j++) {
        if (i === CAFE.x && j === CAFE.z) continue;
        const cx = (i - (GRID - 1) / 2) * STEP;
        const cz = (j - (GRID - 1) / 2) * STEP;
        // 1–4 buildings per block
        const split = rnd() > 0.5;
        const parts = split
          ? [
              { ox: -BLOCK / 4, w: BLOCK / 2 - 0.06 },
              { ox: BLOCK / 4, w: BLOCK / 2 - 0.06 },
            ]
          : [{ ox: 0, w: BLOCK - 0.08 }];
        for (const p of parts) {
          const dist = Math.hypot(i - CAFE.x, j - CAFE.z);
          out.push({
            x: cx + p.ox,
            z: cz,
            w: p.w,
            d: BLOCK - 0.08,
            h: 0.18 + rnd() * 0.45 + Math.min(dist, 3) * 0.12,
            tone: tones[Math.floor(rnd() * tones.length)],
          });
        }
      }
    return out;
  }, []);

  const size = GRID * STEP + 0.6;
  return (
    <group>
      {/* roads */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color="#3a2419" roughness={0.95} />
      </mesh>
      {/* pavements / lane markings */}
      {Array.from({ length: GRID + 1 }).map((_, k) => {
        const o = (k - GRID / 2) * STEP;
        return (
          <group key={k}>
            <mesh position={[o, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.02, size]} />
              <meshBasicMaterial color="#8a6a4f" />
            </mesh>
            <mesh position={[0, 0.002, o]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[size, 0.02]} />
              <meshBasicMaterial color="#8a6a4f" />
            </mesh>
          </group>
        );
      })}
      {blocks.map((b, i) => (
        <RoundedBox
          key={i}
          args={[b.w, b.h, b.d]}
          radius={0.03}
          smoothness={2}
          position={[b.x, b.h / 2, b.z]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={b.tone} roughness={0.85} />
        </RoundedBox>
      ))}
      {/* the café: low building with a terracotta awning and a little park */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[BLOCK, BLOCK]} />
          <meshStandardMaterial color="#6f7d4a" roughness={1} />
        </mesh>
        <RoundedBox args={[0.6, 0.32, 0.5]} radius={0.03} position={[0, 0.16, -0.1]} castShadow>
          <meshStandardMaterial color="#faf7f2" roughness={0.6} />
        </RoundedBox>
        <mesh position={[0, 0.3, 0.17]} rotation={[0.5, 0, 0]} castShadow>
          <boxGeometry args={[0.64, 0.02, 0.16]} />
          <meshStandardMaterial color="#c85a3e" roughness={0.6} />
        </mesh>
        {[-0.32, 0.32].map((x) => (
          <mesh key={x} position={[x, 0.09, 0.32]} castShadow>
            <sphereGeometry args={[0.09, 16, 12]} />
            <meshStandardMaterial color="#56663a" roughness={1} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Pin({ animate }: { animate: boolean }) {
  const pin = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const t = useRef(0);
  const shape = useMemo(() => {
    // classic teardrop map pin as a lathe
    const pts: THREE.Vector2[] = [];
    const r = 0.22;
    pts.push(new THREE.Vector2(0, -0.45)); // the point
    for (let i = 0; i <= 24; i++) {
      const a = -0.8 + (i / 24) * (Math.PI / 2 + 0.8); // flank → top of the head
      pts.push(new THREE.Vector2(Math.max(0, Math.cos(a) * r), 0.1 + Math.sin(a) * r));
    }
    pts.push(new THREE.Vector2(0, 0.32));
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  useFrame((_, dt) => {
    if (!animate) return;
    t.current += dt;
    if (pin.current) {
      pin.current.position.y = 1.3 + Math.abs(Math.sin(t.current * 2.2)) * 0.25;
      pin.current.rotation.y = t.current * 1.2;
    }
    if (ring.current) {
      const k = (t.current * 0.6) % 1;
      ring.current.scale.setScalar(0.4 + k * 2);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.8;
    }
  });

  return (
    <>
      <group ref={pin} position={[0, 1.3, 0]} scale={1.5}>
        <mesh geometry={shape} castShadow>
          <meshPhysicalMaterial color="#c85a3e" roughness={0.3} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <sphereGeometry args={[0.085, 20, 16]} />
          <meshStandardMaterial color="#faf7f2" />
        </mesh>
      </group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.32, 0.38, 48]} />
        <meshBasicMaterial color="#e07a5a" transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}

function Orbit({ animate, children }: { animate: boolean; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (animate && g.current) g.current.rotation.y += dt * 0.06;
  });
  return (
    <group ref={g} rotation={[0, 0.6, 0]}>
      {children}
    </group>
  );
}

export default function VisitScene({ active, animate }: { active: boolean; animate: boolean }) {
  return (
    <Canvas
      shadows
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.8]}
      camera={{ position: [7.4, 7.2, 7.4], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0, 0.4, 0)}
    >
      <hemisphereLight args={["#fff2e0", "#3a2419", 0.9]} />
      <directionalLight
        position={[4, 8, 3]}
        intensity={2.2}
        color="#ffe2bf"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
      />
      <Orbit animate={animate}>
        <City />
        <Pin animate={animate} />
      </Orbit>
      <ContactShadows position={[0, -0.01, 0]} opacity={0.4} scale={12} blur={3} far={2} />
    </Canvas>
  );
}
