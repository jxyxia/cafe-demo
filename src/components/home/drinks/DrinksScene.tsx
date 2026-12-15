import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Cup, SURFACES, mulberry32 } from "@/components/three/coffee";

export type Vessel = "espresso" | "latte" | "coldbrew" | "matcha";

/* ------------------------------------------------------------------ */
/*  Cold brew tumbler                                                  */
/* ------------------------------------------------------------------ */
function makeGlassGeometry() {
  const pts: THREE.Vector2[] = [];
  const outer = (t: number) => 0.52 + t * 0.12;
  pts.push(new THREE.Vector2(0, 0));
  pts.push(new THREE.Vector2(outer(0) - 0.02, 0));
  for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector2(outer(i / 12), (i / 12) * 1.7 + 0.01));
  pts.push(new THREE.Vector2(outer(1) - 0.03, 1.72));
  for (let i = 12; i >= 0; i--) pts.push(new THREE.Vector2(outer(i / 12) - 0.035, (i / 12) * 1.68 + 0.14));
  pts.push(new THREE.Vector2(0, 0.14));
  return new THREE.LatheGeometry(pts, 80);
}

function ColdBrew() {
  const glass = useMemo(makeGlassGeometry, []);
  const ice = useMemo(() => {
    const rnd = mulberry32(5);
    return Array.from({ length: 5 }, (_, i) => ({
      pos: [(rnd() - 0.5) * 0.5, 1.26 + (i % 3) * 0.13, (rnd() - 0.5) * 0.5] as [number, number, number],
      rot: [rnd() * 3, rnd() * 3, rnd() * 3] as [number, number, number],
    }));
  }, []);
  return (
    <group position={[0, -0.25, 0]}>
      <mesh geometry={glass}>
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.05}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.05}
          transparent
          opacity={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* coffee */}
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.575, 0.5, 1.16, 64]} />
        <meshPhysicalMaterial color="#1f0d05" roughness={0.12} clearcoat={0.6} />
      </mesh>
      {/* milk swirl near the top */}
      <mesh position={[0, 1.24, 0]}>
        <cylinderGeometry args={[0.583, 0.578, 0.05, 64]} />
        <meshStandardMaterial color="#6b3f22" roughness={0.35} />
      </mesh>
      {ice.map((c, i) => (
        <RoundedBox key={i} args={[0.26, 0.26, 0.26]} radius={0.05} position={c.pos} rotation={c.rot}>
          <meshPhysicalMaterial color="#eef6fb" roughness={0.08} clearcoat={1} transparent opacity={0.55} />
        </RoundedBox>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Vessel switcher with a spin-swap transition                        */
/* ------------------------------------------------------------------ */
function Model({ kind }: { kind: Vessel }) {
  if (kind === "coldbrew") return <ColdBrew />;
  if (kind === "espresso")
    return (
      <group scale={0.72} position={[0, -0.05, 0]}>
        <Cup surface={SURFACES.espresso} />
      </group>
    );
  return <Cup surface={kind === "matcha" ? SURFACES.matcha : SURFACES.latte} />;
}

function Switcher({ target, animate }: { target: Vessel; animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  const [shown, setShown] = useState<Vessel>(target);
  const swap = useRef<{ t: number; to: Vessel } | null>(null);
  const time = useRef(0);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    time.current += dt;
    if (!swap.current && target !== shown) swap.current = { t: 0, to: target };

    let squash = 0;
    if (swap.current) {
      const s = swap.current;
      s.t = animate ? s.t + dt / 0.75 : 1;
      if (s.t >= 0.5 && shown !== s.to) setShown(s.to);
      squash = Math.sin(Math.min(s.t, 1) * Math.PI);
      if (s.t >= 1) swap.current = null;
    }
    g.scale.setScalar(1 - squash * 0.55);
    g.position.y = -0.45 + squash * 0.25 + (animate ? Math.sin(time.current * 1.1) * 0.03 : 0);
    g.rotation.y = -0.5 + (animate ? time.current * 0.25 : 0) + squash * Math.PI;
  });

  return (
    <group ref={group}>
      <Model kind={shown} />
    </group>
  );
}

export default function DrinksScene({ vessel, active, animate }: { vessel: Vessel; active: boolean; animate: boolean }) {
  return (
    <Canvas
      shadows
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.8]}
      camera={{ position: [0, 1.6, 5.2], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0, 0.35, 0)}
    >
      <ambientLight intensity={0.5} />
      <spotLight position={[3, 5, 4]} angle={0.5} penumbra={0.9} intensity={70} color="#fff1e0" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-3, 2, -2]} intensity={10} color="#d4a574" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#fff6ea" position={[2, 3, 3]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[-3, 2, 2]} scale={[2, 4, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#e8c9a4" position={[0, 4, -3]} scale={2} />
      </Environment>
      <Switcher target={vessel} animate={animate} />
      <ContactShadows position={[0, -0.46, 0]} opacity={0.35} scale={5} blur={2.4} far={1.5} color="#5a3a22" />
    </Canvas>
  );
}
