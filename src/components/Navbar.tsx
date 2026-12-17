import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { siteConfig } from '@/data/siteConfig';
import './Navbar.css';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinks = siteConfig.navigation.filter((item) => item.path !== '/');

  return (
    <header className="fvx-site-header">
      <div className="fvx-nav-shell">
        <Link to="/" className="fvx-nav-brand" aria-label="FRAMVIX Studio home">
          <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" />
        </Link>

        <nav aria-label="Primary navigation" className="fvx-nav-desktop">
          {navLinks.map((item) => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => isActive ? 'is-active' : ''}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="fvx-nav-actions">
          <Link to="/portal/login" className="fvx-nav-client">CLIENT ACCESS</Link>
          <Link to="/contact" className="fvx-nav-book">LET'S TALK <span>↗</span></Link>
          <button type="button" className="fvx-nav-menu" onClick={() => setMobileOpen((value) => !value)} aria-expanded={mobileOpen} aria-controls="fvx-mobile-navigation">
            {mobileOpen ? 'CLOSE' : 'MENU'} <i className={mobileOpen ? 'is-open' : ''} />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            id="fvx-mobile-navigation"
            aria-label="Mobile navigation"
            className="fvx-nav-mobile-panel"
            initial={reduceMotion ? false : { opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {siteConfig.navigation.map((item, index) => (
              <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => isActive ? 'is-active' : ''}>
                <span>{item.label}</span><small>0{index + 1}</small>
              </NavLink>
            ))}
            <Link to="/portal/login" className="fvx-nav-mobile-client">Client gallery login</Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
