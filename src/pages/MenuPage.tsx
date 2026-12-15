import { Suspense, forwardRef, lazy, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Leaf, Milk, Wheat, X } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import PageHeader, { words } from "@/components/common/PageHeader";
import { categories, menuItems, type MenuItem } from "@/data/menu";
import { hasWebGL } from "@/lib/device";

const DrinksScene = lazy(() => import("@/components/home/drinks/DrinksScene"));

const DIETARY: Record<string, { label: string; icon: JSX.Element }> = {
  vegan: { label: "Vegan", icon: <Leaf className="h-3.5 w-3.5" /> },
  vegetarian: { label: "Vegetarian", icon: <Leaf className="h-3.5 w-3.5" /> },
  "dairy-free": { label: "Dairy-free", icon: <Milk className="h-3.5 w-3.5" /> },
  "gluten-free": { label: "Gluten-free", icon: <Wheat className="h-3.5 w-3.5" /> },
};

function Tags({ item, dark }: { item: MenuItem; dark?: boolean }) {
  if (!item.dietary?.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {item.dietary.map((d) => (
        <span
          key={d}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-body text-[11px] font-medium ${
            dark ? "bg-cream/10 text-cream/80" : "bg-[#6f7d4a]/10 text-[#4f5a33]"
          }`}
        >
          {DIETARY[d]?.icon}
          {DIETARY[d]?.label ?? d}
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  A single menu row                                                  */
/* ------------------------------------------------------------------ */
const Row = forwardRef<HTMLLIElement, { item: MenuItem; onOpen: () => void }>(function Row({ item, onOpen }, ref) {
  return (
    <motion.li
      ref={ref}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        onClick={onOpen}
        className="group grid w-full grid-cols-[4.5rem_1fr] items-center gap-5 border-b border-espresso/10 py-6 text-left sm:grid-cols-[6rem_1fr_auto] sm:gap-7"
      >
        <div className="relative h-[4.5rem] w-[4.5rem] overflow-hidden rounded-2xl sm:h-24 sm:w-24">
          <img
            src={item.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-baseline gap-3">
            <h3 className="font-display text-2xl font-light tracking-[-0.01em] text-espresso transition-colors group-hover:text-terracotta sm:text-3xl">
              {item.name}
            </h3>
            {item.featured && (
              <span className="hidden rounded-full bg-terracotta/10 px-2 py-0.5 font-body text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta sm:inline">
                House favourite
              </span>
            )}
            <span aria-hidden className="mb-1.5 hidden flex-1 border-b border-dotted border-espresso/25 sm:block" />
            <span className="ml-auto font-display text-xl text-espresso sm:hidden">{item.price}</span>
          </div>
          <p className="mt-1.5 font-body text-sm text-warm-charcoal/80">{item.description}</p>
          <div className="mt-3">
            <Tags item={item} />
          </div>
        </div>
        <div className="hidden items-center gap-4 sm:flex">
          <span className="font-display text-2xl text-espresso">{item.price}</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 text-espresso transition-all group-hover:border-terracotta group-hover:bg-terracotta group-hover:text-cream">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </button>
    </motion.li>
  );
});

/* ------------------------------------------------------------------ */
/*  Detail panel                                                       */
/* ------------------------------------------------------------------ */
function Detail({ item, onClose }: { item: MenuItem | null; onClose: () => void }) {
  const still = useReducedMotion() ?? false;
  const [webgl] = useState(hasWebGL);
  return (
    <Dialog.Root open={!!item} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {item && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[90] bg-[#140b07]/60 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                className="fixed inset-y-0 right-0 z-[100] flex w-full max-w-lg flex-col overflow-y-auto bg-[#140b07] text-cream shadow-2xl focus:outline-none"
                initial={still ? { opacity: 0 } : { x: "100%" }}
                animate={still ? { opacity: 1 } : { x: 0 }}
                exit={still ? { opacity: 0 } : { x: "100%" }}
                transition={{ type: "tween", duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="relative h-[46vh] min-h-[18rem] shrink-0 bg-[radial-gradient(60%_60%_at_50%_55%,rgba(212,165,116,0.22),transparent_70%)]">
                  {item.vessel && webgl ? (
                    <Suspense fallback={null}>
                      <DrinksScene vessel={item.vessel} active animate={!still} />
                    </Suspense>
                  ) : (
                    <img src={item.image.replace("w=600", "w=1000")} alt={item.name} className="h-full w-full object-cover" />
                  )}
                  <Dialog.Close
                    className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#140b07]/70 text-cream backdrop-blur transition-colors hover:bg-caramel hover:text-espresso"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5" />
                  </Dialog.Close>
                </div>
                <div className="flex flex-1 flex-col p-7 sm:p-9">
                  <p className="mb-3 font-body text-[10px] uppercase tracking-[0.3em] text-caramel">
                    {categories.find((c) => c.id === item.category)?.name}
                  </p>
                  <div className="flex items-baseline justify-between gap-4">
                    <Dialog.Title className="font-display text-4xl font-light leading-tight tracking-[-0.02em]">
                      {item.name}
                    </Dialog.Title>
                    <span className="font-display text-2xl text-caramel">{item.price}</span>
                  </div>
                  <p className="mt-5 font-body text-base leading-relaxed text-cream/70">
                    {item.fullDescription ?? item.description}
                  </p>
                  <div className="mt-6">
                    <Tags item={item} dark />
                  </div>
                  {item.allergens?.length ? (
                    <p className="mt-6 border-t border-cream/10 pt-5 font-body text-xs text-cream/50">
                      <span className="uppercase tracking-[0.2em] text-cream/70">Contains: </span>
                      {item.allergens.join(", ")}
                    </p>
                  ) : null}
                  <div className="mt-auto pt-8">
                    <Link
                      to="/contact"
                      className="inline-flex w-full items-center justify-center rounded-full bg-caramel px-6 py-3.5 font-body text-sm font-semibold text-espresso transition-colors hover:bg-cream"
                    >
                      Reserve a table
                    </Link>
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/* ------------------------------------------------------------------ */
export default function MenuPage() {
  const [active, setActive] = useState("all");
  const [open, setOpen] = useState<MenuItem | null>(null);

  const groups = useMemo(() => {
    const cats = categories.filter((c) => c.id !== "all" && (active === "all" || c.id === active));
    return cats
      .map((c) => ({ ...c, items: menuItems.filter((m) => m.category === c.id) }))
      .filter((g) => g.items.length);
  }, [active]);

  return (
    <Layout>
      <PageHeader
        eyebrow="The menu"
        title={[words("Made here,"), words("*mostly* by hand.")]}
        intro="Coffee roasted on Tuesdays, pastries out of the oven by seven, and a short lunch list that changes with the season. Tap anything for the details."
      />

      <section data-nav="light" className="bg-[#f3ebdf] pb-28">
        {/* sticky category filter */}
        <div className="sticky top-20 z-30 border-b border-espresso/10 bg-[#f3ebdf]/90 backdrop-blur-md">
          <LayoutGroup>
            <div
              role="tablist"
              aria-label="Menu categories"
              className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-5 py-3 [scrollbar-width:none] sm:px-8"
            >
              {categories.map((c) => (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={active === c.id}
                  onClick={() => setActive(c.id)}
                  className={`relative shrink-0 rounded-full px-4 py-2 font-body text-sm font-semibold transition-colors ${
                    active === c.id ? "text-cream" : "text-espresso/60 hover:text-espresso"
                  }`}
                >
                  {active === c.id && (
                    <motion.span
                      layoutId="menu-pill"
                      className="absolute inset-0 rounded-full bg-espresso"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{c.name}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>

        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <AnimatePresence mode="popLayout">
            {groups.map((g) => (
              <motion.div
                key={g.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pt-16"
              >
                <div className="flex items-end justify-between border-b border-espresso/20 pb-4">
                  <h2 className="font-display text-4xl font-light italic text-espresso sm:text-5xl">{g.name}</h2>
                  <span className="font-body text-xs uppercase tracking-[0.24em] text-espresso/45">
                    {g.items.length} items
                  </span>
                </div>
                <ul>
                  <AnimatePresence mode="popLayout">
                    {g.items.map((item) => (
                      <Row key={item.id} item={item} onOpen={() => setOpen(item)} />
                    ))}
                  </AnimatePresence>
                </ul>
              </motion.div>
            ))}
          </AnimatePresence>

          <p className="mt-12 font-body text-xs text-espresso/50">
            Prices include taxes. Tell us about allergies when you order — our kitchen handles nuts, gluten and dairy.
          </p>
        </div>
      </section>

      <Detail item={open} onClose={() => setOpen(null)} />
    </Layout>
  );
}
