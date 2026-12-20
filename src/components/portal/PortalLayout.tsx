import { type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  Download,
  Images,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

const portalLinks = [
  { label: 'Overview', mobileLabel: 'Home', path: '/portal/dashboard', icon: LayoutDashboard },
  { label: 'My events', mobileLabel: 'Events', path: '/portal/my-events', icon: CalendarDays },
  { label: 'Galleries', mobileLabel: 'Galleries', path: '/portal/galleries', icon: Images },
  { label: 'Downloads', mobileLabel: 'Files', path: '/portal/downloads', icon: Download },
  { label: 'Account & privacy', mobileLabel: 'Account', path: '/portal/settings', icon: Settings },
];

function isPortalLinkActive(pathname: string, path: string) {
  if (path === '/portal/galleries') {
    return pathname === path || pathname.startsWith('/portal/gallery/');
  }
  return pathname === path;
}

function pageLabel(pathname: string) {
  if (pathname.startsWith('/portal/gallery/')) return 'Gallery details';
  return portalLinks.find((item) => item.path === pathname)?.label ?? 'Your memories';
}

export function PortalLayout({ children }: { children: ReactNode }) {
  const { profile, clientRecord, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPage = pageLabel(location.pathname);
  const displayName = clientRecord?.full_name || profile?.full_name || 'Client';
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  const handleLogout = async () => {
    await signOut();
    navigate('/portal/login');
  };

  return (
    <div className="fvx-portal-app min-h-screen text-[#f5f1eb]">
      <header className="fvx-portal-header sticky top-0 z-40">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-4 py-3 sm:px-7 lg:px-10">
          <Link to="/portal/dashboard" className="flex min-w-0 items-center gap-3">
            <span className="fvx-portal-brand">
              <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" />
            </span>
            <span className="hidden border-l border-white/10 pl-3 sm:block">
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-white/65">Private client space</span>
              <span className="mt-1 block text-[11px] font-semibold text-[#e8c097]">Your story, beautifully kept</span>
            </span>
          </Link>

          <nav aria-label="Client portal navigation" className="fvx-portal-nav hidden items-center gap-1 lg:flex">
            {portalLinks.map((item) => {
              const Icon = item.icon;
              const active = isPortalLinkActive(location.pathname, item.path);
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/portal/dashboard'}
                  aria-label={item.label}
                  className={() => `fvx-portal-navlink ${active ? 'is-active' : ''}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 lg:gap-3">
            <NavLink
              to="/portal/settings"
              className="fvx-portal-mobile-account lg:hidden"
              aria-label={`Account settings for ${displayName}`}
            >
              <span className="fvx-portal-account-avatar">{initials || 'C'}</span>
            </NavLink>

            <div className="hidden items-center gap-3 lg:flex">
              <span className="fvx-portal-account-avatar">{initials || 'C'}</span>
              <span className="max-w-[150px] min-w-0">
                <span className="block truncate text-[11px] font-semibold text-white/90">{displayName}</span>
                <span className="mt-0.5 block text-[9px] uppercase tracking-[0.15em] text-white/60">Client account</span>
              </span>
              <button type="button" onClick={() => void handleLogout()} className="fvx-portal-icon-button" aria-label="Sign out">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="fvx-portal-mobile-strip lg:hidden">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-4 py-2 sm:px-7 lg:px-10">
            <span className="flex min-w-0 items-center gap-2 truncate text-[10px] font-semibold uppercase tracking-[0.15em] text-white/75">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d6a36d]" /> {currentPage}
            </span>
            <span className="fvx-portal-secure-label"><span /> Private space</span>
          </div>
        </div>
      </header>

      <main className="portal-content fvx-portal-main mx-auto max-w-[1500px] px-4 py-6 pb-32 sm:px-7 sm:py-8 sm:pb-32 lg:px-10 lg:py-11 lg:pb-11">
        <div className="fvx-portal-breadcrumb">
          <span className="fvx-portal-breadcrumb-mark"><Sparkles className="h-3.5 w-3.5" /></span>
          <span>FRAMVIX / CLIENT SPACE</span>
          <span className="opacity-45">/</span>
          <span className="text-white/85">{currentPage}</span>
        </div>
        {children}
        <footer className="fvx-portal-footer mt-10">
          <span>FRAMVIX Studio · Stories worth reliving.</span>
          <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#e9bc8e]">framvix.in <ArrowUpRight className="h-3 w-3" /></Link>
        </footer>
      </main>

      <nav className="fvx-portal-bottom-nav lg:hidden" aria-label="Primary client navigation">
        {portalLinks.map((item) => {
          const Icon = item.icon;
          const active = isPortalLinkActive(location.pathname, item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/portal/dashboard'}
              aria-label={item.label}
              className={() => `fvx-portal-tab ${active ? 'is-active' : ''}`}
            >
              <span className="fvx-portal-tab-icon"><Icon className="h-[19px] w-[19px]" strokeWidth={1.8} /></span>
              <span className="fvx-portal-tab-label">{item.mobileLabel}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
