import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

function RouteFallback() {
  return <div className="grid min-h-[55vh] place-items-center bg-[#0b0b0c] text-[10px] font-bold uppercase tracking-[.2em] text-white/45">Loading the next frame…</div>;
}

export function Layout() {
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  const isImmersiveHome = location.pathname === '/';

  return (
    <div className={isImmersiveHome ? 'fvx-public-shell fvx-home-shell relative min-h-screen' : 'fvx-public-shell relative flex min-h-screen flex-col'}>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-[#ff6347] focus:px-4 focus:py-3 focus:text-black">Skip to content</a>
      <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0 z-30" />
      {!isImmersiveHome && <Navbar />}
      <main id="main-content" className="min-w-0 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            <Suspense fallback={<RouteFallback />}><Outlet /></Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      {!isImmersiveHome && <Footer />}
    </div>
  );
}
