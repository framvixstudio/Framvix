import { useEffect, useState } from 'react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import type { PublicationPermissionRow } from '@/types/platform';

interface ConsentLedgerRow {
  id: string;
  subject_email: string | null;
  client_id: string | null;
  metadata: Record<string, unknown>;
  purpose: string;
  status: string;
  policy_version: string;
  consent_method: string;
  granted_at: string;
  withdrawn_at: string | null;
}

export function AdminConsentsPage() {
  const [consents, setConsents] = useState<ConsentLedgerRow[]>([]);
  const [pubPermissions, setPubPermissions] = useState<PublicationPermissionRow[]>([]);

  useEffect(() => {
    if (!supabase) return;
    Promise.all([
      supabase.from('privacy_consents').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('media_publication_permissions').select('*').order('updated_at', { ascending: false }),
    ]).then(([cRes, pRes]) => {
      setConsents((cRes.data as ConsentLedgerRow[]) ?? []);
      setPubPermissions((pRes.data as PublicationPermissionRow[]) ?? []);
    });
  }, []);

  return (
    <>
      <SEO title="Consent Ledger — Admin | FRAMVIX Studio" description="Inspect consent records and media publication permissions." path="/admin/consents" />

      <AdminLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Audit Trail
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">
            Consents &amp; Publication Permissions.
          </h1>
        </div>

        <div className="mt-8 space-y-10">
          <div>
            <h2 className="font-serif text-2xl font-light text-ivory">
              Client Media Publication Permissions
            </h2>
            <p className="mt-1 text-xs text-muted">
              Private gallery delivery stays separate from public website, Instagram, and promo
              permissions.
            </p>
            <div className="mt-4 overflow-x-auto border border-hairline">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-hairline bg-charcoal uppercase tracking-editorial text-copper">
                  <tr>
                    <th className="px-4 py-3">Client ID</th>
                    <th className="px-4 py-3">Private Delivery</th>
                    <th className="px-4 py-3">Website</th>
                    <th className="px-4 py-3">Instagram</th>
                    <th className="px-4 py-3">Promo</th>
                    <th className="px-4 py-3">Minors Present</th>
                    <th className="px-4 py-3">Guardian Confirmed</th>
                    <th className="px-4 py-3">Evidence Method</th>
                    <th className="px-4 py-3">Consent Recorded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline bg-void">
                  {pubPermissions.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-6 text-center text-muted">
                        No client publication records yet.
                      </td>
                    </tr>
                  ) : (
                    pubPermissions.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-mono text-muted">
                          {p.client_id.slice(0, 8)}
                        </td>
                        <td className="px-4 py-3 text-ivory">
                          {p.private_gallery_delivery ? 'Yes' : 'No'}
                        </td>
                        <td className="px-4 py-3 text-ivory">
                          {p.website_publication ? 'Granted' : 'No'}
                        </td>
                        <td className="px-4 py-3 text-ivory">
                          {p.instagram_social ? 'Granted' : 'No'}
                        </td>
                        <td className="px-4 py-3 text-ivory">
                          {p.promotional_use ? 'Granted' : 'No'}
                        </td>
                        <td className="px-4 py-3 text-muted">{p.minors_present ? 'Yes' : 'No'}</td>
                        <td className="px-4 py-3 text-muted">
                          {p.minors_present ? (p.minor_or_guardian_consent_confirmed ? 'Confirmed' : 'Pending') : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-muted">{p.consent_method || '—'}</td>
                        <td className="px-4 py-3 text-muted">{p.consent_confirmed_at ? new Date(p.consent_confirmed_at).toLocaleString() : 'Not recorded'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-light text-ivory">Database Consent Ledger</h2>
            <div className="mt-4 overflow-x-auto border border-hairline">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-hairline bg-charcoal uppercase tracking-editorial text-copper">
                  <tr>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Requested Scope</th>
                    <th className="px-4 py-3">Purpose</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Version</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline bg-void">
                  {consents.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-6 text-center text-muted">
                        No consent ledger records yet.
                      </td>
                    </tr>
                  ) : (
                    consents.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 text-ivory">{c.subject_email || 'Anonymous'}</td>
                        <td className="px-4 py-3 font-mono text-muted">{c.client_id?.slice(0, 8) ?? '—'}</td>
                        <td className="px-4 py-3 text-muted">
                          <div className="flex max-w-[280px] flex-wrap gap-1.5">
                            {[
                              ['Website', 'website_publication'],
                              ['Instagram', 'instagram_social'],
                              ['Promotional use', 'promotional_use'],
                              ['Testimonial', 'testimonial_use'],
                            ].filter(([, key]) => c.metadata?.[key as string] === true).map(([label]) => (
                              <span key={label} className="rounded-full border border-copper/20 bg-copper/[0.06] px-2 py-1 text-[9px] text-copper">{label}</span>
                            ))}
                            {c.metadata?.identifiable_guests_present === true && (
                              <span className="rounded-full border border-white/10 px-2 py-1 text-[9px] text-white/55">Guests present</span>
                            )}
                            {c.metadata?.guardian_consent_confirmed === true && (
                              <span className="rounded-full border border-white/10 px-2 py-1 text-[9px] text-white/55">Guardian confirmed</span>
                            )}
                            {c.metadata?.requires_studio_review === true && (
                              <span className="rounded-full border border-amber-400/20 px-2 py-1 text-[9px] text-amber-200">Studio review</span>
                            )}
                            {!['website_publication', 'instagram_social', 'promotional_use', 'testimonial_use'].some((key) => c.metadata?.[key] === true) && (
                              <span className="text-[10px] text-muted">No public-use channels requested</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted">{c.purpose}</td>
                        <td className="px-4 py-3 text-copper">{c.status}</td>
                        <td className="px-4 py-3 text-muted">{c.policy_version}</td>
                        <td className="px-4 py-3 text-muted">{c.consent_method}</td>
                        <td className="px-4 py-3 text-muted">
                          {new Date(c.granted_at).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </AdminLayout>
    </>
  );
}
