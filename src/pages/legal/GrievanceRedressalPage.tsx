import { useEffect, useState, type FormEvent } from 'react';
import { Check, Search } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { legalConfig } from '@/data/legalConfig';
import { useAuth } from '@/contexts/AuthContext';
import { generateReferenceNumber, isSupabaseConfigured, supabase } from '@/lib/supabase';

export function GrievanceRedressalPage() {
  const { user } = useAuth();
  const [publicContact, setPublicContact] = useState<{ contactName: string; email: string }>({
    contactName: legalConfig.grievanceContact.contactPerson,
    email: legalConfig.grievanceContact.contactEmail,
  });

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    const loadPublicContact = async () => {
      try {
        const { data, error } = await client
          .from('site_settings')
          .select('value_json')
          .eq('key', 'legal_contact_config')
          .eq('is_public', true)
          .maybeSingle();
        if (error || !data || !active) return;
        const values = data.value_json as Record<string, unknown>;
        setPublicContact((current) => ({
          contactName: typeof values.grievanceContactName === 'string' ? values.grievanceContactName : current.contactName,
          email: typeof values.grievanceEmail === 'string' ? values.grievanceEmail : current.email,
        }));
      } catch {
        // Keep the static fallback if the settings endpoint is unavailable.
      }
    };
    void loadPublicContact();
    return () => { active = false; };
  }, []);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [relatedRef, setRelatedRef] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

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

    if (
      !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !subject.trim() ||
      description.trim().length < 15
    ) {
      setError('Please complete all required fields with at least 15 characters describing your concern.');
      return;
    }

    const refNo = generateReferenceNumber('GR');
    setSubmitting(true);

    try {
      if (supabase && isSupabaseConfigured) {
        const { error: dbErr } = await supabase.from('grievance_requests').insert({
          reference_number: refNo,
          user_id: user?.id ?? null,
          complainant_name: name.trim(),
          complainant_email: email.trim(),
          complainant_phone: phone.trim() || null,
          subject: subject.trim(),
          related_reference: relatedRef.trim() || null,
          description: description.trim(),
          status: 'OPEN',
        });
        if (dbErr) throw dbErr;
      }
      setReference(refNo);
      setSubject('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit grievance.');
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
      setLookupMsg('Status tracking requires live Supabase database connectivity.');
      return;
    }

    const { data, error: rpcErr } = await supabase.rpc('lookup_privacy_reference', {
      ref_code: lookupCode.trim(),
    });

    if (rpcErr || !data || data.length === 0) {
      setLookupMsg('No grievance found with that reference number.');
      return;
    }

    setLookupResult(data[0]);
  };

  return (
    <>
      <SEO
        title="Grievance Redressal — FRAMVIX Studio"
        description="Raise and track a privacy or personal data grievance with FRAMVIX Studio."
        path="/grievance-redressal"
      />

      <section className="bg-void pb-24 pt-32 sm:pb-32 sm:pt-40">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Grievance Mechanism"
            title="Grievance Redressal."
            subtitle="Report a concern regarding personal data handling, unauthorized publication, consent withdrawal delays, or account security."
          />

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="space-y-5 border border-hairline bg-charcoal/40 p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs uppercase tracking-editorial text-ivory">
                      Your Name <span className="text-copper">*</span>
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
                      Phone (Optional)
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
                      Related Request Ref (Optional)
                    </label>
                    <input
                      type="text"
                      value={relatedRef}
                      onChange={(e) => setRelatedRef(e.target.value)}
                      placeholder="FVX-PR-..."
                      className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-editorial text-ivory">
                    Subject <span className="text-copper">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Concise summary of your grievance"
                    className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-editorial text-ivory">
                    Detailed Description <span className="text-copper">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
                  />
                </div>

                {error && <p className="text-xs text-copper">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="border border-copper bg-copper px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-void hover:bg-copper-soft disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Grievance'}
                </button>

                {reference && (
                  <div className="border border-copper/50 bg-void p-4 text-xs text-ivory">
                    <div className="flex items-center gap-2 text-copper">
                      <Check className="h-4 w-4" />
                      <span className="font-medium">Grievance Reference: {reference}</span>
                    </div>
                    <p className="mt-1.5 text-muted">
                      Keep this reference number to check resolution updates.
                    </p>
                  </div>
                )}
              </form>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="border border-hairline bg-charcoal/50 p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-light text-ivory">
                  Privacy &amp; Grievance Contact
                </h2>
                <dl className="mt-4 space-y-2 text-xs text-muted">
                  <div>
                    <dt className="text-ivory">Designated Contact</dt>
                    <dd>{publicContact.contactName}</dd>
                  </div>
                  <div>
                    <dt className="text-ivory">Email</dt>
                    <dd>{publicContact.email}</dd>
                  </div>
                  <div>
                    <dt className="text-ivory">Phone</dt>
                    <dd>{legalConfig.grievanceContact.contactPhone}</dd>
                  </div>
                  <div>
                    <dt className="text-ivory">Expected Acknowledgement</dt>
                    <dd>{legalConfig.grievanceContact.expectedAcknowledgement}</dd>
                  </div>
                </dl>
              </div>

              <div className="border border-hairline bg-charcoal/50 p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-light text-ivory">Track Grievance</h2>
                <form onSubmit={handleLookup} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={lookupCode}
                    onChange={(e) => setLookupCode(e.target.value)}
                    placeholder="FVX-GR-YYYYMMDD-XXXXX"
                    className="flex-1 border border-hairline bg-void px-3.5 py-2.5 text-xs text-ivory focus:border-copper focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 border border-copper px-4 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Check</span>
                  </button>
                </form>

                {lookupMsg && <p className="mt-3 text-xs text-muted">{lookupMsg}</p>}
                {lookupResult && (
                  <div className="mt-4 border border-copper/40 bg-void p-4 text-xs">
                    <p className="uppercase tracking-editorial text-copper">
                      Status: {lookupResult.status}
                    </p>
                    <p className="mt-1 text-muted">
                      Updated: {new Date(lookupResult.updated_at).toLocaleString()}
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
