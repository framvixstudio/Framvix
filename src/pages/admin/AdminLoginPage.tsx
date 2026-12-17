import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

export function AdminLoginPage() {
  const { user, role, isConfigured, signIn, sendPasswordReset } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);

  if (user && (role === 'ADMIN' || role === 'STAFF')) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  if (user && role === 'CLIENT') {
    return <Navigate to="/portal/dashboard" replace />;
  }

  const handlePasswordReset = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Enter your studio email address first.');
      return;
    }
    setResetting(true);
    const result = await sendPasswordReset(email);
    setResetting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setNotice('If this address belongs to an account, a secure password reset link will arrive by email.');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = await signIn(email, password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.role === 'ADMIN' || res.role === 'STAFF') {
      navigate('/admin/dashboard', { replace: true });
    } else {
      setError('Admin or Staff role permissions are required to enter the studio console.');
    }
  };

  return (
    <>
      <SEO
        title="Admin Login — FRAMVIX Studio"
        description="Studio Admin and Staff sign-in for FRAMVIX Studio."
        path="/admin/login"
      />

      <div className="fvx-auth-page flex min-h-screen flex-col items-center justify-center px-5 py-16">
        <Link to="/" className="fvx-auth-logo mb-8">
          <img
            src={siteConfig.assets.logoHorizontal}
            alt="FRAMVIX Studio"
            className="h-9 w-auto object-contain"
          />
        </Link>

        <div className="fvx-auth-card mt-2 w-full max-w-md">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest2 text-copper">
            <Shield className="h-3.5 w-3.5" />
            <span>Studio Administration</span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-light text-ivory">Admin Console.</h1>
          <p className="mt-2 text-xs text-muted">
            Restricted to authorized FRAMVIX Studio Administrators and Staff.
          </p>

          {!isConfigured && (
            <div className="mt-5 border border-copper/40 bg-void p-4 text-xs text-muted">
              Supabase environment variables are not configured in <code>.env.local</code> yet.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs uppercase tracking-editorial text-ivory"
              >
                Studio Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs uppercase tracking-editorial text-ivory"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
              />
              <div className="mt-2 text-right">
                <button type="button" onClick={() => void handlePasswordReset()} disabled={resetting} className="text-[11px] text-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ivory disabled:opacity-50">
                  {resetting ? 'Sending reset link…' : 'Forgot password?'}
                </button>
              </div>
            </div>

            {error && <p role="alert" className="text-xs text-copper">{error}</p>}
            {notice && <p role="status" className="text-xs leading-relaxed text-ivory">{notice}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full border border-copper bg-copper px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-void hover:bg-copper-soft disabled:opacity-60"
            >
              {submitting ? 'Authenticating...' : 'Sign In to Admin'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 text-xs text-muted">
            <Link to="/portal/login" className="hover:text-ivory">
              Client Login
            </Link>
            <Link to="/" className="hover:text-ivory">
              Public Website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
