import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { legalConfig } from '@/data/legalConfig';
import { siteConfig } from '@/data/siteConfig';
import { supabase } from '@/lib/supabase';

interface PublicLegalDetails {
  registeredLegalName: string;
  registeredAddress: string;
  grievanceContactName: string;
  grievanceEmail: string;
  privacyPolicyVersion: string;
}

export function PrivacyPolicyPage() {
  const [publicLegalDetails, setPublicLegalDetails] = useState<PublicLegalDetails>({
    registeredLegalName: legalConfig.businessEntity.registeredLegalName,
    registeredAddress: legalConfig.businessEntity.registeredAddress,
    grievanceContactName: legalConfig.grievanceContact.contactPerson,
    grievanceEmail: legalConfig.grievanceContact.contactEmail,
    privacyPolicyVersion: legalConfig.privacyPolicyVersion,
  });

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    const loadPublicLegalDetails = async () => {
      try {
        const { data, error } = await client
          .from('site_settings')
          .select('value_json')
          .eq('key', 'legal_contact_config')
          .eq('is_public', true)
          .maybeSingle();
        if (error || !data || !active) return;
        const values = data.value_json as Record<string, unknown>;
        setPublicLegalDetails((current) => ({
          registeredLegalName: typeof values.legalBusinessName === 'string' ? values.legalBusinessName : current.registeredLegalName,
          registeredAddress: typeof values.legalAddress === 'string' ? values.legalAddress : current.registeredAddress,
          grievanceContactName: typeof values.grievanceContactName === 'string' ? values.grievanceContactName : current.grievanceContactName,
          grievanceEmail: typeof values.grievanceEmail === 'string' ? values.grievanceEmail : current.grievanceEmail,
          privacyPolicyVersion: typeof values.privacyPolicyVersion === 'string' ? values.privacyPolicyVersion : current.privacyPolicyVersion,
        }));
      } catch {
        // Keep the published static fallback if the settings endpoint is unavailable.
      }
    };
    void loadPublicLegalDetails();
    return () => { active = false; };
  }, []);

  const legalDetailsConfigured = Boolean(
    publicLegalDetails.registeredLegalName.trim() &&
    publicLegalDetails.registeredAddress.trim() &&
    publicLegalDetails.grievanceContactName.trim() &&
    publicLegalDetails.grievanceEmail.trim()
  );

  return (
    <>
      <SEO
        title="Privacy Policy — FRAMVIX Studio"
        description="Privacy Policy and Digital Personal Data Protection (DPDP Act 2023 & Rules 2025) framework documentation for FRAMVIX Studio."
        path="/privacy-policy"
      />

      <section className="bg-void pb-24 pt-32 sm:pb-32 sm:pt-40">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <SectionHeading
            eyebrow={`Policy Version ${publicLegalDetails.privacyPolicyVersion} · Effective ${legalConfig.privacyPolicyEffectiveDate}`}
            title="Privacy Policy."
            subtitle="How FRAMVIX Studio collects, protects, processes, and respects your personal data, photographs, and films."
          />

          <div className="mt-10 border border-copper/40 bg-charcoal/60 p-6 text-xs leading-relaxed text-muted sm:text-sm">
            <p className="font-medium uppercase tracking-editorial text-copper">
              Indian Legal Framework &amp; Phased Readiness Notice
            </p>
            <p className="mt-2 text-ivory/90">
              This policy is structured around India&apos;s{' '}
              <strong>Digital Personal Data Protection Act, 2023</strong> and the{' '}
              <strong>Digital Personal Data Protection Rules, 2025</strong> (notified vide G.S.R.
              846(E) and G.S.R. 843(E) on November 13, 2025). FRAMVIX Studio builds these technical
              and governance controls proactively and does not claim formal legal certification or
              regulatory audit endorsement.
            </p>
            <ul className="mt-4 space-y-2 border-t border-hairline pt-4">
              {legalConfig.dpdpTimeline.map((item) => (
                <li key={item.phase}>
                  <span className="font-medium text-ivory">{item.phase}:</span>{' '}
                  <span className="text-muted">
                    {item.scope} — {item.summary}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {!legalDetailsConfigured && (
            <div role="status" className="mt-8 rounded-2xl border border-amber-400/25 bg-amber-400/[0.06] p-5 text-sm leading-relaxed text-amber-100/85">
              <p className="font-semibold">Pre-launch legal details still need to be completed.</p>
              <p className="mt-2 text-xs leading-6 text-amber-100/65">
                FRAMVIX Studio has not yet supplied its registered legal name, business address and designated privacy/grievance contact. This page is a technical policy draft, not a final legal notice. Complete these details and obtain an appropriate legal review before publishing the website.
              </p>
            </div>
          )}

          <article className="mt-12 space-y-10 text-sm leading-relaxed text-muted sm:text-base">
            <section>
              <h2 className="font-serif text-2xl font-light text-ivory">1. Who We Are</h2>
              <p className="mt-3">
                {legalConfig.businessEntity.studioName} is a wedding photography and cinematography
                studio operating from {legalConfig.businessEntity.operatingBase} and serving
                celebrations across India.
              </p>
              {(legalConfig.businessEntity.registeredLegalName || legalConfig.businessEntity.registeredAddress || legalConfig.businessEntity.registrationNote) ? (
                <dl className="mt-4 space-y-1.5 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 text-xs sm:text-sm">
                  {legalConfig.businessEntity.registeredLegalName && <div><dt className="inline text-white/45">Legal Entity Name: </dt><dd className="inline text-white/85">{legalConfig.businessEntity.registeredLegalName}</dd></div>}
                  {legalConfig.businessEntity.registeredAddress && <div><dt className="inline text-white/45">Registered Address: </dt><dd className="inline text-white/85">{legalConfig.businessEntity.registeredAddress}</dd></div>}
                  {legalConfig.businessEntity.registrationNote && <div><dt className="inline text-white/45">Registration Reference: </dt><dd className="inline text-white/85">{legalConfig.businessEntity.registrationNote}</dd></div>}
                </dl>
              ) : (
                <p className="mt-4 text-xs text-amber-100/65">Registered entity and address have not been supplied by the studio yet.</p>
              )}
            </section>

            <section>
              <h2 className="font-serif text-2xl font-light text-ivory">
                2. Personal Information We Collect
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>
                  <strong className="text-ivory">Booking Inquiry Data:</strong> Name, phone number,
                  email address, event type, event date, venue/location, and event vision details
                  submitted through our Contact page.
                </li>
                <li>
                  <strong className="text-ivory">Client Account Information:</strong> Name, partner
                  name, email, phone, and portal authentication credentials created strictly via
                  studio invitation (public client self-registration is disabled).
                </li>
                <li>
                  <strong className="text-ivory">Wedding Event Information:</strong> Ceremony
                  schedules, venues, package notes, and offline booking coordination notes.
                </li>
                <li>
                  <strong className="text-ivory">Photographs &amp; Videos:</strong> Curated still
                  images, highlight films, and original-resolution deliverables stored inside
                  private, access-controlled cloud buckets.
                </li>
                <li>
                  <strong className="text-ivory">Gallery &amp; Download Activity:</strong> Favourite
                  selections, permission changes, and download audit logs (client ID, media/album
                  ID, timestamp, and download type) generated when downloading authorized media.
                </li>
                <li>
                  <strong className="text-ivory">Technical &amp; Security Logs:</strong> Essential
                  authentication tokens, browser consent records, and server access logs needed to
                  secure private galleries and detect unauthorized access attempts.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-light text-ivory">
                3. Purposes of Processing &amp; Separate Publication Consent
              </h2>
              <p className="mt-3">
                We process booking, project, and gallery data solely to respond to inquiries, plan
                and deliver your wedding photography and films, maintain portal security, and fulfill
                statutory tax or legal obligations.
              </p>
              <p className="mt-3">
                <strong className="text-ivory">
                  Private Gallery Delivery vs. Public Portfolio Use:
                </strong>{' '}
                Receiving photographs or films in your private Client Portal does{' '}
                <em>not</em> constitute permission for public portfolio publication, Instagram
                features ({siteConfig.instagramHandle}), or promotional testimonials. Publication
                permissions are recorded separately and optionally, and declining promotional use
                never blocks private gallery delivery. Where identifiable wedding guests or minors
                appear, additional permission and guardian consent awareness apply.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-light text-ivory">
                4. Storage, Security &amp; Service Processors
              </h2>
              <p className="mt-3">
                Client galleries and original files are stored in private storage buckets—never
                exposed on public storage URLs. Access requires authenticated verification and
                short-lived signed URLs enforced server-side alongside Row Level Security (RLS) and
                HTTPS encryption in transit. Note that while we implement technical access controls,
                no web platform can completely prevent external screen captures of displayed images.
              </p>
              <div className="mt-4 space-y-2 border border-hairline bg-charcoal/40 p-5 text-xs sm:text-sm">
                <p className="font-medium uppercase tracking-editorial text-copper">
                  Infrastructure Service Providers
                </p>
                {legalConfig.processors.map((proc) => (
                  <p key={proc.name}>
                    <strong className="text-ivory">{proc.name}:</strong> {proc.purpose} (
                    {proc.location})
                  </p>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-light text-ivory">
                5. Data Sharing, Retention &amp; Deletion
              </h2>
              <p className="mt-3">
                FRAMVIX Studio does not sell or rent personal data. Information is shared only with
                essential infrastructure processors listed above or when required by applicable law.
                Inquiries and active client records are retained only as long as necessary for the
                specified purpose, active gallery delivery, or mandatory statutory retention (such as
                tax and accounting records). When retention is legally required, erasure requests are
                reviewed transparently rather than blindly deleting statutory records.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-light text-ivory">
                6. Your Rights, Consent Withdrawal &amp; Grievance Redressal
              </h2>
              <p className="mt-3">
                You may review or update cookie preferences, withdraw optional consent, or submit a
                request for access, correction, erasure, or nomination at any time through our
                self-service tools:
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/privacy-center"
                  className="border border-copper px-5 py-3 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
                >
                  Open Privacy Center
                </Link>
                <Link
                  to="/privacy-requests"
                  className="border border-hairline px-5 py-3 text-xs uppercase tracking-editorial text-ivory hover:border-copper"
                >
                  Submit Data Principal Request
                </Link>
                <Link
                  to="/grievance-redressal"
                  className="border border-hairline px-5 py-3 text-xs uppercase tracking-editorial text-ivory hover:border-copper"
                >
                  Grievance Redressal
                </Link>
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-light text-ivory">
                7. Privacy &amp; Grievance Contact
              </h2>
              <div className="mt-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 text-xs sm:text-sm">
                <p><strong className="text-white/85">Role:</strong> {legalConfig.grievanceContact.contactTitle}</p>
                {legalConfig.grievanceContact.contactPerson && <p className="mt-1"><strong className="text-white/85">Designated Contact:</strong> {legalConfig.grievanceContact.contactPerson}</p>}
                {legalConfig.grievanceContact.contactEmail && <p className="mt-1"><strong className="text-white/85">Email:</strong> {legalConfig.grievanceContact.contactEmail}</p>}
                {legalConfig.grievanceContact.contactPhone && <p className="mt-1"><strong className="text-white/85">Phone:</strong> {legalConfig.grievanceContact.contactPhone}</p>}
                {!legalConfig.grievanceContact.contactPerson && !legalConfig.grievanceContact.contactEmail && <p className="mt-2 text-amber-100/65">The studio has not yet designated and published its privacy/grievance contact.</p>}
              </div>
            </section>
          </article>
        </div>
      </section>
    </>
  );
}
