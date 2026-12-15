import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { hasWebGL } from "@/lib/device";
import { HOURS, HOURS_ROWS as rows, SITE } from "@/data/site";

const VisitScene = lazy(() => import("./visit/VisitScene"));

function useOpenStatus() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  const day = now.getDay();
  const h = now.getHours() + now.getMinutes() / 60;
  const [open, close] = HOURS[day];
  const isOpen = h >= open && h < close;
  const fmt = (x: number) => `${((x + 11) % 12) + 1}${x < 12 ? "am" : "pm"}`;
  let detail: string;
  if (isOpen) detail = `until ${fmt(close)} today`;
  else if (h < open) detail = `opens ${fmt(open)} today`;
  else detail = `opens ${fmt(HOURS[(day + 1) % 7][0])} tomorrow`;
  return { isOpen, detail, day };
}

export default function HoursLocationSection() {
  const still = useReducedMotion() ?? false;
  const [webgl] = useState(hasWebGL);
  const stage = useRef<HTMLDivElement>(null);
  const near = useInView(stage, { margin: "20% 0px 20% 0px" });
  const { isOpen, detail, day } = useOpenStatus();

  return (
    <section data-nav="dark" className="hero-grain relative overflow-hidden bg-[#140b07] text-cream">
      <div className="mx-auto grid max-w-7xl items-center gap-4 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-2 lg:gap-12">
        <motion.div
          initial={still ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="relative z-10"
        >
          <p className="mb-4 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-caramel">
            <span className="h-px w-10 bg-caramel/70" />
            Visit us
          </p>
          <h2 className="font-display text-4xl font-light leading-[0.98] tracking-[-0.02em] sm:text-6xl">
            Find the <em className="text-caramel">orange awning.</em>
          </h2>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-cream/15 px-4 py-2 font-body text-sm">
            <span className="relative flex h-2.5 w-2.5">
              {isOpen && !still && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              )}
              <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${isOpen ? "bg-emerald-400" : "bg-cream/40"}`} />
            </span>
            <span className="font-semibold">{isOpen ? "Open now" : "Closed now"}</span>
            <span className="text-cream/55">· {detail}</span>
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div>
              <p className="mb-3 font-body text-[10px] uppercase tracking-[0.28em] text-cream/45">Address</p>
              <p className="flex gap-2 font-body text-base leading-relaxed text-cream/85">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-terracotta" />
                <span>
                  {SITE.address[0]}
                  <br />
                  {SITE.address[1]}
                </span>
              </p>
            </div>
            <div>
              <p className="mb-3 font-body text-[10px] uppercase tracking-[0.28em] text-cream/45">Hours</p>
              <dl className="space-y-2 font-body text-sm">
                {rows.map((r) => (
                  <div
                    key={r.label}
                    className={`flex justify-between gap-4 ${r.days.includes(day) ? "text-cream" : "text-cream/55"}`}
                  >
                    <dt>{r.label}</dt>
                    <dd className="tabular-nums">{r.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/contact"
              className="group inline-flex items-center gap-3 rounded-full bg-caramel py-3 pl-6 pr-3 font-body text-sm font-semibold text-espresso transition-colors hover:bg-cream"
            >
              Reserve a table
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-cream transition-transform duration-300 group-hover:-rotate-45">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center rounded-full border border-cream/25 px-6 py-[0.9rem] font-body text-sm font-semibold transition-colors hover:border-caramel hover:text-caramel"
            >
              Get directions
            </Link>
          </div>
        </motion.div>

        <div ref={stage} aria-hidden className="relative -mx-5 h-[22rem] sm:mx-0 sm:h-[30rem] lg:h-[36rem]">
          {webgl ? (
            near && (
              <Suspense fallback={null}>
                <VisitScene active={near} animate={!still} />
              </Suspense>
            )
          ) : (
            <img
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=900&q=80"
              alt=""
              className="h-full w-full rounded-3xl object-cover opacity-80"
            />
          )}
        </div>
      </div>
    </section>
  );
}
