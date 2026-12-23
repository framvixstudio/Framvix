import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, CheckCircle2, Inbox, MessageSquareQuote, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

interface InquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  event_type: string;
  event_date: string | null;
  event_location: string;
  message: string;
  status: 'NEW' | 'CONVERTED' | 'ARCHIVED';
  created_at: string;
}

interface ReviewRow {
  id: string;
  status: string;
  publication_consent: boolean;
}

export function AdminDashboardPage() {
  const { profile } = useAuth();
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadOverview = async () => {
    if (!supabase) {
      setLoadError('The studio database is not configured in this environment.');
      setLoading(false);
      return;
    }

    setLoading(true);
    const [inquiryResult, reviewResult] = await Promise.all([
      supabase
        .from('inquiries')
        .select('id, name, phone, email, event_type, event_date, event_location, message, status, created_at')
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.from('studio_reviews').select('id, status, publication_consent'),
    ]);

    const errors = [inquiryResult.error, reviewResult.error].filter(Boolean);
    if (errors.length) {
      setLoadError(errors.map((error) => error?.message).join(' · '));
    } else {
      setLoadError('');
      setInquiries((inquiryResult.data as InquiryRow[]) ?? []);
      setReviews((reviewResult.data as ReviewRow[]) ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || 'there';
  const todayLabel = useMemo(
    () => new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }),
    []
  );
  const newInquiries = inquiries.filter((item) => item.status === 'NEW');
  const pendingReviews = reviews.filter((item) => item.status === 'PENDING');
  const publishedReviews = reviews.filter((item) => item.status === 'APPROVED' && item.publication_consent);

  const stats = [
    { label: 'New enquiries', value: newInquiries.length, note: 'Waiting for a reply', icon: Inbox, tone: 'violet' },
    { label: 'All enquiries', value: inquiries.length, note: 'Website conversations', icon: MessageSquareQuote, tone: 'copper' },
    { label: 'Reviews to check', value: pendingReviews.length, note: 'Awaiting moderation', icon: Sparkles, tone: 'blue' },
    { label: 'Published reviews', value: publishedReviews.length, note: 'Approved with permission', icon: CheckCircle2, tone: 'green' },
  ];

  return (
    <>
      <SEO title="Studio Overview — Admin | FRAMVIX" description="Manage public website enquiries and studio content." path="/admin/dashboard" noIndex />
      <AdminLayout>
        <section className="fvx-dashboard-hero">
          <div className="fvx-dashboard-hero-content">
            <span className="fvx-kicker">Public website workspace</span>
            <h1>Good to see you, <em>{firstName}.</em></h1>
            <p>Keep your public presence fresh and every new enquiry moving. Private client galleries are managed separately in FRAMVIX Lens.</p>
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

        {loadError && (
          <div role="alert" className="mt-5 rounded-xl border border-red-300/40 bg-red-50 p-4 text-xs text-red-800">
            {loadError}
            <button type="button" onClick={() => void loadOverview()} className="ml-2 underline underline-offset-2">Try again</button>
          </div>
        )}

        <section className="mt-8">
          <div className="fvx-dashboard-section-head">
            <div><span className="fvx-kicker">What needs attention</span><h2>Quick actions<span>.</span></h2></div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Link to="/admin/inquiries" className="fvx-dashboard-action">
              <span className="fvx-dashboard-action-icon"><Inbox className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><strong>View enquiries</strong><small>Reply to new website leads</small></span>
              <ArrowUpRight className="h-4 w-4 text-white/35" />
            </Link>
            <Link to="/admin/website" className="fvx-dashboard-action">
              <span className="fvx-dashboard-action-icon is-violet"><Sparkles className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><strong>Edit homepage</strong><small>Photos, team and homepage copy</small></span>
              <ArrowUpRight className="h-4 w-4 text-white/35" />
            </Link>
            <Link to="/admin/content" className="fvx-dashboard-action">
              <span className="fvx-dashboard-action-icon is-blue"><Plus className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><strong>Update portfolio</strong><small>Work, stories and films</small></span>
              <ArrowUpRight className="h-4 w-4 text-white/35" />
            </Link>
            <Link to="/admin/reviews" className="fvx-dashboard-action">
              <span className="fvx-dashboard-action-icon is-green"><MessageSquareQuote className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><strong>Manage reviews</strong><small>Approve public testimonials</small></span>
              <ArrowUpRight className="h-4 w-4 text-white/35" />
            </Link>
          </div>
        </section>

        <section className="mt-8 sm:mt-10">
          <div className="fvx-dashboard-section-head">
            <div><span className="fvx-kicker">Website pulse</span><h2>At a glance<span>.</span></h2></div>
            <span className="fvx-dashboard-section-meta">{loading ? 'Refreshing…' : 'Latest database totals'}</span>
          </div>
          <div className="fvx-dashboard-stats mt-5">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <article key={stat.label} className={`fvx-dashboard-stat fvx-tone-${stat.tone}`} style={{ animationDelay: `${index * 45}ms` }}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="fvx-dashboard-stat-icon"><Icon className="h-[18px] w-[18px]" /></span>
                    <ArrowUpRight className="mt-1 h-3.5 w-3.5 text-white/35" />
                  </div>
                  <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">{stat.label}</p>
                  <div className="mt-1 flex items-end justify-between gap-2">
                    <span className="font-serif text-[2.4rem] font-medium leading-none tracking-tight text-[#f5f0e8]">{loading ? '—' : stat.value}</span>
                    <span className="pb-1 text-[9px] text-white/45">{stat.note}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="fvx-dashboard-panel mt-9">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4 sm:px-6">
            <div><span className="fvx-kicker">Inbox</span><h2 className="mt-1 text-lg font-semibold text-white">Recent enquiries</h2></div>
            <Link to="/admin/inquiries" className="inline-flex items-center gap-2 text-xs font-semibold text-[#9270bf] hover:text-[#7652b4]">View all <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
          {loading ? (
            <p className="px-5 py-8 text-xs text-muted">Loading enquiries…</p>
          ) : inquiries.length === 0 ? (
            <div className="fvx-dashboard-empty px-5 py-9 text-center">
              <Inbox className="mx-auto h-7 w-7 text-[#9270bf]" />
              <h3 className="mt-3 text-sm font-semibold">Your enquiry inbox is clear.</h3>
              <p className="mt-1 text-xs">New messages from the public contact form will appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {inquiries.slice(0, 5).map((item) => (
                <Link key={item.id} to="/admin/inquiries" className="flex flex-col gap-1 px-5 py-4 transition hover:bg-white/[0.035] sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <span className="min-w-0">
                    <strong className="block truncate text-sm text-white">{item.name}</strong>
                    <small className="mt-1 block text-xs text-white/50">{item.event_type} · {item.event_date || 'Date to be confirmed'} · {item.event_location}</small>
                  </span>
                  <span className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-[#9270bf]">{item.status} <ArrowUpRight className="h-3.5 w-3.5" /></span>
                </Link>
              ))}
            </div>
          )}
          <div className="flex justify-end border-t border-white/[0.08] px-5 py-3 sm:px-6">
            <button type="button" onClick={() => void loadOverview()} disabled={loading} className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-white/55 hover:text-white disabled:opacity-40"><RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh overview</button>
          </div>
        </section>
      </AdminLayout>
    </>
  );
}

export default AdminDashboardPage;
