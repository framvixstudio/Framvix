import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types/platform';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  redirectTo: string;
  children: ReactNode;
}

export function ProtectedRoute({ allowedRoles, redirectTo, children }: ProtectedRouteProps) {
  const { user, role, loading, isConfigured, isActiveAccount, signOut } = useAuth();
  const location = useLocation();

  if (!isConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-void px-5 text-center">
        <div className="max-w-md border border-hairline bg-charcoal p-8">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Backend Configuration Required
          </span>
          <h1 className="mt-3 font-serif text-3xl font-light text-ivory">
            Supabase Not Connected Yet
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Protected studio routes require live Supabase authentication. Add{' '}
            <code className="text-ivory">VITE_SUPABASE_URL</code> and{' '}
            <code className="text-ivory">VITE_SUPABASE_ANON_KEY</code> in your{' '}
            <code className="text-ivory">.env.local</code> file.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block border border-copper px-5 py-3 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
          >
            Return to Public Site
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-void text-xs uppercase tracking-widest2 text-muted">
        Verifying Secure Session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location.pathname }} replace />;
  }

  if (!isActiveAccount) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-void px-5 text-center">
        <div className="max-w-md border border-hairline bg-charcoal p-8">
          <ShieldAlert className="mx-auto h-7 w-7 text-copper" />
          <h1 className="mt-4 font-serif text-3xl font-light text-ivory">
            Account Access Disabled
          </h1>
          <p className="mt-3 text-sm text-muted">
            Your portal access is currently inactive or revoked. Contact FRAMVIX Studio if you
            believe this is an error.
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-6 border border-copper px-6 py-3 text-xs uppercase tracking-editorial text-ivory hover:bg-copper hover:text-void"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={redirectTo || '/admin/login'} replace />;
  }

  return <>{children}</>;
}
