import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PublicPageHero } from '@/components/PublicPageHero';
import { portfolioFrames } from '@/data/portfolio';
import { Reveal } from '@/components/Reveal';
import { siteConfig } from '@/data/siteConfig';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { legalConfig } from '@/data/legalConfig';

const EVENT_TYPES = [
  'Wedding',
  'Pre-Wedding',
  'Engagement',
  'Mehndi',
  'Events',
  'Other',
] as const;

interface InquiryFormState {
  name: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  message: string;
}

type FormErrors = Partial<Record<keyof InquiryFormState, string>>;

const initialForm: InquiryFormState = {
  name: '',
  phone: '',
  email: '',
  eventType: 'Wedding',
  eventDate: '',
  eventLocation: '',
  message: '',
};

export function ContactPage() {
  const contactFrame = portfolioFrames.find((frame) => !frame.isPlaceholder && !frame.src.includes('/media/placeholders/'));

  const [form, setForm] = useState<InquiryFormState>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'delivered' | 'prepared' | 'error'
  >('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [publicWhatsAppNumber, setPublicWhatsAppNumber] = useState(siteConfig.contact.whatsappNumber);
  const [publicPhoneDisplay, setPublicPhoneDisplay] = useState(siteConfig.contact.phoneDisplay);
  const [publicBookingEmail, setPublicBookingEmail] = useState(siteConfig.contact.email);
  const [publicInstagramHandle, setPublicInstagramHandle] = useState<string>(siteConfig.instagramHandle);
  const [lastSubmittedWhatsAppLink, setLastSubmittedWhatsAppLink] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadPublicContact = async () => {
      if (!supabase) return;
      const { data } = await supabase
        .from('site_settings')
        .select('key, value_json')
        .in('key', ['studio_profile', 'contact_config'])
        .eq('is_public', true);

      if (!active || !data) return;
      for (const row of data) {
        const value = row.value_json as Record<string, unknown>;
        if (row.key === 'studio_profile' && typeof value.instagram === 'string') {
          setPublicInstagramHandle(value.instagram.startsWith('@') ? value.instagram : `@${value.instagram}`);
        }
        if (row.key === 'contact_config') {
          if (typeof value.whatsappNumber === 'string') setPublicWhatsAppNumber(value.whatsappNumber);
          if (typeof value.phoneDisplay === 'string') setPublicPhoneDisplay(value.phoneDisplay);
          if (typeof value.email === 'string') setPublicBookingEmail(value.email);
        }
      }
    };
    void loadPublicContact();
    return () => { active = false; };
  }, []);

  const whatsappDigits = publicWhatsAppNumber.replace(/\D/g, '');
  const whatsappConfigured = whatsappDigits.length >= 8;
  const emailConfigured = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(publicBookingEmail.trim());
  const endpointConfigured = siteConfig.contact.formEndpoint.trim().length > 0;
  const backendConfigured = endpointConfigured || Boolean(supabase && isSupabaseConfigured);
  const publicInstagramUrl = `https://www.instagram.com/${publicInstagramHandle.replace(/^@/, '')}/`;
  const buildPublicWhatsAppLink = (message: string) => whatsappConfigured
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`
    : null;

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = 'Please enter your full name.';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 8) {
      next.phone = 'Please enter a valid contact phone number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.eventType) next.eventType = 'Please select an event type.';
    if (!form.eventDate.trim()) next.eventDate = 'Please share your tentative or fixed event date.';
    if (!form.eventLocation.trim()) next.eventLocation = 'Please specify the event city or venue.';
    if (form.message.trim().length < 10) {
      next.message = 'Please share a few details about your celebration (at least 10 characters).';
    }
    return next;
  };

  const formattedInquiryText = [
    `FRAMVIX Studio — Booking Inquiry`,
    `Name: ${form.name.trim()}`,
    `Phone: ${form.phone.trim()}`,
    `Email: ${form.email.trim()}`,
    `Event Type: ${form.eventType}`,
    `Event Date: ${form.eventDate.trim()}`,
    `Event Location: ${form.eventLocation.trim()}`,
    `Details: ${form.message.trim()}`,
  ].join('\n');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (!backendConfigured) {
      // Honest public-only mode: never claim backend email delivery when none is wired
      setStatus('prepared');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');
    const whatsappLinkForSubmission = buildPublicWhatsAppLink(formattedInquiryText);

    try {
      if (supabase && isSupabaseConfigured) {
        const { error: dbErr } = await supabase.from('inquiries').insert({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          event_type: form.eventType,
          event_date: form.eventDate || null,
          event_location: form.eventLocation.trim(),
          message: form.message.trim(),
          status: 'NEW',
          consent_version: legalConfig.privacyPolicyVersion,
          consent_recorded_at: new Date().toISOString(),
        });
        if (dbErr) throw dbErr;
      }

      if (endpointConfigured) {
        const res = await fetch(siteConfig.contact.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(form),
        });
        if (!res.ok) {
          throw new Error('Could not submit inquiry right now.');
        }
      }

      setStatus('delivered');
      setLastSubmittedWhatsAppLink(whatsappLinkForSubmission);
      setForm(initialForm);
    } catch {
      setStatus('error');
      setErrorMessage(
        'Direct submission failed. You can copy your inquiry summary or reach us on Instagram / WhatsApp.'
      );
    }
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(formattedInquiryText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      setCopiedSummary(false);
    }
  };

  const whatsappDirectLink = buildPublicWhatsAppLink(formattedInquiryText);
  const mailtoDirectLink = emailConfigured
    ? `mailto:${publicBookingEmail}?subject=${encodeURIComponent(
        `Booking Inquiry: ${form.eventType} — ${form.name}`
      )}&body=${encodeURIComponent(formattedInquiryText)}`
    : null;

  return (
    <>
      <SEO
        title="Book FRAMVIX Studio — Contact & Inquiries | Patna, India"
        description="Inquire about wedding photography, pre-wedding shoots, and cinematography with FRAMVIX Studio in Patna and across India."
        path="/contact"
      />

      <section id="page-content" className="bg-void pb-24 sm:pb-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <PublicPageHero
            eyebrow="Booking Inquiry"
            title="Tell us what"
            accent="you are celebrating."
            description="Share the date, place and feeling you have in mind. We will personally review your inquiry and help shape the right photography and film coverage."
            imageSrc={contactFrame?.src}
            imageAlt={contactFrame?.alt ?? "FRAMVIX Studio wedding photography"}
            imageLabel="Let's begin with a conversation"
            meta="Patna · Available across India"
          />

          <div id="collection-content" className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Info Panel */}
            <div className="space-y-8 lg:col-span-5">
              <Reveal>
                <div className="fvx-surface p-6 sm:p-9">
                  <h2 className="font-serif text-2xl font-light text-ivory">Studio Details</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    Based in Patna, Bihar and available for destination weddings and celebrations
                    across India.
                  </p>

                  <dl className="mt-7 space-y-5 border-t border-white/[0.08] pt-6 text-sm">
                    <div className="flex items-start gap-3.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
                      <div>
                        <dt className="text-[11px] uppercase tracking-editorial text-muted">
                          Base Location
                        </dt>
                        <dd className="mt-1 text-ivory">{siteConfig.locationFull}</dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
                      <div>
                        <dt className="text-[11px] uppercase tracking-editorial text-muted">
                          Instagram
                        </dt>
                        <dd className="mt-1">
                          <a
                            href={publicInstagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-ivory underline decoration-copper/50 underline-offset-4 transition-colors hover:text-copper"
                          >
                            {publicInstagramHandle}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
                      <div>
                        <dt className="text-[11px] uppercase tracking-editorial text-muted">
                          WhatsApp
                        </dt>
                        <dd className="mt-1">
                          {whatsappConfigured ? (
                            <a
                              href={buildPublicWhatsAppLink('Hello FRAMVIX Studio, I would like to inquire about booking a shoot.') ?? '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-ivory underline decoration-copper/50 underline-offset-4 hover:text-copper"
                            >
                              {publicPhoneDisplay || publicWhatsAppNumber || 'Message on WhatsApp'}
                            </a>
                          ) : (
                            <span className="text-xs text-muted">
                              Direct WhatsApp number pending — DM us on Instagram or submit the
                              inquiry form.
                            </span>
                          )}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
                      <div>
                        <dt className="text-[11px] uppercase tracking-editorial text-muted">
                          Email
                        </dt>
                        <dd className="mt-1">
                          {emailConfigured ? (
                            <a
                              href={`mailto:${publicBookingEmail}`}
                              className="text-ivory underline decoration-copper/50 underline-offset-4 hover:text-copper"
                            >
                              {publicBookingEmail}
                            </a>
                          ) : (
                            <span className="text-xs text-muted">
                              Direct booking email pending — use the form alongside or DM{' '}
                              {publicInstagramHandle}.
                            </span>
                          )}
                        </dd>
                      </div>
                    </div>
                  </dl>
                  <a
                    href={siteConfig.googleBusinessUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-7 flex items-center justify-between gap-4 border border-copper/35 bg-white/[0.02] p-4 transition-colors hover:border-copper/70"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-copper/10 text-copper">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-ivory">Find FRAMVIX on Google Maps</span>
                        <span className="mt-1 block text-xs leading-relaxed text-muted">Open our profile, directions and client reviews.</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-[10px] font-semibold uppercase tracking-editorial text-copper">Open profile ↗</span>
                  </a>
                </div>
              </Reveal>
            </div>

            {/* Right Booking Form */}
            <div className="lg:col-span-7">
              <Reveal delay={0.1}>
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="fvx-surface p-5 sm:p-8 lg:p-10"
                >
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs uppercase tracking-editorial text-ivory"
                      >
                        Name <span className="text-copper">*</span>
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'error-name' : undefined}
                        placeholder="Your full name"
                        className="fvx-field mt-2.5 w-full px-4 py-3.5 text-sm"
                      />
                      {errors.name && (
                        <p id="error-name" className="mt-1.5 text-xs text-copper">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs uppercase tracking-editorial text-ivory"
                      >
                        Phone Number <span className="text-copper">*</span>
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'error-phone' : undefined}
                        placeholder="+91 98XXX XXXXX"
                        className="fvx-field mt-2.5 w-full px-4 py-3.5 text-sm"
                      />
                      {errors.phone && (
                        <p id="error-phone" className="mt-1.5 text-xs text-copper">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs uppercase tracking-editorial text-ivory"
                      >
                        Email <span className="text-copper">*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'error-email' : undefined}
                        placeholder="you@example.com"
                        className="mt-2.5 w-full border border-hairline bg-void px-4 py-3.5 text-sm text-ivory placeholder:text-muted/60 focus:border-copper focus:outline-none"
                      />
                      {errors.email && (
                        <p id="error-email" className="mt-1.5 text-xs text-copper">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* Event Type */}
                    <div>
                      <label
                        htmlFor="contact-event-type"
                        className="block text-xs uppercase tracking-editorial text-ivory"
                      >
                        Event Type <span className="text-copper">*</span>
                      </label>
                      <select
                        id="contact-event-type"
                        name="eventType"
                        required
                        value={form.eventType}
                        onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                        className="fvx-field mt-2.5 w-full px-4 py-3.5 text-sm"
                      >
                        {EVENT_TYPES.map((type) => (
                          <option key={type} value={type} className="bg-void text-ivory">
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Event Date */}
                    <div>
                      <label
                        htmlFor="contact-date"
                        className="block text-xs uppercase tracking-editorial text-ivory"
                      >
                        Event Date <span className="text-copper">*</span>
                      </label>
                      <input
                        id="contact-date"
                        name="eventDate"
                        type="date"
                        required
                        value={form.eventDate}
                        onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                        aria-invalid={Boolean(errors.eventDate)}
                        aria-describedby={errors.eventDate ? 'error-date' : undefined}
                        className="mt-2.5 w-full border border-hairline bg-void px-4 py-3.5 text-sm text-ivory focus:border-copper focus:outline-none"
                      />
                      {errors.eventDate && (
                        <p id="error-date" className="mt-1.5 text-xs text-copper">
                          {errors.eventDate}
                        </p>
                      )}
                    </div>

                    {/* Event Location */}
                    <div>
                      <label
                        htmlFor="contact-location"
                        className="block text-xs uppercase tracking-editorial text-ivory"
                      >
                        Event Location <span className="text-copper">*</span>
                      </label>
                      <input
                        id="contact-location"
                        name="eventLocation"
                        type="text"
                        required
                        value={form.eventLocation}
                        onChange={(e) => setForm({ ...form, eventLocation: e.target.value })}
                        aria-invalid={Boolean(errors.eventLocation)}
                        aria-describedby={errors.eventLocation ? 'error-location' : undefined}
                        placeholder="City / Venue (e.g., Patna, Udaipur)"
                        className="mt-2.5 w-full border border-hairline bg-void px-4 py-3.5 text-sm text-ivory placeholder:text-muted/60 focus:border-copper focus:outline-none"
                      />
                      {errors.eventLocation && (
                        <p id="error-location" className="mt-1.5 text-xs text-copper">
                          {errors.eventLocation}
                        </p>
                      )}
                    </div>

                    {/* Message */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs uppercase tracking-editorial text-ivory"
                      >
                        Event Details &amp; Vision <span className="text-copper">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={5}
                        required
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? 'error-message' : undefined}
                        placeholder="Share the events you're planning (Haldi, Mehndi, Wedding, Reception), coverage days, or anything close to your heart..."
                        className="mt-2.5 w-full border border-hairline bg-void px-4 py-3.5 text-sm text-ivory placeholder:text-muted/60 focus:border-copper focus:outline-none"
                      />
                      {errors.message && (
                        <p id="error-message" className="mt-1.5 text-xs text-copper">
                          {errors.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Privacy Note */}
                  <p className="mt-5 text-xs leading-relaxed text-muted">
                    Privacy Note: Your event details are used solely to respond to your booking
                    inquiry and check date availability. Nothing is shared with third parties.
                  </p>

                  {/* Submit Button */}
                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="inline-flex items-center gap-2.5 border border-copper bg-copper px-7 py-4 text-xs font-medium uppercase tracking-editorial text-void transition-colors hover:bg-copper-soft disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {status === 'submitting'
                          ? 'Sending Inquiry...'
                          : endpointConfigured
                            ? 'Send Booking Inquiry'
                            : 'Prepare Booking Inquiry'}
                      </span>
                    </button>
                  </div>

                  {/* Honest public-only mode when no backend endpoint is configured */}
                  {status === 'prepared' && (
                    <div
                      role="status"
                      className="mt-6 border border-copper/50 bg-void p-5 text-sm text-ivory"
                    >
                      <p className="font-medium text-copper">
                        Inquiry Prepared (Direct Delivery Setup Pending)
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-muted">
                        Direct automated email delivery is not yet connected, so your inquiry has
                        been formatted below for immediate copy or direct Instagram message:
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={handleCopySummary}
                          className="inline-flex items-center gap-2 border border-hairline px-4 py-2.5 text-xs uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
                        >
                          {copiedSummary ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-copper" />
                              <span>Copied Inquiry</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Inquiry Details</span>
                            </>
                          )}
                        </button>

                        {whatsappDirectLink && (
                          <a
                            href={whatsappDirectLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 border border-copper px-4 py-2.5 text-xs uppercase tracking-editorial text-copper transition-colors hover:bg-copper hover:text-void"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>Send via WhatsApp</span>
                          </a>
                        )}

                        {mailtoDirectLink && (
                          <a
                            href={mailtoDirectLink}
                            className="inline-flex items-center gap-2 border border-hairline px-4 py-2.5 text-xs uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>Send via Email</span>
                          </a>
                        )}

                        <a
                          href={publicInstagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 border border-hairline px-4 py-2.5 text-xs uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
                        >
                          <Instagram className="h-3.5 w-3.5 text-copper" />
                          <span>DM {siteConfig.instagramHandle}</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {status === 'error' && (
                    <div
                      role="alert"
                      className="mt-6 flex items-start gap-3 border border-copper bg-void p-5 text-sm text-ivory"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
                      <p className="text-xs text-muted">{errorMessage}</p>
                    </div>
                  )}
                </form>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {status === 'delivered' && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="presentation"
          onClick={() => setStatus('idle')}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="inquiry-success-title"
            aria-describedby="inquiry-success-description"
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-copper/30 bg-[#17151a] p-7 text-center shadow-2xl sm:p-9"
          >
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-300/25 bg-emerald-300/10 text-emerald-200">
              <Check className="h-7 w-7" />
            </span>
            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-copper">Inquiry received</p>
            <h2 id="inquiry-success-title" className="mt-2 font-serif text-3xl font-light text-ivory">Thank you for reaching out.</h2>
            <p id="inquiry-success-description" className="mt-3 text-sm leading-relaxed text-muted">
              Your booking inquiry has been submitted successfully. The FRAMVIX team will review your event details and get back to you.
            </p>
            {lastSubmittedWhatsAppLink && (
              <a href={lastSubmittedWhatsAppLink} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full border border-copper/50 px-5 py-3 text-xs font-semibold text-copper hover:bg-copper/10">
                <MessageCircle className="h-4 w-4" /> Continue on WhatsApp
              </a>
            )}
            <button
              type="button"
              autoFocus
              onClick={() => setStatus('idle')}
              className="mt-6 block w-full rounded-full bg-copper px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-void transition hover:bg-copper-soft"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
