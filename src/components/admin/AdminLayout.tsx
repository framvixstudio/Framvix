import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  Clapperboard,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  FolderKanban,
  Globe,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  Settings,
  ShieldAlert,
  Sparkles,
  Star,
  UploadCloud,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

const dailyNav = [
  { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard, hint: 'At a glance' },
  { label: 'Bookings', path: '/admin/bookings', icon: ClipboardCheck, hint: 'New enquiries & events' },
  { label: 'Calendar', path: '/admin/calendar', icon: CalendarDays, hint: 'Upcoming dates' },
  { label: 'Clients', path: '/admin/clients', icon: Users, hint: 'People & access' },
];

const workspaceNav = [
  { label: 'Projects', path: '/admin/projects', icon: FolderKanban, hint: 'Studio productions' },
  { label: 'Galleries', path: '/admin/galleries', icon: Images, hint: 'Private albums' },
  { label: 'Media studio', path: '/admin/media', icon: UploadCloud, hint: 'Upload & organise' },
  { label: 'Deliveries', path: '/admin/deliveries', icon: PackageCheck, hint: 'Client handover' },
];

const websiteNav = [
  { label: 'Website', path: '/admin/website', icon: Globe, hint: 'Homepage & team' },
  { label: 'Content', path: '/admin/content', icon: Clapperboard, hint: 'Work, stories & films' },
  { label: 'Reviews', path: '/admin/reviews', icon: Star, hint: 'Client feedback' },
];

const trustNav = [
  { label: 'Privacy incidents', path: '/admin/privacy', icon: AlertTriangle, hint: 'Security response' },
  { label: 'Consent ledger', path: '/admin/consents', icon: FileCheck2, hint: 'Publication records' },
  { label: 'Data requests', path: '/admin/data-requests', icon: ShieldAlert, hint: 'Privacy requests' },
  { label: 'Settings', path: '/admin/settings', icon: Settings, hint: 'Studio configuration' },
];

const allNav = [...dailyNav, ...workspaceNav, ...websiteNav, ...trustNav];
type AdminNavItem = { label: string; path: string; icon: LucideIcon; hint: string };

const mobileNavItems: AdminNavItem[] = [
  { label: 'Home', path: '/admin/dashboard', icon: LayoutDashboard, hint: 'Overview' },
  { label: 'Bookings', path: '/admin/bookings', icon: ClipboardCheck, hint: 'Leads' },
  { label: 'Clients', path: '/admin/clients', icon: Users, hint: 'People' },
  { label: 'Media', path: '/admin/media', icon: UploadCloud, hint: 'Uploads' },
];

function getPageLabel(pathname: string) {
  return allNav.find((item) => item.path === pathname)?.label ?? 'Studio workspace';
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const { profile, role, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const pageLabel = useMemo(() => getPageLabel(location.pathname), [location.pathname]);
  const initials = (profile?.full_name || profile?.email || 'F')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  useEffect(() => {
    if (!sidebarOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpen]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const renderLinks = (items: AdminNavItem[]) => items.filter((item) => item.path !== '/admin/content' || role === 'ADMIN').map((item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        end
        onClick={() => setSidebarOpen(false)}
        className={({ isActive }) => `fvx-admin-navlink group ${isActive ? 'is-active' : ''}`}
      >
        <span className="fvx-admin-navicon">
          <Icon className="h-[17px] w-[17px]" strokeWidth={1.7} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold">{item.label}</span>
          <span className="mt-0.5 block truncate text-[10px] font-medium opacity-55">{item.hint}</span>
        </span>
        <ChevronRight className="fvx-admin-navchevron h-3.5 w-3.5 shrink-0" />
      </NavLink>
    );
  });

  const sidebar = (
    <div className="fvx-admin-sidebar-inner flex min-h-full flex-col px-4 pb-4 pt-5 sm:px-5">
      <div className="fvx-admin-brand">
        <Link to="/admin/dashboard" className="flex min-w-0 items-center gap-3">
          <span className="fvx-admin-brandmark">
            <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" />
          </span>
        </Link>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-[9px] font-bold uppercase tracking-[0.23em] text-white/36">Studio workspace</span>
          <span className="fvx-admin-role">{role ?? 'Member'}</span>
        </div>
      </div>

      <div className="mt-7">
        <p className="fvx-admin-navgroup">Daily work</p>
        <nav aria-label="Daily work navigation" className="mt-2 space-y-1">{renderLinks(dailyNav)}</nav>
      </div>

      <details className="mt-5 group">
        <summary className="fvx-admin-navgroup flex cursor-pointer list-none items-center justify-between rounded-lg px-1 py-2">
          <span>Workspace tools</span>
          <span className="text-xs transition-transform group-open:rotate-45">+</span>
        </summary>
        <nav aria-label="Projects, galleries and media navigation" className="mt-2 space-y-1">{renderLinks(workspaceNav)}</nav>
      </details>

      <details className="mt-2 group">
        <summary className="fvx-admin-navgroup flex cursor-pointer list-none items-center justify-between rounded-lg px-1 py-2">
          <span>Website & content</span>
          <span className="text-xs transition-transform group-open:rotate-45">+</span>
        </summary>
        <nav aria-label="Website management navigation" className="mt-2 space-y-1">{renderLinks(websiteNav)}</nav>
      </details>

      <details className="mt-2 group">
        <summary className="fvx-admin-navgroup flex cursor-pointer list-none items-center justify-between rounded-lg px-1 py-2">
          <span>Privacy & settings</span>
          <span className="text-xs transition-transform group-open:rotate-45">+</span>
        </summary>
        <nav aria-label="Privacy and settings navigation" className="mt-2 space-y-1">{renderLinks(trustNav)}</nav>
      </details>

      <div className="mt-auto pt-8">
        <div className="fvx-admin-side-note">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d6a36d]/20 bg-[#d6a36d]/[0.08] text-[#e7b989]">
            <Sparkles className="h-4 w-4" />
          </span>
          <p className="mt-3 text-[11px] font-semibold text-white/85">Every frame has a story.</p>
          <p className="mt-1 text-[10px] leading-relaxed text-white/42">Keep the craft moving. Your studio, in one place.</p>
        </div>

        <div className="fvx-admin-profile mt-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="fvx-admin-avatar">{initials || 'F'}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-semibold text-white/90">{profile?.full_name || 'Studio team'}</span>
              <span className="mt-0.5 block truncate text-[10px] text-white/42">{profile?.email}</span>
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a href={siteConfig.domain} className="fvx-admin-profile-action">
              <ExternalLink className="h-3.5 w-3.5" /> Website
            </a>
            <button type="button" onClick={() => void handleLogout()} className="fvx-admin-profile-action is-signout">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fvx-admin-app min-h-screen text-[#f5f1eb] lg:flex">
      <aside className="fvx-admin-desktop-sidebar hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block lg:w-[268px]">
        {sidebar}
      </aside>

      {sidebarOpen && (
        <div className="fvx-admin-mobile-overlay fixed inset-0 z-[70] lg:hidden" onClick={() => setSidebarOpen(false)}>
          <aside className="fvx-admin-mobile-drawer h-full w-[min(88vw,340px)] overflow-y-auto" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-end px-4 pt-3">
              <button type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/65">
                <X className="h-4 w-4" />
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-h-screen min-w-0 flex-1 lg:ml-[268px]">
        <header className="fvx-admin-topbar sticky top-0 z-30">
          <div className="flex h-[66px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-9">
            <div className="flex min-w-0 items-center gap-3">
              <div className="min-w-0">
                <div className="hidden items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-white/30 sm:flex">
                  <span>FRAMVIX</span><ChevronRight className="h-3 w-3" /><span>Studio workspace</span>
                </div>
                <p className="truncate text-[13px] font-semibold text-white/88 sm:mt-1 sm:text-sm">{pageLabel}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span className="fvx-admin-live"><span /> Workspace</span>
              <a href={siteConfig.domain} className="fvx-admin-top-action hidden sm:inline-flex">
                View website <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <span className="hidden h-8 w-px bg-white/10 sm:block" />
              <span className="fvx-admin-top-avatar" title={profile?.full_name || profile?.email || 'Admin'}>
                {initials || 'F'}
              </span>
            </div>
          </div>
        </header>

        <main className="admin-content fvx-admin-main mx-auto min-h-[calc(100vh-66px)] w-full min-w-0 max-w-[1680px] px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:px-9 lg:pb-9 lg:pt-9">
          {children}
        </main>
      </div>

      <nav
        aria-label="Primary admin navigation"
        className="fvx-admin-bottom-nav fixed inset-x-0 bottom-0 z-[40] grid grid-cols-5 gap-1 border-t border-white/10 bg-[#0d0e12]/95 px-2 pt-2 shadow-2xl backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: 'max(0.85rem, env(safe-area-inset-bottom))' }}
      >
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) => `flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[9px] font-semibold transition-colors ${isActive ? 'bg-[#d6a36d]/15 text-[#edc08d]' : 'text-white/45 hover:text-white/80'}`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
              <span className="max-w-full truncate">{item.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open more studio navigation"
          aria-expanded={sidebarOpen}
          className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[9px] font-semibold transition-colors ${sidebarOpen ? 'bg-[#d6a36d]/15 text-[#edc08d]' : 'text-white/45 hover:text-white/80'}`}
        >
          <Menu className="h-[18px] w-[18px]" strokeWidth={1.8} />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
