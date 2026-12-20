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
    const load = async () => {
      const { data, error } = await client
        .from('site_settings')
        .select('value_json')
        .eq('key', 'homepage_content')
        .eq('is_public', true)
        .maybeSingle();

      if (!active || error || !data?.value_json) return;
      setContent(normalizeHomepageContent(data.value_json));
    };

    void load();

    const refreshOnFocus = () => {
      if (document.visibilityState === 'visible') void load();
    };

    const channel = client
      .channel('homepage-content-live-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_settings', filter: 'key=eq.homepage_content' },
        () => { void load(); },
      )
      .subscribe();

    window.addEventListener('focus', refreshOnFocus);
    document.addEventListener('visibilitychange', refreshOnFocus);

    return () => {
      active = false;
      window.removeEventListener('focus', refreshOnFocus);
      document.removeEventListener('visibilitychange', refreshOnFocus);
      void client.removeChannel(channel);
    };
  }, []);

  return content;
}
