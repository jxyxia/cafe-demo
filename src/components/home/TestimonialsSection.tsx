import { motion, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";

type Review = { name: string; since: string; quote: string; order: string };

const reviews: Review[] = [
  {
    name: "Sarah Mitchell",
    since: "Regular since 2021",
    quote: "My home away from home. The flat white is the most consistent in the city and nobody rushes you out.",
    order: "Flat white",
  },
  {
    name: "Kabir Shah",
    since: "Remote worker",
    quote: "I've tried every café in the district. The attention to detail here is on another level — the espresso is genuinely art.",
    order: "Signature espresso",
  },
  {
    name: "Emma Rodriguez",
    since: "Weekend brunch",
    quote: "The almond croissant is still warm at 9am. Staff remember your name by the second visit.",
    order: "Almond croissant",
  },
  {
    name: "Michael Thompson",
    since: "Neighbour",
    quote: "Every detail is considered, from the cups to the playlist. A proper gem in the neighbourhood.",
    order: "Cold brew",
  },
  {
    name: "Priya Nair",
    since: "Matcha convert",
    quote: "Finally a matcha that isn't a sugar bomb. Whisked to order, and you can taste the difference.",
    order: "Ceremonial matcha",
  },
  {
    name: "Arjun Mehta",
    since: "Bean subscriber",
    quote: "I buy their Tuesday roast every week. Bright, fresh, and they'll tell you exactly how to brew it.",
    order: "Ethiopia beans",
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);
}

function Card({ r }: { r: Review }) {
  return (
    <figure className="flex w-[19rem] shrink-0 flex-col justify-between rounded-3xl border border-cream/10 bg-cream/[0.04] p-7 sm:w-[24rem]">
      <div>
        <div className="mb-5 flex gap-1" aria-label="5 out of 5 stars">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-caramel text-caramel" />
          ))}
        </div>
        <blockquote className="font-display text-xl font-light leading-snug text-cream sm:text-[1.35rem]">
          “{r.quote}”
        </blockquote>
      </div>
      <figcaption className="mt-8 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-caramel/15 font-body text-xs font-bold text-caramel">
          {initials(r.name)}
        </span>
        <span className="font-body text-sm">
          <span className="block font-semibold text-cream">{r.name}</span>
          <span className="block text-cream/45">
            {r.since} · orders the {r.order.toLowerCase()}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

function Row({ items, reverse, still }: { items: Review[]; reverse?: boolean; still: boolean }) {
  return (
    <div className="review-row group flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div
        className={`flex w-max gap-5 pr-5 ${still ? "" : reverse ? "review-marquee-rev" : "review-marquee"} group-hover:[animation-play-state:paused]`}
      >
        {[...items, ...items].map((r, i) => (
          <div key={i} aria-hidden={i >= items.length}>
            <Card r={r} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const still = useReducedMotion() ?? false;
  return (
    <section data-nav="dark" className="hero-grain relative overflow-hidden bg-[#140b07] py-24 text-cream md:py-32">
      <div className="mx-auto mb-14 flex max-w-7xl flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <motion.div
          initial={still ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
        >
          <p className="mb-4 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-caramel">
            <span className="h-px w-10 bg-caramel/70" />
            From the regulars
          </p>
          <h2 className="font-display text-4xl font-light leading-[0.98] tracking-[-0.02em] sm:text-6xl">
            People come for the coffee.
            <br />
            <em className="text-caramel">They stay for the room.</em>
          </h2>
        </motion.div>
        <p className="max-w-xs font-body text-sm leading-relaxed text-cream/55">
          A few words from the people who keep our corner busy. Hover a card to pause.
        </p>
      </div>
      <div className="flex flex-col gap-5">
        <Row items={reviews.slice(0, 3)} still={still} />
        <Row items={reviews.slice(3)} reverse still={still} />
      </div>
    </section>
  );
}
