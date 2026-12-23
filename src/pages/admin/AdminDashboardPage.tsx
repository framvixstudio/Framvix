import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Images,
  Inbox,
  Package,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { ActivityLogRow } from '@/types/platform';

interface DashboardStats {
  totalBookings: number;
  newInquiries: number;
  confirmedEvents: number;
  upcomingWeddings: number;
  totalClients: number;
  activeGalleries: number;
  pendingDeliveries: number;
}

interface UpcomingBooking {
  id: string;
  client_name: string;
  event_type: string;
  event_date: string;
  location: string;
  status: string;
  delivery_status: string;
}

const emptyStats: DashboardStats = {
  totalBookings: 0,
  newInquiries: 0,
  confirmedEvents: 0,
  upcomingWeddings: 0,
  totalClients: 0,
  activeGalleries: 0,
  pendingDeliveries: 0,
};

function localDateIso(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function AdminDashboardPage() {
  const { profile, role } = useAuth();
  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [activities, setActivities] = useState<ActivityLogRow[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<UpcomingBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      if (!supabase) {
        setLoadError('The studio database is not configured in this environment.');
        setLoading(false);
        return;
      }

      const todayIso = localDateIso(new Date());
      const [bookingsRes, inquiriesRes, clientsRes, albumsRes, activityRes] = await Promise.all([
        supabase.from('bookings').select('id, client_name, status, event_type, event_date, location, delivery_status, archived_at').order('event_date', { ascending: true }),
        supabase.from('inquiries').select('id, status'),
        supabase.from('clients').select('id', { count: 'exact', head: true }),
        supabase.from('albums').select('id, is_published, delivery_status'),
        supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(8),
      ]);

      if (!active) return;

      const errors = [bookingsRes.error, inquiriesRes.error, clientsRes.error, albumsRes.error, activityRes.error].filter(Boolean);
      if (errors.length) setLoadError(errors.map((error) => error?.message).join(' · '));

      const bookings = bookingsRes.data ?? [];
      const inquiries = inquiriesRes.data ?? [];
      const albums = albumsRes.data ?? [];

      setStats({
        totalBookings: bookings.filter((booking) => !booking.archived_at).length,
        newInquiries: inquiries.filter((inquiry) => inquiry.status === 'NEW').length,
        confirmedEvents: bookings.filter((booking) => booking.status === 'CONFIRMED' && !booking.archived_at).length,
        upcomingWeddings: bookings.filter((booking) =>
          booking.event_date >= todayIso &&
          booking.status !== 'CANCELLED' &&
          !booking.archived_at &&
          booking.event_type.toLowerCase().includes('wedding')
        ).length,
        totalClients: clientsRes.count ?? 0,
        activeGalleries: albums.filter((album) => album.is_published).length,
        pendingDeliveries: albums.filter((album) => album.delivery_status !== 'DELIVERED').length,
      });

      setUpcomingBookings(
        bookings
          .filter((booking) => booking.event_date >= todayIso && booking.status !== 'CANCELLED' && !booking.archived_at)
          .slice(0, 5)
          .map((booking) => ({
            id: booking.id,
            client_name: booking.client_name,
            event_type: booking.event_type,
            event_date: booking.event_date,
            location: booking.location,
            status: booking.status,
            delivery_status: booking.delivery_status,
          }))
      );
      setActivities((activityRes.data as ActivityLogRow[]) ?? []);
      setLoading(false);
    };

    void loadDashboard();
    return () => { active = false; };
  }, []);

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || 'there';
  const todayLabel = useMemo(
    () => new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    []
  );

  const statCards = [
    { label: 'Total bookings', value: stats.totalBookings, note: 'Active studio records', icon: CalendarCheck2, to: '/admin/bookings', tone: 'copper' },
    { label: 'New inquiries', value: stats.newInquiries, note: 'Waiting for a response', icon: Inbox, to: '/admin/bookings', tone: 'violet' },
    { label: 'Confirmed events', value: stats.confirmedEvents, note: 'Booked celebrations', icon: CheckCircle2, to: '/admin/calendar', tone: 'green' },
    { label: 'Upcoming weddings', value: stats.upcomingWeddings, note: 'Future wedding dates', icon: CalendarDays, to: '/admin/calendar', tone: 'copper' },
    { label: 'Total clients', value: stats.totalClients, note: 'Client relationships', icon: Users, to: '/admin/clients', tone: 'blue' },
    { label: 'Active galleries', value: stats.activeGalleries, note: 'Published client albums', icon: Images, to: '/admin/galleries', tone: 'violet' },
    { label: 'Pending deliveries', value: stats.pendingDeliveries, note: 'Albums not yet delivered', icon: Package, to: '/admin/deliveries', tone: 'green' },
  ] as const;

  return (
    <>
      <SEO
        title="Admin Dashboard — FRAMVIX Studio"
        description="Live studio operations overview for FRAMVIX Studio."
        path="/admin/dashboard"
      />

      <AdminLayout>
        <section className="fvx-dashboard-hero">
          <div className="fvx-dashboard-hero-content">
            <span className="fvx-kicker">Studio overview</span>
            <h1>Good to see you, <em>{firstName}.</em></h1>
            <p>Here is your studio at a glance. Start with today’s bookings, then move on to the next task.</p>
          </div>
          <div className="fvx-dashboard-date">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e9e1e9] bg-white text-[#9270bf]">
              <CalendarDays className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#978d99]">Today</span>
              <span className="mt-1 block text-[11px] font-semibold text-[#4b4350]">{todayLabel}</span>
            </span>
          </div>
        </section>

        <section className="mt-8">
          <div className="fvx-dashboard-section-head">
            <div>
              <span className="fvx-kicker">Move things forward</span>
              <h2>Quick actions<span>.</span></h2>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Link to="/admin/bookings" className="fvx-dashboard-action">
              <span className="fvx-dashboard-action-icon"><Plus className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><strong>New booking</strong><small>Capture a client enquiry</small></span>
              <ArrowUpRight className="h-4 w-4 text-white/28" />
            </Link>
            <Link to="/admin/clients" className="fvx-dashboard-action">
              <span className="fvx-dashboard-action-icon is-blue"><Users className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><strong>Add a client</strong><small>Build your client roster</small></span>
              <ArrowUpRight className="h-4 w-4 text-white/28" />
            </Link>
            <Link to="/admin/projects" className="fvx-dashboard-action">
              <span className="fvx-dashboard-action-icon is-violet"><FolderKanban className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><strong>Create project</strong><small>Start a new production</small></span>
              <ArrowUpRight className="h-4 w-4 text-white/28" />
            </Link>
            <Link to="/admin/media" className="fvx-dashboard-action">
              <span className="fvx-dashboard-action-icon is-green"><Images className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><strong>Media studio</strong><small>Upload and curate media</small></span>
              <ArrowUpRight className="h-4 w-4 text-white/28" />
            </Link>
          </div>
        </section>

        <section className="mt-8 sm:mt-10">
          <div className="fvx-dashboard-section-head">
            <div>
              <span className="fvx-kicker">Studio pulse</span>
              <h2>At a glance<span>.</span></h2>
            </div>
            <span className="fvx-dashboard-section-meta">{loading ? 'Updating metrics…' : 'Live database overview'}</span>
          </div>

          {loadError && (
            <div role="status" className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/[0.05] px-4 py-3 text-xs text-amber-100/80">
              Some dashboard information could not be loaded: {loadError}
            </div>
          )}

          <div className="fvx-dashboard-stats mt-5">
            {statCards.slice(0, 4).map((card, index) => {
              const Icon = card.icon;
              return (
                <Link key={card.label} to={card.to} className={`fvx-dashboard-stat fvx-tone-${card.tone}`} style={{ animationDelay: `${index * 45}ms` }}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="fvx-dashboard-stat-icon"><Icon className="h-[18px] w-[18px]" strokeWidth={1.7} /></span>
                    <ArrowUpRight className="mt-1 h-3.5 w-3.5 text-white/25 transition group-hover:text-[#e9bc8e]" />
                  </div>
                  <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-white/48">{card.label}</p>
                  <div className="mt-1 flex items-end justify-between gap-2">
                    <span className="font-serif text-[2.55rem] font-medium leading-none tracking-tight text-[#f5f0e8]">{loading ? '—' : card.value}</span>
                    <span className="pb-1 text-[9px] text-white/30">{card.note}</span>
                  </div>
                </Link>
              );
            })}
          </div>
          <details className="mt-4 rounded-2xl border border-[#e9e1e9] bg-white px-4 py-3 shadow-sm">
            <summary className="cursor-pointer list-none text-xs font-semibold text-[#766d7b]">
              More studio numbers <span className="ml-1 text-[#9a78ca]">({statCards.length - 4})</span>
            </summary>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {statCards.slice(4).map((card) => {
                const Icon = card.icon;
                return (
                  <Link key={card.label} to={card.to} className="fvx-dashboard-action !p-3">
                    <span className="fvx-dashboard-action-icon"><Icon className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1">
                      <strong className="block text-xs">{card.label}</strong>
                      <small className="mt-1 block text-[10px] text-[#978d99]">{loading ? '—' : card.value} · {card.note}</small>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#a49aa7]" />
                  </Link>
                );
              })}
            </div>
          </details>
        </section>

        <section className="mt-9 grid grid-cols-1 gap-5 xl:grid-cols-[1.08fr_.92fr]">
          <div className="fvx-dashboard-panel">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="fvx-dashboard-panel-icon"><Clock3 className="h-4 w-4" /></span>
                <div>
                  <h2 className="text-[13px] font-semibold text-white/90">Coming up next</h2>
                  <p className="mt-0.5 text-[10px] text-white/38">Your next scheduled events</p>
                </div>
              </div>
              <Link to="/admin/calendar" className="fvx-dashboard-text-link">Calendar <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            {loading ? (
              <div className="space-y-3 p-5 sm:p-6">
                {[1,2,3].map((item) => <div key={item} className="h-[58px] animate-pulse rounded-xl bg-white/[0.035]" />)}
              </div>
            ) : upcomingBookings.length === 0 ? (
              <div className="fvx-dashboard-empty">
                <span className="fvx-dashboard-empty-icon"><CalendarDays className="h-5 w-5" /></span>
                <h3>No upcoming events yet</h3>
                <p>When a booking is added, the next event will appear here.</p>
                <Link to="/admin/bookings" className="fvx-dashboard-text-link mt-3">Add a booking <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06] px-5 sm:px-6">
                {upcomingBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center gap-3 py-4">
                    <div className="fvx-dashboard-event-date">
                      <span>{new Date(`${booking.event_date}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit' })}</span>
                      <small>{new Date(`${booking.event_date}T12:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</small>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold text-white/88">{booking.client_name}</p>
                      <p className="mt-1 truncate text-[10px] text-white/42">{booking.event_type} {booking.location ? `· ${booking.location}` : ''}</p>
                    </div>
                    <span className="fvx-dashboard-status">{booking.status.replace(/_/g, ' ')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="fvx-dashboard-panel">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="fvx-dashboard-panel-icon is-violet"><Activity className="h-4 w-4" /></span>
                <div>
                  <h2 className="text-[13px] font-semibold text-white/90">Studio activity</h2>
                  <p className="mt-0.5 text-[10px] text-white/38">Recent changes across your workspace</p>
                </div>
              </div>
            </div>
            {loading ? (
              <div className="space-y-3 p-5 sm:p-6">
                {[1,2,3].map((item) => <div key={item} className="h-[58px] animate-pulse rounded-xl bg-white/[0.035]" />)}
              </div>
            ) : activities.length === 0 ? (
              <div className="fvx-dashboard-empty">
                <span className="fvx-dashboard-empty-icon is-violet"><Sparkles className="h-5 w-5" /></span>
                <h3>Your studio is ready</h3>
                <p>New bookings, client updates and gallery actions will show up here.</p>
                <span className="mt-3 inline-flex items-center gap-2 text-[10px] text-white/35"><CheckCircle2 className="h-3.5 w-3.5" /> Activity tracking is connected</span>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06] px-5 sm:px-6">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 py-3.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#d6a36d]/14 bg-[#d6a36d]/[0.07] text-[#e8b982]">
                      <Activity className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-white/78">{activity.summary}</p>
                      <p className="mt-1 text-[9px] uppercase tracking-[0.13em] text-white/32">{activity.action.replace(/_/g, ' ')}</p>
                    </div>
                    <time className="shrink-0 pt-0.5 text-[9px] text-white/32">
                      {new Date(activity.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </time>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>



        <footer className="mt-10 flex flex-col gap-2 border-t border-white/[0.07] pt-5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/25 sm:flex-row sm:items-center sm:justify-between">
          <span>FRAMVIX Studio / Operations</span>
          <span>{role ?? 'Workspace member'} · Private studio workspace</span>
        </footer>
      </AdminLayout>
    </>
  );
}
