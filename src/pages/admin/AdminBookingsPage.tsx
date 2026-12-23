import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Archive, Plus, RefreshCw, Search, X } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import {
  BOOKING_STATUSES,
  type BookingRow,
  type BookingStatus,
  type ClientRow,
} from '@/types/platform';

interface InquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  event_type: string;
  event_date: string | null;
  event_location: string;
  message: string;
  status: string;
  created_at: string;
}

const emptyBookingForm = {
  client_id: '',
  client_name: '',
  phone: '',
  email: '',
  event_type: 'Wedding',
  event_date: '',
  event_time: '',
  venue: '',
  location: '',
  package_details: '',
  booking_notes: '',
  internal_notes: '',
  offline_payment_notes: '',
  status: 'NEW' as BookingStatus,
  delivery_status: 'PENDING' as BookingRow['delivery_status'],
};

export function AdminBookingsPage() {
  const { user, role } = useAuth();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [tab, setTab] = useState<'BOOKINGS' | 'INQUIRIES'>('BOOKINGS');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyBookingForm);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');

  const loadAll = useCallback(async () => {
    if (!supabase) {
      setLoadError('Supabase is not configured. Booking and inquiry records cannot be loaded.');
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [bRes, iRes, cRes] = await Promise.all([
        supabase.from('bookings').select('*').order('event_date', { ascending: true }),
        supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
        supabase.from('clients').select('*').order('full_name', { ascending: true }),
      ]);
      const queryError = bRes.error ?? iRes.error ?? cRes.error;
      if (queryError) throw queryError;
      setBookings((bRes.data as BookingRow[]) ?? []);
      setInquiries((iRes.data as InquiryRow[]) ?? []);
      setClients((cRes.data as ClientRow[]) ?? []);
      setLoadError('');
    } catch (cause) {
      setLoadError(cause instanceof Error ? cause.message : 'Could not load CRM records. Check your admin access and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
    const client = supabase;
    if (!client) return;
    const channel = client
      .channel('admin-bookings-inquiries')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inquiries' }, () => void loadAll())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => void loadAll())
      .subscribe();
    return () => { void client.removeChannel(channel); };
  }, [loadAll]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (statusFilter !== 'CANCELLED' && b.archived_at) return false;
      const q = search.toLowerCase();
      if (!q) return true;
      return (
        b.client_name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.event_type.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyBookingForm);
    setModalOpen(true);
  };

  const openEdit = (b: BookingRow) => {
    setEditingId(b.id);
    setForm({
      client_id: b.client_id ?? '',
      client_name: b.client_name,
      phone: b.phone,
      email: b.email,
      event_type: b.event_type,
      event_date: b.event_date,
      event_time: b.event_time ?? '',
      venue: b.venue ?? '',
      location: b.location,
      package_details: b.package_details ?? '',
      booking_notes: b.booking_notes ?? '',
      internal_notes: b.internal_notes ?? '',
      offline_payment_notes: b.offline_payment_notes ?? '',
      status: b.status,
      delivery_status: b.delivery_status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    const payload = {
      ...form,
      client_id: form.client_id || null,
      event_time: form.event_time || null,
      venue: form.venue || null,
      package_details: form.package_details || null,
      booking_notes: form.booking_notes || null,
      internal_notes: form.internal_notes || null,
      offline_payment_notes: form.offline_payment_notes || null,
      created_by: user?.id ?? null,
    };

    const saveResult = editingId
      ? await supabase.from('bookings').update(payload).eq('id', editingId)
      : await supabase.from('bookings').insert(payload);
    if (saveResult.error) {
      setLoadError(`Booking could not be saved: ${saveResult.error.message}`);
      return;
    }

    await supabase.from('activity_logs').insert({
      actor_user_id: user?.id ?? null,
      actor_role: role,
      action: editingId ? 'BOOKING_UPDATED' : 'BOOKING_CREATED',
      entity_type: 'bookings',
      summary: `${editingId ? 'Updated' : 'Created'} booking for ${form.client_name} (${form.event_date})`,
    });

    setModalOpen(false);
    setLoadError('');
    setActionFeedback(editingId ? 'Booking updated successfully.' : 'Booking created successfully.');
    await loadAll();
  };

  const handleArchiveCancel = async (b: BookingRow) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'CANCELLED', archived_at: new Date().toISOString() })
      .eq('id', b.id);
    if (error) {
      setLoadError(`Booking could not be archived: ${error.message}`);
      return;
    }
    setActionFeedback('Booking cancelled and archived.');
    await loadAll();
  };

  const convertInquiryToBooking = async (inq: InquiryRow) => {
    if (!supabase) return;
    const { data: created, error: createError } = await supabase
      .from('bookings')
      .insert({
        client_name: inq.name,
        phone: inq.phone,
        email: inq.email,
        event_type: inq.event_type,
        event_date: inq.event_date || new Date().toISOString().slice(0, 10),
        location: inq.event_location,
        booking_notes: inq.message,
        status: 'CONTACTED',
        created_by: user?.id ?? null,
      })
      .select('id')
      .single();

    if (createError || !created?.id) {
      setLoadError(`Inquiry could not be converted: ${createError?.message ?? 'Booking record was not returned.'}`);
      return;
    }

    const { error: linkError } = await supabase
      .from('inquiries')
      .update({ status: 'CONVERTED', linked_booking_id: created.id })
      .eq('id', inq.id);
    if (linkError) {
      setLoadError(`Booking was created, but inquiry status could not be updated: ${linkError.message}`);
      await loadAll();
      return;
    }

    setActionFeedback('Inquiry converted to a booking successfully.');
    await loadAll();
    setTab('BOOKINGS');
  };

  return (
    <>
      <SEO title="Bookings — Admin | FRAMVIX Studio" description="Manage studio bookings." path="/admin/bookings" />

      <AdminLayout>
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] uppercase tracking-widest2 text-copper">CRM &amp; Events</span>
            <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Bookings &amp; Inquiries.</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              className="inline-flex items-center gap-2 border border-hairline px-4 py-3 text-xs uppercase tracking-editorial text-ivory hover:border-copper disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 border border-copper bg-copper px-5 py-3 text-xs font-medium uppercase tracking-editorial text-void"
            >
              <Plus className="h-4 w-4" />
              <span>New Booking</span>
            </button>
          </div>
        </div>

        {loadError && <div role="alert" className="mt-5 border border-red-400/30 bg-red-400/[0.06] p-4 text-xs text-red-200"><p className="font-semibold">CRM data could not be loaded or saved.</p><p className="mt-1">{loadError}</p><button type="button" onClick={() => void loadAll()} className="mt-3 underline underline-offset-4">Try again</button></div>}
        {actionFeedback && <p role="status" className="mt-4 border border-emerald-400/20 bg-emerald-400/[0.05] p-3 text-xs text-emerald-200">{actionFeedback}</p>}

        {/* Tabs */}
        <div className="mt-6 flex gap-4 border-b border-hairline pb-3">
          <button
            type="button"
            onClick={() => setTab('BOOKINGS')}
            className={`text-xs uppercase tracking-editorial ${
              tab === 'BOOKINGS' ? 'text-copper' : 'text-muted hover:text-ivory'
            }`}
          >
            Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('INQUIRIES')}
            className={`text-xs uppercase tracking-editorial ${
              tab === 'INQUIRIES' ? 'text-copper' : 'text-muted hover:text-ivory'
            }`}
          >
            Public Inquiries ({inquiries.filter((i) => i.status === 'NEW').length} New)
          </button>
        </div>

        {tab === 'BOOKINGS' ? (
          <>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search client, city, event type..."
                  className="w-full border border-hairline bg-charcoal py-2.5 pl-10 pr-4 text-xs text-ivory focus:border-copper focus:outline-none"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-hairline bg-charcoal px-4 py-2.5 text-xs text-ivory focus:border-copper focus:outline-none"
              >
                <option value="ALL">All Active Statuses</option>
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-6 overflow-x-auto border border-hairline">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead className="border-b border-hairline bg-charcoal uppercase tracking-editorial text-copper">
                  <tr>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Event &amp; Date</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Delivery</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline bg-void">
                  {loading ? (
                    <tr><td colSpan={6} className="px-4 py-12 text-center text-muted">Loading bookings…</td></tr>
                  ) : filteredBookings.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-12 text-center"><p className="text-sm text-ivory">{search || statusFilter !== 'ALL' ? 'No bookings match this filter.' : 'No bookings yet.'}</p><p className="mt-1 text-xs text-muted">New public enquiries appear in the Public Inquiries tab after they are submitted.</p></td></tr>
                  ) : filteredBookings.map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-ivory">{b.client_name}</p>
                        <p className="text-muted">{b.phone}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-ivory">{b.event_type}</p>
                        <p className="text-muted">{b.event_date}</p>
                      </td>
                      <td className="px-4 py-3.5 text-muted">{b.location}</td>
                      <td className="px-4 py-3.5">
                        <span className="border border-copper/40 px-2 py-0.5 text-[10px] uppercase tracking-editorial text-copper">
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-muted">{b.delivery_status}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openEdit(b)}
                            className="text-ivory underline decoration-copper/60 underline-offset-4 hover:text-copper"
                          >
                            Edit
                          </button>
                          {b.status !== 'CANCELLED' && (
                            <button
                              type="button"
                              onClick={() => void handleArchiveCancel(b)}
                              title="Cancel & Archive"
                              className="text-muted hover:text-copper"
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="mt-6 space-y-4">
            {loading ? (
              <div className="border border-hairline bg-charcoal/30 p-10 text-center text-sm text-muted">Loading public inquiries…</div>
            ) : loadError ? (
              <div role="alert" className="border border-red-400/30 bg-red-400/[0.06] p-8 text-center text-sm text-red-200">CRM access failed. Resolve the error above and refresh the list.</div>
            ) : inquiries.length === 0 ? (
              <div className="border border-dashed border-hairline bg-charcoal/20 p-10 text-center">
                <p className="font-serif text-2xl text-ivory">No public inquiries yet.</p>
                <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-muted">When someone submits the FRAMVIX contact form successfully, the enquiry is saved here automatically. Use Refresh to check again.</p>
                <button type="button" onClick={() => void loadAll()} className="mt-5 inline-flex items-center gap-2 rounded-full border border-copper/50 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-copper"><RefreshCw className="h-3.5 w-3.5" /> Refresh inquiries</button>
              </div>
            ) : inquiries.map((inq) => (
              <div key={inq.id} className="border border-hairline bg-charcoal/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-xl text-ivory">{inq.name}</h3>
                    <p className="text-xs text-muted">
                      {inq.event_type} &middot; {inq.event_date || 'Date TBD'} &middot;{' '}
                      {inq.event_location}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="border border-hairline px-2.5 py-1 text-[10px] uppercase tracking-editorial text-copper">
                      {inq.status}
                    </span>
                    {inq.status === 'NEW' && (
                      <button
                        type="button"
                        onClick={() => void convertInquiryToBooking(inq)}
                        className="border border-copper px-3 py-1.5 text-[10px] uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
                      >
                        Convert to Booking
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-xs text-ivory/90">{inq.message}</p>
                <p className="mt-2 text-[11px] text-muted">
                  {inq.phone} &middot; {inq.email}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Booking Create / Edit Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-void/90 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:px-6 sm:py-6">
            <form
              onSubmit={handleSave}
              className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-hairline bg-charcoal p-4 shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:rounded-3xl sm:p-7"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="font-serif text-2xl text-ivory">
                  {editingId ? 'Edit Booking' : 'New Booking'}
                </h2>
                <button type="button" onClick={() => setModalOpen(false)}>
                  <X className="h-4 w-4 text-muted" />
                </button>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-muted">Start with the essentials. Optional production and payment notes are tucked into Additional details.</p>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Assign Client Record (Optional)
                  </label>
                  <select
                    value={form.client_id}
                    onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  >
                    <option value="">-- Unassigned --</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name} ({c.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Client Name *
                  </label>
                  <input
                    required
                    value={form.client_name}
                    onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Phone *
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Event Type *
                  </label>
                  <input
                    required
                    value={form.event_type}
                    onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Location *
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <details className="sm:col-span-2 rounded-xl border border-[#e9e1e9] bg-white p-3">
                  <summary className="cursor-pointer list-none text-xs font-semibold text-[#735d8f]">
                    Additional details <span className="ml-1 font-normal text-[#9a909e]">· time, package, payment and internal notes</span>
                  </summary>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Event Time
                  </label>
                  <input
                    value={form.event_time}
                    onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                    placeholder="e.g. 5:00 PM onwards"
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Booking Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as BookingStatus })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  >
                    {BOOKING_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Delivery Status
                  </label>
                  <select
                    value={form.delivery_status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        delivery_status: e.target.value as BookingRow['delivery_status'],
                      })
                    }
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  >
                    {['PENDING', 'CURATING', 'IN_PROGRESS', 'READY', 'DELIVERED'].map((ds) => (
                      <option key={ds} value={ds}>
                        {ds}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Package / Service Details
                  </label>
                  <input
                    value={form.package_details}
                    onChange={(e) => setForm({ ...form, package_details: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Offline Payment Notes (Manual Studio Record Only — No Online Checkout)
                  </label>
                  <input
                    value={form.offline_payment_notes}
                    onChange={(e) => setForm({ ...form, offline_payment_notes: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Internal Studio Notes
                  </label>
                  <textarea
                    rows={2}
                    value={form.internal_notes}
                    onChange={(e) => setForm({ ...form, internal_notes: e.target.value })}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                  </div>
                </details>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-hairline px-5 py-2.5 text-xs uppercase tracking-editorial text-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="border border-copper bg-copper px-6 py-2.5 text-xs font-medium uppercase tracking-editorial text-void"
                >
                  Save Booking
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
