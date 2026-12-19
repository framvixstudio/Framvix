import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export function ReviewForm() {
  const [clientName, setClientName] = useState('');
  const [publicName, setPublicName] = useState('');
  const [eventType, setEventType] = useState('Wedding Photography');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    // A quiet honeypot for basic automated form spam.
    if (website.trim()) return;

    if (!supabase) {
      setError('The review form is temporarily unavailable. Please contact the studio on WhatsApp.');
      return;
    }
    if (!consent) {
      setError('Please confirm that FRAMVIX may publish your review before submitting.');
      return;
    }

    setSubmitting(true);
    const { error: submitError } = await supabase.from('studio_reviews').insert({
      client_name: clientName.trim(),
      public_name: publicName.trim() || clientName.trim(),
      event_type: eventType,
      rating,
      review_text: reviewText.trim(),
      contact_email: email.trim() || null,
      contact_phone: phone.trim() || null,
      publication_consent: true,
    });
    setSubmitting(false);

    if (submitError) {
      setError(submitError.message.includes('row-level security')
        ? 'We could not accept this review. Please check the form and try again.'
        : 'Something went wrong while sending your review. Please try again.');
      return;
    }

    setSubmitted(true);
    setClientName('');
    setPublicName('');
    setEventType('Wedding Photography');
    setRating(5);
    setReviewText('');
    setEmail('');
    setPhone('');
    setConsent(false);
  };

  if (submitted) {
    return (
      <div className="fvx-review-form-success" role="status">
        <span><CheckCircle2 size={26} /></span>
        <h3>Your words are with us. Thank you!</h3>
        <p>Your review has been saved in the FRAMVIX studio inbox. Our team will review it before it appears publicly.</p>
        <button type="button" className="fvx-button-secondary mt-5" onClick={() => setSubmitted(false)}>
          Send another review
        </button>
      </div>
    );
  }

  return (
    <form id="write-review" onSubmit={handleSubmit} className="fvx-review-form">
      <div className="fvx-review-form-heading">
        <span className="fvx-kicker">A note from you</span>
        <h2>How did it feel to be there?</h2>
        <p>Your experience can help another couple find the right people for their story.</p>
      </div>

      <div className="fvx-review-rating-input">
        <span>Your overall experience</span>
        <div role="radiogroup" aria-label="Rating from one to five stars" className="flex items-center gap-2">
          {Array.from({ length: 5 }).map((_, index) => {
            const value = index + 1;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} out of 5 stars`}
                onClick={() => setRating(value)}
                className={rating >= value ? 'is-selected' : ''}
              >
                <Star size={25} fill={rating >= value ? 'currentColor' : 'none'} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="fvx-form-label">
          Your name *
          <input required minLength={2} maxLength={120} value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Your full name" />
        </label>
        <label className="fvx-form-label">
          Name to display publicly
          <input maxLength={80} value={publicName} onChange={(e) => setPublicName(e.target.value)} placeholder="Leave blank to use your name" />
        </label>
        <label className="fvx-form-label">
          What did we photograph? *
          <select value={eventType} onChange={(e) => setEventType(e.target.value)}>
            <option>Wedding Photography</option>
            <option>Wedding Film</option>
            <option>Pre-Wedding</option>
            <option>Engagement</option>
            <option>Mehndi &amp; Celebrations</option>
            <option>Event Coverage</option>
            <option>Other</option>
          </select>
        </label>
        <label className="fvx-form-label">
          WhatsApp number (optional)
          <input type="tel" maxLength={25} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91…" />
        </label>
        <label className="fvx-form-label sm:col-span-2">
          Email (optional)
          <input type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </label>
      </div>

      <label className="fvx-form-label">
        Your experience *
        <textarea required minLength={20} maxLength={1800} rows={5} value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Tell us what stood out, how the team made you feel, or the moment you keep coming back to…" />
        <small className="self-end font-normal text-[#8a818d]">{reviewText.length}/1800</small>
      </label>

      <label className="fvx-review-consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
        <span>I give FRAMVIX Studio permission to display this review on its website using the public name above. My email and phone number will remain private.</span>
      </label>

      <div className="fvx-honeypot" aria-hidden="true">
        <label>Website <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>

      {error && <p role="alert" className="fvx-review-form-error">{error}</p>}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-[#837a86]">Reviews are checked by our studio team before publication. We never publish private contact details.</p>
        <button type="submit" disabled={submitting} className="fvx-button-primary shrink-0 disabled:cursor-wait disabled:opacity-60">
          {submitting ? 'Sending review…' : 'Send my review'} <Send size={15} />
        </button>
      </div>
    </form>
  );
}
