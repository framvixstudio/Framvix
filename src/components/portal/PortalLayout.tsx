import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  Download,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

const portalLinks = [
  { label: 'Overview', path: '/portal/dashboard', icon: LayoutDashboard },
  { label: 'My events', path: '/portal/my-events', icon: CalendarDays },
  { label: 'Galleries', path: '/portal/galleries', icon: Images },
  { label: 'Downloads', path: '/portal/downloads', icon: Download },
  { label: 'Account & privacy', path: '/portal/settings', icon: Settings },
];

function pageLabel(pathname: string) {
  return portalLinks.find((item) => item.path === pathname)?.label ?? 'Your memories';
}

export function PortalLayout({ children }: { children: ReactNode }) {
  const { profile, clientRecord, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const currentPage = pageLabel(location.pathname);
  const displayName = clientRecord?.full_name || profile?.full_name || 'Client';
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  const handleLogout = async () => {
    await signOut();
    navigate('/portal/login');
  };

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="fvx-portal-app min-h-screen text-[#f5f1eb]">
      <header className="fvx-portal-header sticky top-0 z-40">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-3.5 sm:px-7 lg:px-10">
          <Link to="/portal/dashboard" className="flex min-w-0 items-center gap-3">
            <span className="fvx-portal-brand">
              <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" />
            </span>
            <span className="hidden border-l border-white/10 pl-3 sm:block">
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-white/38">Private client space</span>
              <span className="mt-1 block text-[11px] font-semibold text-[#e8c097]">Your story, beautifully kept</span>
            </span>
          </Link>

          <nav aria-label="Client portal navigation" className="fvx-portal-nav hidden items-center gap-1 xl:flex">
            {portalLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  className={({ isActive }) => `fvx-portal-navlink ${isActive ? 'is-active' : ''}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <span className="fvx-portal-account-avatar">{initials || 'C'}</span>
            <span className="max-w-[150px] min-w-0">
              <span className="block truncate text-[11px] font-semibold text-white/88">{displayName}</span>
              <span className="mt-0.5 block text-[9px] uppercase tracking-[0.15em] text-white/35">Client account</span>
            </span>
            <button type="button" onClick={() => void handleLogout()} className="fvx-portal-icon-button" aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close portal menu' : 'Open portal menu'}
            aria-expanded={menuOpen}
            className="fvx-portal-menu-button xl:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        <div className="fvx-portal-mobile-strip xl:hidden">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-4 py-2 sm:px-7 lg:px-10">
            <span className="flex min-w-0 items-center gap-2 truncate text-[10px] font-semibold uppercase tracking-[0.15em] text-white/46">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d6a36d]" /> {currentPage}
            </span>
            <span className="fvx-portal-secure-label"><span /> Private space</span>
          </div>
        </div>

        {menuOpen && (
          <div className="fvx-portal-mobile-overlay fixed inset-0 z-[60] xl:hidden" onClick={() => setMenuOpen(false)}>
            <nav aria-label="Mobile client portal navigation" className="fvx-portal-mobile-drawer" onClick={(event) => event.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e7b783]">Your private space</span>
                <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="fvx-portal-icon-button"><X className="h-4 w-4" /></button>
              </div>
              <div className="space-y-1 p-3">
                {portalLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink key={item.path} to={item.path} end className={({ isActive }) => `fvx-portal-mobile-link ${isActive ? 'is-active' : ''}`}>
                      <span className="fvx-portal-mobile-link-icon"><Icon className="h-4 w-4" /></span>
                      <span>{item.label}</span>
                      <ArrowUpRight className="ml-auto h-3.5 w-3.5 opacity-35" />
                    </NavLink>
                  );
                })}
              </div>
              <div className="mt-auto border-t border-white/10 p-4">
                <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 py-3 text-xs text-white/55"><ExternalLink className="h-4 w-4" /> Visit FRAMVIX website</Link>
                <button type="button" onClick={() => void handleLogout()} className="flex w-full items-center gap-2 py-3 text-xs font-semibold text-[#e7b783]"><LogOut className="h-4 w-4" /> Sign out</button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <motion.main key={location.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }} className="portal-content fvx-portal-main mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-10 lg:px-10 lg:py-11">
        <div className="fvx-portal-breadcrumb">
          <span className="fvx-portal-breadcrumb-mark"><Sparkles className="h-3.5 w-3.5" /></span>
          <span>FRAMVIX / CLIENT SPACE</span>
          <span className="opacity-25">/</span>
          <span className="text-white/72">{currentPage}</span>
        </div>
        {children}
        <footer className="fvx-portal-footer mt-12">
          <span>FRAMVIX Studio · Stories worth reliving.</span>
          <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#e9bc8e]">framvix.in <ArrowUpRight className="h-3 w-3" /></Link>
        </footer>
      </motion.main>
    </div>
  );
}
