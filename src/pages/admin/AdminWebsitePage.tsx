import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Plus, Save, Trash2, UploadCloud, Users } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  DEFAULT_HOMEPAGE_CONTENT,
  normalizeHomepageContent,
} from '@/data/homepageContent';
import type {
  HomepageCelebrationCard,
  HomepageContent,
  HomepageFeaturedPhoto,
  HomepageTeamMember,
} from '@/data/homepageContent';

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

export function AdminWebsitePage() {
  const { user, role } = useAuth();
  const isAdmin = role === 'ADMIN';
  const [content, setContent] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [saved, setSaved] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'error'>('checking');

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      setConnectionStatus('error');
      setFeedback('Supabase is not configured. Homepage content cannot be synced.');
      return;
    }

    let active = true;
    const loadContent = async () => {
      const { data, error } = await client
        .from('site_settings')
        .select('value_json')
        .eq('key', 'homepage_content')
        .maybeSingle();

      if (!active) return;
      if (error) {
        setConnectionStatus('error');
        setFeedback('Could not load website content: ' + error.message);
      } else {
        setConnectionStatus('connected');
        if (data?.value_json) {
          setContent(normalizeHomepageContent(data.value_json));
        } else {
          setFeedback('No saved homepage content was found yet. Default content is ready; save once to publish it.');
        }
      }
      setLoading(false);
    };

    void loadContent();
    return () => {
      active = false;
    };
  }, []);

  const uploadImage = async (file: File, scope: string): Promise<string> => {
    const client = supabase;
    if (!client) throw new Error('Supabase is not configured.');
    if (!IMAGE_TYPES.has(file.type)) {
      throw new Error('Use a JPG, PNG, WebP or AVIF image.');
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error('Each website image must be 15 MB or smaller.');
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-90);
    // The production Storage RLS policy intentionally allows only home-hero/*.
    // Keep all public homepage CMS images under that already-approved admin path.
    const path = 'home-hero/homepage/' + scope + '/' + crypto.randomUUID() + '-' + safeName;
    const { error } = await client.storage
      .from('framvix-public-site')
      .upload(path, file, {
        upsert: false,
        cacheControl: '31536000',
        contentType: file.type,
      });

    if (error) throw new Error('Homepage image upload failed: ' + error.message);
    return client.storage.from('framvix-public-site').getPublicUrl(path).data.publicUrl;
  };

  const runUpload = async (
    file: File,
    scope: string,
    onUploaded: (url: string) => void,
    inputKey = scope,
  ) => {
    setFeedback('');
    setSaved(false);
    setUploading(inputKey);
    try {
      const url = await uploadImage(file, scope);
      onUploaded(url);
      setFeedback('Image uploaded. Save changes to publish it on the homepage.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Image upload failed.');
    } finally {
      setUploading('');
    }
  };

  const handleHeroImage = (field: 'heroMainImage' | 'heroSecondaryImage', file?: File) => {
    if (!file) return;
    void runUpload(file, field, (url) => {
      setContent((current) => ({ ...current, [field]: url }));
    });
  };

  const handleCelebrationImage = (cardId: string, file?: File) => {
    if (!file) return;
    void runUpload(file, 'celebrations', (url) => {
      setContent((current) => ({
        ...current,
        celebrationCards: current.celebrationCards.map((card) =>
          card.id === cardId ? { ...card, imageUrl: url } : card
        ),
      }));
    }, 'celebration-' + cardId);
  };

  const handleTeamImage = (memberId: string, file?: File) => {
    if (!file) return;
    void runUpload(file, 'team', (url) => {
      setContent((current) => ({
        ...current,
        teamMembers: current.teamMembers.map((member) =>
          member.id === memberId ? { ...member, imageUrl: url } : member
        ),
      }));
    }, 'team-' + memberId);
  };

  const handleFeaturedPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, 6 - content.featuredPhotos.length);
    event.target.value = '';
    for (const file of files) {
      setFeedback('');
      setUploading('featured-photos');
      try {
        const url = await uploadImage(file, 'featured');
        const title = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        const photo: HomepageFeaturedPhoto = {
          id: crypto.randomUUID(),
          imageUrl: url,
          alt: title || 'FRAMVIX celebration photograph',
          caption: '',
        };
        setContent((current) => ({
          ...current,
          featuredPhotos: [...current.featuredPhotos, photo].slice(0, 6),
        }));
        setFeedback('Featured photo uploaded. Save changes to publish it.');
      } catch (error) {
        setFeedback(error instanceof Error ? error.message : 'Photo upload failed.');
      } finally {
        setUploading('');
      }
    }
  };

  const updateCelebration = (cardId: string, patch: Partial<HomepageCelebrationCard>) => {
    setSaved(false);
    setContent((current) => ({
      ...current,
      celebrationCards: current.celebrationCards.map((card) =>
        card.id === cardId ? { ...card, ...patch } : card
      ),
    }));
  };

  const updatePhoto = (photoId: string, patch: Partial<HomepageFeaturedPhoto>) => {
    setSaved(false);
    setContent((current) => ({
      ...current,
      featuredPhotos: current.featuredPhotos.map((photo) =>
        photo.id === photoId ? { ...photo, ...patch } : photo
      ),
    }));
  };

  const updateTeamMember = (memberId: string, patch: Partial<HomepageTeamMember>) => {
    setSaved(false);
    setContent((current) => ({
      ...current,
      teamMembers: current.teamMembers.map((member) =>
        member.id === memberId ? { ...member, ...patch } : member
      ),
    }));
  };

  const addTeamMember = () => {
    setSaved(false);
    setContent((current) => ({
      ...current,
      teamMembers: [
        ...current.teamMembers,
        {
          id: crypto.randomUUID(),
          name: '',
          role: 'Photographer',
          bio: '',
          imageUrl: '',
          sortOrder: current.teamMembers.length,
        },
      ],
    }));
  };

  const removeTeamMember = (memberId: string) => {
    setSaved(false);
    setContent((current) => ({
      ...current,
      teamMembers: current.teamMembers.filter((member) => member.id !== memberId),
    }));
  };

  const saveContent = async (event: FormEvent) => {
    event.preventDefault();
    const client = supabase;
    if (!client) {
      setFeedback('Supabase is not configured. Nothing was saved.');
      setConnectionStatus('error');
      return;
    }
    if (!isAdmin) {
      setFeedback('Only an ADMIN account can publish homepage changes.');
      return;
    }
    if (uploading) {
      setFeedback('Wait for the current image upload to finish, then save again.');
      return;
    }
    if (content.teamMembers.some((member) => !member.name.trim() || !member.role.trim())) {
      setFeedback('Please add a name and role for every team member, or remove the unfinished entry.');
      return;
    }
    setSaving(true);
    setSaved(false);
    setFeedback('');

    try {
      const { data, error } = await client.from('site_settings').upsert(
        {
          key: 'homepage_content',
          category: 'WEBSITE',
          is_public: true,
          updated_by: user?.id ?? null,
          value_json: content,
        },
        { onConflict: 'key' },
      ).select('key, updated_at').single();

      if (error) throw error;
      if (!data) throw new Error('The database did not confirm the saved homepage record.');

      setSaved(true);
      setConnectionStatus('connected');
      const savedAt = data.updated_at
        ? new Date(data.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'just now';
      setFeedback('Homepage changes are saved to Supabase at ' + savedAt + '. The public page will refresh when opened or focused.');
    } catch (error) {
      setConnectionStatus('error');
      setFeedback('Could not save website content: ' + (error instanceof Error ? error.message : 'Unknown database error.'));
    } finally {
      setSaving(false);
    }
  };

  const imageInput = (
    label: string,
    value: string,
    onChange: (file?: File) => void,
    inputKey: string,
  ) => (
    <div className="space-y-2">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-black/25">
        {value ? (
          <img src={value} alt={label + ' preview'} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-white/35"><ImagePlus size={25} /></div>
        )}
      </div>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d6a36d]/40 bg-white/[0.035] px-3 py-3 text-xs font-semibold text-white/80 hover:bg-white/[0.07]">
        <UploadCloud size={15} />
        {uploading === inputKey ? 'Uploading…' : 'Change ' + label}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          disabled={!isAdmin || Boolean(uploading)}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            onChange(file);
          }}
        />
      </label>
    </div>
  );

  return (
    <>
      <SEO
        title="Website Content — Admin | FRAMVIX"
        description="Manage homepage photography, celebrations and the FRAMVIX team."
        path="/admin/website"
      />
      <AdminLayout>
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] uppercase tracking-widest2 text-copper">Public website CMS</span>
            <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Homepage Studio.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Update the photos, celebration cards and people shown on framvix.in. Changes are saved to the same public content record the homepage reads.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-white/60">
            <span className={'h-2 w-2 rounded-full ' + (connectionStatus === 'connected' ? 'bg-emerald-400' : connectionStatus === 'error' ? 'bg-red-400' : 'bg-amber-400')} />
            {connectionStatus === 'connected' ? 'Database connected' : connectionStatus === 'error' ? 'Connection issue' : 'Connecting…'}
          </span>
        </div>

        {!isAdmin && (
          <p className="mt-5 rounded-xl border border-[#d6a36d]/20 bg-[#d6a36d]/[0.06] p-4 text-xs text-[#edc08d]">
            Website content is read-only for STAFF accounts. An ADMIN account is required to make changes.
          </p>
        )}

        {loading ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.025] p-8 text-sm text-white/55">Loading website content…</div>
        ) : (
          <form onSubmit={saveContent} className="mt-7 space-y-7 pb-4">
            <fieldset disabled={!isAdmin || saving || Boolean(uploading)} className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-6">
              <legend className="px-2 text-xs font-bold uppercase tracking-[0.18em] text-[#edc08d]">Hero photography</legend>
              <p className="text-xs leading-relaxed text-white/45">These two photos power the main collage beside the homepage headline. The full-width hero background video/image remains available in Studio Settings.</p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-3 text-xs font-semibold text-white/80">Main hero photo</p>
                  {imageInput('main photo', content.heroMainImage, (file) => handleHeroImage('heroMainImage', file), 'heroMainImage')}
                </div>
                <div>
                  <p className="mb-3 text-xs font-semibold text-white/80">Secondary hero photo</p>
                  {imageInput('second photo', content.heroSecondaryImage, (file) => handleHeroImage('heroSecondaryImage', file), 'heroSecondaryImage')}
                </div>
              </div>
            </fieldset>

            <fieldset disabled={!isAdmin || saving || Boolean(uploading)} className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-6">
              <legend className="px-2 text-xs font-bold uppercase tracking-[0.18em] text-[#edc08d]">Celebration cards</legend>
              <p className="text-xs leading-relaxed text-white/45">Each card has its own blurred background image. Edit the title and copy, then upload a photo that matches that celebration.</p>
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {content.celebrationCards.map((card) => (
                  <article key={card.id} className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-black/15 p-4 sm:grid-cols-[minmax(0,1fr)_180px]">
                    <div className="space-y-3">
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-white/45">
                        Card title
                        <input value={card.label} onChange={(event) => updateCelebration(card.id, { label: event.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-sm text-white" />
                      </label>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-white/45">
                        Description
                        <textarea value={card.description} rows={2} onChange={(event) => updateCelebration(card.id, { description: event.target.value })} className="mt-1.5 w-full resize-y rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-sm text-white" />
                      </label>
                    </div>
                    {imageInput(card.label, card.imageUrl, (file) => handleCelebrationImage(card.id, file), 'celebration-' + card.id)}
                  </article>
                ))}
              </div>
            </fieldset>

            <fieldset disabled={!isAdmin || saving || Boolean(uploading)} className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-6">
              <legend className="px-2 text-xs font-bold uppercase tracking-[0.18em] text-[#edc08d]">Featured homepage photos</legend>
              <p className="text-xs leading-relaxed text-white/45">Add up to six photographs to the homepage gallery. These replace the automatically selected featured photos on the home page only; the full portfolio remains unchanged.</p>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d6a36d]/40 bg-[#d6a36d]/[0.05] px-4 py-5 text-xs font-semibold text-[#edc08d] hover:bg-[#d6a36d]/[0.1]">
                <Plus size={16} />
                {uploading === 'featured-photos' ? 'Uploading photos…' : 'Add featured photos'}
                <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={!isAdmin || Boolean(uploading) || content.featuredPhotos.length >= 6} onChange={(event) => void handleFeaturedPhotos(event)} />
              </label>
              {content.featuredPhotos.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {content.featuredPhotos.map((photo) => (
                    <article key={photo.id} className="overflow-hidden rounded-xl border border-white/10 bg-black/20">
                      <img src={photo.imageUrl} alt={photo.alt} className="h-44 w-full object-cover" loading="lazy" />
                      <div className="space-y-2 p-3">
                        <input value={photo.alt} aria-label="Photo alt text" onChange={(event) => updatePhoto(photo.id, { alt: event.target.value })} className="w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-xs text-white" placeholder="Image description" />
                        <input value={photo.caption} aria-label="Photo caption" onChange={(event) => updatePhoto(photo.id, { caption: event.target.value })} className="w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-xs text-white" placeholder="Optional caption" />
                        <button type="button" onClick={() => { setSaved(false); setContent((current) => ({ ...current, featuredPhotos: current.featuredPhotos.filter((item) => item.id !== photo.id) })); }} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-red-300"><Trash2 size={13} /> Remove photo</button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-white/10 px-4 py-7 text-center text-xs text-white/40">No custom featured photos yet. The homepage will continue to use its existing portfolio selection.</p>
              )}
            </fieldset>

            <fieldset disabled={!isAdmin || saving || Boolean(uploading)} className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-6">
              <legend className="px-2 text-xs font-bold uppercase tracking-[0.18em] text-[#edc08d]">Founder & studio team</legend>
              <p className="text-xs leading-relaxed text-white/45">Introduce the people behind the camera. Add a short bio, role and portrait for every team member. The founder profile is ready to edit.</p>
              <div className="space-y-4">
                {content.teamMembers.map((member, index) => (
                  <article key={member.id} className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-black/15 p-4 lg:grid-cols-[minmax(0,1fr)_190px]">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/45">
                        Name
                        <input value={member.name} onChange={(event) => updateTeamMember(member.id, { name: event.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-sm text-white" placeholder="Full name" />
                      </label>
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/45">
                        Role
                        <input value={member.role} onChange={(event) => updateTeamMember(member.id, { role: event.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-sm text-white" placeholder="Photographer, Editor…" />
                      </label>
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/45 sm:col-span-2">
                        Short bio
                        <textarea value={member.bio} rows={3} onChange={(event) => updateTeamMember(member.id, { bio: event.target.value })} className="mt-1.5 w-full resize-y rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-sm text-white" placeholder="Write a short introduction…" />
                      </label>
                      <button type="button" onClick={() => removeTeamMember(member.id)} className="inline-flex items-center gap-1.5 self-start text-[11px] font-semibold text-red-300"><Trash2 size={13} /> Remove member</button>
                    </div>
                    <div>
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-white/45">Team portrait · {index + 1}</p>
                      {imageInput(member.name || 'team portrait', member.imageUrl, (file) => handleTeamImage(member.id, file), 'team-' + member.id)}
                    </div>
                  </article>
                ))}
              </div>
              <button type="button" onClick={addTeamMember} className="inline-flex items-center gap-2 rounded-xl border border-[#d6a36d]/35 px-4 py-3 text-xs font-semibold text-[#edc08d] hover:bg-[#d6a36d]/[0.08]">
                <Users size={15} /> Add team member
              </button>
            </fieldset>

            {feedback && (
              <p role="status" className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-xs text-white/75">{feedback}</p>
            )}

            {isAdmin && (
              <div className="sticky bottom-24 z-20 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#101116]/95 p-3 shadow-2xl backdrop-blur-xl sm:bottom-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <p className="text-xs text-white/45">Uploads are stored in the public website bucket. Save to publish content changes.</p>
                <button type="submit" disabled={saving || Boolean(uploading)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#e8b987] bg-[#e8b987] px-5 py-3 text-xs font-bold uppercase tracking-widest text-[#17120e] disabled:cursor-not-allowed disabled:opacity-50">
                  <Save size={15} /> {saving ? 'Saving…' : 'Save homepage'}
                </button>
              </div>
            )}
            {saved && <p className="text-xs font-semibold text-emerald-300">Homepage changes saved successfully.</p>}
          </form>
        )}
      </AdminLayout>
    </>
  );
}
