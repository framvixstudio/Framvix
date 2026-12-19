import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Check, CheckCircle2, ExternalLink, MessageCircle, Plus, Search, Star, X } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ARCHIVED';
type ReviewSource = 'WEBSITE' | 'WHATSAPP' | 'EMAIL' | 'SOCIAL' | 'IN_PERSON' | 'OTHER';

interface ReviewRow {
  id: string;
  client_name: string;
  public_name: string;
  event_type: string;
  rating: number;
  review_text: string;
  contact_email: string | null;
  contact_phone: string | null;
  publication_consent: boolean;
  status: ReviewStatus;
  source: ReviewSource;
  is_featured: boolean;
  internal_notes: string | null;
  created_at: string;
  approved_at: string | null;
}

const statusOptions: ReviewStatus[] = ['PENDING', 'APPROVED', 'REJECTED', 'ARCHIVED'];

function StatusBadge({ status }: { status: ReviewStatus }) {
  return <span className={`fvx-admin-review-status is-${status.toLowerCase()}`}>{status}</span>;
}

function whatsappLink(phone: string | null, name: string) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${name}, this is FRAMVIX Studio. Thank you for sharing your experience with us.`)}`;
}

export function AdminReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ReviewStatus | 'ALL'>('ALL');
  const [activeReview, setActiveReview] = useState<ReviewRow | null>(null);
  const [newReviewOpen, setNewReviewOpen] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualPublicName, setManualPublicName] = useState('');
  const [manualEvent, setManualEvent] = useState('Wedding Photography');
  const [manualPhone, setManualPhone] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualText, setManualText] = useState('');
  const [manualRating, setManualRating] = useState(5);
  const [manualConsent, setManualConsent] = useState(false);
  const [manualError, setManualError] = useState('');

  const loadReviews = useCallback(async () => {
    if (!supabase) {
      setLoadError('Supabase is not configured in this environment.');
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('studio_reviews')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      setLoadError(error.message);
    } else {
      setReviews((data as ReviewRow[]) ?? []);
      setLoadError('');
    }
    setLoading(false);
  }, []);

  useEffect(() => { void loadReviews(); }, [loadReviews]);

  const filteredReviews = useMemo(() => reviews.filter((review) => {
    if (filter !== 'ALL' && review.status !== filter) return false;
    const search = query.trim().toLowerCase();
    if (!search) return true;
    return [review.client_name, review.public_name, review.event_type, review.review_text, review.contact_email ?? '', review.contact_phone ?? '']
      .some((value) => value.toLowerCase().includes(search));
  }), [reviews, filter, query]);

  const pendingCount = reviews.filter((review) => review.status === 'PENDING').length;
  const publishedCount = reviews.filter((review) => review.status === 'APPROVED' && review.publication_consent).length;

  const updateReview = async (review: ReviewRow, updates: Partial<ReviewRow>, success: string) => {
    if (!supabase) return;
    setSavingId(review.id);
    setActionMessage('');
    const { error } = await supabase.from('studio_reviews').update({
      ...updates,
      ...(updates.status === 'APPROVED' ? { approved_at: new Date().toISOString(), approved_by: user?.id ?? null } : {}),
      ...(updates.status && updates.status !== 'APPROVED' ? { approved_at: null, approved_by: null } : {}),
    }).eq('id', review.id);
    setSavingId(null);
    if (error) {
      setActionMessage(`Could not update review: ${error.message}`);
      return;
    }
    setActionMessage(success);
    if (activeReview?.id === review.id) setActiveReview({ ...review, ...updates });
    await loadReviews();
  };

  const submitManualReview = async (event: FormEvent) => {
    event.preventDefault();
    setManualError('');
    if (!supabase) return;
    if (!manualName.trim() || !manualText.trim()) {
      setManualError('Add the client name and their review first.');
      return;
    }
    const { error } = await supabase.from('studio_reviews').insert({
      client_name: manualName.trim(),
      public_name: manualPublicName.trim() || manualName.trim(),
      event_type: manualEvent,
      rating: manualRating,
      review_text: manualText.trim(),
      contact_phone: manualPhone.trim() || null,
      contact_email: manualEmail.trim() || null,
      publication_consent: manualConsent,
      source: 'WHATSAPP',
      status: 'PENDING',
    });
    if (error) {
      setManualError(error.message);
      return;
    }
    setManualName('');
    setManualPublicName('');
    setManualEvent('Wedding Photography');
    setManualPhone('');
    setManualEmail('');
    setManualText('');
    setManualRating(5);
    setManualConsent(false);
    setNewReviewOpen(false);
    setActionMessage('WhatsApp review saved to the studio inbox for moderation.');
    await loadReviews();
  };

  return (
    <>
      <SEO title="Client Reviews — Admin | FRAMVIX Studio" description="Moderate client reviews and manage public testimonials." path="/admin/reviews" noIndex />
      <AdminLayout>
        <div className="fvx-admin-reviews-heading">
          <div>
            <span className="fvx-kicker">Client voice &amp; reputation</span>
            <h1>Kind words, <em>carefully kept.</em></h1>
            <p>Review new feedback, confirm permission and choose what appears on the public website.</p>
          </div>
          <button type="button" className="fvx-button-primary" onClick={() => setNewReviewOpen(true)}>
            <Plus size={16} /> Add WhatsApp review
          </button>
        </div>

        <div className="fvx-admin-review-stats">
          <article><small>Total received</small><strong>{reviews.length}</strong><span>All sources</span></article>
          <article><small>Needs review</small><strong>{pendingCount}</strong><span>Awaiting moderation</span></article>
          <article><small>Published</small><strong>{publishedCount}</strong><span>Visible on framvix.in</span></article>
        </div>

        {actionMessage && <p className="fvx-admin-review-message" role="status">{actionMessage}</p>}
        {loadError && <p className="fvx-review-form-error" role="alert">{loadError}</p>}

        <section className="fvx-admin-review-panel">
          <div className="fvx-admin-review-toolbar">
            <div className="fvx-admin-review-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, event or review…" /></div>
            <select value={filter} onChange={(event) => setFilter(event.target.value as ReviewStatus | 'ALL')} aria-label="Filter reviews">
              <option value="ALL">All reviews</option>
              {statusOptions.map((status) => <option value={status} key={status}>{status}</option>)}
            </select>
          </div>

          {loading ? <div className="fvx-reviews-empty">Loading studio reviews…</div> : filteredReviews.length === 0 ? (
            <div className="fvx-reviews-empty"><MessageCircle size={24} /><h3>No reviews in this view.</h3><p>New website and WhatsApp feedback will land here.</p></div>
          ) : (
            <div className="fvx-admin-review-list">
              {filteredReviews.map((review) => {
                const wa = whatsappLink(review.contact_phone, review.client_name);
                return (
                  <article className="fvx-admin-review-row" key={review.id}>
                    <div className="fvx-admin-review-main">
                      <div className="fvx-admin-review-row-head">
                        <div><strong>{review.client_name}</strong><span>{review.event_type} · {review.source}</span></div>
                        <StatusBadge status={review.status} />
                      </div>
                      <div className="fvx-review-stars-small">
                        {Array.from({ length: 5 }).map((_, index) => <Star key={index} size={13} fill={index < review.rating ? 'currentColor' : 'none'} />)}
                      </div>
                      <p>{review.review_text}</p>
                      <div className="fvx-admin-review-private">
                        <span>Public as: <b>{review.public_name}</b></span>
                        {review.contact_email && <span>{review.contact_email}</span>}
                        {review.contact_phone && <span>{review.contact_phone}</span>}
                        <span>{new Date(review.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        {wa && <a href={wa} target="_blank" rel="noreferrer"><MessageCircle size={13} /> Message on WhatsApp <ExternalLink size={12} /></a>}
                      </div>
                      <div className="fvx-admin-review-permission">
                        {review.publication_consent ? <CheckCircle2 size={14} /> : <X size={14} />}
                        {review.publication_consent ? 'Publication permission recorded' : 'Publication permission not recorded — keep private'}
                      </div>
                    </div>
                    <div className="fvx-admin-review-actions">
                      <button type="button" onClick={() => setActiveReview(review)}>Details / notes</button>
                      {review.status !== 'APPROVED' && (
                        <button type="button" disabled={!review.publication_consent || savingId === review.id} onClick={() => void updateReview(review, { status: 'APPROVED' }, 'Review approved and published.')}>
                          <Check size={14} /> Approve
                        </button>
                      )}
                      {review.status !== 'REJECTED' && (
                        <button type="button" disabled={savingId === review.id} onClick={() => void updateReview(review, { status: 'REJECTED' }, 'Review rejected and kept off the public site.')}>Reject</button>
                      )}
                      {review.status === 'APPROVED' && (
                        <button type="button" disabled={savingId === review.id} onClick={() => void updateReview(review, { is_featured: !review.is_featured }, review.is_featured ? 'Removed from featured reviews.' : 'Added to featured reviews.')}>
                          <Star size={14} fill={review.is_featured ? 'currentColor' : 'none'} /> {review.is_featured ? 'Unfeature' : 'Feature'}
                        </button>
                      )}
                      {review.status !== 'ARCHIVED' && (
                        <button type="button" disabled={savingId === review.id} onClick={() => void updateReview(review, { status: 'ARCHIVED' }, 'Review archived.')}>Archive</button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {activeReview && (
          <div className="fvx-admin-review-modal" role="presentation" onClick={() => setActiveReview(null)}>
            <section role="dialog" aria-modal="true" aria-label="Review details" onClick={(event) => event.stopPropagation()}>
              <div className="fvx-admin-review-modal-head"><div><span className="fvx-kicker">Private studio record</span><h2>{activeReview.client_name}</h2></div><button type="button" onClick={() => setActiveReview(null)} aria-label="Close"><X size={18} /></button></div>
              <p className="mt-2 text-xs text-[#817884]">{activeReview.event_type} · {activeReview.source}</p>
              <blockquote>{activeReview.review_text}</blockquote>
              <label className="fvx-form-label">Internal notes (never public)
                <textarea id="review-internal-notes" rows={4} defaultValue={activeReview.internal_notes ?? ''} placeholder="Follow-up notes, verification notes…" />
              </label>
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button className="fvx-button-secondary" type="button" onClick={() => setActiveReview(null)}>Close</button>
                <button className="fvx-button-primary" type="button" onClick={() => {
                  const field = document.getElementById('review-internal-notes') as HTMLTextAreaElement | null;
                  void updateReview(activeReview, { internal_notes: field?.value ?? '' }, 'Private notes saved.');
                }}>Save private notes</button>
              </div>
            </section>
          </div>
        )}

        {newReviewOpen && (
          <div className="fvx-admin-review-modal" role="presentation" onClick={() => setNewReviewOpen(false)}>
            <form role="dialog" aria-modal="true" aria-label="Add WhatsApp review" onSubmit={submitManualReview} onClick={(event) => event.stopPropagation()}>
              <div className="fvx-admin-review-modal-head"><div><span className="fvx-kicker">Studio entry</span><h2>Record a WhatsApp review</h2></div><button type="button" onClick={() => setNewReviewOpen(false)} aria-label="Close"><X size={18} /></button></div>
              <p className="text-xs text-[#817884]">Use this for a review received outside the website. Record publication permission separately; without it, the review stays private.</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="fvx-form-label">Client name *<input required maxLength={120} value={manualName} onChange={(e) => setManualName(e.target.value)} /></label>
                <label className="fvx-form-label">Public display name<input maxLength={80} value={manualPublicName} onChange={(e) => setManualPublicName(e.target.value)} placeholder="Optional" /></label>
                <label className="fvx-form-label">Event type<input required maxLength={100} value={manualEvent} onChange={(e) => setManualEvent(e.target.value)} /></label>
                <label className="fvx-form-label">WhatsApp number<input type="tel" maxLength={25} value={manualPhone} onChange={(e) => setManualPhone(e.target.value)} /></label>
                <label className="fvx-form-label sm:col-span-2">Email<input type="email" maxLength={254} value={manualEmail} onChange={(e) => setManualEmail(e.target.value)} /></label>
                <label className="fvx-form-label sm:col-span-2">Review text *<textarea required minLength={20} maxLength={1800} rows={4} value={manualText} onChange={(e) => setManualText(e.target.value)} /></label>
              </div>
              <div className="fvx-review-rating-input mt-4"><span>Rating</span><div className="flex gap-2">{Array.from({length:5}).map((_,i)=><button type="button" key={i} onClick={()=>setManualRating(i+1)} className={manualRating>i?'is-selected':''}><Star size={22} fill={manualRating>i?'currentColor':'none'}/></button>)}</div></div>
              <label className="fvx-review-consent mt-4"><input type="checkbox" checked={manualConsent} onChange={(e)=>setManualConsent(e.target.checked)}/><span>I have recorded the client's explicit permission to publish this review on the FRAMVIX website.</span></label>
              {manualError && <p className="fvx-review-form-error mt-3">{manualError}</p>}
              <div className="mt-5 flex flex-wrap justify-end gap-2"><button type="button" className="fvx-button-secondary" onClick={()=>setNewReviewOpen(false)}>Cancel</button><button type="submit" className="fvx-button-primary">Save to studio <Check size={14}/></button></div>
            </form>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
