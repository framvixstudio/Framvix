import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Clapperboard, Eye, EyeOff, Film, ImagePlus, Plus, Save, Trash2, UploadCloud, X,
} from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  EMPTY_PUBLIC_WEBSITE_CONTENT,
  PUBLIC_WEBSITE_CONTENT_KEY,
  PRIVATE_WEBSITE_CONTENT_KEY,
  PUBLIC_WEBSITE_MEDIA_BUCKET,
  normalizePublicWebsiteContent,
  type PublicFilmCategory,
  type PublicFilmItem,
  type PublicPortfolioItem,
  type PublicStoryItem,
  type PublicWebsiteContent,
} from '@/types/websiteContent';

type ContentKind = 'frame' | 'story' | 'film';
type TabKind = ContentKind;

interface ContentDraft {
  kind: ContentKind;
  id: string;
  title: string;
  category: string;
  location: string;
  caption: string;
  subtitle: string;
  alt: string;
  intro: string;
  closingNote: string;
  duration: string;
  description: string;
  videoUrl: string;
  sourceType: 'mp4' | 'youtube' | 'vimeo';
  featured: boolean;
  published: boolean;
  imageUrl: string;
  imagePath: string;
  videoPath: string;
  imageFile: File | null;
  videoFile: File | null;
  permissionConfirmed: boolean;
}

const FRAME_CATEGORIES = ['Weddings', 'Pre-Weddings', 'Engagements', 'Mehndi', 'Events', 'Celebrations'] as const;
const FILM_CATEGORIES: PublicFilmCategory[] = ['Wedding Films', 'Pre-Wedding Films', 'Highlights', 'Event Films'];
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_VIDEO_BYTES = 150 * 1024 * 1024;

function makeId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `fvx-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function slugify(value: string) {
  return value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
}

function newDraft(kind: ContentKind): ContentDraft {
  return {
    kind, id: makeId(), title: '', category: kind === 'film' ? 'Wedding Films' : 'Weddings',
    location: '', caption: '', subtitle: '', alt: '', intro: '', closingNote: '',
    duration: '', description: '', videoUrl: '', sourceType: 'mp4',
    featured: false, published: false, imageUrl: '', imagePath: '', videoPath: '',
    imageFile: null, videoFile: null, permissionConfirmed: false,
  };
}

function pathsFor(kind: ContentKind, item: PublicPortfolioItem | PublicStoryItem | PublicFilmItem) {
  if (kind === 'frame') return [(item as PublicPortfolioItem).imagePath];
  if (kind === 'story') return [(item as PublicStoryItem).coverPath];
  const film = item as PublicFilmItem;
  return [film.posterPath, film.videoPath];
}

export function AdminContentPage() {
  const { user } = useAuth();
  const [content, setContent] = useState<PublicWebsiteContent>(EMPTY_PUBLIC_WEBSITE_CONTENT);
  const [activeTab, setActiveTab] = useState<TabKind>('frame');
  const [draft, setDraft] = useState<ContentDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const load = useCallback(async () => {
    if (!supabase) {
      setError('Supabase is not configured. Add the production VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY values.');
      setLoading(false);
      return;
    }
    setError('');
    try {
      const [privateResult, publicResult] = await Promise.all([
        supabase.from('site_settings').select('value_json').eq('key', PRIVATE_WEBSITE_CONTENT_KEY).maybeSingle(),
        supabase.from('site_settings').select('value_json').eq('key', PUBLIC_WEBSITE_CONTENT_KEY).maybeSingle(),
      ]);
      const queryError = privateResult.error ?? publicResult.error;
      if (queryError) throw queryError;
      setContent(normalizePublicWebsiteContent(privateResult.data?.value_json ?? publicResult.data?.value_json));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load public website content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const saveContent = async (next: PublicWebsiteContent): Promise<string> => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error: privateSaveError } = await supabase.from('site_settings').upsert({
      key: PRIVATE_WEBSITE_CONTENT_KEY,
      category: 'WEBSITE',
      value_json: next,
      is_public: false,
      updated_by: user?.id ?? null,
    }, { onConflict: 'key' });
    if (privateSaveError) throw privateSaveError;

    // Only published items enter the anonymous-readable setting. Drafts remain private.
    const publicContent: PublicWebsiteContent = {
      frames: next.frames.filter((item) => item.published),
      stories: next.stories.filter((item) => item.published),
      films: next.films.filter((item) => item.published),
    };
    const { error: publicSaveError } = await supabase.from('site_settings').upsert({
      key: PUBLIC_WEBSITE_CONTENT_KEY,
      category: 'WEBSITE',
      value_json: publicContent,
      is_public: true,
      updated_by: user?.id ?? null,
    }, { onConflict: 'key' });
    return publicSaveError?.message ?? '';
  };

  const uploadAsset = async (file: File, kind: ContentKind, id: string, slot: 'image' | 'video') => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const isVideo = slot === 'video';
    const allowed = isVideo ? VIDEO_TYPES : IMAGE_TYPES;
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (!allowed.has(file.type)) {
      throw new Error(isVideo ? 'Use an MP4, WebM or MOV video.' : 'Use a JPG, PNG, WebP or AVIF image.');
    }
    if (file.size > maxBytes) {
      throw new Error(isVideo ? 'Public video uploads are limited to 150 MB.' : 'Public images are limited to 15 MB.');
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `portfolio/${kind}/${id}/${makeId()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from(PUBLIC_WEBSITE_MEDIA_BUCKET)
      .upload(path, file, { upsert: false, cacheControl: '31536000', contentType: file.type });
    if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);
    const { data } = supabase.storage.from(PUBLIC_WEBSITE_MEDIA_BUCKET).getPublicUrl(path);
    return { path, url: data.publicUrl };
  };

  const removeAssets = async (paths: string[]) => {
    if (!supabase) return [];
    const unique = Array.from(new Set(paths.filter(Boolean)));
    if (!unique.length) return [];
    const { error: removeError } = await supabase.storage.from(PUBLIC_WEBSITE_MEDIA_BUCKET).remove(unique);
    return removeError ? [removeError.message] : [];
  };

  const openNew = (kind: ContentKind) => {
    setError('');
    setFeedback('');
    setDraft(newDraft(kind));
  };

  const openEditFrame = (item: PublicPortfolioItem) => {
    setError('');
    setDraft({
      ...newDraft('frame'), id: item.id, title: item.title, category: item.category,
      location: item.location, caption: item.caption, alt: item.alt, imageUrl: item.imageUrl,
      imagePath: item.imagePath, featured: item.featured, published: item.published,
      permissionConfirmed: item.published,
    });
  };

  const openEditStory = (item: PublicStoryItem) => {
    setError('');
    setDraft({
      ...newDraft('story'), id: item.id, title: item.title, category: item.category,
      location: item.location, subtitle: item.subtitle, alt: item.coverAlt,
      imageUrl: item.coverUrl, imagePath: item.coverPath, intro: item.intro,
      closingNote: item.closingNote, published: item.published,
      permissionConfirmed: item.published,
    });
  };

  const openEditFilm = (item: PublicFilmItem) => {
    setError('');
    setDraft({
      ...newDraft('film'), id: item.id, title: item.title, category: item.category,
      location: item.location, alt: item.posterAlt, imageUrl: item.posterUrl,
      imagePath: item.posterPath, videoPath: item.videoPath, duration: item.duration,
      description: item.description, videoUrl: item.videoUrl, sourceType: item.sourceType,
      featured: item.featured, published: item.published, permissionConfirmed: item.published,
    });
  };

  const updateDraft = (patch: Partial<ContentDraft>) => {
    setDraft((current) => current ? { ...current, ...patch } : current);
  };

  const handleImageSelected = (event: ChangeEvent<HTMLInputElement>) => {
    updateDraft({ imageFile: event.target.files?.[0] ?? null });
  };

  const handleVideoSelected = (event: ChangeEvent<HTMLInputElement>) => {
    updateDraft({ videoFile: event.target.files?.[0] ?? null });
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft || !supabase) return;
    setError('');
    setFeedback('');

    if (!draft.title.trim()) { setError('Add a title before saving.'); return; }
    if (draft.published && !draft.permissionConfirmed) {
      setError('Confirm that FRAMVIX has permission to publish this media on the public website.');
      return;
    }
    if (draft.kind === 'story' && content.stories.some((story) => story.slug === slugify(draft.title) && story.id !== draft.id)) {
      setError('Another published or draft story already uses this title. Choose a unique title.');
      return;
    }
    if (draft.kind === 'story' && (draft.intro.trim().length < 20 || slugify(draft.title).length < 3)) {
      setError('A story needs an introduction of at least 20 characters and a valid title.');
      return;
    }
    if (draft.kind === 'film' && !draft.videoUrl.trim() && !draft.videoFile) {
      setError('Add a video URL or upload an MP4, WebM or MOV file.');
      return;
    }
    if (draft.kind !== 'film' && !draft.imageUrl && !draft.imageFile) {
      setError('Upload a photograph or cover image before saving.');
      return;
    }
    if (draft.kind === 'film' && !draft.imageUrl && !draft.imageFile) {
      setError('Upload a film poster before saving.');
      return;
    }

    setSaving(true);
    const newPaths: string[] = [];
    const oldPaths: string[] = [];
    try {
      let imageUrl = draft.imageUrl;
      let imagePath = draft.imagePath;
      let videoUrl = draft.videoUrl.trim();
      let videoPath = draft.videoPath;

      if (draft.imageFile) {
        const uploaded = await uploadAsset(draft.imageFile, draft.kind, draft.id, 'image');
        newPaths.push(uploaded.path);
        imageUrl = uploaded.url;
        imagePath = uploaded.path;
      }
      if (draft.kind === 'film' && draft.videoFile) {
        const uploaded = await uploadAsset(draft.videoFile, 'film', draft.id, 'video');
        newPaths.push(uploaded.path);
        videoUrl = uploaded.url;
        videoPath = uploaded.path;
      }

      let next: PublicWebsiteContent = content;
      if (draft.kind === 'frame') {
        const item: PublicPortfolioItem = {
          id: draft.id, title: draft.title.trim(), caption: draft.caption.trim(),
          category: draft.category as PublicPortfolioItem['category'],
          alt: draft.alt.trim() || draft.title.trim(), imageUrl, imagePath,
          location: draft.location.trim(), featured: draft.featured, published: draft.published,
          sortOrder: content.frames.find((frame) => frame.id === draft.id)?.sortOrder ?? content.frames.length,
        };
        const exists = content.frames.some((frame) => frame.id === draft.id);
        next = { ...content, frames: exists ? content.frames.map((frame) => frame.id === draft.id ? item : frame) : [item, ...content.frames] };
        const prior = content.frames.find((frame) => frame.id === draft.id);
        if (prior && prior.imagePath !== imagePath) oldPaths.push(prior.imagePath);
      } else if (draft.kind === 'story') {
        const item: PublicStoryItem = {
          id: draft.id, slug: slugify(draft.title), title: draft.title.trim(),
          subtitle: draft.subtitle.trim(), category: draft.category as PublicStoryItem['category'],
          location: draft.location.trim(), coverUrl: imageUrl, coverPath: imagePath,
          coverAlt: draft.alt.trim() || draft.title.trim(), intro: draft.intro.trim(),
          closingNote: draft.closingNote.trim(), published: draft.published,
        };
        const exists = content.stories.some((story) => story.id === draft.id);
        next = { ...content, stories: exists ? content.stories.map((story) => story.id === draft.id ? item : story) : [item, ...content.stories] };
        const prior = content.stories.find((story) => story.id === draft.id);
        if (prior && prior.coverPath !== imagePath) oldPaths.push(prior.coverPath);
      } else {
        const item: PublicFilmItem = {
          id: draft.id, title: draft.title.trim(),
          category: draft.category as PublicFilmItem['category'], location: draft.location.trim(),
          duration: draft.duration.trim(), description: draft.description.trim(),
          posterUrl: imageUrl, posterPath: imagePath,
          posterAlt: draft.alt.trim() || draft.title.trim(),
          videoUrl, videoPath,
          sourceType: draft.videoFile ? 'mp4' : draft.sourceType,
          featured: draft.featured, published: draft.published,
        };
        const exists = content.films.some((film) => film.id === draft.id);
        next = { ...content, films: exists ? content.films.map((film) => film.id === draft.id ? item : film) : [item, ...content.films] };
        const prior = content.films.find((film) => film.id === draft.id);
        if (prior && prior.posterPath !== imagePath) oldPaths.push(prior.posterPath);
        if (prior && prior.videoPath !== videoPath) oldPaths.push(prior.videoPath);
      }

      const publicSyncError = await saveContent(next);
      setContent(next);
      setDraft(null);
      const cleanupErrors = publicSyncError ? [] : await removeAssets(oldPaths);
      setFeedback(publicSyncError
        ? 'Content saved in the admin, but the public website update failed: ' + publicSyncError
        : cleanupErrors.length
          ? 'Content saved and published state updated. Old media cleanup needs attention: ' + cleanupErrors.join('; ')
          : 'Content saved successfully.');
    } catch (cause) {
      if (newPaths.length) await removeAssets(newPaths);
      setError(cause instanceof Error ? cause.message : 'Could not save content. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (kind: ContentKind, id: string) => {
    if (!window.confirm('Delete this website content item? This removes it from the public page.')) return;
    setError('');
    setFeedback('');
    const current = kind === 'frame'
      ? content.frames.find((item) => item.id === id)
      : kind === 'story'
        ? content.stories.find((item) => item.id === id)
        : content.films.find((item) => item.id === id);
    if (!current) return;
    const next: PublicWebsiteContent = kind === 'frame'
      ? { ...content, frames: content.frames.filter((item) => item.id !== id) }
      : kind === 'story'
        ? { ...content, stories: content.stories.filter((item) => item.id !== id) }
        : { ...content, films: content.films.filter((item) => item.id !== id) };
    try {
      const publicSyncError = await saveContent(next);
      setContent(next);
      const cleanupErrors = publicSyncError ? [] : await removeAssets(pathsFor(kind, current));
      setFeedback(publicSyncError
        ? 'Content removed from the admin list, but the public website update failed. Old files were kept for safety: ' + publicSyncError
        : cleanupErrors.length
          ? 'Content removed from the website. Storage cleanup needs attention: ' + cleanupErrors.join('; ')
          : 'Content deleted successfully.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete this content item.');
    }
  };

  const renderStatus = (published: boolean) => (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider ${published ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200' : 'border-white/10 bg-white/[0.04] text-white/45'}`}>
      {published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
      {published ? 'Published' : 'Draft'}
    </span>
  );

  return (
    <>
      <SEO title="Website Content — Admin | FRAMVIX Studio" description="Create, upload and publish FRAMVIX portfolio photographs, wedding stories and films." path="/admin/content" />
      <AdminLayout>
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] uppercase tracking-widest2 text-copper">Public Website CMS</span>
            <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Content Studio.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Upload real work, edit stories and add completed films. Save drafts first, then publish when the media is ready.</p>
          </div>
          <button type="button" onClick={() => openNew(activeTab)} className="inline-flex items-center gap-2 border border-copper bg-copper px-5 py-3 text-xs font-semibold uppercase tracking-editorial text-void">
            <Plus className="h-4 w-4" /> Add {activeTab === 'frame' ? 'photograph' : activeTab === 'story' ? 'story' : 'film'}
          </button>
        </div>

        <div className="mt-7 grid grid-cols-3 gap-2 rounded-2xl border border-hairline bg-charcoal/40 p-2">
          {([
            ['frame', 'Work', 'Photographs', content.frames.length, ImagePlus],
            ['story', 'Stories', 'Journals', content.stories.length, Clapperboard],
            ['film', 'Films', 'Cinematography', content.films.length, Film],
          ] as const).map(([kind, label, hint, total, Icon]) => (
            <button key={kind} type="button" onClick={() => setActiveTab(kind)} className={`flex min-w-0 flex-col items-start rounded-xl px-3 py-3 text-left transition ${activeTab === kind ? 'bg-[#a87bd0]/20 text-[#e9d7fb]' : 'text-white/55 hover:bg-white/[0.04]'}`}>
              <span className="flex w-full items-center justify-between gap-1 text-xs font-semibold"><span>{label}</span><span className="text-[10px] tabular-nums">{total}</span></span>
              <span className="mt-1 text-[9px] uppercase tracking-wider opacity-60">{hint}</span>
              <Icon className="mt-3 h-4 w-4 opacity-80" />
            </button>
          ))}
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl border border-red-400/25 bg-red-400/[0.06] p-3 text-xs text-red-200">{error}</p>}
        {feedback && <p role="status" className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3 text-xs text-emerald-200">{feedback}</p>}

        {loading ? (
          <div className="mt-8 rounded-2xl border border-hairline bg-charcoal/30 p-10 text-center text-sm text-muted">Loading website content…</div>
        ) : activeTab === 'frame' ? (
          content.frames.length ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {content.frames.map((item) => (
                <article key={item.id} className="overflow-hidden rounded-2xl border border-hairline bg-charcoal/40">
                  <div className="aspect-[4/3] bg-void"><img src={item.imageUrl} alt={item.alt} className="h-full w-full object-cover" /></div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">{renderStatus(item.published)}<span className="text-[9px] uppercase tracking-wider text-muted">{item.category}</span></div>
                    <h2 className="mt-3 font-serif text-xl text-ivory">{item.title}</h2>
                    <p className="mt-1 line-clamp-2 text-xs text-muted">{item.caption || item.location}</p>
                    <div className="mt-4 flex gap-2"><button type="button" onClick={() => openEditFrame(item)} className="flex-1 rounded-full border border-hairline py-2 text-[10px] uppercase tracking-wider text-ivory hover:border-copper">Edit</button><button type="button" onClick={() => void handleDelete('frame', item.id)} aria-label={`Delete ${item.title}`} className="flex h-9 w-10 items-center justify-center rounded-full border border-hairline text-muted hover:border-red-400/40 hover:text-red-200"><Trash2 className="h-3.5 w-3.5" /></button></div>
                  </div>
                </article>
              ))}
            </div>
          ) : <div className="mt-6 rounded-2xl border border-dashed border-hairline bg-charcoal/20 p-10 text-center"><ImagePlus className="mx-auto h-7 w-7 text-copper" /><h2 className="mt-3 font-serif text-2xl text-ivory">No photographs added yet.</h2><p className="mt-2 text-sm text-muted">Add genuine FRAMVIX photographs here. Published frames appear on the public Work page.</p><button type="button" onClick={() => openNew('frame')} className="fvx-button-primary mt-5"><Plus className="h-4 w-4" /> Add first photograph</button></div>
        ) : activeTab === 'story' ? (
          content.stories.length ? (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {content.stories.map((item) => (
                <article key={item.id} className="overflow-hidden rounded-2xl border border-hairline bg-charcoal/40 sm:flex">
                  <div className="aspect-[4/3] sm:aspect-auto sm:w-2/5"><img src={item.coverUrl} alt={item.coverAlt} className="h-full w-full object-cover" /></div>
                  <div className="min-w-0 flex-1 p-4">
                    <div className="flex items-center justify-between gap-2">{renderStatus(item.published)}<span className="text-[9px] uppercase tracking-wider text-muted">{item.category}</span></div>
                    <h2 className="mt-3 font-serif text-xl text-ivory">{item.title}</h2><p className="mt-1 text-xs text-muted">/stories/{slugify(item.title)}</p><p className="mt-3 line-clamp-3 text-xs leading-relaxed text-muted">{item.intro}</p>
                    <div className="mt-4 flex gap-2"><button type="button" onClick={() => openEditStory(item)} className="flex-1 rounded-full border border-hairline py-2 text-[10px] uppercase tracking-wider text-ivory hover:border-copper">Edit</button><button type="button" onClick={() => void handleDelete('story', item.id)} aria-label={`Delete ${item.title}`} className="flex h-9 w-10 items-center justify-center rounded-full border border-hairline text-muted hover:border-red-400/40 hover:text-red-200"><Trash2 className="h-3.5 w-3.5" /></button></div>
                  </div>
                </article>
              ))}
            </div>
          ) : <div className="mt-6 rounded-2xl border border-dashed border-hairline bg-charcoal/20 p-10 text-center"><Clapperboard className="mx-auto h-7 w-7 text-copper" /><h2 className="mt-3 font-serif text-2xl text-ivory">No stories added yet.</h2><p className="mt-2 text-sm text-muted">Create a wedding journal with a cover, story introduction and closing note.</p><button type="button" onClick={() => openNew('story')} className="fvx-button-primary mt-5"><Plus className="h-4 w-4" /> Create first story</button></div>
        ) : (
          content.films.length ? (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {content.films.map((item) => (
                <article key={item.id} className="overflow-hidden rounded-2xl border border-hairline bg-charcoal/40 sm:flex">
                  <div className="aspect-video sm:aspect-auto sm:w-2/5"><img src={item.posterUrl} alt={item.posterAlt} className="h-full w-full object-cover" /></div>
                  <div className="min-w-0 flex-1 p-4">
                    <div className="flex items-center justify-between gap-2">{renderStatus(item.published)}<span className="text-[9px] uppercase tracking-wider text-muted">{item.category}</span></div>
                    <h2 className="mt-3 font-serif text-xl text-ivory">{item.title}</h2><p className="mt-1 line-clamp-2 text-xs text-muted">{item.description || item.location}</p>
                    <div className="mt-4 flex gap-2"><button type="button" onClick={() => openEditFilm(item)} className="flex-1 rounded-full border border-hairline py-2 text-[10px] uppercase tracking-wider text-ivory hover:border-copper">Edit</button><button type="button" onClick={() => void handleDelete('film', item.id)} aria-label={`Delete ${item.title}`} className="flex h-9 w-10 items-center justify-center rounded-full border border-hairline text-muted hover:border-red-400/40 hover:text-red-200"><Trash2 className="h-3.5 w-3.5" /></button></div>
                  </div>
                </article>
              ))}
            </div>
          ) : <div className="mt-6 rounded-2xl border border-dashed border-hairline bg-charcoal/20 p-10 text-center"><Film className="mx-auto h-7 w-7 text-copper" /><h2 className="mt-3 font-serif text-2xl text-ivory">No films added yet.</h2><p className="mt-2 text-sm text-muted">Add a film poster and upload a video or paste a YouTube/Vimeo link.</p><button type="button" onClick={() => openNew('film')} className="fvx-button-primary mt-5"><Plus className="h-4 w-4" /> Add first film</button></div>
        )}

        <p className="mt-7 text-[11px] leading-relaxed text-muted">Public media is stored in the dedicated website bucket. Do not upload private client-gallery originals here. Publish identifiable client images or films only after the studio has recorded the required publication permission.</p>
      </AdminLayout>

      {draft && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-sm sm:items-center sm:p-6">
          <form onSubmit={handleSave} role="dialog" aria-modal="true" aria-labelledby="content-editor-title" className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#17171c] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
              <div><span className="text-[9px] uppercase tracking-[0.22em] text-[#c69adf]">Public website content</span><h2 id="content-editor-title" className="mt-1 font-serif text-2xl text-white">{(draft.kind === 'frame' ? content.frames.some((item) => item.id === draft.id) : draft.kind === 'story' ? content.stories.some((item) => item.id === draft.id) : content.films.some((item) => item.id === draft.id)) ? 'Edit' : 'Add'} {draft.kind === 'frame' ? 'Photograph' : draft.kind === 'story' ? 'Wedding Story' : 'Film'}</h2></div>
              <button type="button" onClick={() => !saving && setDraft(null)} aria-label="Close editor" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/65"><X className="h-4 w-4" /></button>
            </div>
            <div className="max-h-[min(72dvh,720px)] space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
              {error && <p role="alert" className="rounded-lg border border-red-400/25 bg-red-400/[0.06] p-3 text-xs text-red-200">{error}</p>}
              <div>
                <label className="text-[10px] uppercase tracking-wider text-white/60">Title *</label>
                <input required value={draft.title} onChange={(e) => updateDraft({ title: e.target.value })} placeholder={draft.kind === 'story' ? 'Aarav & Meera — A Wedding Story' : draft.kind === 'film' ? 'Wedding Highlight Film' : 'The Varmala Ceremony'} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-[#c69adf]" />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className="text-[10px] uppercase tracking-wider text-white/60">Category</label><select value={draft.category} onChange={(e) => updateDraft({ category: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#202027] px-3 py-3 text-sm text-white">{(draft.kind === 'film' ? FILM_CATEGORIES : FRAME_CATEGORIES).map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
                <div><label className="text-[10px] uppercase tracking-wider text-white/60">Location / venue</label><input value={draft.location} onChange={(e) => updateDraft({ location: e.target.value })} placeholder="Patna, Bihar" className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-[#c69adf]" /></div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-white/60">{draft.kind === 'frame' ? 'Photograph' : draft.kind === 'story' ? 'Story cover image' : 'Film poster'} *</label>
                {draft.imageUrl && <img src={draft.imageUrl} alt="Current selected media" className="mt-2 aspect-video max-h-40 w-full rounded-lg object-cover" />}
                <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-black/15 px-4 py-4 text-xs text-white/75 hover:border-[#c69adf]"><UploadCloud className="h-4 w-4 text-[#c69adf]" />{draft.imageFile?.name || 'Choose image (JPG, PNG, WebP, AVIF · max 15 MB)'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleImageSelected} className="sr-only" /></label>
                <input value={draft.alt} onChange={(e) => updateDraft({ alt: e.target.value })} placeholder="Image description for accessibility" className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-xs text-white outline-none focus:border-[#c69adf]" />
              </div>
              {draft.kind === 'frame' && <div><label className="text-[10px] uppercase tracking-wider text-white/60">Caption</label><textarea rows={3} value={draft.caption} onChange={(e) => updateDraft({ caption: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-[#c69adf]" /></div>}
              {draft.kind === 'story' && <>
                <div><label className="text-[10px] uppercase tracking-wider text-white/60">Subtitle</label><input value={draft.subtitle} onChange={(e) => updateDraft({ subtitle: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-[#c69adf]" /></div>
                <div><label className="text-[10px] uppercase tracking-wider text-white/60">Story introduction * (minimum 20 characters)</label><textarea rows={4} value={draft.intro} onChange={(e) => updateDraft({ intro: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-[#c69adf]" /></div>
                <div><label className="text-[10px] uppercase tracking-wider text-white/60">Closing note</label><textarea rows={2} value={draft.closingNote} onChange={(e) => updateDraft({ closingNote: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-[#c69adf]" /></div>
                <p className="text-[10px] text-white/40">The public URL is generated from the title: /stories/{slugify(draft.title) || 'your-story'}.</p>
              </>}
              {draft.kind === 'film' && <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><div><label className="text-[10px] uppercase tracking-wider text-white/60">Duration</label><input value={draft.duration} onChange={(e) => updateDraft({ duration: e.target.value })} placeholder="04:32" className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-[#c69adf]" /></div><div><label className="text-[10px] uppercase tracking-wider text-white/60">Video source</label><select value={draft.sourceType} onChange={(e) => updateDraft({ sourceType: e.target.value as ContentDraft['sourceType'] })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#202027] px-3 py-3 text-sm text-white"><option value="mp4">Direct video / MP4</option><option value="youtube">YouTube</option><option value="vimeo">Vimeo</option></select></div></div>
                <div><label className="text-[10px] uppercase tracking-wider text-white/60">Video URL</label><input value={draft.videoUrl} onChange={(e) => updateDraft({ videoUrl: e.target.value })} placeholder="https://youtu.be/... or https://vimeo.com/..." className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-[#c69adf]" /></div>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/20 bg-black/15 px-4 py-3 text-xs text-white/75 hover:border-[#c69adf]"><UploadCloud className="h-4 w-4 text-[#c69adf]" />{draft.videoFile?.name || 'Or upload a video file (MP4, WebM, MOV · max 150 MB)'}<input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={handleVideoSelected} className="sr-only" /></label>
                <div><label className="text-[10px] uppercase tracking-wider text-white/60">Description</label><textarea rows={3} value={draft.description} onChange={(e) => updateDraft({ description: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-[#c69adf]" /></div>
              </>}
              <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-white/70"><input type="checkbox" checked={draft.featured} onChange={(e) => updateDraft({ featured: e.target.checked })} className="mt-0.5 accent-[#c69adf]" /><span>Feature this item where the public page supports featured ordering.</span></label>
              <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-white/70"><input type="checkbox" checked={draft.published} onChange={(e) => updateDraft({ published: e.target.checked })} className="mt-0.5 accent-[#c69adf]" /><span><strong className="text-white">Publish on the public website.</strong> Unchecked items stay as drafts in this admin panel.</span></label>
              <label className="flex items-start gap-3 rounded-xl border border-[#d6a36d]/25 bg-[#d6a36d]/[0.06] p-3 text-xs text-white/75"><input type="checkbox" checked={draft.permissionConfirmed} onChange={(e) => updateDraft({ permissionConfirmed: e.target.checked })} className="mt-0.5 accent-[#d6a36d]" /><span>I confirm that FRAMVIX has the required client / rights-holder permission to publish this media on the website. Private gallery originals must stay in Media Studio.</span></label>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-white/10 bg-[#17171c] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
              <button type="button" disabled={saving} onClick={() => setDraft(null)} className="rounded-full border border-white/10 px-5 py-3 text-xs text-white/60">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#b184d0] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#1a1320] disabled:opacity-50"><Save className="h-4 w-4" />{saving ? 'Saving…' : draft.published ? 'Save & Publish' : 'Save Draft'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
