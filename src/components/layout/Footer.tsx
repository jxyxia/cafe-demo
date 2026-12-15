import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Coffee } from "lucide-react";
import { HOURS_ROWS, NAV_LINKS, SITE } from "@/data/site";

function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setState("error");
    // Demo site: no mailing-list backend, so just confirm in the UI.
    setState("done");
  };

  return (
    <div className="max-w-md">
      <p className="mb-2 font-body text-[10px] uppercase tracking-[0.28em] text-cream/45">The Tuesday letter</p>
      <p className="mb-5 font-body text-sm leading-relaxed text-cream/65">
        What's on the roaster this week, new pastries, and the odd event. One email, every Tuesday.
      </p>
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.p
            key="done"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 font-body text-sm text-caramel"
          >
            <Check className="h-4 w-4" /> You're on the list — see you Tuesday.
          </motion.p>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -8 }}>
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <div
              className={`flex items-center rounded-full border bg-cream/[0.04] p-1 pl-5 transition-colors focus-within:border-caramel ${
                state === "error" ? "border-terracotta" : "border-cream/15"
              }`}
            >
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (state === "error") setState("idle");
                }}
                placeholder="you@example.com"
                aria-invalid={state === "error"}
                aria-describedby={state === "error" ? "newsletter-error" : undefined}
                className="min-w-0 flex-1 bg-transparent font-body text-sm text-cream placeholder:text-cream/35 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-caramel text-espresso transition-colors hover:bg-cream"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {state === "error" && (
              <p id="newsletter-error" className="mt-2 pl-5 font-body text-xs text-terracotta">
                That email doesn't look right.
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Footer() {
  return (
    <footer data-nav="dark" className="hero-grain relative overflow-hidden bg-[#0f0805] text-cream">
      <div className="mx-auto max-w-7xl px-5 pt-24 sm:px-8 md:pt-32">
        {/* sign-off */}
        <div className="flex flex-col gap-10 border-b border-cream/10 pb-16 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="font-display text-[3.2rem] font-light leading-[0.9] tracking-[-0.03em] sm:text-8xl lg:text-[8.5rem]">
            Come say <em className="text-caramel">hi.</em>
          </h2>
          <Newsletter />
        </div>

        {/* columns */}
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="mb-5 flex items-center gap-2">
              <Coffee className="h-7 w-7 text-caramel" />
              <span className="font-display text-2xl font-semibold">{SITE.name}</span>
            </Link>
            <p className="max-w-xs font-body text-sm leading-relaxed text-cream/55">
              A small-batch café and roastery. Beans we roast ourselves, pastries baked at dawn, and a room built for lingering.
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="mb-5 font-body text-[10px] uppercase tracking-[0.28em] text-cream/45">Explore</p>
            <ul className="space-y-3 font-body text-sm">
              {NAV_LINKS.map((l) => (
                <li key={l.path}>
                  <Link to={l.path} className="text-cream/75 transition-colors hover:text-caramel">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="mb-5 font-body text-[10px] uppercase tracking-[0.28em] text-cream/45">Hours</p>
            <dl className="space-y-3 font-body text-sm">
              {HOURS_ROWS.map((r) => (
                <div key={r.label}>
                  <dt className="text-cream">{r.label}</dt>
                  <dd className="text-cream/55">{r.hours}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <p className="mb-5 font-body text-[10px] uppercase tracking-[0.28em] text-cream/45">Find us</p>
            <address className="space-y-3 font-body text-sm not-italic">
              <p className="text-cream/75">
                {SITE.address[0]}
                <br />
                {SITE.address[1]}
              </p>
              <p>
                <a href={SITE.phone.href} className="text-cream/75 transition-colors hover:text-caramel">
                  {SITE.phone.display}
                </a>
              </p>
              <p>
                <a href={`mailto:${SITE.email}`} className="text-cream/75 transition-colors hover:text-caramel">
                  {SITE.email}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-cream/10 py-6 font-body text-xs text-cream/40 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <a href="#top" className="transition-colors hover:text-caramel">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
