import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

export function SetPasswordPage() {
  const { user, role, loading, isActiveAccount, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Use at least 8 characters for your new password.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    if (!user || !isActiveAccount) {
      setError('Your invitation session is not active. Request a fresh invitation link.');
      return;
    }

    setSaving(true);
    const result = await updatePassword(password);
    setSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSaved(true);
  };

  const continueToWorkspace = () => {
    navigate(role === 'ADMIN' || role === 'STAFF' ? '/admin/dashboard' : '/portal/dashboard', { replace: true });
  };

  return (
    <>
      <SEO
        title="Set Your Password — FRAMVIX Studio"
        description="Securely set your password for your FRAMVIX Studio account."
        path="/auth/set-password"
        noIndex
      />
      <main className="fvx-auth-page flex min-h-screen flex-col items-center justify-center px-5 py-12 sm:py-16">
        <Link to="/" className="fvx-auth-logo mb-8">
          <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" className="h-9 w-auto object-contain" />
        </Link>

        <section className="fvx-auth-card w-full max-w-md">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d6a36d]/25 bg-[#d6a36d]/[0.08] text-[#edc08d]">
            {saved ? <ShieldCheck className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
          </div>
          <span className="mt-6 block text-[10px] font-bold uppercase tracking-[0.22em] text-[#d6a36d]">
            Secure account setup
          </span>
          <h1 className="mt-3 font-serif text-4xl font-light text-white">
            {saved ? 'You are all set.' : 'Create your password.'}
          </h1>
          <p className="mt-3 text-sm leading-6 text-white/50">
            {saved
              ? 'Your FRAMVIX Studio account now has a password. Continue to your workspace.'
              : 'Choose a strong password to finish setting up your FRAMVIX Studio account.'}
          </p>

          {loading ? (
            <p className="mt-7 text-sm text-white/55">Checking your secure invitation session…</p>
          ) : !user || !isActiveAccount ? (
            <div className="mt-7 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-4 text-sm leading-6 text-amber-100/80">
              This invitation or recovery session is not active in this browser. Open the latest link from your email again, or request a new invitation from the studio.
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold">
                <Link to="/admin/login" className="text-[#edc08d] hover:text-white">Admin login</Link>
                <Link to="/portal/login" className="text-[#edc08d] hover:text-white">Client login</Link>
              </div>
            </div>
          ) : saved ? (
            <button type="button" onClick={continueToWorkspace} className="fvx-button-primary mt-7 w-full">
              Continue to {role === 'ADMIN' || role === 'STAFF' ? 'admin dashboard' : 'client portal'}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label htmlFor="new-password" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="fvx-field"
                  placeholder="At least 8 characters"
                />
              </div>
              <div>
                <label htmlFor="confirm-password" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
                  Confirm password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="fvx-field"
                  placeholder="Enter the same password again"
                />
              </div>
              <p className="text-xs leading-5 text-white/40">
                Use a unique password you do not reuse on other websites.
              </p>
              {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-xs text-red-200">{error}</p>}
              <button type="submit" disabled={saving} className="fvx-button-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
                {saving ? 'Securing your account…' : 'Set password'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </section>
      </main>
    </>
  );
}
