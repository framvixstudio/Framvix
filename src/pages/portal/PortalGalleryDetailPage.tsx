import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Expand,
  Heart,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PortalLayout } from '@/components/portal/PortalLayout';
import { siteConfig } from '@/data/siteConfig';
import { Lightbox, type LightboxItem } from '@/components/Lightbox';
import { VideoPlayer } from '@/components/VideoPlayer';
import { supabase } from '@/lib/supabase';
import type { AlbumRow, MediaAssetRow } from '@/types/platform';

export function PortalGalleryDetailPage() {
  const { id = '' } = useParams<{ id: string }>();

  const [album, setAlbum] = useState<AlbumRow | null>(null);
  const [media, setMedia] = useState<MediaAssetRow[]>([]);
  const [signedViewUrls, setSignedViewUrls] = useState<Record<string, string>>({});
  const [passcodeInput, setPasscodeInput] = useState('');
  const [verifiedPasscode, setVerifiedPasscode] = useState('');
  const [passcodeLocked, setPasscodeLocked] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [filterMode, setFilterMode] = useState<'ALL' | 'PHOTOS' | 'VIDEOS' | 'FAVOURITES'>('ALL');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadingAlbum, setDownloadingAlbum] = useState(false);
  const [albumDownloadError, setAlbumDownloadError] = useState('');
  const [mediaActionError, setMediaActionError] = useState('');

  const fetchSignedUrls = useCallback(
    async (albumId: string, items: MediaAssetRow[], passcode: string) => {
      if (!supabase || items.length === 0) return;

      const entries = await Promise.all(
        items.map(async (item) => {
          const { data } = await supabase!.functions.invoke('sign-media-url', {
            body: { mediaId: item.id, albumId, intent: 'view', passcode },
          });
          return [item.id, (data?.signedUrl as string | undefined) ?? ''] as const;
        })
      );

      const map: Record<string, string> = {};
      entries.forEach(([key, url]) => {
        if (url) map[key] = url;
      });
      setSignedViewUrls(map);
    },
    []
  );

  useEffect(() => {
    if (!supabase || !id) {
      setLoading(false);
      return;
    }

    const loadGallery = async () => {
      setLoading(true);
      setAccessDenied(false);

      const { data: albumData, error: albumErr } = await supabase!
        .from('albums')
        .select('*, projects(title, client_id, event_date)')
        .eq('id', id)
        .maybeSingle();

      if (albumErr || !albumData) {
        setAccessDenied(true);
        setLoading(false);
        return;
      }

      const typedAlbum = albumData as AlbumRow;
      setAlbum(typedAlbum);

      const { data: mediaData } = await supabase!
        .from('media_assets')
        .select('*')
        .eq('album_id', id)
        .order('sort_order', { ascending: true });

      const items = (mediaData as MediaAssetRow[]) ?? [];
      setMedia(items);

      if (typedAlbum.passcode_hash) {
        setPasscodeLocked(true);
      } else {
        setPasscodeLocked(false);
        await fetchSignedUrls(id, items, '');
      }

      setLoading(false);
    };

    void loadGallery();
  }, [id, fetchSignedUrls]);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !album) return;
    setPasscodeError('');

    const { data, error } = await supabase.functions.invoke('verify-gallery-passcode', {
      body: { albumId: album.id, passcode: passcodeInput },
    });

    if (error || !data?.verified) {
      setPasscodeError('Incorrect gallery passcode. Please try again.');
      return;
    }

    setVerifiedPasscode(passcodeInput);
    setPasscodeLocked(false);
    await fetchSignedUrls(album.id, media, passcodeInput);
  };

  const toggleFavourite = async (item: MediaAssetRow) => {
    if (!supabase || !album?.allow_favourites) return;
    const nextVal = !item.is_favourite;
    setMediaActionError('');
    setMedia((prev) => prev.map((m) => (m.id === item.id ? { ...m, is_favourite: nextVal } : m)));
    const { error } = await supabase.from('media_assets').update({ is_favourite: nextVal }).eq('id', item.id);
    if (error) {
      setMedia((prev) => prev.map((m) => (m.id === item.id ? { ...m, is_favourite: item.is_favourite } : m)));
      setMediaActionError(`Favourite could not be saved: ${error.message}`);
    }
  };

  const handleDownload = async (item: MediaAssetRow, kind: 'download_preview' | 'download_original') => {
    if (!supabase || !album) return;
    setMediaActionError('');
    setDownloadingId(item.id);
    try {
      const { data, error } = await supabase.functions.invoke('sign-media-url', {
        body: {
          mediaId: item.id,
          albumId: album.id,
          intent: kind,
          passcode: verifiedPasscode,
        },
      });
      if (error) throw new Error(error.message);
      if (!data?.signedUrl) throw new Error('A secure download link was not returned. Check the gallery permission and expiry settings.');
      const opened = window.open(data.signedUrl as string, '_blank', 'noopener,noreferrer');
      if (!opened) setMediaActionError('Your browser blocked the download tab. Allow pop-ups for this site and try again.');
    } catch (error) {
      setMediaActionError(error instanceof Error ? error.message : 'The media download could not be prepared. Please retry.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadAlbum = async () => {
    if (!supabase || !album?.allow_album_download || downloadingAlbum) return;
    setAlbumDownloadError('');
    setDownloadingAlbum(true);

    try {
      const { data, error } = await supabase.functions.invoke('download-album', {
        body: { albumId: album.id, passcode: verifiedPasscode },
      });

      if (error) {
        let message = error.message;
        const context = (error as Error & { context?: Response }).context;
        if (context instanceof Response) {
          const payload = await context.clone().json().catch(() => null);
          if (typeof payload?.error === 'string') message = payload.error;
        }
        throw new Error(message);
      }

      if (!(data instanceof Blob) || data.size === 0) {
        throw new Error('The ZIP archive could not be prepared. Please retry or download individual files.');
      }

      const safeTitle = (album.title || 'FRAMVIX-gallery')
        .normalize('NFKD')
        .replace(/[^a-zA-Z0-9-_ ]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .slice(0, 70) || 'FRAMVIX-gallery';
      const objectUrl = URL.createObjectURL(data);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = `${safeTitle}-gallery.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (error) {
      setAlbumDownloadError(error instanceof Error ? error.message : 'Album download failed. Please retry.');
    } finally {
      setDownloadingAlbum(false);
    }
  };

  const filteredMedia = useMemo(() => {
    if (filterMode === 'PHOTOS') return media.filter((m) => m.media_type === 'PHOTO');
    if (filterMode === 'VIDEOS') return media.filter((m) => m.media_type === 'VIDEO');
    if (filterMode === 'FAVOURITES') return media.filter((m) => m.is_favourite);
    return media;
  }, [media, filterMode]);

  const photoLightboxItems: LightboxItem[] = useMemo(
    () =>
      filteredMedia
        .filter((m) => m.media_type === 'PHOTO' && signedViewUrls[m.id])
        .map((m) => ({
          id: m.id,
          src: signedViewUrls[m.id],
          alt: m.title || album?.title || 'Wedding photograph',
          caption: m.caption || m.title || undefined,
          category: album?.category,
        })),
    [filteredMedia, signedViewUrls, album]
  );

  return (
    <>
      <SEO
        title={`${album?.title ?? 'Private Gallery'} — Client Portal | FRAMVIX Studio`}
        description="View your private FRAMVIX Studio wedding gallery."
        path={`/portal/gallery/${id}`}
      />

      <PortalLayout>
        <div className="mb-6">
          <Link
            to="/portal/galleries"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-muted hover:text-copper"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Galleries</span>
          </Link>
        </div>

        {loading ? (
          <p className="py-12 text-xs uppercase tracking-widest2 text-muted">
            Verifying Private Gallery Access...
          </p>
        ) : accessDenied || !album ? (
          <div className="border border-hairline bg-charcoal/50 p-10 text-center">
            <Lock className="mx-auto h-7 w-7 text-copper" />
            <h1 className="mt-4 font-serif text-3xl font-light text-ivory">
              Gallery Unavailable or Unauthorized
            </h1>
            <p className="mt-3 text-sm text-muted">
              This gallery is either unpublished, expired, or not assigned to your client account.
            </p>
          </div>
        ) : passcodeLocked ? (
          <div className="fvx-portal-unlock-card mx-auto max-w-md border border-hairline bg-charcoal/60 p-8 text-center">
            <KeyRound className="mx-auto h-7 w-7 text-copper" />
            <h1 className="mt-4 font-serif text-3xl font-light text-ivory">{album.title}</h1>
            <p className="mt-2 text-xs text-muted">
              An extra gallery passcode has been set for this collection.
              {album.passcode_hint ? ` Hint: ${album.passcode_hint}` : ''}
            </p>

            <form onSubmit={handleUnlock} className="mt-6 space-y-4">
              <input
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter gallery passcode"
                className="w-full border border-hairline bg-void px-4 py-3 text-center text-sm text-ivory focus:border-copper focus:outline-none"
              />
              {passcodeError && <p className="text-xs text-copper">{passcodeError}</p>}
              <button
                type="submit"
                className="w-full border border-copper bg-copper px-5 py-3 text-xs font-medium uppercase tracking-editorial text-void"
              >
                Unlock Private Gallery
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Gallery Header */}
            <div className="fvx-portal-gallery-hero flex flex-col justify-between gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end">
              <div>
                <span className="text-[11px] uppercase tracking-widest2 text-copper">
                  {album.category} &middot; {album.delivery_status}
                </span>
                <h1 className="mt-2 font-serif text-4xl font-light text-ivory sm:text-5xl">
                  {album.title}
                </h1>
                {album.description && (
                  <p className="mt-3 max-w-2xl text-sm text-muted">{album.description}</p>
                )}
              </div>

              {album.allow_album_download && media.some((item) => item.allow_download) && (
                <button
                  type="button"
                  disabled={downloadingAlbum}
                  onClick={() => void handleDownloadAlbum()}
                  className="inline-flex shrink-0 items-center gap-2 border border-copper bg-copper px-5 py-3 text-xs font-medium uppercase tracking-editorial text-void hover:bg-copper-soft disabled:cursor-wait disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>{downloadingAlbum ? 'Preparing ZIP…' : 'Download Album (.ZIP)'}</span>
                </button>
              )}
            </div>

            {albumDownloadError && (
              <p role="alert" className="mt-4 rounded-xl border border-red-400/25 bg-red-400/[0.06] p-3 text-xs text-red-200">
                {albumDownloadError}
              </p>
            )}

            {/* Honest Security Notice */}
            <div className="fvx-portal-security-banner mt-6 flex items-start gap-3 border border-hairline bg-charcoal/40 p-4 text-xs text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
              <p>
                Delivered via authenticated private storage with short-lived signed URLs. For
                transparency, please note that web browsers cannot prevent external screenshots of
                displayed media.
              </p>
            </div>

            {mediaActionError && (
              <p role="alert" className="mt-4 rounded-xl border border-red-400/25 bg-red-400/[0.06] p-3 text-xs text-red-200">
                {mediaActionError}
              </p>
            )}

            {/* Filter Bar */}
            <div className="fvx-portal-filterbar mt-8 flex flex-wrap gap-2">
              {(['ALL', 'PHOTOS', 'VIDEOS', 'FAVOURITES'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterMode(tab)}
                  className={`border px-4 py-2 text-xs uppercase tracking-editorial transition-colors ${
                    filterMode === tab
                      ? 'border-copper bg-copper text-void'
                      : 'border-hairline text-muted hover:text-ivory'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Media Grid */}
            {filteredMedia.length === 0 ? (
              <div className="mt-8 border border-hairline bg-charcoal/30 p-10 text-center text-sm text-muted">
                No media items match this filter yet.
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredMedia.map((item) => {
                  const signedUrl = signedViewUrls[item.id];
                  const photoIdx = photoLightboxItems.findIndex((p) => p.id === item.id);

                  return (
                    <article
                      key={item.id}
                      className="fvx-portal-media-card flex flex-col border border-hairline bg-charcoal/40"
                    >
                      {item.media_type === 'VIDEO' ? (
                        <VideoPlayer
                          title={item.title || 'Wedding Film'}
                          poster={siteConfig.assets.markDark}
                          videoUrl={signedUrl}
                          sourceType={signedUrl ? 'mp4' : 'pending'}
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (photoIdx >= 0) setLightboxIndex(photoIdx);
                          }}
                          className="group relative aspect-[4/3] w-full overflow-hidden bg-charcoal"
                        >
                          {signedUrl ? (
                            <img
                              src={signedUrl}
                              alt={item.title || 'Wedding frame'}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs uppercase tracking-editorial text-muted">
                              Signing Secure Preview...
                            </div>
                          )}
                          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-ivory/25 bg-void/60 text-ivory opacity-0 transition-opacity group-hover:opacity-100">
                            <Expand className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      )}

                      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                        <span className="truncate text-xs text-ivory/90">
                          {item.caption || item.title || 'Untitled Frame'}
                        </span>

                        <div className="flex items-center gap-2">
                          {album.allow_favourites && (
                            <button
                              type="button"
                              onClick={() => void toggleFavourite(item)}
                              aria-label="Toggle favourite"
                              className={`inline-flex h-8 w-8 items-center justify-center border ${
                                item.is_favourite
                                  ? 'border-copper text-copper'
                                  : 'border-hairline text-muted hover:text-ivory'
                              }`}
                            >
                              <Heart
                                className="h-3.5 w-3.5"
                                fill={item.is_favourite ? 'currentColor' : 'none'}
                              />
                            </button>
                          )}

                          {album.allow_individual_download && item.allow_download && (
                            <button
                              type="button"
                              disabled={downloadingId === item.id}
                              onClick={() => void handleDownload(item, 'download_preview')}
                              aria-label="Download preview"
                              className="inline-flex h-8 items-center gap-1 border border-hairline px-2.5 text-[10px] uppercase tracking-editorial text-ivory hover:border-copper hover:text-copper"
                            >
                              <Download className="h-3 w-3" />
                              <span>Web</span>
                            </button>
                          )}

                          {album.allow_original_download &&
                            item.allow_download &&
                            item.original_path && (
                              <button
                                type="button"
                                disabled={downloadingId === item.id}
                                onClick={() => void handleDownload(item, 'download_original')}
                                aria-label="Download original resolution"
                                className="inline-flex h-8 items-center gap-1 border border-copper/60 px-2.5 text-[10px] uppercase tracking-editorial text-copper hover:bg-copper hover:text-void"
                              >
                                <Download className="h-3 w-3" />
                                <span>Orig</span>
                              </button>
                            )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </PortalLayout>

      <Lightbox
        items={photoLightboxItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </>
  );
}
