import { useEffect, useState } from 'react';
import { DEFAULT_HOMEPAGE_CONTENT, normalizeHomepageContent } from '@/data/homepageContent';
import type { HomepageContent } from '@/data/homepageContent';
import { supabase } from '@/lib/supabase';

export function useHomepageContent(): HomepageContent {
  const [content, setContent] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let active = true;
    let loadInFlight: Promise<void> | null = null;

    const load = async () => {
      if (loadInFlight) return loadInFlight;

      loadInFlight = (async () => {
        try {
          const { data, error } = await client
            .from('site_settings')
            .select('value_json')
            .eq('key', 'homepage_content')
            .eq('is_public', true)
            .maybeSingle();

          if (!active || error || !data?.value_json) return;
          setContent(normalizeHomepageContent(data.value_json));
        } catch (error) {
          // A failed optional CMS refresh must never crash the public homepage.
          console.warn('[FRAMVIX] Homepage content refresh failed:', error);
        } finally {
          loadInFlight = null;
        }
      })();

      return loadInFlight;
    };

    void load();

    const refreshOnFocus = () => {
      if (document.visibilityState === 'visible') void load();
    };

    window.addEventListener('focus', refreshOnFocus);
    document.addEventListener('visibilitychange', refreshOnFocus);

    return () => {
      active = false;
      window.removeEventListener('focus', refreshOnFocus);
      document.removeEventListener('visibilitychange', refreshOnFocus);
    };
  }, []);

  return content;
}
