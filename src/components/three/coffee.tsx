import { useMemo } from "react";
import * as THREE from "three";
/* ------------------------------------------------------------------ */
/*  Geometry helpers                                                   */
/* ------------------------------------------------------------------ */
export const CUP_HEIGHT = 1;
export const cupRadius = (t: number) => 0.48 + 0.38 * (1 - (1 - t) * (1 - t));

export function makeCupGeometry() {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(0.44, 0)];
  // outer wall, foot to rim
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push(new THREE.Vector2(cupRadius(t), t * CUP_HEIGHT));
  }
  // rounded rim
  const rim = cupRadius(1);
  pts.push(new THREE.Vector2(rim - 0.012, CUP_HEIGHT + 0.018));
  pts.push(new THREE.Vector2(rim - 0.035, CUP_HEIGHT + 0.012));
  // inner wall, rim back down
  for (let i = 24; i >= 3; i--) {
    const t = i / 24;
    pts.push(new THREE.Vector2(cupRadius(t) - 0.045, t * CUP_HEIGHT - 0.01));
  }
  pts.push(new THREE.Vector2(0, 0.1));
  return new THREE.LatheGeometry(pts, 96);
}

export function makeSaucerGeometry() {
  const pts = [
    [0, 0],
    [0.85, 0],
    [1.15, 0.05],
    [1.32, 0.12],
    [1.36, 0.15],
    [1.33, 0.16],
    [1.18, 0.11],
    [0.9, 0.07],
    [0, 0.07],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 96);
}

/** Coffee bean: squashed ellipsoid with a flat face and a centre crease. */
export function makeBeanGeometry() {
  const g = new THREE.SphereGeometry(1, 40, 28);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.y *= 0.72;
    v.z *= 0.52;
    if (v.z > 0) {
      v.z *= 0.6;
      v.z -= 0.16 * Math.exp(-(v.y * v.y) / 0.004) * (1 - Math.abs(v.x) * 0.6);
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export interface SurfaceStyle {
  /** radial gradient stops, centre → rim */
  base: [string, string, string, string];
  /** null = no latte art (e.g. straight espresso) */
  milk: string | null;
  /** colour showing between the art layers */
  gap: string;
}

export const SURFACES = {
  latte: { base: ["#c48c58", "#a06535", "#6e3d1d", "#4a2712"], milk: "#f7ecdc", gap: "#a8693a" },
  espresso: { base: ["#b8763f", "#8a4f24", "#4e2a12", "#2a160a"], milk: null, gap: "" },
  matcha: { base: ["#a9c27a", "#86a356", "#5d7a35", "#405722"], milk: "#f4f1e1", gap: "#8faa5f" },
} satisfies Record<string, SurfaceStyle>;

/** Crema + rosetta latte art painted on a canvas. */
export function makeLatteTexture(style: SurfaceStyle = SURFACES.latte) {
  const s = 512;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(s / 2, s / 2, 10, s / 2, s / 2, s / 2);
  g.addColorStop(0, style.base[0]);
  g.addColorStop(0.62, style.base[1]);
  g.addColorStop(0.9, style.base[2]);
  g.addColorStop(1, style.base[3]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  if (!style.milk) {
    // tiger-striped crema speckle for a straight shot
    const rnd = mulberry32(3);
    for (let i = 0; i < 900; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * s * 0.48;
      ctx.fillStyle = rnd() > 0.5 ? "rgba(214,160,100,0.35)" : "rgba(60,30,12,0.3)";
      ctx.beginPath();
      ctx.arc(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r, 1 + rnd() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const milk = style.milk;
  const crema = style.gap;
  ctx.filter = "blur(2px)";
  // stacked tulip layers, bottom (largest) to top
  const layers = [
    { y: 340, w: 150, h: 92 },
    { y: 282, w: 124, h: 74 },
    { y: 232, w: 98, h: 58 },
    { y: 190, w: 72, h: 44 },
  ];
  for (const l of layers) {
    ctx.fillStyle = milk;
    ctx.beginPath();
    ctx.ellipse(s / 2, l.y, l.w, l.h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crema;
    ctx.beginPath();
    ctx.ellipse(s / 2, l.y + l.h * 0.34, l.w * 0.82, l.h * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // heart cap
  ctx.fillStyle = milk;
  ctx.beginPath();
  ctx.moveTo(s / 2, 196);
  ctx.bezierCurveTo(s / 2 - 70, 150, s / 2 - 36, 104, s / 2, 136);
  ctx.bezierCurveTo(s / 2 + 36, 104, s / 2 + 70, 150, s / 2, 196);
  ctx.fill();
  // pull-through line
  ctx.strokeStyle = milk;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(s / 2, 128);
  ctx.quadraticCurveTo(s / 2 + 4, 300, s / 2, 448);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}


export function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/*  Cup + saucer                                                       */
/* ------------------------------------------------------------------ */
export function Cup({ surface = SURFACES.latte }: { surface?: SurfaceStyle }) {
  const cupGeo = useMemo(makeCupGeometry, []);
  const saucerGeo = useMemo(makeSaucerGeometry, []);
  const latte = useMemo(() => makeLatteTexture(surface), [surface]);
  const coffeeY = 0.85;
  const coffeeR = cupRadius(coffeeY) - 0.046;

  return (
    <group>
      <mesh geometry={saucerGeo} receiveShadow castShadow>
        <meshPhysicalMaterial color="#efe4d4" roughness={0.28} clearcoat={1} clearcoatRoughness={0.15} />
      </mesh>
      <group position={[0, 0.07, 0]}>
        <mesh geometry={cupGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#f4ece1"
            roughness={0.25}
            clearcoat={1}
            clearcoatRoughness={0.12}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* handle */}
        <mesh position={[0.83, 0.55, 0]} rotation={[0, 0, -Math.PI * 0.65]} castShadow>
          <torusGeometry args={[0.25, 0.055, 24, 64, Math.PI * 1.3]} />
          <meshPhysicalMaterial color="#f4ece1" roughness={0.25} clearcoat={1} clearcoatRoughness={0.12} />
        </mesh>
        {/* coffee surface */}
        <mesh position={[0, coffeeY, 0]} rotation={[-Math.PI / 2, 0, 0.35]}>
          <circleGeometry args={[coffeeR, 96]} />
          <meshPhysicalMaterial map={latte} roughness={0.32} clearcoat={0.5} clearcoatRoughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

