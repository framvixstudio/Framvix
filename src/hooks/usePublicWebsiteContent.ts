import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  EMPTY_PUBLIC_WEBSITE_CONTENT,
  PUBLIC_WEBSITE_CONTENT_KEY,
  normalizePublicWebsiteContent,
  type PublicWebsiteContent,
} from '@/types/websiteContent';

export function usePublicWebsiteContent() {
  const [content, setContent] = useState<PublicWebsiteContent>(EMPTY_PUBLIC_WEBSITE_CONTENT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setError('');
    try {
      const { data, error: queryError } = await supabase
        .from('site_settings')
        .select('value_json')
        .eq('key', PUBLIC_WEBSITE_CONTENT_KEY)
        .eq('is_public', true)
        .maybeSingle();

      if (queryError) throw queryError;
      setContent(normalizePublicWebsiteContent(data?.value_json));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Website content could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const onFocus = () => void load();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void load();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [load]);

  return { content, loading, error, refresh: load };
}
