import { useCallback, useEffect, useState } from 'react';
import { Trash2, UploadCloud } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { AlbumRow, MediaAssetRow } from '@/types/platform';

interface UploadProgressItem {
  fileName: string;
  status: 'UPLOADING' | 'DONE' | 'ERROR';
  message?: string;
}

const PREVIEW_MAX_BYTES = 25 * 1024 * 1024;
const ORIGINAL_MAX_BYTES = 50 * 1024 * 1024;
const ALLOWED_MEDIA_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'video/mp4',
  'video/quicktime',
]);
const ALLOWED_ORIGINAL_TYPES = new Set([...ALLOWED_MEDIA_TYPES, 'image/tiff']);
const fileStem = (fileName: string) => fileName.replace(/\.[^.]+$/, '').toLowerCase();

export function AdminMediaPage() {
  const { user } = useAuth();
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState('');
  const [assets, setAssets] = useState<MediaAssetRow[]>([]);
  const [uploads, setUploads] = useState<UploadProgressItem[]>([]);
  const [storeAsOriginal, setStoreAsOriginal] = useState(true);
  const [originalFiles, setOriginalFiles] = useState<File[]>([]);
  const [maxOriginalUploadMb, setMaxOriginalUploadMb] = useState(50);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!supabase) {
      setFeedback('Supabase is not configured. Gallery media cannot be loaded.');
      return;
    }
    const client = supabase;

    const loadAlbums = async () => {
      try {
        const [albumResult, settingsResult] = await Promise.all([
          client
            .from('albums')
            .select('*, projects(title, client_id, event_date)')
            .order('created_at', { ascending: false }),
          client
            .from('site_settings')
            .select('value_json')
            .eq('key', 'gallery_defaults')
            .maybeSingle(),
        ]);
        if (albumResult.error) {
          setFeedback(`Gallery list could not be loaded: ${albumResult.error.message}`);
          return;
        }
        if (settingsResult.error) {
          setFeedback(`Upload settings could not be loaded; using the provider limit: ${settingsResult.error.message}`);
        } else {
          const settings = settingsResult.data?.value_json as Record<string, unknown> | null;
          const configuredLimit = Number(settings?.maxUploadMb);
          if (Number.isFinite(configuredLimit) && configuredLimit > 0) {
            setMaxOriginalUploadMb(Math.min(50, Math.max(10, configuredLimit)));
          }
        }
        const list = (albumResult.data as AlbumRow[]) ?? [];
        setAlbums(list);
        if (list[0]) setSelectedAlbumId(list[0].id);
      } catch (error) {
        setFeedback(error instanceof Error ? error.message : 'Gallery list could not be loaded.');
      }
    };

    void loadAlbums();
  }, []);

  const loadAssets = useCallback(async () => {
    if (!supabase || !selectedAlbumId) return;
    const { data, error } = await supabase
      .from('media_assets')
      .select('*')
      .eq('album_id', selectedAlbumId)
      .order('sort_order', { ascending: true });
    if (error) {
      setFeedback(`Gallery media could not be loaded: ${error.message}`);
      return;
    }
    setAssets((data as MediaAssetRow[]) ?? []);
  }, [selectedAlbumId]);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!supabase || !files || !selectedAlbumId) return;
    const album = albums.find((a) => a.id === selectedAlbumId);
    if (!album) return;

    const list = Array.from(files);
    const claimedOriginals = new Set<File>();
    const effectiveOriginalMaxBytes = Math.min(ORIGINAL_MAX_BYTES, maxOriginalUploadMb * 1024 * 1024);
    setFeedback('');
    setUploads(list.map((file) => ({ fileName: file.name, status: 'UPLOADING' })));

    const updateItem = (index: number, patch: Partial<UploadProgressItem>) => {
      setUploads((current) =>
        current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item)
      );
    };

    for (let index = 0; index < list.length; index += 1) {
      const file = list[index];
      if (!file) continue;

      if (!ALLOWED_MEDIA_TYPES.has(file.type)) {
        updateItem(index, {
          status: 'ERROR',
          message: 'Unsupported format. Use JPG, PNG, WebP, AVIF, MP4 or MOV.',
        });
        continue;
      }

      if (file.size > PREVIEW_MAX_BYTES) {
        updateItem(index, {
          status: 'ERROR',
          message: 'Preview bucket limit is 25 MB per file. Export a smaller web-ready copy first.',
        });
        continue;
      }

      const matchingOriginal = storeAsOriginal
        ? originalFiles.find((candidate) => fileStem(candidate.name) === fileStem(file.name) && !claimedOriginals.has(candidate))
        : undefined;
      const originalFile = matchingOriginal ?? (storeAsOriginal ? file : null);
      if (matchingOriginal) claimedOriginals.add(matchingOriginal);

      if (originalFile && !ALLOWED_ORIGINAL_TYPES.has(originalFile.type)) {
        updateItem(index, {
          status: 'ERROR',
          message: 'Unsupported original format. Use JPG, PNG, WebP, AVIF, TIFF, MP4 or MOV.',
        });
        continue;
      }
      if (originalFile && originalFile.size > effectiveOriginalMaxBytes) {
        updateItem(index, {
          status: 'ERROR',
          message: `Original exceeds the configured ${maxOriginalUploadMb} MB limit (Supabase Free plan maximum: 50 MB per file).`,
        });
        continue;
      }

      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const safeOriginalName = originalFile?.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const uniquePrefix = `${album.project_id}/${album.id}/${crypto.randomUUID()}`;
      const previewPath = `${uniquePrefix}/preview-${safeFileName}`;
      const originalPath = originalFile && safeOriginalName ? `${uniquePrefix}/original-${safeOriginalName}` : null;
      const isVideo = file.type.startsWith('video/');
      let previewUploaded = false;
      let originalUploaded = false;

      try {
        const { error: previewError } = await supabase.storage
          .from('framvix-previews')
          .upload(previewPath, file, { upsert: false, contentType: file.type });
        if (previewError) throw new Error(`Preview upload failed: ${previewError.message}`);
        previewUploaded = true;

        if (originalFile && originalPath) {
          const { error: originalError } = await supabase.storage
            .from('framvix-originals')
            .upload(originalPath, originalFile, { upsert: false, contentType: originalFile.type });
          if (originalError) throw new Error(`Original archive failed: ${originalError.message}`);
          originalUploaded = true;
        }

        const { error: databaseError } = await supabase.from('media_assets').insert({
          album_id: album.id,
          project_id: album.project_id,
          media_type: isVideo ? 'VIDEO' : 'PHOTO',
          title: file.name.replace(/\.[^.]+$/, ''),
          preview_path: previewPath,
          original_path: originalPath,
          mime_type: file.type,
          file_size_bytes: file.size,
          sort_order: assets.length + index + 1,
          uploaded_by: user?.id ?? null,
        });

        if (databaseError) throw new Error(`Media record could not be saved: ${databaseError.message}`);

        updateItem(index, {
          status: 'DONE',
          message: originalFile
            ? (matchingOriginal ? 'Private preview uploaded; matching high-resolution original archived.' : 'Private preview also archived as the original copy.')
            : 'Private preview saved; original not archived.',
        });
      } catch (error) {
        // Best-effort rollback prevents failed database inserts from leaving orphaned private files.
        if (originalUploaded && originalPath) {
          await supabase.storage.from('framvix-originals').remove([originalPath]);
        }
        if (previewUploaded) {
          await supabase.storage.from('framvix-previews').remove([previewPath]);
        }
        updateItem(index, {
          status: 'ERROR',
          message: error instanceof Error ? error.message : 'Upload failed. Please retry.',
        });
      }
    }

    await loadAssets();
  };

  const handleDelete = async (asset: MediaAssetRow) => {
    if (!supabase || !window.confirm(`Delete "${asset.title || 'this media asset'}" from the private gallery? This cannot be undone.`)) return;
    setFeedback('');

    // Remove the database reference first. Any failed storage cleanup leaves only
    // an unreferenced object in a private bucket, never a broken gallery item.
    const { error: databaseError } = await supabase.from('media_assets').delete().eq('id', asset.id);
    if (databaseError) {
      setFeedback(`Media record was not deleted: ${databaseError.message}`);
      return;
    }

    const cleanup = await Promise.all([
      supabase.storage.from('framvix-previews').remove([asset.preview_path]),
      asset.original_path
        ? supabase.storage.from('framvix-originals').remove([asset.original_path])
        : Promise.resolve({ error: null }),
    ]);
    const cleanupErrors = cleanup
      .map((result) => result.error?.message)
      .filter((message): message is string => Boolean(message));

    setFeedback(
      cleanupErrors.length > 0
        ? `Gallery item removed. Private storage cleanup needs attention: ${cleanupErrors.join('; ')}`
        : 'Media asset and private files deleted.'
    );
    await loadAssets();
  };

  const toggleAssetDownload = async (asset: MediaAssetRow) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('media_assets')
      .update({ allow_download: !asset.allow_download })
      .eq('id', asset.id);
    if (error) {
      setFeedback(`Download permission was not changed: ${error.message}`);
      return;
    }
    setFeedback(`Downloads turned ${!asset.allow_download ? 'on' : 'off'} for ${asset.title || 'this media'}.`);
    await loadAssets();
  };

  return (
    <>
      <SEO title="Media Upload — Admin | FRAMVIX Studio" description="Upload photos and videos to private studio buckets." path="/admin/media" />

      <AdminLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Private Storage Pipeline
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">Media Upload &amp; Sort.</h1>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 border border-hairline bg-charcoal/40 p-6 lg:col-span-5">
            <div>
              <label className="block text-xs uppercase tracking-editorial text-ivory">
                Target Private Gallery
              </label>
              <select
                value={selectedAlbumId}
                onChange={(e) => setSelectedAlbumId(e.target.value)}
                className="mt-2 w-full border border-hairline bg-void px-3 py-2.5 text-xs text-ivory"
              >
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} ({a.category})
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-ivory">
              <input
                type="checkbox"
                checked={storeAsOriginal}
                onChange={(e) => setStoreAsOriginal(e.target.checked)}
                className="accent-[#C98245]"
              />
              <span>Also archive an original copy in the private framvix-originals bucket</span>
            </label>

            {storeAsOriginal && (
              <div className="space-y-2 rounded-xl border border-hairline bg-void/60 p-4">
                <label className="block text-xs uppercase tracking-editorial text-ivory">
                  Optional high-resolution originals
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/avif,image/tiff,video/mp4,video/quicktime"
                    onChange={(e) => setOriginalFiles(Array.from(e.currentTarget.files ?? []))}
                    className="mt-2 block w-full text-[11px] text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-charcoal file:px-3 file:py-2 file:text-[11px] file:text-ivory"
                  />
                </label>
                <p className="text-[11px] leading-relaxed text-muted">
                  Select matching originals with the same filename (extension may differ). Each preview stays under 25 MB; originals are limited to {maxOriginalUploadMb} MB (maximum 50 MB on the current Supabase Free plan).
                </p>
                {originalFiles.length > 0 && <p className="text-[11px] text-copper">{originalFiles.length} original file(s) ready to match.</p>}
              </div>
            )}

            <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-copper/60 bg-void p-8 text-center hover:border-copper">
              <UploadCloud className="h-7 w-7 text-copper" />
              <span className="mt-3 text-xs uppercase tracking-editorial text-ivory">
                Select Photos or Videos
              </span>
              <span className="mt-1 text-[11px] text-muted">
                JPG, PNG, WebP, AVIF, MP4 or MOV · Preview max 25 MB · Original max 500 MB
              </span>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                disabled={!selectedAlbumId || uploads.some((upload) => upload.status === 'UPLOADING')}
                onChange={(e) => {
                  const selected = e.currentTarget.files;
                  void handleFilesSelected(selected);
                  e.currentTarget.value = '';
                }}
                className="sr-only"
              />
            </label>

            {feedback && <p role="status" className="border border-copper/30 bg-void p-3 text-xs text-ivory">{feedback}</p>}

            {uploads.length > 0 && (
              <ul className="space-y-3 border-t border-hairline pt-4 text-xs">
                {uploads.map((upload, index) => (
                  <li key={`${upload.fileName}-${index}`} className="space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="truncate text-ivory">{upload.fileName}</span>
                      <span className={
                        upload.status === 'DONE' ? 'shrink-0 text-copper'
                          : upload.status === 'ERROR' ? 'shrink-0 text-red-400'
                            : 'shrink-0 text-muted'
                      }>
                        {upload.status}
                      </span>
                    </div>
                    {upload.message && (
                      <p className={upload.status === 'ERROR' ? 'text-[11px] leading-relaxed text-red-300' : 'text-[11px] leading-relaxed text-muted'}>
                        {upload.message}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-serif text-2xl font-light text-ivory">
              Gallery Assets ({assets.length})
            </h2>
            <div className="mt-4 divide-y divide-hairline border border-hairline bg-void">
              {assets.length === 0 ? (
                <p className="p-6 text-xs text-muted">No media uploaded to this gallery yet.</p>
              ) : (
                assets.map((asset) => (
                  <div
                    key={asset.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ivory">
                        #{asset.sort_order} &middot; {asset.title || asset.id}
                      </p>
                      <p className="text-[11px] text-muted">
                        {asset.media_type} &middot;{' '}
                        {asset.original_path ? 'Original Archived' : 'Preview Only'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void toggleAssetDownload(asset)}
                        className="border border-hairline px-2.5 py-1 text-[10px] uppercase tracking-editorial text-ivory hover:border-copper"
                      >
                        {asset.allow_download ? 'Download On' : 'Download Off'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(asset)}
                        aria-label="Delete media asset"
                        className="text-muted hover:text-copper"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </AdminLayout>
    </>
  );
}
