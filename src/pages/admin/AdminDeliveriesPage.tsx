import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import type { AlbumRow, DownloadLogRow } from '@/types/platform';

export function AdminDeliveriesPage() {
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [logs, setLogs] = useState<DownloadLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [savingAlbumId, setSavingAlbumId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadDeliveries = async () => {
      const client = supabase;
      if (!client) {
        setLoadError('Supabase is not configured. Add the project URL and publishable key before using Deliveries.');
        setLoading(false);
        return;
      }

      try {
        const [albumsResult, logsResult] = await Promise.all([
          client.from('albums').select('*, projects(title, client_id, event_date)').order('updated_at', { ascending: false }),
          client.from('download_logs').select('*').order('downloaded_at', { ascending: false }).limit(50),
        ]);

        if (!active) return;

        if (albumsResult.error || logsResult.error) {
          setLoadError(
            albumsResult.error?.message ??
            logsResult.error?.message ??
            'Delivery information could not be loaded.'
          );
        }

        setAlbums((albumsResult.data as AlbumRow[]) ?? []);
        setLogs((logsResult.data as DownloadLogRow[]) ?? []);
      } catch (error) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : 'Delivery information could not be loaded.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadDeliveries();
    return () => { active = false; };
  }, []);

  const updateDelivery = async (albumId: string, deliveryStatus: AlbumRow['delivery_status']) => {
    const client = supabase;
    if (!client || savingAlbumId) return;

    setSavingAlbumId(albumId);
    setSaveError('');

    try {
      const { data, error } = await client
        .from('albums')
        .update({ delivery_status: deliveryStatus })
        .eq('id', albumId)
        .select('id')
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('No gallery was updated. Refresh the page and check your access.');

      setAlbums((previous) =>
        previous.map((album) =>
          album.id === albumId ? { ...album, delivery_status: deliveryStatus } : album
        )
      );
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Delivery status could not be updated.');
    } finally {
      setSavingAlbumId(null);
    }
  };

  return (
    <>
      <SEO
        title="Deliveries & Download Logs — Admin | FRAMVIX Studio"
        description="Track photo delivery status and download audit logs."
        path="/admin/deliveries"
      />

      <AdminLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">Fulfillment</span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">
            Deliveries &amp; Download Logs.
          </h1>
        </div>

        {(loadError || saveError) && (
          <p role="alert" className="mt-5 rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-xs text-red-200">
            {saveError || loadError}
          </p>
        )}

        <div className="mt-8 space-y-10">
          <div className="overflow-x-auto border border-hairline">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-charcoal uppercase tracking-editorial text-copper">
                <tr>
                  <th className="px-4 py-3">Gallery</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Published</th>
                  <th className="px-4 py-3">Delivery Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline bg-void">
                {loading ? (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-muted">Loading deliveries…</td></tr>
                ) : albums.length === 0 ? (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-muted">No galleries found.</td></tr>
                ) : (
                  albums.map((album) => (
                    <tr key={album.id}>
                      <td className="px-4 py-3.5 text-ivory">{album.title}</td>
                      <td className="px-4 py-3.5 text-muted">{album.category}</td>
                      <td className="px-4 py-3.5 text-muted">{album.is_published ? 'Yes' : 'No'}</td>
                      <td className="px-4 py-3.5">
                        <select
                          value={album.delivery_status}
                          disabled={savingAlbumId === album.id}
                          aria-label={`Delivery status for ${album.title}`}
                          onChange={(event) => void updateDelivery(
                            album.id,
                            event.target.value as AlbumRow['delivery_status']
                          )}
                          className="border border-hairline bg-charcoal px-2.5 py-1.5 text-xs text-ivory disabled:cursor-wait disabled:opacity-60"
                        >
                          {['CURATING', 'IN_REVIEW', 'READY', 'DELIVERED'].map((status) => (
                            <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-light text-ivory">Audit Download Logs</h2>
            <div className="mt-4 overflow-x-auto border border-hairline">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-hairline bg-charcoal uppercase tracking-editorial text-copper">
                  <tr>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Client ID</th>
                    <th className="px-4 py-3">Media ID</th>
                    <th className="px-4 py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline bg-void">
                  {loading ? (
                    <tr><td colSpan={4} className="px-4 py-6 text-center text-muted">Loading download logs…</td></tr>
                  ) : logs.length === 0 ? (
                    <tr><td colSpan={4} className="px-4 py-6 text-center text-muted">No downloads logged yet.</td></tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-3 text-ivory">
                          <span className="inline-flex items-center gap-2">
                            <Download className="h-3.5 w-3.5 text-copper" />
                            {log.download_type.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-muted">{log.client_id?.slice(0, 8) ?? '-'}</td>
                        <td className="px-4 py-3 font-mono text-muted">{log.media_id?.slice(0, 8) ?? '-'}</td>
                        <td className="px-4 py-3 text-muted">{new Date(log.downloaded_at).toLocaleString('en-IN')}</td>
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
