import { useState, type FormEvent } from 'react';
import { Check, Search, Shield } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { useAuth } from '@/contexts/AuthContext';
import { generateReferenceNumber, isSupabaseConfigured, supabase } from '@/lib/supabase';

const REQUEST_TYPES = [
  { value: 'ACCESS', label: 'Access Personal Data Summary' },
  { value: 'CORRECTION', label: 'Correction / Update of Information' },
  { value: 'ERASURE', label: 'Erasure / Deletion Request (Subject to Legal Retention)' },
  { value: 'CONSENT_WITHDRAWAL', label: 'Withdrawal of Consent' },
  { value: 'NOMINATION', label: 'Nomination of Representative' },
] as const;

export function PrivacyRequestsPage() {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [requestType, setRequestType] = useState<string>('ACCESS');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [persistedToDb, setPersistedToDb] = useState(false);

  // Reference tracker
  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState<{
    status: string;
    submitted_at: string;
    updated_at: string;
  } | null>(null);
  const [lookupMsg, setLookupMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || details.trim().length < 10) {
      setError('Please enter your name, a valid email address, and request details (10+ characters).');
      return;
    }

    const refNo = generateReferenceNumber('PR');
    setSubmitting(true);

    try {
      if (supabase && isSupabaseConfigured) {
        const { error: dbErr } = await supabase.from('privacy_requests').insert({
          reference_number: refNo,
          user_id: user?.id ?? null,
          requester_name: name.trim(),
          requester_email: email.trim(),
          requester_phone: phone.trim() || null,
          request_type: requestType,
          details: details.trim(),
          status: 'SUBMITTED',
        });
        if (dbErr) throw dbErr;
        setPersistedToDb(true);
      } else {
        setPersistedToDb(false);
      }
      setReference(refNo);
      setDetails('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupMsg('');
    setLookupResult(null);
    if (!lookupCode.trim()) return;

    if (!supabase || !isSupabaseConfigured) {
      setLookupMsg('Reference tracking requires live database connectivity.');
      return;
    }

    const { data, error: rpcErr } = await supabase.rpc('lookup_privacy_reference', {
      ref_code: lookupCode.trim(),
    });

    if (rpcErr || !data || data.length === 0) {
      setLookupMsg('No matching request found for that reference number.');
      return;
    }

    setLookupResult(data[0]);
  };

  return (
    <>
      <SEO
        title="Data Principal Rights Requests — FRAMVIX Studio"
        description="Submit and track DPDP Act data access, correction, erasure, consent withdrawal, or nomination requests."
        path="/privacy-requests"
      />

      <section className="bg-void pb-24 pt-32 sm:pb-32 sm:pt-40">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Data Principal Rights"
            title="Privacy & Data Requests."
            subtitle="Submit a formal request under our DPDP readiness workflow and receive a reference number for verification and audit tracking."
          />

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Submission Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="space-y-5 border border-hairline bg-charcoal/40 p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ivory">
                      Full Name <span className="text-copper">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ivory">
                      Email Address <span className="text-copper">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ivory">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ivory">
                      Request Type <span className="text-copper">*</span>
                    </label>
                    <select
                      value={requestType}
                      onChange={(e) => setRequestType(e.target.value)}
                      className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
                    >
                      {REQUEST_TYPES.map((rt) => (
                        <option key={rt.value} value={rt.value} className="bg-void">
                          {rt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-editorial text-ivory">
                    Request Details <span className="text-copper">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Describe the personal data, public website content, or privacy preference your request relates to..."
                    className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
                  />
                </div>

                <p className="text-xs leading-relaxed text-muted">
                  Note: Identity verification is required before fulfilling access or erasure
                  requests. Records subject to mandatory statutory retention cannot be automatically
                  erased; if retention applies, we will record and explain the legal basis.
                </p>

                {error && <p className="text-xs text-copper">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 border border-copper bg-copper px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-void hover:bg-copper-soft disabled:opacity-60"
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Submit Privacy Request'}</span>
                </button>

                {reference && (
                  <div className="border border-copper/50 bg-void p-5 text-sm">
                    <div className="flex items-center gap-2 text-copper">
                      <Check className="h-4 w-4" />
                      <span className="font-medium">Reference Number: {reference}</span>
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      {persistedToDb
                        ? 'Your request has been logged in the FRAMVIX Privacy Queue for identity verification and review.'
                        : 'Database connectivity is not configured in this environment, so this reference number was generated locally for demonstration.'}
                    </p>
                  </div>
                )}
              </form>
            </div>

            {/* Status Tracker */}
            <div className="lg:col-span-5">
              <div className="border border-hairline bg-charcoal/50 p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-light text-ivory">
                  Track Request Status
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Enter your reference number (e.g. <code>FVX-PR-...</code>) to view current review
                  progress.
                </p>

                <form onSubmit={handleLookup} className="mt-5 flex gap-2">
                  <input
                    type="text"
                    value={lookupCode}
                    onChange={(e) => setLookupCode(e.target.value)}
                    placeholder="FVX-PR-YYYYMMDD-XXXXX"
                    className="flex-1 border border-hairline bg-void px-3.5 py-2.5 text-xs text-ivory focus:border-copper focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Check status"
                    className="inline-flex items-center gap-1.5 border border-copper px-4 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Check</span>
                  </button>
                </form>

                {lookupMsg && <p className="mt-4 text-xs text-muted">{lookupMsg}</p>}

                {lookupResult && (
                  <div className="mt-5 space-y-2 border border-copper/40 bg-void p-4 text-xs">
                    <p className="uppercase tracking-editorial text-copper">
                      Status: {lookupResult.status}
                    </p>
                    <p className="text-muted">
                      Submitted: {new Date(lookupResult.submitted_at).toLocaleString()}
                    </p>
                    <p className="text-muted">
                      Last Updated: {new Date(lookupResult.updated_at).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
