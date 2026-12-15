import { Suspense, lazy, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowDown } from "lucide-react";
import { Link } from "react-router-dom";

// The 3D scene is split into its own chunk so the text paints immediately.
const HeroScene = lazy(() => import("./hero/HeroScene"));

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1400&q=80";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function useIsCompact() {
  const [compact, setCompact] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const on = () => setCompact(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return compact;
}

const headline: { text: string; accent?: boolean }[][] = [
  [{ text: "Slow" }, { text: "coffee," }],
  [{ text: "poured", accent: true }, { text: "with" }],
  [{ text: "intent." }],
];

const ticker = [
  "Single-origin espresso",
  "Roasted in-house every Tuesday",
  "Oat · Almond · Whole milk",
  "Open every day from 7am",
  "Pastries baked at dawn",
];

export default function HeroSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const compact = useIsCompact();
  const [webgl] = useState(hasWebGL);
  const animate = !reduceMotion;

  // word reveal timings
  let wordIndex = 0;
  const wordDelay = (i: number) => (reduceMotion ? 0 : 0.35 + i * 0.09);

  return (
    <section data-nav="dark" className="hero-grain relative min-h-[100svh] overflow-hidden bg-[#140b07] text-cream">
      {/* warm glow behind the cup */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 72% 55%, rgba(212,165,116,0.22) 0%, rgba(200,90,62,0.08) 40%, transparent 70%), radial-gradient(40% 40% at 10% 100%, rgba(200,90,62,0.12), transparent 70%)",
        }}
      />

      {/* 3D stage */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-14 h-[38%] lg:bottom-0 lg:inset-y-0 lg:left-[38%] lg:right-0 lg:h-auto"
      >
        {webgl ? (
          <Suspense fallback={<div className="absolute inset-0 animate-pulse" />}>
            <HeroScene animate={animate} compact={compact} />
          </Suspense>
        ) : (
          <img
            src={FALLBACK_IMAGE}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-60"
          />
        )}
      </div>

      {/* copy */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col px-5 pb-28 pt-28 sm:px-8 lg:justify-center lg:pb-24 lg:pt-20">
        <div className="max-w-xl lg:max-w-[40rem]">
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mb-6 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-caramel sm:text-xs"
          >
            <span className="h-px w-10 bg-caramel/70" />
            Aroma Haven · Small-batch café
          </motion.p>

          <h1 className="font-display text-[3.4rem] font-light leading-[0.92] tracking-[-0.03em] sm:text-7xl lg:text-[6.6rem]">
            {headline.map((line, li) => (
              <span key={li} className="block">
                {line.map((w) => {
                  const i = wordIndex++;
                  return (
                    <span key={w.text} className="-ml-[0.08em] mr-[0.14em] inline-block overflow-hidden pb-[0.08em] pl-[0.08em] pr-[0.08em] align-bottom">
                      <motion.span
                        className={`inline-block ${w.accent ? "italic text-caramel" : ""}`}
                        style={w.accent ? { fontVariationSettings: '"SOFT" 100, "WONK" 1' } : undefined}
                        initial={reduceMotion ? false : { y: "110%", rotate: 4 }}
                        animate={{ y: "0%", rotate: 0 }}
                        transition={{ duration: 0.9, delay: wordDelay(i), ease: [0.22, 1, 0.36, 1] }}
                      >
                        {w.text}
                      </motion.span>
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.95 }}
            className="mt-7 max-w-md font-body text-base leading-relaxed text-cream/70 sm:text-lg"
          >
            Beans we roast ourselves, milk steamed to 62°, and a room built for
            lingering. Pull up a chair — the next cup is already blooming.
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.1 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/menu"
              className="group inline-flex items-center gap-3 rounded-full bg-caramel py-3 pl-6 pr-3 font-body text-sm font-semibold text-espresso transition-colors hover:bg-cream"
            >
              Explore the menu
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-cream transition-transform duration-300 group-hover:rotate-[-45deg]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center rounded-full border border-cream/25 px-6 py-[0.9rem] font-body text-sm font-semibold text-cream transition-colors hover:border-caramel hover:text-caramel"
            >
              Reserve a table
            </Link>
          </motion.div>
        </div>

        {/* side meta (desktop) */}
        <motion.dl
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.4 }}
          className="absolute right-8 top-1/2 hidden -translate-y-1/2 flex-col gap-6 text-right font-body xl:flex"
        >
          {[
            ["92°C", "brew temp"],
            ["18g", "double shot"],
            ["28s", "extraction"],
          ].map(([v, l]) => (
            <div key={l}>
              <dt className="sr-only">{l}</dt>
              <dd className="font-display text-2xl font-light text-cream">{v}</dd>
              <dd className="text-[10px] uppercase tracking-[0.28em] text-cream/45">{l}</dd>
            </div>
          ))}
        </motion.dl>
      </div>

      {/* bottom bar: scroll cue + ticker */}
      <div className="absolute inset-x-0 bottom-0 z-10 border-t border-cream/10 bg-[#140b07]/60 backdrop-blur-sm">
        <div className="flex items-center">
          <a href="#story" className="hidden shrink-0 items-center gap-2 border-r border-cream/10 px-6 py-4 font-body text-[11px] uppercase tracking-[0.28em] text-cream/60 transition-colors hover:text-caramel sm:flex">
            <ArrowDown className={`h-3.5 w-3.5 text-caramel ${reduceMotion ? "" : "animate-bounce"}`} />
            Follow the bean
          </a>
          <div className="relative flex-1 overflow-hidden py-4">
            <div className={`flex w-max gap-10 whitespace-nowrap ${reduceMotion ? "" : "hero-marquee"}`}>
              {[...ticker, ...ticker].map((t, i) => (
                <span
                  key={i}
                  aria-hidden={i >= ticker.length}
                  className="flex items-center gap-10 font-body text-xs uppercase tracking-[0.24em] text-cream/55"
                >
                  {t}
                  <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
