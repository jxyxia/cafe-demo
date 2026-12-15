import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const shots = [
  { src: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=700&q=80", caption: "Morning pour-over", tall: true },
  { src: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=900&q=80", caption: "The front room" },
  { src: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80", caption: "Flat white, 7:40am", tall: true },
  { src: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900&q=80", caption: "Out of the oven" },
  { src: "https://images.unsplash.com/photo-1497636577773-f1231844b336?w=700&q=80", caption: "Window seats", tall: true },
  { src: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=900&q=80", caption: "Tuesday roast" },
];

/** A drag-to-explore strip that also drifts sideways as the page scrolls. */
export default function InstagramSection() {
  const still = useReducedMotion() ?? false;
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["6%", "-14%"]);

  return (
    <section ref={section} data-nav="light" className="overflow-hidden bg-[#f3ebdf] py-24 md:py-32">
      <div className="mx-auto mb-12 flex max-w-7xl flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-4 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-terracotta">
            <span className="h-px w-10 bg-terracotta/60" />
            Inside the haven
          </p>
          <h2 className="font-display text-4xl font-light leading-[0.98] tracking-[-0.02em] text-espresso sm:text-6xl">
            A room built for <em className="text-terracotta">lingering.</em>
          </h2>
        </div>
        <Link
          to="/gallery"
          className="group inline-flex w-fit items-center gap-2 font-body text-sm font-semibold text-espresso"
        >
          <span className="border-b border-espresso/30 pb-0.5 transition-colors group-hover:border-terracotta group-hover:text-terracotta">
            Open the gallery
          </span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div ref={track} className="cursor-grab active:cursor-grabbing">
        <motion.div style={{ x: drift }}>
          <motion.div
            drag="x"
            dragConstraints={track}
            dragElastic={0.08}
            className="flex w-max items-end gap-5 px-5 sm:px-8"
          >
            {shots.map((s, i) => (
              <motion.figure
                key={s.src}
                initial={still ? false : { opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.7, delay: i * 0.06 }}
                className="group shrink-0"
              >
                <div
                  className={`overflow-hidden rounded-2xl ${
                    s.tall ? "h-[22rem] w-[16rem] sm:h-[28rem] sm:w-[20rem]" : "h-[16rem] w-[22rem] sm:h-[20rem] sm:w-[28rem]"
                  }`}
                >
                  <img
                    src={s.src}
                    alt={s.caption}
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <figcaption className="mt-3 flex items-center gap-2 font-body text-xs uppercase tracking-[0.2em] text-espresso/55">
                  <span className="tabular-nums text-terracotta">0{i + 1}</span>
                  {s.caption}
                </figcaption>
              </motion.figure>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
