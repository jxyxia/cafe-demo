import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Cup, makeBeanGeometry, mulberry32 } from "@/components/three/coffee";

/* ------------------------------------------------------------------ */
/*  Shared pointer (window-wide, so the scene reacts even when the     */
/*  cursor is over the headline, not just over the canvas)             */
/* ------------------------------------------------------------------ */
const pointer = { x: 0, y: 0 };

function usePointer(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled]);
}

/* ------------------------------------------------------------------ */
/*  Steam                                                              */
/* ------------------------------------------------------------------ */
const steamVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const steamFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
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
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.22 + uSeed * 10.0;
    float warp = fbm(vec2(uv.y * 2.2 - t, uSeed * 3.0)) - 0.5;
    float x = uv.x - 0.5 + warp * 0.55 * uv.y;
    float plume = smoothstep(0.2 - uv.y * 0.08, 0.0, abs(x));
    float detail = fbm(vec2(uv.x * 4.0, uv.y * 3.0 - t * 1.6));
    float fade = smoothstep(0.0, 0.18, uv.y) * smoothstep(1.0, 0.45, uv.y);
    float a = plume * fade * smoothstep(0.35, 0.8, detail) * 0.42;
    gl_FragColor = vec4(vec3(1.0, 0.97, 0.93), a);
  }
`;

function Steam({ seed, x, animate }: { seed: number; x: number; animate: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 2 }, uSeed: { value: seed } }), [seed]);
  useFrame((_, dt) => {
    if (animate && mat.current) mat.current.uniforms.uTime.value += dt;
  });
  return (
    <mesh position={[x, 1.85, 0]}>
      <planeGeometry args={[1.1, 1.8]} />
      <shaderMaterial
        ref={mat}
        vertexShader={steamVertex}
        fragmentShader={steamFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Floating beans (instanced)                                         */
/* ------------------------------------------------------------------ */
function Beans({ count, animate }: { count: number; animate: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(makeBeanGeometry, []);
  const beans = useMemo(() => {
    const rnd = mulberry32(7);
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + rnd() * 0.6;
      const radius = 1.55 + rnd() * 1.3;
      return {
        base: new THREE.Vector3(
          Math.cos(angle) * radius,
          -0.2 + rnd() * 2.6,
          Math.sin(angle) * radius * 0.8 - 0.3,
        ),
        rot: new THREE.Euler(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28),
        spin: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.8),
        scale: 0.075 + rnd() * 0.06,
        phase: rnd() * 6.28,
        speed: 0.4 + rnd() * 0.5,
      };
    });
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const time = useRef(0);

  const write = (t: number) => {
    const mesh = ref.current;
    if (!mesh) return;
    beans.forEach((b, i) => {
      dummy.position.copy(b.base);
      dummy.position.y += Math.sin(t * b.speed + b.phase) * 0.12;
      dummy.rotation.set(
        b.rot.x + t * b.spin.x,
        b.rot.y + t * b.spin.y,
        b.rot.z + t * b.spin.z,
      );
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  useEffect(() => write(0));
  useFrame((_, dt) => {
    if (!animate) return;
    time.current += dt;
    write(time.current);
  });

  return (
    <instancedMesh ref={ref} args={[geometry, undefined, count]} castShadow>
      <meshPhysicalMaterial
        color="#3a1f12"
        roughness={0.38}
        clearcoat={0.6}
        clearcoatRoughness={0.35}
        sheen={0.4}
        sheenColor="#a0643a"
      />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Composition                                                        */
/* ------------------------------------------------------------------ */
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function Rig({ animate, beanCount }: { animate: boolean; beanCount: number }) {
  const group = useRef<THREE.Group>(null);
  const cup = useRef<THREE.Group>(null);
  const t = useRef(animate ? 0 : 10);

  useFrame((_, dt) => {
    if (!group.current || !cup.current) return;
    t.current += Math.min(dt, 0.05);
    const intro = easeOutCubic(Math.min(t.current / 1.8, 1));

    group.current.position.y = -0.35 + (1 - intro) * -1.2;
    group.current.scale.setScalar(0.85 + intro * 0.15);

    const targetY = -0.35 + pointer.x * 0.35;
    const targetX = 0.12 + pointer.y * 0.1;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, targetY, 0.05);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetX, 0.05);

    // gentle idle bob on the cup only
    cup.current.position.y = animate ? Math.sin(t.current * 0.9) * 0.03 : 0;
    cup.current.rotation.z = animate ? Math.sin(t.current * 0.6) * 0.015 : 0;
  });

  return (
    <group ref={group}>
      <group ref={cup}>
        <Cup />
        <Steam seed={0.13} x={-0.12} animate={animate} />
        <Steam seed={0.57} x={0.14} animate={animate} />
        <Steam seed={0.91} x={0.0} animate={animate} />
      </group>
      <Beans count={beanCount} animate={animate} />
      <ContactShadows position={[0, -0.01, 0]} opacity={0.55} scale={6} blur={2.6} far={2} color="#120804" />
    </group>
  );
}

export interface HeroSceneProps {
  animate: boolean;
  compact: boolean;
}

export default function HeroScene({ animate, compact }: HeroSceneProps) {
  usePointer(animate && !compact);
  const wrap = useRef<HTMLDivElement>(null);
  const invalidateRef = useRef<() => void>(() => {});
  const frameloop = useFrameloop(animate, wrap, invalidateRef);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        shadows
        frameloop={frameloop}
        dpr={compact ? [1, 1.5] : [1, 1.8]}
        camera={{ position: compact ? [0, 1.5, 5.6] : [0, 1.9, 6.4], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ camera, invalidate }) => {
          camera.lookAt(0, 0.55, 0);
          invalidateRef.current = invalidate;
          if (!animate) setTimeout(invalidate, 50);
        }}
      >
        <ambientLight intensity={0.25} />
        <spotLight
          position={[3.5, 5, 3]}
          angle={0.45}
          penumbra={0.8}
          intensity={60}
          color="#ffd9b0"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <pointLight position={[-3, 1.5, -2]} intensity={14} color="#d4a574" />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3} color="#ffe6cc" position={[2, 3, 3]} scale={[4, 2, 1]} />
          <Lightformer form="rect" intensity={1.5} color="#c85a3e" position={[-4, 1, -1]} scale={[3, 3, 1]} />
          <Lightformer form="ring" intensity={2} color="#fff4e6" position={[0, 4, -3]} scale={2} />
        </Environment>
        <Rig animate={animate} beanCount={compact ? 14 : 26} />
      </Canvas>
    </div>
  );
}

/** Pause rendering while the hero is scrolled out of view. */
function useFrameloop(
  animate: boolean,
  wrap: RefObject<HTMLDivElement>,
  invalidateRef: MutableRefObject<() => void>,
) {
  const [loop, setLoop] = useState<"always" | "demand" | "never">(animate ? "always" : "demand");
  useEffect(() => {
    if (!animate || !wrap.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setLoop(entry.isIntersecting ? "always" : "never");
        if (entry.isIntersecting) invalidateRef.current();
      },
      { threshold: 0.01 },
    );
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [animate, wrap, invalidateRef]);
  return loop;
}
