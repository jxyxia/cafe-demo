import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const StoryScene = lazy(() => import("./StoryScene"));

/* Keep in sync with CHAPTERS in StoryScene (kept local so the text
   doesn't pull the 3D chunk into the main bundle). */
const CH = { origin: [0, 0.33], roast: [0.33, 0.66], brew: [0.66, 1] } as const;

const ROAST_STAGES: [number, string][] = [
  [0, "Green"],
  [0.2, "Drying"],
  [0.45, "Maillard browning"],
  [0.7, "First crack"],
  [0.88, "Development"],
];

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function useIsCompact() {
  const [compact, setCompact] = useState(() => window.matchMedia("(max-width: 1023px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const on = () => setCompact(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return compact;
}

/* ------------------------------------------------------------------ */
/*  Chapter copy                                                       */
/* ------------------------------------------------------------------ */
function OriginCopy() {
  return (
    <>
      <h2 className="font-display text-4xl font-light leading-[0.98] tracking-[-0.02em] sm:text-5xl lg:text-6xl">
        Grown on the <em className="text-caramel">bean belt.</em>
      </h2>
      <p className="mt-5 max-w-md font-body text-sm leading-relaxed text-cream/65 sm:text-base">
        Every bag starts between the tropics, on high-altitude farms we buy from
        directly — at prices that pay growers properly.
      </p>
      <ul className="mt-7 grid gap-3 font-body text-sm">
        {[
          ["Yirgacheffe, Ethiopia", "jasmine · bergamot"],
          ["Huila, Colombia", "red apple · panela"],
          ["Aceh, Sumatra", "cedar · cocoa"],
        ].map(([place, notes]) => (
          <li key={place} className="flex items-baseline gap-3 border-t border-cream/10 pt-3">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
            <span className="text-cream">{place}</span>
            <span className="ml-auto text-xs uppercase tracking-[0.18em] text-cream/45">{notes}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function RoastCopy({ progress }: { progress: MotionValue<number> }) {
  const roast = useTransform(progress, [0.4, 0.62], [0, 1], { clamp: true });
  const temp = useTransform(roast, (r) => `${Math.round(25 + r * 199)}°C`);
  const stage = useTransform(roast, (r) => [...ROAST_STAGES].reverse().find(([at]) => r >= at)![1]);
  const bar = useTransform(roast, (r) => `${r * 100}%`);
  return (
    <>
      <h2 className="font-display text-4xl font-light leading-[0.98] tracking-[-0.02em] sm:text-5xl lg:text-6xl">
        Roasted on <em className="text-caramel">Tuesdays.</em>
      </h2>
      <p className="mt-5 max-w-md font-body text-sm leading-relaxed text-cream/65 sm:text-base">
        Twelve-kilo batches on our drum roaster, pulled a few seconds after first
        crack so the fruit survives and the bitterness doesn't.
      </p>
      <div className="mt-7 rounded-2xl border border-cream/10 bg-cream/[0.03] p-5 backdrop-blur-sm">
        <div className="flex items-end justify-between">
          <div>
            <p className="font-body text-[10px] uppercase tracking-[0.28em] text-cream/45">Bean temp</p>
            <motion.p className="font-display text-4xl font-light tabular-nums text-cream">{temp}</motion.p>
          </div>
          <div className="text-right">
            <p className="font-body text-[10px] uppercase tracking-[0.28em] text-cream/45">Stage</p>
            <motion.p className="font-body text-sm font-semibold text-caramel">{stage}</motion.p>
          </div>
        </div>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-cream/10">
          <motion.div
            className="h-full rounded-full"
            style={{ width: bar, background: "linear-gradient(90deg,#7f9156,#b9a467,#b07a43,#6b3a1c,#2a150b)" }}
          />
        </div>
      </div>
    </>
  );
}

function BrewCopy() {
  return (
    <>
      <h2 className="font-display text-4xl font-light leading-[0.98] tracking-[-0.02em] sm:text-5xl lg:text-6xl">
        Pulled to order, <em className="text-caramel">poured by hand.</em>
      </h2>
      <p className="mt-5 max-w-md font-body text-sm leading-relaxed text-cream/65 sm:text-base">
        Ground seconds before it meets the water. Weighed in, weighed out, timed —
        then finished with milk textured until it shines.
      </p>
      <dl className="mt-7 grid max-w-sm grid-cols-3 gap-4 border-t border-cream/10 pt-5">
        {[
          ["18g", "dose in"],
          ["36g", "yield out"],
          ["28s", "extraction"],
        ].map(([v, l]) => (
          <div key={l}>
            <dd className="font-display text-3xl font-light text-cream">{v}</dd>
            <dt className="font-body text-[10px] uppercase tracking-[0.24em] text-cream/45">{l}</dt>
          </div>
        ))}
      </dl>
      <Link
        to="/menu"
        className="group mt-8 inline-flex items-center gap-3 rounded-full bg-caramel py-3 pl-6 pr-3 font-body text-sm font-semibold text-espresso transition-colors hover:bg-cream"
      >
        Taste the result
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-cream transition-transform duration-300 group-hover:-rotate-45">
          <ArrowRight className="h-4 w-4" />
        </span>
      </Link>
    </>
  );
}

const chapters = [
  { key: "origin", num: "01", label: "Origin", range: CH.origin },
  { key: "roast", num: "02", label: "Roast", range: CH.roast },
  { key: "brew", num: "03", label: "Brew", range: CH.brew },
] as const;

/* ------------------------------------------------------------------ */
/*  Scroll-driven panel                                                */
/* ------------------------------------------------------------------ */
function Panel({
  progress,
  range,
  first,
  last,
  children,
}: {
  progress: MotionValue<number>;
  range: readonly [number, number];
  first?: boolean;
  last?: boolean;
  children: ReactNode;
}) {
  const [a, b] = range;
  const fade = 0.05;
  const opacity = useTransform(
    progress,
    [a, a + fade, b - fade, b],
    [first ? 1 : 0, 1, 1, last ? 1 : 0],
  );
  const y = useTransform(progress, [a, a + fade, b - fade, b], [first ? 0 : 40, 0, 0, last ? 0 : -40]);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  return (
    <motion.div style={{ opacity, y, pointerEvents }} className="absolute inset-x-0 bottom-0 lg:inset-y-0 lg:flex lg:items-center">
      {children}
    </motion.div>
  );
}

function Rail({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-5 xl:flex xl:right-10">
      {chapters.map((c) => (
        <RailItem key={c.key} progress={progress} range={c.range} num={c.num} label={c.label} />
      ))}
    </div>
  );
}

function RailItem({
  progress,
  range,
  num,
  label,
}: {
  progress: MotionValue<number>;
  range: readonly [number, number];
  num: string;
  label: string;
}) {
  const fill = useTransform(progress, [range[0], range[1]], ["0%", "100%"], { clamp: true });
  const active = useTransform(progress, (p) => (p >= range[0] && p < range[1] + (range[1] === 1 ? 0.01 : 0) ? 1 : 0.4));
  return (
    <motion.div style={{ opacity: active }} className="flex items-center gap-3 font-body text-[10px] uppercase tracking-[0.28em] text-cream">
      <span className="w-14 text-right">{label}</span>
      <span className="relative h-10 w-px overflow-hidden bg-cream/20">
        <motion.span style={{ height: fill }} className="absolute inset-x-0 top-0 bg-caramel" />
      </span>
      <span className="tabular-nums text-caramel">{num}</span>
    </motion.div>
  );
}

function DiveScrim({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0.78, 0.95], [0, 1]);
  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#140b07]/95 via-[#140b07]/60 to-transparent lg:bg-gradient-to-r lg:from-[#140b07]/90 lg:via-[#140b07]/55 lg:to-transparent"
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Static version (reduced motion / no WebGL)                         */
/* ------------------------------------------------------------------ */
function StaticStory() {
  const done = useMotionValue(1); // show the finished roast
  return (
    <section id="story" data-nav="dark" className="bg-[#140b07] px-5 py-24 text-cream sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-3">
        {chapters.map((c) => (
          <div key={c.key}>
            <p className="mb-4 font-body text-xs uppercase tracking-[0.3em] text-caramel">
              {c.num} / {c.label}
            </p>
            {c.key === "origin" && <OriginCopy />}
            {c.key === "roast" && <RoastCopy progress={done} />}
            {c.key === "brew" && <BrewCopy />}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
export default function BeanStory() {
  const reduceMotion = useReducedMotion() ?? false;
  const [webgl] = useState(hasWebGL);
  const compact = useIsCompact();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const near = useInView(ref, { margin: "50% 0px 50% 0px" });

  if (reduceMotion || !webgl) return <StaticStory />;

  return (
    <section ref={ref} id="story" data-nav="dark" className="hero-grain relative h-[420vh] bg-[#140b07] text-cream">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(55% 55% at 62% 50%, rgba(212,165,116,0.14), transparent 70%)" }}
        />

        {/* 3D stage */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-[58%] lg:inset-0 lg:h-auto">
          {near && (
            <Suspense fallback={null}>
              <StoryScene progress={scrollYProgress} compact={compact} active={near} />
            </Suspense>
          )}
        </div>

        {/* scrim so the copy stays readable as the camera dives into the latte */}
        <DiveScrim progress={scrollYProgress} />

        {/* copy */}
        <div className="relative z-10 mx-auto h-full max-w-7xl px-5 sm:px-8">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#140b07] via-[#140b07]/90 to-transparent lg:hidden" />
          {chapters.map((c, i) => (
            <Panel key={c.key} progress={scrollYProgress} range={c.range} first={i === 0} last={i === chapters.length - 1}>
              <div className="relative px-5 pb-10 sm:px-8 lg:max-w-[34rem] lg:pb-0">
                <p className="mb-5 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-caramel">
                  <span className="h-px w-10 bg-caramel/70" />
                  {c.num} / {c.label}
                </p>
                {c.key === "origin" && <OriginCopy />}
                {c.key === "roast" && <RoastCopy progress={scrollYProgress} />}
                {c.key === "brew" && <BrewCopy />}
              </div>
            </Panel>
          ))}
        </div>

        <Rail progress={scrollYProgress} />
      </div>
    </section>
  );
}
