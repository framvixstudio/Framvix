import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Instagram, Menu, X } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          className={`mx-auto flex max-w-[1440px] items-center justify-between rounded-full border px-4 py-3 transition-all duration-500 sm:px-6 ${
            scrolled
              ? 'fvx-glass border-white/[0.12] shadow-[0_14px_50px_rgba(0,0,0,0.32)]'
              : 'border-white/[0.08] bg-[#0b0b0e]/55 backdrop-blur-md'
          }`}
        >
          <Link to="/" className="flex shrink-0 items-center" aria-label="FRAMVIX Studio home">
            <img
              src={siteConfig.assets.logoHorizontal}
              alt="FRAMVIX Studio"
              className="h-7 w-auto object-contain sm:h-8"
            />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 rounded-full border border-white/[0.06] bg-black/20 p-1 lg:flex">
            {siteConfig.navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-wide transition-all ${
                    isActive
                      ? 'bg-white/[0.1] text-[#f4d4b0] shadow-inner shadow-white/[0.04]'
                      : 'text-white/65 hover:bg-white/[0.055] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <a
              href="https://lens.framvix.in/client"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-[11px] font-semibold text-white/70 transition-colors hover:text-white"
            >
              Client Gallery <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link to="/contact" className="fvx-button-primary !min-h-0 !px-4 !py-2.5 !text-[10px]">
              Book Your Date
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.045] text-white transition-colors hover:border-[#d6a36d]/50 hover:bg-white/[0.08] lg:hidden"
          >
            <Menu className="h-4.5 w-4.5" strokeWidth={1.7} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#09090c]/[0.98] px-5 py-5 backdrop-blur-2xl sm:px-9"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <Link to="/" onClick={() => setMobileOpen(false)} aria-label="FRAMVIX Studio home">
                <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" className="h-8 w-auto" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile menu links" className="my-auto flex flex-col gap-1 py-8">
              {siteConfig.navigation.map((item, index) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center justify-between rounded-2xl px-4 py-3 transition-colors ${
                      isActive ? 'bg-white/[0.07] text-[#edc08d]' : 'text-white/85 hover:bg-white/[0.04]'
                    }`
                  }
                >
                  <span className="font-serif text-3xl font-light sm:text-4xl">{item.label}</span>
                  <span className="text-[10px] tracking-[0.2em] text-white/35">0{index + 1}</span>
                </NavLink>
              ))}
            </nav>

            <div className="space-y-4 border-t border-white/10 pt-5">
              <a
                href="https://lens.framvix.in/client"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="fvx-button-secondary w-full"
              >
                <ExternalLink className="h-4 w-4" />
                Open Client Gallery
              </a>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="fvx-button-primary w-full"
              >
                Let's create something
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <div className="flex items-center justify-between text-xs text-white/45">
                <span>{siteConfig.locationShort}</span>
                <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">
                  <Instagram className="h-3.5 w-3.5" />
                  {siteConfig.instagramHandle}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
