import { Suspense, lazy, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

const HomePage = lazy(() => import("./pages/HomePage"));
const MenuPage = lazy(() => import("./pages/MenuPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

/** Branded loader: a cup that fills while the page chunk downloads. */
function LoadingCup() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#140b07]">
      <div className="flex flex-col items-center gap-5">
        <div className="relative h-14 w-12 overflow-hidden rounded-b-[1.4rem] border-2 border-caramel/70">
          <div className="loader-fill absolute inset-x-0 bottom-0 bg-caramel" />
        </div>
        <p className="font-body text-[10px] uppercase tracking-[0.32em] text-cream/50">Pouring…</p>
      </div>
    </div>
  );
}

/** Start each new page at the top (but keep in-page #anchor jumps working). */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

function App() {
  const location = useLocation();
  return (
    <Suspense fallback={<LoadingCup />}>
      <ScrollToTop />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}

export default App;
