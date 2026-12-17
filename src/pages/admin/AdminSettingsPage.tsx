import { useEffect, useState, type FormEvent } from 'react';
import { Check, Lock } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export function AdminSettingsPage() {
  const { user, role } = useAuth();
  const isAdmin = role === 'ADMIN';

  const [brandName, setBrandName] = useState('FRAMVIX Studio');
  const [instagram, setInstagram] = useState('@framvix_studio');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [phoneDisplay, setPhoneDisplay] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [grievanceName, setGrievanceName] = useState('');
  const [grievanceEmail, setGrievanceEmail] = useState('');
  const [legalName, setLegalName] = useState('');
  const [legalAddress, setLegalAddress] = useState('');
  const [policyVersion, setPolicyVersion] = useState('2026.1');
  const [defaultOriginalDl, setDefaultOriginalDl] = useState(false);
  const [signedUrlTtl, setSignedUrlTtl] = useState(300);
  const [maxUploadMb, setMaxUploadMb] = useState(50);
  const [inquiryRetentionMonths, setInquiryRetentionMonths] = useState(24);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('site_settings')
      .select('key, value_json')
      .then(({ data }) => {
        if (!data) return;
        data.forEach((row) => {
          const val = row.value_json as Record<string, unknown>;
          if (row.key === 'studio_profile') {
            if (typeof val.brandName === 'string') setBrandName(val.brandName);
            if (typeof val.instagram === 'string') setInstagram(val.instagram);
          }
          if (row.key === 'contact_config') {
            if (typeof val.whatsappNumber === 'string') setWhatsappNumber(val.whatsappNumber);
            if (typeof val.phoneDisplay === 'string') setPhoneDisplay(val.phoneDisplay);
            if (typeof val.email === 'string') setBookingEmail(val.email);
          }
          if (row.key === 'legal_contact_config') {
            if (typeof val.grievanceContactName === 'string') setGrievanceName(val.grievanceContactName);
            if (typeof val.grievanceEmail === 'string') setGrievanceEmail(val.grievanceEmail);
            if (typeof val.legalBusinessName === 'string') setLegalName(val.legalBusinessName);
            if (typeof val.legalAddress === 'string') setLegalAddress(val.legalAddress);
          }
          if (row.key === 'gallery_defaults') {
            if (typeof val.defaultAllowOriginalDownload === 'boolean')
              setDefaultOriginalDl(val.defaultAllowOriginalDownload);
            if (typeof val.signedUrlTtlSeconds === 'number') setSignedUrlTtl(val.signedUrlTtlSeconds);
            if (typeof val.maxUploadMb === 'number') setMaxUploadMb(Math.min(50, Math.max(10, val.maxUploadMb)));
          }
          if (row.key === 'retention_policy') {
            if (typeof val.inquiryRetentionMonths === 'number')
              setInquiryRetentionMonths(val.inquiryRetentionMonths);
          }
        });
      });
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !isAdmin) return;
    setSaved(false);
    setSaveError('');

    const results = await Promise.all([
      supabase.from('site_settings').upsert(
        {
          key: 'studio_profile',
          category: 'BRAND',
          is_public: true,
          updated_by: user?.id ?? null,
          value_json: {
            brandName,
            instagram,
            founder: '@hackerkd',
            city: 'Patna, Bihar, India',
          },
        },
        { onConflict: 'key' }
      ),
      supabase.from('site_settings').upsert(
        {
          key: 'contact_config',
          category: 'CONTACT',
          is_public: true,
          updated_by: user?.id ?? null,
          value_json: {
            whatsappNumber,
            phoneDisplay,
            email: bookingEmail,
          },
        },
        { onConflict: 'key' }
      ),
      supabase.from('site_settings').upsert(
        {
          key: 'legal_contact_config',
          category: 'LEGAL',
          is_public: true,
          updated_by: user?.id ?? null,
          value_json: {
            grievanceContactName: grievanceName,
            grievanceEmail,
            legalBusinessName: legalName,
            legalAddress,
            privacyPolicyVersion: policyVersion,
          },
        },
        { onConflict: 'key' }
      ),
      supabase.from('site_settings').upsert(
        {
          key: 'gallery_defaults',
          category: 'GALLERIES',
          is_public: false,
          updated_by: user?.id ?? null,
          value_json: {
            defaultAllowOriginalDownload: defaultOriginalDl,
            signedUrlTtlSeconds: signedUrlTtl,
            maxUploadMb,
          },
        },
        { onConflict: 'key' }
      ),
      supabase.from('site_settings').upsert(
        {
          key: 'retention_policy',
          category: 'PRIVACY',
          is_public: false,
          updated_by: user?.id ?? null,
          value_json: {
            inquiryRetentionMonths,
            privacyPolicyVersion: policyVersion,
          },
        },
        { onConflict: 'key' }
      ),
    ]);

    const failed = results.find((result) => result.error);
    if (failed?.error) {
      setSaveError(failed.error.message);
      return;
    }
    setSaved(true);
  };

  return (
    <>
      <SEO title="Studio Settings — Admin | FRAMVIX Studio" description="Configure studio, contact, legal, gallery, retention, and security settings." path="/admin/settings" />

      <AdminLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Centralized Configuration
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Studio Settings.</h1>
          {!isAdmin && (
            <p className="mt-2 inline-flex items-center gap-2 text-xs text-copper">
              <Lock className="h-3.5 w-3.5" /> Read-only for STAFF role. Only ADMIN accounts may
              modify platform settings.
            </p>
          )}
        </div>

        <form onSubmit={handleSave} className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Brand & Contact */}
            <fieldset disabled={!isAdmin} className="space-y-4 border border-hairline bg-charcoal/40 p-6">
              <legend className="px-2 text-xs uppercase tracking-widest2 text-copper">
                Brand &amp; Contact
              </legend>
              <div>
                <label className="text-[11px] uppercase tracking-editorial text-muted">
                  Brand Name
                </label>
                <input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-editorial text-muted">
                  Instagram Handle
                </label>
                <input
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-editorial text-muted">
                  WhatsApp Number (International Digits)
                </label>
                <input
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="9198XXXXXXXX"
                  className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-editorial text-muted">
                  Public Phone Display (Optional)
                </label>
                <input
                  value={phoneDisplay}
                  onChange={(e) => setPhoneDisplay(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-editorial text-muted">
                  Booking Email
                </label>
                <input
                  type="email"
                  value={bookingEmail}
                  onChange={(e) => setBookingEmail(e.target.value)}
                  placeholder="bookings@framvix.in"
                  className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
              </div>
            </fieldset>

            {/* Legal & Grievance */}
            <fieldset disabled={!isAdmin} className="space-y-4 border border-hairline bg-charcoal/40 p-6">
              <legend className="px-2 text-xs uppercase tracking-widest2 text-copper">
                Legal &amp; DPDP Governance
              </legend>
              <p className="text-[10px] leading-relaxed text-muted">
                These details are published on the public Privacy Policy and Grievance pages. Leave fields blank until the studio owner has verified them.
              </p>
              <div>
                <label className="text-[11px] uppercase tracking-editorial text-muted">
                  Registered Legal Name
                </label>
                <input
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-editorial text-muted">
                  Registered Address
                </label>
                <input
                  value={legalAddress}
                  onChange={(e) => setLegalAddress(e.target.value)}
                  className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Grievance Contact Name
                  </label>
                  <input
                    value={grievanceName}
                    onChange={(e) => setGrievanceName(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Grievance Email
                  </label>
                  <input
                    value={grievanceEmail}
                    onChange={(e) => setGrievanceEmail(e.target.value)}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-editorial text-muted">
                  Active Privacy Policy Version
                </label>
                <input
                  value={policyVersion}
                  onChange={(e) => setPolicyVersion(e.target.value)}
                  className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
              </div>
            </fieldset>

            {/* Gallery & Retention Controls */}
            <fieldset disabled={!isAdmin} className="space-y-4 border border-hairline bg-charcoal/40 p-6">
              <legend className="px-2 text-xs uppercase tracking-widest2 text-copper">
                Gallery, Media &amp; Retention Defaults
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Signed URL TTL (Seconds)
                  </label>
                  <input
                    type="number"
                    min={60}
                    max={3600}
                    value={signedUrlTtl}
                    onChange={(e) => setSignedUrlTtl(Number(e.target.value))}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-editorial text-muted">
                    Max Upload Size (MB)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={50}
                    value={maxUploadMb}
                    onChange={(e) => setMaxUploadMb(Number(e.target.value))}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                  <p className="mt-2 text-[10px] leading-relaxed text-muted">
                    Effective per-file limit is capped at 50 MB by the current Supabase Free plan. This setting can lower the app limit, but cannot raise the provider limit.
                  </p>
                </div>
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-editorial text-muted">
                  Inquiry Retention Window (Months)
                </label>
                <input
                  type="number"
                  min={6}
                  max={120}
                  value={inquiryRetentionMonths}
                  onChange={(e) => setInquiryRetentionMonths(Number(e.target.value))}
                  className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
              </div>
              <label className="flex items-center gap-2.5 text-xs text-ivory">
                <input
                  type="checkbox"
                  checked={defaultOriginalDl}
                  onChange={(e) => setDefaultOriginalDl(e.target.checked)}
                  className="accent-[#C98245]"
                />
                <span>Enable original-resolution downloads by default for new galleries</span>
              </label>
            </fieldset>

            {/* Informational PWA & Security Status */}
            <div className="space-y-3 border border-hairline bg-charcoal/30 p-6 text-xs text-muted">
              <p className="uppercase tracking-widest2 text-copper">
                Platform Security &amp; PWA Status (Informational)
              </p>
              <p>
                <strong className="text-ivory">Authentication:</strong> Invitation-only client portal
                with Supabase Auth + PostgreSQL Row Level Security.
              </p>
              <p>
                <strong className="text-ivory">Private Buckets:</strong>{' '}
                <code>framvix-previews</code> and <code>framvix-originals</code> are strictly
                private; direct public URL access is blocked.
              </p>
              <p>
                <strong className="text-ivory">PWA Cache Policy:</strong> Service Worker caches
                public app shell &amp; icons only; <code>/portal/*</code>, <code>/admin/*</code>,
                and signed media URLs strictly use <code>no-store</code> network-only mode.
              </p>
            </div>
          </div>

          {saveError && (
            <p role="alert" className="rounded-xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3 text-xs text-red-200">Could not save settings: {saveError}</p>
          )}

          {isAdmin && (
            <div className="flex items-center gap-4">
              <button
                type="submit"
                className="border border-copper bg-copper px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-void hover:bg-copper-soft"
              >
                Save Platform Settings
              </button>
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-xs text-copper">
                  <Check className="h-4 w-4" /> Settings saved to database.
                </span>
              )}
            </div>
          )}
        </form>
      </AdminLayout>
    </>
  );
}
