import { Suspense, lazy, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { hasWebGL } from "@/lib/device";
import type { Vessel } from "./DrinksScene";

const DrinksScene = lazy(() => import("./DrinksScene"));

const drinks: {
  vessel: Vessel;
  name: string;
  price: string;
  note: string;
  tags: string[];
}[] = [
  {
    vessel: "espresso",
    name: "Signature Espresso",
    price: "₹375",
    note: "Our house blend, pulled as a 1:2 ristretto. Dark chocolate up front, caramel on the finish.",
    tags: ["Double shot", "Huila + Aceh"],
  },
  {
    vessel: "latte",
    name: "Vanilla Oat Latte",
    price: "₹500",
    note: "Madagascan vanilla we steep ourselves, oat milk textured silky, a rosetta on top.",
    tags: ["Vegan", "Best seller"],
  },
  {
    vessel: "coldbrew",
    name: "Cold Brew",
    price: "₹450",
    note: "Steeped eighteen hours over Ethiopian beans. Bright, smooth, a little floral, over clear ice.",
    tags: ["18-hour steep", "Served over ice"],
  },
  {
    vessel: "matcha",
    name: "Ceremonial Matcha",
    price: "₹550",
    note: "Stone-ground Uji matcha whisked to order, finished with lightly sweetened oat foam.",
    tags: ["Caffeine-light", "Vegan option"],
  },
];

function DrinkCopy({ i }: { i: number }) {
  const d = drinks[i];
  return (
    <motion.div
      key={d.name}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-baseline justify-between gap-6 border-b border-espresso/15 pb-4">
        <h3 className="font-display text-4xl font-light tracking-[-0.02em] text-espresso sm:text-5xl">{d.name}</h3>
        <span className="font-display text-2xl text-terracotta">{d.price}</span>
      </div>
      <p className="mt-5 max-w-md font-body text-base leading-relaxed text-warm-charcoal">{d.note}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {d.tags.map((t) => (
          <span key={t} className="rounded-full border border-espresso/15 px-3 py-1 font-body text-xs font-medium text-espresso/80">
            {t}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

export default function SignatureDrinks() {
  const reduceMotion = useReducedMotion() ?? false;
  const [webgl] = useState(hasWebGL);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const near = useInView(ref, { margin: "30% 0px 30% 0px" });
  const [index, setIndex] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const i = Math.min(drinks.length - 1, Math.max(0, Math.floor(p * drinks.length)));
    if (i !== index) setIndex(i);
  });

  const jumpTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + span * ((i + 0.5) / drinks.length), behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <section ref={ref} data-nav="light" className="relative h-[340vh] bg-[#f3ebdf]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden lg:flex-row">
        {/* giant index number behind the scene */}
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-2vw] top-1/2 hidden -translate-y-1/2 select-none font-display text-[38vw] font-light leading-none text-espresso/[0.045] lg:block"
        >
          <AnimatePresence mode="popLayout">
            <motion.span
              key={index}
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -80 }}
              transition={{ duration: 0.6 }}
              className="block"
            >
              0{index + 1}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* copy */}
        <div className="relative z-10 order-2 flex flex-1 flex-col justify-center px-5 pb-10 sm:px-8 lg:order-1 lg:pb-0 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <p className="mb-4 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-terracotta">
            <span className="h-px w-10 bg-terracotta/60" />
            Signature pours
          </p>
          <h2 className="hidden font-display text-2xl font-light text-espresso/60 lg:block">
            Four cups we're known for.
          </h2>

          {/* drink tabs */}
          <div role="tablist" aria-label="Signature drinks" className="mb-8 mt-6 flex gap-2 lg:mt-10">
            {drinks.map((d, i) => (
              <button
                key={d.name}
                role="tab"
                aria-selected={i === index}
                onClick={() => jumpTo(i)}
                className={`rounded-full px-4 py-2 font-body text-xs font-semibold transition-colors ${
                  i === index ? "bg-espresso text-cream" : "text-espresso/55 hover:text-espresso"
                }`}
              >
                0{i + 1}
              </button>
            ))}
          </div>

          <div className="relative min-h-[15rem] max-w-xl">
            <AnimatePresence mode="wait">
              <DrinkCopy key={index} i={index} />
            </AnimatePresence>
          </div>

          <Link
            to="/menu"
            className="group mt-6 inline-flex w-fit items-center gap-2 font-body text-sm font-semibold text-espresso"
          >
            <span className="border-b border-espresso/30 pb-0.5 transition-colors group-hover:border-terracotta group-hover:text-terracotta">
              See the full menu
            </span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 3D */}
        <div aria-hidden className="relative order-1 h-[45%] shrink-0 lg:order-2 lg:h-auto lg:w-[50%]">
          {webgl && near ? (
            <Suspense fallback={null}>
              <DrinksScene vessel={drinks[index].vessel} active={near} animate={!reduceMotion} />
            </Suspense>
          ) : null}
        </div>
      </div>
    </section>
  );
}
