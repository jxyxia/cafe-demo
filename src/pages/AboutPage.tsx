import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Layout from "@/components/layout/Layout";
import PageHeader, { words } from "@/components/common/PageHeader";

const milestones = [
  {
    year: "2017",
    title: "A roaster in the garage",
    text: "Maria starts roasting half-kilo batches on a borrowed machine, testing beans from her family's farm in Huila on anyone who'll drink them.",
  },
  {
    year: "2019",
    title: "Doors open on Brew Street",
    text: "Eight tables, one espresso machine and a pastry case. The almond croissant sells out by ten on day one.",
  },
  {
    year: "2021",
    title: "Our own drum roaster",
    text: "A 12-kilo roaster moves into the back room. Tuesdays become roast day — the whole street smells of it.",
  },
  {
    year: "2023",
    title: "Direct trade, three origins",
    text: "We start buying straight from farms in Ethiopia, Colombia and Sumatra, paying above Fairtrade minimums.",
  },
  {
    year: "Today",
    title: "Still pouring by hand",
    text: "A bean subscription, a kitchen led by James, and the same rule as day one: no cup leaves the bar unless we'd drink it.",
  },
];

const values = [
  { title: "Quality first", text: "We taste every roast before it reaches the grinder, and pull shots we'd be proud to drink." },
  { title: "Community focus", text: "More than a café — a gathering place for neighbours, students and the regulars who know our names." },
  { title: "Sustainability", text: "Compostable cups, local produce and a roaster we keep tuned so it burns as little as possible." },
  { title: "Everyone welcome", text: "Laptops, prams, first dates, long chats. Pull up a chair — nobody gets rushed out." },
];

const team = [
  {
    name: "Maria Santos",
    role: "Founder & head roaster",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&q=80",
    bio: "Third-generation coffee grower from Colombia who brought her family's passion to our cups.",
  },
  {
    name: "James Chen",
    role: "Head chef",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
    bio: "Culinary-school trained, happiest at the market at dawn choosing what goes on the lunch board.",
  },
  {
    name: "Emma Wilson",
    role: "Head barista",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=600&q=80",
    bio: "Award-winning barista and latte-art obsessive who'll happily talk you through a pour-over.",
  },
];

const commitments = [
  ["100%", "compostable cups, lids and straws"],
  ["3", "farms we buy from directly"],
  ["50 km", "radius for our produce"],
  ["0", "single-use plastic behind the bar"],
];

function Eyebrow({ children, dark }: { children: string; dark?: boolean }) {
  return (
    <p
      className={`mb-4 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] ${
        dark ? "text-caramel" : "text-terracotta"
      }`}
    >
      <span className={`h-px w-10 ${dark ? "bg-caramel/70" : "bg-terracotta/60"}`} />
      {children}
    </p>
  );
}

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const still = useReducedMotion() ?? false;
  return (
    <motion.div
      initial={still ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <ol ref={ref} className="relative mx-auto max-w-4xl">
      {/* the line, filling as you scroll */}
      <span aria-hidden className="absolute bottom-0 left-[1.1rem] top-0 w-px bg-espresso/15 md:left-1/2" />
      <motion.span
        aria-hidden
        style={{ height: fill }}
        className="absolute left-[1.1rem] top-0 w-px bg-terracotta md:left-1/2"
      />
      {milestones.map((m, i) => {
        const right = i % 2 === 1;
        return (
          <li key={m.year} className="relative grid pb-16 pl-12 last:pb-0 md:grid-cols-2 md:gap-16 md:pl-0">
            <span
              aria-hidden
              className="absolute left-[1.1rem] top-2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-terracotta bg-[#f3ebdf] md:left-1/2"
            />
            <Reveal className={right ? "md:col-start-2" : "md:text-right"}>
              <p className="font-display text-5xl font-light text-terracotta">{m.year}</p>
              <h3 className="mt-2 font-display text-2xl text-espresso">{m.title}</h3>
              <p className={`mt-2 max-w-sm font-body text-sm leading-relaxed text-warm-charcoal/80 ${right ? "" : "md:ml-auto"}`}>
                {m.text}
              </p>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}

function ParallaxImage({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["-8%", "8%"]);
  return (
    <div ref={ref} className="relative h-[26rem] overflow-hidden rounded-3xl sm:h-[34rem]">
      <motion.img style={{ y, scale: 1.18 }} src={src} alt={alt} className="h-full w-full object-cover" />
    </div>
  );
}

export default function AboutPage() {
  return (
    <Layout>
      <PageHeader
        eyebrow="About us"
        title={[words("Our *story,*"), words("so far.")]}
        intro="A garage roaster that grew into a neighbourhood café — still run by the people who started it."
      />

      {/* intro */}
      <section data-nav="light" className="bg-[#f3ebdf] py-24 md:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Where it started</Eyebrow>
            <p className="font-display text-3xl font-light leading-snug text-espresso sm:text-4xl">
              “I grew up between coffee trees. I wanted a place where people could taste what my grandfather tasted —
              <em className="text-terracotta"> fresh, honest, and roasted with care.</em>”
            </p>
            <p className="mt-6 font-body text-sm uppercase tracking-[0.2em] text-espresso/55">Maria Santos, founder</p>
          </Reveal>
          <ParallaxImage
            src="https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?w=1200&q=80"
            alt="The café's seating area in warm afternoon light"
          />
        </div>
      </section>

      {/* timeline */}
      <section data-nav="light" className="bg-[#f3ebdf] pb-24 md:pb-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-16 text-center">
            <Eyebrow>Milestones</Eyebrow>
            <h2 className="font-display text-4xl font-light tracking-[-0.02em] text-espresso sm:text-6xl">
              Nine years, <em className="text-terracotta">one bean at a time.</em>
            </h2>
          </div>
          <Timeline />
        </div>
      </section>

      {/* values */}
      <section data-nav="dark" className="hero-grain relative bg-[#140b07] py-24 text-cream md:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="mb-14 max-w-2xl">
            <Eyebrow dark>What we believe</Eyebrow>
            <h2 className="font-display text-4xl font-light tracking-[-0.02em] sm:text-6xl">
              Four rules we <em className="text-caramel">don't bend.</em>
            </h2>
          </Reveal>
          <div className="grid gap-px overflow-hidden rounded-3xl border border-cream/10 bg-cream/10 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.08} className="h-full">
                <div className="group h-full bg-[#140b07] p-8 transition-colors hover:bg-[#1d110b]">
                  <span className="font-display text-5xl font-light text-caramel/40 transition-colors group-hover:text-caramel">
                    0{i + 1}
                  </span>
                  <h3 className="mt-8 font-display text-2xl">{v.title}</h3>
                  <p className="mt-3 font-body text-sm leading-relaxed text-cream/60">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* team */}
      <section data-nav="light" className="bg-[#f3ebdf] py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="mb-14 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow>The people</Eyebrow>
              <h2 className="font-display text-4xl font-light tracking-[-0.02em] text-espresso sm:text-6xl">
                Behind the <em className="text-terracotta">bar.</em>
              </h2>
            </div>
          </Reveal>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.1}>
                <figure className="group">
                  <div className="overflow-hidden rounded-3xl">
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover grayscale transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
                    />
                  </div>
                  <figcaption className="mt-5">
                    <p className="font-body text-[10px] uppercase tracking-[0.28em] text-terracotta">{p.role}</p>
                    <p className="mt-1 font-display text-3xl font-light text-espresso">{p.name}</p>
                    <p className="mt-2 font-body text-sm leading-relaxed text-warm-charcoal/80">{p.bio}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* sustainability */}
      <section data-nav="dark" className="hero-grain relative bg-[#140b07] py-24 text-cream md:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <Eyebrow dark>Sustainability</Eyebrow>
            <h2 className="font-display text-4xl font-light tracking-[-0.02em] sm:text-5xl">
              Good coffee shouldn't cost the <em className="text-caramel">earth.</em>
            </h2>
            <Link
              to="/contact"
              className="group mt-10 inline-flex items-center gap-3 rounded-full bg-caramel py-3 pl-6 pr-3 font-body text-sm font-semibold text-espresso transition-colors hover:bg-cream"
            >
              Come and see for yourself
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-cream transition-transform duration-300 group-hover:-rotate-45">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </Reveal>
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {commitments.map(([n, label], i) => (
              <Reveal key={label} delay={i * 0.08}>
                <div className="border-t border-cream/15 py-7">
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-display text-6xl font-light text-cream">{n}</dd>
                  <dd className="mt-2 font-body text-sm text-cream/55">{label}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>
    </Layout>
  );
}
