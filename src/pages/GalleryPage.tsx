import { useCallback, useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Layout from "@/components/layout/Layout";
import PageHeader, { words } from "@/components/common/PageHeader";
import { galleryCategories, photos, type Photo } from "@/data/gallery";

const thumb = (src: string) => src.replace("w=1200", "w=700");

/* ------------------------------------------------------------------ */
/*  Full-screen viewer                                                 */
/* ------------------------------------------------------------------ */
function Viewer({
  list,
  index,
  onIndex,
  onClose,
}: {
  list: Photo[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const still = useReducedMotion() ?? false;
  const [dir, setDir] = useState(0);
  const open = index !== null;

  const go = useCallback(
    (d: number) => {
      if (index === null) return;
      setDir(d);
      onIndex((index + d + list.length) % list.length);
    },
    [index, list.length, onIndex],
  );

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, go]);

  const photo = index !== null ? list[index] : null;

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {photo && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[90] bg-[#0b0604]/95"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                className="fixed inset-0 z-[100] flex flex-col text-cream focus:outline-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-center justify-between px-5 py-5 sm:px-8">
                  <p className="font-body text-xs uppercase tracking-[0.28em] text-cream/55">
                    <span className="tabular-nums text-caramel">
                      {String(index! + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
                    </span>
                  </p>
                  <Dialog.Close
                    aria-label="Close"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/15 transition-colors hover:border-caramel hover:text-caramel"
                  >
                    <X className="h-5 w-5" />
                  </Dialog.Close>
                </div>

                <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 sm:px-20">
                  <AnimatePresence initial={false} custom={dir} mode="popLayout">
                    <motion.img
                      key={photo.src}
                      src={photo.src}
                      alt={photo.alt}
                      custom={dir}
                      initial={still ? { opacity: 0 } : { opacity: 0, x: dir * 120 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={still ? { opacity: 0 } : { opacity: 0, x: dir * -120 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.6}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -80) go(1);
                        else if (info.offset.x > 80) go(-1);
                      }}
                      draggable={false}
                      className="max-h-[72vh] max-w-full cursor-grab rounded-2xl object-contain active:cursor-grabbing"
                    />
                  </AnimatePresence>
                  <button
                    onClick={() => go(-1)}
                    aria-label="Previous photo"
                    className="absolute left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream/15 transition-colors hover:border-caramel hover:text-caramel sm:flex"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => go(1)}
                    aria-label="Next photo"
                    className="absolute right-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream/15 transition-colors hover:border-caramel hover:text-caramel sm:flex"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>

                <div className="px-5 py-6 text-center sm:px-8">
                  <Dialog.Title className="font-display text-2xl font-light">{photo.alt}</Dialog.Title>
                  <p className="mt-1 font-body text-xs uppercase tracking-[0.24em] text-cream/45">
                    {galleryCategories.find((c) => c.id === photo.category)?.name} · swipe or use ← →
                  </p>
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
export default function GalleryPage() {
  const [active, setActive] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const list = useMemo(() => (active === "all" ? photos : photos.filter((p) => p.category === active)), [active]);

  return (
    <Layout>
      <PageHeader
        eyebrow="Gallery"
        title={[words("Small *moments,*"), words("good light.")]}
        intro="The room, the cups and the people who fill them. Tap any photo to see it full screen."
      />

      <section data-nav="light" className="bg-[#f3ebdf] pb-28">
        <div className="sticky top-20 z-30 border-b border-espresso/10 bg-[#f3ebdf]/90 backdrop-blur-md">
          <LayoutGroup>
            <div
              role="tablist"
              aria-label="Photo categories"
              className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 py-3 [scrollbar-width:none] sm:px-8"
            >
              {galleryCategories.map((c) => (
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
                      layoutId="gallery-pill"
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

        <motion.div layout className="mx-auto max-w-7xl columns-2 gap-4 px-5 pt-12 sm:px-8 md:columns-3 md:gap-5 lg:columns-4">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.button
                key={p.src}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4 }}
                onClick={() => setOpen(i)}
                className="group relative mb-4 block w-full overflow-hidden rounded-2xl md:mb-5"
                aria-label={`View photo: ${p.alt}`}
              >
                <img
                  src={thumb(p.src)}
                  alt={p.alt}
                  loading="lazy"
                  className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                    i % 5 === 0 ? "aspect-[3/4]" : i % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]"
                  }`}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#140b07]/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-4 text-left opacity-0 transition-all duration-500 group-hover:opacity-100">
                  <span className="font-display text-lg text-cream">{p.alt}</span>
                  <span className="rounded-full bg-cream/90 px-3 py-1 font-body text-[10px] font-bold uppercase tracking-[0.2em] text-espresso">
                    View
                  </span>
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      <Viewer list={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </Layout>
  );
}
