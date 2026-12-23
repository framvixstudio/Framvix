import { useCallback, useEffect, useMemo, useState } from 'react';
import { Archive, ExternalLink, Mail, MessageCircle, RefreshCw, Search, Inbox } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';

type InquiryStatus = 'NEW' | 'CONVERTED' | 'ARCHIVED';

interface InquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  event_type: string;
  event_date: string | null;
  event_location: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

function whatsappLink(phone: string, name: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return null;
  const message = encodeURIComponent(`Hi ${name}, this is FRAMVIX Studio. Thank you for your enquiry. We would love to discuss your photography and film requirements.`);
  return `https://wa.me/${digits}?text=${message}`;
}

export function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | InquiryStatus>('ALL');
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadInquiries = useCallback(async () => {
    if (!supabase) {
      setLoadError('The studio database is not configured in this environment.');
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('inquiries')
      .select('id, name, phone, email, event_type, event_date, event_location, message, status, created_at')
      .order('created_at', { ascending: false });
    if (error) {
      setLoadError(error.message);
    } else {
      setLoadError('');
      setInquiries((data as InquiryRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => { void loadInquiries(); }, [loadInquiries]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (filter !== 'ALL' && item.status !== filter) return false;
      if (!query) return true;
      return [item.name, item.phone, item.email, item.event_type, item.event_location, item.message]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [inquiries, search, filter]);

  const updateStatus = async (item: InquiryRow, status: InquiryStatus) => {
    if (!supabase) return;
    setSavingId(item.id);
    setFeedback('');
    const { error } = await supabase.from('inquiries').update({ status, updated_at: new Date().toISOString() }).eq('id', item.id);
    setSavingId(null);
    if (error) {
      setFeedback(`Could not update enquiry: ${error.message}`);
      return;
    }
    setFeedback(status === 'ARCHIVED' ? 'Enquiry archived.' : 'Enquiry moved back to new.');
    await loadInquiries();
  };

  const newCount = inquiries.filter((item) => item.status === 'NEW').length;

  return (
    <>
      <SEO title="Enquiries — Admin | FRAMVIX Studio" description="Manage public website enquiries." path="/admin/inquiries" noIndex />
      <AdminLayout>
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] uppercase tracking-widest2 text-copper">Public website inbox</span>
            <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Enquiries.</h1>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-muted">Messages sent through framvix.in. Private client galleries and deliveries are handled in FRAMVIX Lens.</p>
          </div>
          <button type="button" onClick={() => void loadInquiries()} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-full border border-hairline px-4 py-3 text-xs font-semibold text-ivory hover:border-copper disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <article className="fvx-dashboard-stat"><span className="fvx-dashboard-stat-icon"><Inbox className="h-4 w-4" /></span><p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-white/55">New enquiries</p><strong className="mt-1 block font-serif text-4xl text-white">{loading ? '—' : newCount}</strong></article>
          <article className="fvx-dashboard-stat"><span className="fvx-dashboard-stat-icon is-violet"><Mail className="h-4 w-4" /></span><p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-white/55">All messages</p><strong className="mt-1 block font-serif text-4xl text-white">{loading ? '—' : inquiries.length}</strong></article>
          <article className="fvx-dashboard-stat"><span className="fvx-dashboard-stat-icon is-green"><Archive className="h-4 w-4" /></span><p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-white/55">Archived</p><strong className="mt-1 block font-serif text-4xl text-white">{loading ? '—' : inquiries.filter((item) => item.status === 'ARCHIVED').length}</strong></article>
        </div>

        {loadError && <div role="alert" className="mt-5 rounded-xl border border-red-300/40 bg-red-50 p-4 text-xs text-red-800">{loadError}<button type="button" onClick={() => void loadInquiries()} className="ml-2 underline">Try again</button></div>}
        {feedback && <p role="status" className="mt-4 rounded-xl border border-[#dcebdc] bg-[#eff8ef] p-3 text-xs text-[#567f5b]">{feedback}</p>}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, phone, event or message…" className="w-full rounded-xl border border-hairline bg-charcoal py-3 pl-10 pr-4 text-xs text-ivory focus:border-copper focus:outline-none" />
          </div>
          <select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)} className="rounded-xl border border-hairline bg-charcoal px-4 py-3 text-xs text-ivory">
            <option value="ALL">All statuses</option>
            <option value="NEW">New</option>
            <option value="CONVERTED">Converted</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        <div className="mt-5 space-y-3">
          {loading ? (
            <div className="fvx-dashboard-panel p-9 text-center text-xs text-muted">Loading public enquiries…</div>
          ) : filtered.length === 0 ? (
            <div className="fvx-dashboard-empty p-10 text-center"><Inbox className="mx-auto h-8 w-8 text-[#9270bf]" /><h2 className="mt-3 font-serif text-2xl text-white">Your inbox is clear.</h2><p className="mt-2 text-xs text-muted">{search || filter !== 'ALL' ? 'No enquiries match this filter.' : 'New messages from the contact form will appear here.'}</p></div>
          ) : filtered.map((item) => {
            const wa = whatsappLink(item.phone, item.name);
            return (
              <article key={item.id} className="rounded-2xl border border-hairline bg-charcoal/55 p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="font-serif text-xl text-ivory">{item.name}</h2><span className="rounded-full border border-[#e9dcef] bg-[#f7f0ff] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#7958ae]">{item.status}</span></div>
                    <p className="mt-1 text-xs text-muted">{item.event_type} · {item.event_date || 'Date to be confirmed'} · {item.event_location || 'Location to be confirmed'}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a href={`mailto:${item.email}`} className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-2 text-[10px] font-semibold text-ivory hover:border-copper"><Mail className="h-3.5 w-3.5" /> Email</a>
                    {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-2 text-[10px] font-semibold text-ivory hover:border-copper"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a>}
                    {item.status !== 'ARCHIVED' ? <button type="button" disabled={savingId === item.id} onClick={() => void updateStatus(item, 'ARCHIVED')} className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-2 text-[10px] font-semibold text-muted hover:border-copper disabled:opacity-50"><Archive className="h-3.5 w-3.5" /> Archive</button> : <button type="button" disabled={savingId === item.id} onClick={() => void updateStatus(item, 'NEW')} className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-2 text-[10px] font-semibold text-muted hover:border-copper disabled:opacity-50"><RefreshCw className="h-3.5 w-3.5" /> Reopen</button>}
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ivory/85">{item.message}</p>
                <p className="mt-3 text-[10px] text-muted">{item.email} · {item.phone} · {new Date(item.created_at).toLocaleString('en-IN')}</p>
              </article>
            );
          })}
        </div>
      </AdminLayout>
    </>
  );
}

export default AdminInquiriesPage;
