import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, LockKeyhole, Menu, X } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location.pathname]);

  return (
    <header className="fvx-site-header">
      <div className="fvx-site-header-inner">
        <Link to="/" className="fvx-site-brand" aria-label="FRAMVIX Studio home">
          <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" />
        </Link>
        <nav className="fvx-site-nav" aria-label="Primary navigation">
          {siteConfig.navigation.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="fvx-site-actions">
          <Link to="/portal/login" className="fvx-client-link"><LockKeyhole className="mr-2 inline h-3.5 w-3.5" />Client access</Link>
          <Link to="/contact" className="fvx-button-primary !min-h-[44px] !px-4">Book your date <ArrowUpRight className="h-3.5 w-3.5" /></Link>
        </div>
        <button
          type="button"
          className="fvx-nav-toggle"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="fvx-mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            id="fvx-mobile-nav"
            className="fvx-mobile-nav"
            aria-label="Mobile navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {siteConfig.navigation.map((item, index) => (
              <NavLink key={item.path} to={item.path} end={item.path === '/'} onClick={() => setOpen(false)}>
                <span>{item.label}</span><small>0{index + 1}</small>
              </NavLink>
            ))}
            <Link to="/portal/login" onClick={() => setOpen(false)} className="fvx-mobile-client-link mt-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.15em]">
              <LockKeyhole className="h-4 w-4" /> Client gallery access
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
