import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { NAV_LINKS } from "@/data/site";

/** Shown for any address the site doesn't have. */
export default function NotFoundPage() {
  const still = useReducedMotion() ?? false;
  const { pathname } = useLocation();

  useEffect(() => {
    const prev = document.title;
    document.title = "Page not found — Aroma Haven";
    // keep search engines from indexing the empty route
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => {
      document.title = prev;
      meta.remove();
    };
  }, []);

  return (
    <Layout>
      <section
        data-nav="dark"
        className="hero-grain relative flex min-h-[100svh] items-center overflow-hidden bg-[#140b07] text-cream"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(50% 55% at 70% 50%, rgba(212,165,116,0.16), transparent 70%)" }}
        />

        {/* an empty cup: steam rising from nothing */}
        <div aria-hidden className="pointer-events-none absolute right-[6%] top-1/2 hidden -translate-y-1/2 lg:block">
          <svg width="340" height="340" viewBox="0 0 200 200" fill="none">
            {[70, 100, 130].map((x, i) => (
              <motion.path
                key={x}
                d={`M${x} 92c-8-10 8-18 0-28s8-18 0-28`}
                stroke="#faf7f2"
                strokeOpacity="0.35"
                strokeWidth="3"
                strokeLinecap="round"
                initial={still ? false : { pathLength: 0, opacity: 0 }}
                animate={still ? undefined : { pathLength: [0, 1, 1], opacity: [0, 0.9, 0], y: [6, 0, -10] }}
                transition={{ duration: 3.2, repeat: Infinity, delay: i * 0.6, ease: "easeInOut" }}
              />
            ))}
            <path d="M40 104h120v18a60 60 0 0 1-120 0z" fill="#f4ece1" />
            <path d="M40 104h120" stroke="#d4a574" strokeWidth="2" />
            <path d="M160 116h8a16 16 0 0 1 0 32h-12" stroke="#f4ece1" strokeWidth="9" strokeLinecap="round" />
            <ellipse cx="100" cy="186" rx="78" ry="8" fill="#000" fillOpacity="0.35" />
          </svg>
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-5 pt-20 sm:px-8">
          <motion.div
            initial={still ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <p className="mb-6 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-caramel">
              <span className="h-px w-10 bg-caramel/70" />
              Error 404
            </p>
            <h1 className="font-display text-[3.4rem] font-light leading-[0.92] tracking-[-0.03em] sm:text-7xl lg:text-[6.2rem]">
              This cup is <em className="text-caramel">empty.</em>
            </h1>
            <p className="mt-7 max-w-md font-body text-base leading-relaxed text-cream/65 sm:text-lg">
              We couldn't find{" "}
              <code className="break-all rounded bg-cream/10 px-1.5 py-0.5 font-body text-sm text-cream/85">{pathname}</code>.
              It may have moved, or the link has a typo.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/"
                className="group inline-flex items-center gap-3 rounded-full bg-caramel py-3 pl-6 pr-3 font-body text-sm font-semibold text-espresso transition-colors hover:bg-cream"
              >
                Back to the home page
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-cream transition-transform duration-300 group-hover:-rotate-45">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </div>

            <nav aria-label="Popular pages" className="mt-12 border-t border-cream/10 pt-6">
              <p className="mb-3 font-body text-[10px] uppercase tracking-[0.28em] text-cream/45">Or try</p>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 font-body text-sm">
                {NAV_LINKS.filter((l) => l.path !== "/").map((l) => (
                  <li key={l.path}>
                    <Link to={l.path} className="text-cream/75 underline-offset-4 transition-colors hover:text-caramel hover:underline">
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
