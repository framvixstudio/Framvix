import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Shield, Trash2 } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PortalLayout } from '@/components/portal/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { generateReferenceNumber, supabase } from '@/lib/supabase';
import { legalConfig } from '@/data/legalConfig';

export function PortalSettingsPage() {
  const { user, profile, clientRecord, updatePassword, refreshProfile, signOut } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? clientRecord?.phone ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Communication preferences
  const [emailBooking, setEmailBooking] = useState(true);
  const [emailGallery, setEmailGallery] = useState(true);
  const [whatsappUpdates, setWhatsappUpdates] = useState(false);
  const [marketingUpdates, setMarketingUpdates] = useState(false);

  // Separate photography publication permissions (never blocks private gallery delivery)
  const [websitePub, setWebsitePub] = useState(false);
  const [instagramPub, setInstagramPub] = useState(false);
  const [promoPub, setPromoPub] = useState(false);
  const [testimonialPub, setTestimonialPub] = useState(false);
  const [guestsPresent, setGuestsPresent] = useState(false);
  const [guardianConfirmed, setGuardianConfirmed] = useState(false);
  const [pubSaved, setPubSaved] = useState(false);
  const [deletionRef, setDeletionRef] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
    setPhone(profile?.phone ?? clientRecord?.phone ?? '');

    if (!supabase || !user) return;

    supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setEmailBooking(Boolean(data.email_booking_updates));
          setEmailGallery(Boolean(data.email_gallery_ready));
          setWhatsappUpdates(Boolean(data.whatsapp_updates));
          setMarketingUpdates(Boolean(data.marketing_updates));
        }
      });

    if (clientRecord) {
      supabase
        .from('media_publication_permissions')
        .select('*')
        .eq('client_id', clientRecord.id)
        .limit(1)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            setWebsitePub(Boolean(data.website_publication));
            setInstagramPub(Boolean(data.instagram_social));
            setPromoPub(Boolean(data.promotional_use));
            setTestimonialPub(Boolean(data.testimonial_use));
            setGuestsPresent(Boolean(data.identifiable_guests_present));
            setGuardianConfirmed(Boolean(data.minor_or_guardian_consent_confirmed));
          }
        });
    }
  }, [profile, clientRecord, user]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ full_name: fullName, phone })
      .eq('id', user.id);
    if (profileError) {
      setStatusMsg(`Profile could not be saved: ${profileError.message}`);
      return;
    }

    if (clientRecord) {
      const { error: clientError } = await supabase
        .from('clients')
        .update({ full_name: fullName, phone })
        .eq('id', clientRecord.id);
      if (clientError) {
        setStatusMsg(`Client details could not be saved: ${clientError.message}`);
        return;
      }
    }

    await refreshProfile();
    setStatusMsg('Profile details saved.');
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setStatusMsg('Password must be at least 8 characters.');
      return;
    }
    const res = await updatePassword(newPassword);
    setStatusMsg(res.error ?? 'Password updated securely.');
    if (!res.error) setNewPassword('');
  };

  const handleSaveNotifications = async () => {
    if (!supabase || !user) return;
    const { error } = await supabase.from('notification_preferences').upsert(
      {
        user_id: user.id,
        email_booking_updates: emailBooking,
        email_gallery_ready: emailGallery,
        whatsapp_updates: whatsappUpdates,
        marketing_updates: marketingUpdates,
      },
      { onConflict: 'user_id' }
    );
    setStatusMsg(error ? `Communication preferences could not be saved: ${error.message}` : 'Communication preferences updated.');
  };

  const handleSavePublicationConsent = async () => {
    if (!supabase || !clientRecord || !user) return;
    setPubSaved(false);

    const { data: existing } = await supabase
      .from('media_publication_permissions')
      .select('id')
      .eq('client_id', clientRecord.id)
      .limit(1)
      .maybeSingle();

    const payload = {
      client_id: clientRecord.id,
      private_gallery_delivery: true,
      website_publication: websitePub,
      instagram_social: instagramPub,
      promotional_use: promoPub,
      testimonial_use: testimonialPub,
      identifiable_guests_present: guestsPresent,
      minor_or_guardian_consent_confirmed: guardianConfirmed,
      policy_version: legalConfig.privacyPolicyVersion,
      updated_by: user.id,
    };

    const permissionResult = existing?.id
      ? await supabase.from('media_publication_permissions').update(payload).eq('id', existing.id)
      : await supabase.from('media_publication_permissions').insert(payload);

    if (permissionResult.error) {
      setStatusMsg(`Publication preferences could not be saved: ${permissionResult.error.message}`);
      return;
    }

    const { error: consentError } = await supabase.from('privacy_consents').insert({
      user_id: user.id,
      client_id: clientRecord.id,
      subject_email: user.email,
      purpose: 'PORTFOLIO_PUBLICATION_PREFERENCES',
      status: websitePub || instagramPub || promoPub ? 'GRANTED' : 'WITHDRAWN',
      policy_version: legalConfig.privacyPolicyVersion,
      consent_method: 'CLIENT_PORTAL_SETTINGS',
      metadata: {
        website_publication: websitePub,
        instagram_social: instagramPub,
        promotional_use: promoPub,
        testimonial_use: testimonialPub,
      },
    });

    if (consentError) {
      setStatusMsg(`Preferences saved, but the consent ledger could not be updated: ${consentError.message}`);
      return;
    }

    setPubSaved(true);
    setStatusMsg('Publication preferences and consent ledger updated.');
  };

  const handleRequestDeletion = async () => {
    if (!supabase || !user) return;
    const refNo = generateReferenceNumber('PR');
    const { error } = await supabase.from('privacy_requests').insert({
      reference_number: refNo,
      user_id: user.id,
      client_id: clientRecord?.id ?? null,
      requester_name: fullName || user.email || 'Client',
      requester_email: user.email || '',
      requester_phone: phone || null,
      request_type: 'ERASURE',
      details: 'Account and personal data deletion request submitted from Client Portal Settings.',
      status: 'SUBMITTED',
    });
    if (error) {
      setStatusMsg(`Deletion request could not be submitted: ${error.message}`);
      return;
    }
    setDeletionRef(refNo);
    setStatusMsg('Deletion request submitted. Keep the reference number below.');
  };

  return (
    <>
      <SEO
        title="Settings & Privacy — Client Portal | FRAMVIX Studio"
        description="Manage your profile, password, communication preferences, and photography publication permissions."
        path="/portal/settings"
      />

      <PortalLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Account &amp; DPDP Controls
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Portal Settings.</h1>
        </div>

        {statusMsg && (
          <div className="mt-6 flex items-center gap-2 border border-copper/50 bg-charcoal p-4 text-xs text-ivory">
            <Check className="h-4 w-4 text-copper" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Profile */}
          <form onSubmit={handleSaveProfile} className="space-y-4 border border-hairline bg-charcoal/40 p-6">
            <h2 className="font-serif text-2xl font-light text-ivory">Profile Information</h2>
            <div>
              <label className="block text-xs uppercase tracking-editorial text-muted">Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full border border-hairline bg-void px-3.5 py-2.5 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-editorial text-muted">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full border border-hairline bg-void px-3.5 py-2.5 text-sm text-ivory"
              />
            </div>
            <button
              type="submit"
              className="border border-copper px-5 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
            >
              Save Profile
            </button>
          </form>

          {/* Password & Session */}
          <form onSubmit={handlePasswordChange} className="space-y-4 border border-hairline bg-charcoal/40 p-6">
            <h2 className="font-serif text-2xl font-light text-ivory">Password &amp; Session</h2>
            <div>
              <label className="block text-xs uppercase tracking-editorial text-muted">
                New Password (8+ chars)
              </label>
              <input
                type="password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1.5 w-full border border-hairline bg-void px-3.5 py-2.5 text-sm text-ivory"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="border border-copper px-5 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
              >
                Update Password
              </button>
              <button
                type="button"
                onClick={() => void signOut()}
                className="border border-hairline px-5 py-2.5 text-xs uppercase tracking-editorial text-muted hover:border-copper hover:text-ivory"
              >
                Sign Out Current Session
              </button>
            </div>
          </form>

          {/* Separate Photography Publication Consent */}
          <div className="space-y-4 border border-hairline bg-charcoal/40 p-6 lg:col-span-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest2 text-copper">
              <Shield className="h-4 w-4" />
              <span>Optional Portfolio &amp; Publication Permissions</span>
            </div>
            <h2 className="font-serif text-2xl font-light text-ivory">
              Separate From Your Private Gallery Delivery
            </h2>
            <p className="text-xs leading-relaxed text-muted">
              Private gallery delivery is ALWAYS active regardless of these toggles. Grant or
              withdraw permission for public showcases below. Note: one couple&apos;s consent does
              not automatically grant marketing rights over identifiable wedding guests or minors.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { label: 'Allow Website Portfolio Feature', state: websitePub, set: setWebsitePub },
                { label: 'Allow Instagram / Social Media (@framvix_studio)', state: instagramPub, set: setInstagramPub },
                { label: 'Allow Promotional Studio Use', state: promoPub, set: setPromoPub },
                { label: 'Allow Client Testimonial Display', state: testimonialPub, set: setTestimonialPub },
                { label: 'Identifiable Guests Appear in Selected Frames', state: guestsPresent, set: setGuestsPresent },
                { label: 'Guardian Consent Confirmed Where Minors Appear', state: guardianConfirmed, set: setGuardianConfirmed },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex cursor-pointer items-center gap-3 border border-hairline bg-void p-3.5 text-xs text-ivory"
                >
                  <input
                    type="checkbox"
                    checked={item.state}
                    onChange={(e) => item.set(e.target.checked)}
                    className="h-4 w-4 accent-[#C98245]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => void handleSavePublicationConsent()}
                className="border border-copper bg-copper px-5 py-2.5 text-xs font-medium uppercase tracking-editorial text-void"
              >
                Save Publication Preferences
              </button>
              {pubSaved && (
                <span className="text-xs text-copper">
                  Consent ledger updated cleanly.
                </span>
              )}
            </div>
          </div>

          {/* Communication Preferences */}
          <div className="space-y-4 border border-hairline bg-charcoal/40 p-6">
            <h2 className="font-serif text-2xl font-light text-ivory">Communication Preferences</h2>
            <div className="space-y-2.5 text-xs text-ivory">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={emailBooking}
                  onChange={(e) => setEmailBooking(e.target.checked)}
                  className="accent-[#C98245]"
                />
                <span>Essential Booking &amp; Schedule Emails</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={emailGallery}
                  onChange={(e) => setEmailGallery(e.target.checked)}
                  className="accent-[#C98245]"
                />
                <span>Gallery Delivery Notifications</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={whatsappUpdates}
                  onChange={(e) => setWhatsappUpdates(e.target.checked)}
                  className="accent-[#C98245]"
                />
                <span>WhatsApp Coordination Messages</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={marketingUpdates}
                  onChange={(e) => setMarketingUpdates(e.target.checked)}
                  className="accent-[#C98245]"
                />
                <span>Optional Seasonal Offers &amp; Studio News</span>
              </label>
            </div>
            <button
              type="button"
              onClick={() => void handleSaveNotifications()}
              className="border border-hairline px-5 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:border-copper"
            >
              Save Communication Preferences
            </button>
          </div>

          {/* Data Requests & Account Deletion */}
          <div className="space-y-4 border border-hairline bg-charcoal/40 p-6">
            <h2 className="font-serif text-2xl font-light text-ivory">
              Data Rights &amp; Deletion
            </h2>
            <p className="text-xs leading-relaxed text-muted">
              Request access, correction, or erasure of your personal records (subject to statutory
              retention laws).
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/privacy-requests"
                className="border border-hairline px-4 py-2.5 text-xs uppercase tracking-editorial text-ivory hover:border-copper"
              >
                Open Data Requests
              </Link>
              <button
                type="button"
                onClick={() => void handleRequestDeletion()}
                className="inline-flex items-center gap-1.5 border border-copper/70 px-4 py-2.5 text-xs uppercase tracking-editorial text-copper hover:bg-copper hover:text-void"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Request Account Deletion</span>
              </button>
            </div>
            {deletionRef && (
              <p className="text-xs text-copper">
                Deletion request logged. Reference: <strong>{deletionRef}</strong>
              </p>
            )}
          </div>
        </div>
      </PortalLayout>
    </>
  );
}
