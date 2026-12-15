import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface PageHeaderProps {
  eyebrow: string;
  /** Each inner array is one line; words with accent: true are set in caramel italic. */
  title: { text: string; accent?: boolean }[][];
  intro?: ReactNode;
  aside?: ReactNode;
}

/** Dark editorial header used at the top of every inner page. */
export default function PageHeader({ eyebrow, title, intro, aside }: PageHeaderProps) {
  const still = useReducedMotion() ?? false;
  let n = 0;
  return (
    <header data-nav="dark" className="hero-grain relative overflow-hidden bg-[#140b07] text-cream">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 70% at 85% 30%, rgba(212,165,116,0.16), transparent 70%), radial-gradient(40% 50% at 0% 100%, rgba(200,90,62,0.12), transparent 70%)",
        }}
      />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-10 px-5 pb-16 pt-36 sm:px-8 md:pb-24 md:pt-44 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <motion.p
            initial={still ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-6 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-caramel"
          >
            <span className="h-px w-10 bg-caramel/70" />
            {eyebrow}
          </motion.p>
          <h1 className="font-display text-[3.2rem] font-light leading-[0.92] tracking-[-0.03em] sm:text-7xl lg:text-[6.2rem]">
            {title.map((line, li) => (
              <span key={li} className="block">
                {line.map((w) => {
                  const i = n++;
                  return (
                    <span
                      key={w.text + i}
                      className="-ml-[0.08em] mr-[0.14em] inline-block overflow-hidden pb-[0.08em] pl-[0.08em] pr-[0.08em] align-bottom"
                    >
                      <motion.span
                        className={`inline-block ${w.accent ? "italic text-caramel" : ""}`}
                        initial={still ? false : { y: "110%", rotate: 4 }}
                        animate={{ y: "0%", rotate: 0 }}
                        transition={{ duration: 0.9, delay: 0.2 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {w.text}
                      </motion.span>
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>
          {intro && (
            <motion.div
              initial={still ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.7 }}
              className="mt-7 max-w-xl font-body text-base leading-relaxed text-cream/65 sm:text-lg"
            >
              {intro}
            </motion.div>
          )}
        </div>
        {aside && (
          <motion.div
            initial={still ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            {aside}
          </motion.div>
        )}
      </div>
    </header>
  );
}

/** Helper: turn "Our *story*, so far" into PageHeader title words (asterisks mark accents). */
export function words(line: string) {
  return line.split(" ").map((w) => {
    const accent = w.startsWith("*");
    return { text: w.replace(/\*/g, ""), accent };
  });
}
