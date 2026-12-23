import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MaintenancePage } from './MaintenancePage';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export function Layout() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { role, loading: authLoading } = useAuth();
  const isAdminHost = window.location.hostname === 'admin.framvix.in';
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');
  const [maintenanceLoading, setMaintenanceLoading] = useState(true);

  useEffect(() => {
    // The admin hostname must remain reachable while the public website is in maintenance mode.
    if (isAdminHost) {
      setMaintenanceLoading(false);
      return;
    }

    const client = supabase;
    if (!client) {
      setMaintenanceLoading(false);
      return;
    }

    let active = true;
    const loadMaintenance = async () => {
      const { data, error } = await client
        .from('site_settings')
        .select('value_json')
        .eq('key', 'public_maintenance_mode')
        .eq('is_public', true)
        .maybeSingle();

      if (!active) return;
      if (error) {
        // Fail open if settings cannot be read; a temporary API issue must not lock out the public site.
        setMaintenanceEnabled(false);
        setMaintenanceMessage('');
      } else {
        const value = data?.value_json as { enabled?: unknown; message?: unknown } | null;
        setMaintenanceEnabled(value?.enabled === true);
        setMaintenanceMessage(typeof value?.message === 'string' ? value.message : '');
      }
      setMaintenanceLoading(false);
    };

    void loadMaintenance();
    const channel = client
      .channel('public-maintenance-mode')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_settings', filter: 'key=eq.public_maintenance_mode' },
        () => void loadMaintenance()
      )
      .subscribe();

    const onFocus = () => void loadMaintenance();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void loadMaintenance();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      active = false;
      void client.removeChannel(channel);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isAdminHost]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  if (!isAdminHost && (maintenanceLoading || (maintenanceEnabled && authLoading))) {
    return (
      <main className="flex min-h-[100svh] items-center justify-center bg-[#08090b] px-5 text-center text-white/55">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em]">Checking website availability…</p>
      </main>
    );
  }

  if (!isAdminHost && maintenanceEnabled && role !== 'ADMIN') {
    return <MaintenancePage message={maintenanceMessage} />;
  }

  return (
    <div className="fvx-public-shell relative flex min-h-screen flex-col bg-void text-ivory">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:border focus:border-copper focus:bg-void focus:px-5 focus:py-3 focus:text-xs focus:uppercase focus:tracking-editorial focus:text-ivory"
      >
        Skip to content
      </a>

      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-30" />
      <Navbar />

      <main id="main-content" className="min-w-0 flex-1">
        <motion.div
          key={location.pathname}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
