import { useEffect, useState, type FormEvent } from 'react';
import { Check, Globe, ImagePlus, KeyRound, Lock, Power, ShieldCheck, Trash2, UploadCloud, Video } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export function AdminSettingsPage() {
  const { user, role, changePassword } = useAuth();
  const isAdmin = role === 'ADMIN';

  const [brandName, setBrandName] = useState('FRAMVIX Studio');
  const [instagram, setInstagram] = useState('@framvix_studio');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [grievanceName, setGrievanceName] = useState('');
  const [grievanceEmail, setGrievanceEmail] = useState('');
  const [legalName, setLegalName] = useState('');
  const [legalAddress, setLegalAddress] = useState('');
  const [policyVersion, setPolicyVersion] = useState('2026.1');
  const [defaultOriginalDl, setDefaultOriginalDl] = useState(false);
  const [signedUrlTtl, setSignedUrlTtl] = useState(300);
  const [maxUploadMb, setMaxUploadMb] = useState(150);
  const [inquiryRetentionMonths, setInquiryRetentionMonths] = useState(24);
  const [heroMediaUrl, setHeroMediaUrl] = useState('/media/placeholders/framvix-hero-reel.mp4');
  const [heroMediaType, setHeroMediaType] = useState<'image' | 'video'>('video');
  const [heroMediaEnabled, setHeroMediaEnabled] = useState(true);
  const [heroMediaPoster, setHeroMediaPoster] = useState('/media/placeholders/hero-wedding.jpg');
  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [heroLocalPreview, setHeroLocalPreview] = useState('');
  const [heroMediaError, setHeroMediaError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('We are making a few improvements. Please check back shortly.');
  const [maintenanceSaving, setMaintenanceSaving] = useState(false);
  const [maintenanceSaved, setMaintenanceSaved] = useState(false);
  const [maintenanceError, setMaintenanceError] = useState('');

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
            if (typeof val.email === 'string') setBookingEmail(val.email);
            if (typeof val.grievanceContactName === 'string') setGrievanceName(val.grievanceContactName);
            if (typeof val.grievanceEmail === 'string') setGrievanceEmail(val.grievanceEmail);
            if (typeof val.legalBusinessName === 'string') setLegalName(val.legalBusinessName);
            if (typeof val.legalAddress === 'string') setLegalAddress(val.legalAddress);
          }
          if (row.key === 'gallery_defaults') {
            if (typeof val.defaultAllowOriginalDownload === 'boolean')
              setDefaultOriginalDl(val.defaultAllowOriginalDownload);
            if (typeof val.signedUrlTtlSeconds === 'number') setSignedUrlTtl(val.signedUrlTtlSeconds);
            if (typeof val.maxUploadMb === 'number') setMaxUploadMb(val.maxUploadMb);
          }
          if (row.key === 'home_hero_media') {
            if (typeof val.url === 'string') setHeroMediaUrl(val.url);
            if (val.type === 'image' || val.type === 'video') setHeroMediaType(val.type);
            if (typeof val.enabled === 'boolean') setHeroMediaEnabled(val.enabled);
            if (typeof val.poster === 'string') setHeroMediaPoster(val.poster);
          }
          if (row.key === 'public_maintenance_mode') {
            if (typeof val.enabled === 'boolean') setMaintenanceEnabled(val.enabled);
            if (typeof val.message === 'string') setMaintenanceMessage(val.message);
          }
          if (row.key === 'retention_policy') {
            if (typeof val.inquiryRetentionMonths === 'number')
              setInquiryRetentionMonths(val.inquiryRetentionMonths);
          }
        });
      });
  }, []);

  useEffect(() => {
    if (!heroFile) {
      setHeroLocalPreview('');
      return;
    }
    const preview = URL.createObjectURL(heroFile);
    setHeroLocalPreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [heroFile]);

  const handleHeroFileChange = (file: File | undefined) => {
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime'];
    if (!allowedTypes.includes(file.type)) {
      setHeroMediaError('Choose a JPG, PNG, WebP, AVIF, MP4, WebM or MOV file.');
      return;
    }
    if (file.size > 150 * 1024 * 1024) {
      setHeroMediaError('The hero media must be 150 MB or smaller.');
      return;
    }
    setHeroMediaError('');
    setHeroFile(file);
    setHeroMediaType(file.type.startsWith('video/') ? 'video' : 'image');
    setHeroMediaEnabled(true);
    setSaved(false);
  };

  const handleMaintenanceSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMaintenanceError('');
    setMaintenanceSaved(false);

    if (!supabase || !isAdmin) {
      setMaintenanceError('Only an admin can change public website availability.');
      return;
    }
    if (maintenanceEnabled && !window.confirm('Enable maintenance mode for public visitors? The admin panel will remain available.')) {
      return;
    }

    setMaintenanceSaving(true);
    const { error } = await supabase.from('site_settings').upsert({
      key: 'public_maintenance_mode',
      category: 'WEBSITE',
      is_public: true,
      updated_by: user?.id ?? null,
      value_json: {
        enabled: maintenanceEnabled,
        message: maintenanceMessage.trim() || 'We are making a few improvements. Please check back shortly.',
      },
    }, { onConflict: 'key' });
    setMaintenanceSaving(false);

    if (error) {
      setMaintenanceError(error.message);
      return;
    }
    setMaintenanceSaved(true);
  };

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordSaved(false);

    if (!isAdmin || !user) {
      setPasswordError('Only the signed-in admin account can change this password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Use at least 8 characters for your new password.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('The new password and confirmation do not match.');
      return;
    }
    setPasswordSaving(true);
    const result = await changePassword(newPassword);
    setPasswordSaving(false);

    if (result.error) {
      setPasswordError(result.error);
      return;
    }

    setNewPassword('');
    setConfirmNewPassword('');
    setPasswordSaved(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !isAdmin) return;
    setSaved(false);
    setSaveError('');

    let nextHeroMedia = {
      enabled: heroMediaEnabled,
      url: heroMediaUrl,
      type: heroMediaType,
      poster: heroMediaPoster,
    };

    if (heroFile) {
      const safeName = heroFile.name.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-90);
      const mediaPath = `home-hero/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from('framvix-public-site')
        .upload(mediaPath, heroFile, {
          upsert: false,
          cacheControl: '3600',
          contentType: heroFile.type,
        });

      if (uploadError) {
        setSaveError(`Hero media upload failed: ${uploadError.message}`);
        return;
      }

      const { data: publicMedia } = supabase.storage
        .from('framvix-public-site')
        .getPublicUrl(mediaPath);
      nextHeroMedia = {
        enabled: true,
        url: publicMedia.publicUrl,
        type: heroFile.type.startsWith('video/') ? 'video' : 'image',
        poster: heroFile.type.startsWith('video/') ? heroMediaPoster : publicMedia.publicUrl,
      };
    }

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
            email: bookingEmail,
            grievanceContactName: grievanceName,
            grievanceEmail,
            legalBusinessName: legalName,
            legalAddress,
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
          key: 'home_hero_media',
          category: 'WEBSITE',
          is_public: true,
          updated_by: user?.id ?? null,
          value_json: nextHeroMedia,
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
    setHeroMediaUrl(nextHeroMedia.url);
    setHeroMediaType(nextHeroMedia.type);
    setHeroMediaEnabled(nextHeroMedia.enabled);
    setHeroMediaPoster(nextHeroMedia.poster);
    setHeroFile(null);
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

        {isAdmin && (
          <form onSubmit={handleMaintenanceSave} className="mt-7 rounded-2xl border border-copper/25 bg-charcoal/45 p-4 shadow-xl sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-copper/20 bg-copper/10 text-copper"><Globe className="h-4 w-4" /></span>
                <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-copper">Public website control</p>
                  <h2 className="mt-1 font-serif text-2xl font-light text-ivory">Maintenance mode.</h2>
                  <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted">Temporarily take the public FRAMVIX website offline while you update it. Admin routes remain available so you can switch the website back on.</p>
                </div>
              </div>
              <span className={maintenanceEnabled ? "inline-flex shrink-0 items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-amber-200" : "inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-200"}>
                <span className={maintenanceEnabled ? "h-1.5 w-1.5 rounded-full bg-amber-300" : "h-1.5 w-1.5 rounded-full bg-emerald-300"} />
                {maintenanceEnabled ? "Maintenance active" : "Website is live"}
              </span>
            </div>
            <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-black/15 p-4">
              <input type="checkbox" checked={maintenanceEnabled} onChange={(event) => { setMaintenanceEnabled(event.target.checked); setMaintenanceSaved(false); }} className="h-4 w-4 accent-[#d6a36d]" />
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-ivory">Enable public maintenance mode</span><span className="mt-1 block text-[10px] leading-relaxed text-muted">Visitors see a maintenance page instead of the public website. Your admin panel is not affected.</span></span>
              <Power className={maintenanceEnabled ? "h-5 w-5 text-amber-300" : "h-5 w-5 text-muted"} />
            </label>
            <div className="mt-4">
              <label htmlFor="maintenance-message" className="text-[10px] font-semibold uppercase tracking-wider text-muted">Visitor message</label>
              <textarea id="maintenance-message" rows={3} maxLength={300} value={maintenanceMessage} onChange={(event) => { setMaintenanceMessage(event.target.value); setMaintenanceSaved(false); }} placeholder="We are making a few improvements. Please check back shortly." className="mt-2 w-full border border-hairline bg-void px-3 py-3 text-sm text-ivory" />
              <p className="mt-1 text-right text-[10px] text-muted">{maintenanceMessage.length}/300</p>
            </div>
            {maintenanceError && <p role="alert" className="mt-4 rounded-xl border border-red-400/25 bg-red-400/[0.06] px-4 py-3 text-xs text-red-200">Could not update website availability: {maintenanceError}</p>}
            {maintenanceSaved && <p role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-xs text-emerald-200"><Check className="h-4 w-4" /> Website availability setting saved. Public visitors will see the updated mode.</p>}
            <div className="mt-4 flex justify-end">
              <button type="submit" disabled={maintenanceSaving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-copper bg-copper px-6 py-3 text-xs font-semibold uppercase tracking-editorial text-void disabled:opacity-50">{maintenanceSaving ? "Saving…" : "Save website mode"}<Power className="h-4 w-4" /></button>
            </div>
          </form>
        )}
        {isAdmin && (
          <form
            onSubmit={handlePasswordChange}
            className="mt-7 rounded-2xl border border-copper/20 bg-charcoal/45 p-4 shadow-xl sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-copper/20 bg-copper/10 text-copper">
                <KeyRound className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-copper">Account security</p>
                <h2 className="mt-1 font-serif text-2xl font-light text-ivory">Change admin password.</h2>
                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted">Change the password for your currently signed-in admin account from this device. Your active admin session authorises the change.</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="admin-new-password" className="text-[10px] font-semibold uppercase tracking-wider text-muted">New password</label>
                <input id="admin-new-password" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="At least 8 characters" className="mt-2 w-full border border-hairline bg-void px-3 py-3 text-sm text-ivory" />
              </div>
              <div>
                <label htmlFor="admin-confirm-password" className="text-[10px] font-semibold uppercase tracking-wider text-muted">Confirm new password</label>
                <input id="admin-confirm-password" type="password" autoComplete="new-password" minLength={12} required value={confirmNewPassword} onChange={(event) => setConfirmNewPassword(event.target.value)} placeholder="Repeat new password" className="mt-2 w-full border border-hairline bg-void px-3 py-3 text-sm text-ivory" />
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xl text-[10px] leading-relaxed text-muted">Use a unique password you do not reuse elsewhere. Minimum 8 characters.</p>
              <button type="submit" disabled={passwordSaving || !newPassword || !confirmNewPassword} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-copper bg-copper px-6 py-3 text-xs font-semibold uppercase tracking-editorial text-void disabled:cursor-not-allowed disabled:opacity-50">
                {passwordSaving ? "Updating password…" : "Update password"}
                <ShieldCheck className="h-4 w-4" />
              </button>
            </div>
            {passwordError && <p role="alert" className="mt-4 rounded-xl border border-red-400/25 bg-red-400/[0.06] px-4 py-3 text-xs text-red-200">{passwordError}</p>}
            {passwordSaved && <p role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-xs text-emerald-200"><Check className="h-4 w-4" /> Admin password updated successfully. This device remains signed in.</p>}
          </form>
        )}

        <form onSubmit={handleSave} className="mt-7 space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <fieldset disabled={!isAdmin} className="fvx-admin-hero-settings space-y-4 border border-hairline bg-charcoal/40 p-6 lg:col-span-2">
              <legend className="px-2 text-xs uppercase tracking-widest2 text-copper">
                Homepage background media
              </legend>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-ivory">
                    {heroMediaType === 'video' ? <Video size={17} /> : <ImagePlus size={17} />}
                    Admin-controlled hero {heroMediaType}
                  </div>
                  <p className="mt-2 max-w-xl text-xs leading-relaxed text-muted">
                    Upload the image or video that plays behind the public homepage hero. Videos autoplay muted, loop and play inline. This bucket is public because the asset is intentionally displayed on framvix.in; never upload private client gallery media here.
                  </p>
                  <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-copper/50 bg-void px-4 py-4 text-xs font-semibold text-ivory transition hover:bg-white">
                    <UploadCloud size={17} />
                    Choose image or video
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
                      className="sr-only"
                      onChange={(event) => handleHeroFileChange(event.target.files?.[0])}
                    />
                  </label>
                  <p className="mt-2 text-[10px] text-muted">JPG, PNG, WebP, AVIF, MP4, WebM or MOV · Maximum 150 MB.</p>
                  {heroFile && <p className="mt-2 text-xs text-copper">Selected: {heroFile.name}</p>}
                  {heroMediaError && <p role="alert" className="mt-2 text-xs text-red-600">{heroMediaError}</p>}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs text-ivory">
                      <input type="checkbox" checked={heroMediaEnabled} onChange={(event) => { setHeroMediaEnabled(event.target.checked); setSaved(false); }} />
                      Show background media on homepage
                    </label>
                    <button type="button" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-red-600" onClick={() => { setHeroMediaEnabled(false); setHeroFile(null); setSaved(false); }}>
                      <Trash2 size={14} /> Remove from homepage
                    </button>
                  </div>
                </div>
                <div className="fvx-admin-hero-preview">
                  {heroMediaEnabled && (heroLocalPreview || heroMediaUrl) ? (
                    heroMediaType === 'video' ? (
                      <video key={heroLocalPreview || heroMediaUrl} autoPlay muted loop playsInline controls className="h-full w-full object-cover">
                        <source src={heroLocalPreview || heroMediaUrl} />
                      </video>
                    ) : (
                      <img src={heroLocalPreview || heroMediaUrl} alt="Homepage hero media preview" className="h-full w-full object-cover" />
                    )
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted">
                      <ImagePlus size={25} />
                      <span className="text-xs">No custom hero media active</span>
                    </div>
                  )}
                  <span className="fvx-admin-hero-preview-label">{heroMediaEnabled ? 'HOMEPAGE PREVIEW' : 'HIDDEN ON HOMEPAGE'}</span>
                </div>
              </div>
            </fieldset>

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
                    max={500}
                    value={maxUploadMb}
                    onChange={(e) => setMaxUploadMb(Number(e.target.value))}
                    className="mt-1 w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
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
