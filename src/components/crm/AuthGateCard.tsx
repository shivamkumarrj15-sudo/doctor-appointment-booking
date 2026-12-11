import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  KeyRound,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { bootstrapFirstAdminAccount, signInStaff, signOutStaff } from '../../services/crmService';
import type { StaffSessionState } from '../../services/crmService';
import type { AppRole } from '../../types/platform';

interface AuthGateCardProps {
  portalTitle: string;
  portalSubtitle: string;
  requireAdminRole?: boolean;
  allowedRoles?: AppRole[];
  session: StaffSessionState;
  loading: boolean;
  onAuthenticated: () => void;
}

export const AuthGateCard: FC<AuthGateCardProps> = ({
  portalTitle,
  portalSubtitle,
  requireAdminRole = false,
  allowedRoles,
  session,
  loading,
  onAuthenticated,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [showBootstrap, setShowBootstrap] = useState(false);
  const [bootName, setBootName] = useState('');
  const [bootEmail, setBootEmail] = useState('');
  const [bootPassword, setBootPassword] = useState('');
  const [bootSecret, setBootSecret] = useState('');
  const [bootMsg, setBootMsg] = useState('');

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070B12] text-white flex items-center justify-center p-4">
        <div className="rounded-2xl bg-[#101624] border border-white/12 px-6 py-5 text-xs text-zinc-300">
          Verifying Supabase session...
        </div>
      </div>
    );
  }

  // Case 1: Supabase URL / Anon Key NOT configured -> explicit NOT CONNECTED card
  if (!session.configured) {
    return (
      <div className="min-h-screen bg-[#070B12] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-2xl bg-[#101624] border border-amber-500/40 p-7 shadow-2xl space-y-4">
          <div className="flex items-start space-x-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <span className="inline-block px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                SUPABASE NOT CONNECTED
              </span>
              <h1 className="text-lg font-black text-white mt-1">{portalTitle}</h1>
              <p className="text-xs text-zinc-400 mt-1">
                Central PostgreSQL CRM and authentication require Supabase configuration. Frontend-only default passcodes have been removed for security.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#0B101B] border border-white/10 p-4 text-xs text-zinc-300 space-y-2">
            <div className="font-bold text-white">Required Environment Variables:</div>
            <pre className="font-mono text-[11px] text-emerald-300 overflow-x-auto">
              {`VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co\nVITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY`}
            </pre>
            <p className="text-[11px] text-zinc-400">
              Run migrations in <code className="text-zinc-200">supabase/migrations/</code>, deploy Edge Functions, create your first Admin account, and rebuild/restart the app.
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 flex justify-between items-center">
            <a
              href="./index.html"
              className="inline-flex items-center space-x-1.5 text-xs text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Main Website</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const permittedRoles: AppRole[] =
    allowedRoles ?? (requireAdminRole ? ['ADMIN'] : ['SUPPORT_AGENT', 'SUPPORT_MANAGER']);

  // Case 2: User is signed in via Supabase Auth, but lacks required profile/role for this isolated portal
  if (session.authenticated && (!session.profile || !permittedRoles.includes(session.profile.role))) {
    const isAdminTryingContact =
      session.profile?.role === 'ADMIN' && !permittedRoles.includes('ADMIN');
    return (
      <div className="min-h-screen bg-[#070B12] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-[#101624] border border-rose-500/40 p-7 shadow-2xl space-y-4">
          <div className="flex items-start space-x-3">
            <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <h1 className="text-lg font-black text-white">Access Restricted (403)</h1>
              <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                {session.error ||
                  (isAdminTryingContact
                    ? 'Your ADMIN account cannot access Contact Support Portal. Both portals are strictly separated so support and admin workflows stay structured cleanly.'
                    : `Your account role (${session.profile?.role || 'NONE'}) cannot access this portal. Admin and Contact Support portals are strictly separated.`)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={async () => {
                await signOutStaff();
                onAuthenticated();
              }}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs inline-flex items-center space-x-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>

            <a
              href="./index.html"
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-semibold text-xs inline-flex items-center space-x-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Website</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await signInStaff(email, password);
    setBusy(false);
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    onAuthenticated();
  };

  const handleBootstrap = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setBootMsg('');
    setError('');
    const res = await bootstrapFirstAdminAccount({
      fullName: bootName,
      email: bootEmail,
      password: bootPassword,
      bootstrapSecret: bootSecret,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || 'Bootstrap failed.');
      return;
    }
    setBootMsg('Initial Admin created cleanly! Sign in above with your new credentials.');
    setEmail(bootEmail);
    setPassword('');
    setShowBootstrap(false);
  };

  return (
    <div className="min-h-screen bg-[#070B12] text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#101624] border border-white/15 p-7 shadow-2xl space-y-5">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-black text-white">{portalTitle}</h1>
            <p className="text-xs text-zinc-400">{portalSubtitle}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-zinc-300 mb-1">
              Staff Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="agent@growthpulse.qzz.io"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B101B] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-zinc-300 mb-1">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Supabase account password"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B101B] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
              {error}
            </div>
          )}

          {bootMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{bootMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-black text-xs cursor-pointer transition-colors"
          >
            {busy ? 'Authenticating...' : 'Sign In via Supabase Auth'}
          </button>
        </form>

        {requireAdminRole && (
          <div className="pt-2 border-t border-white/10 space-y-3">
            <button
              type="button"
              onClick={() => setShowBootstrap((v) => !v)}
              className="text-[11px] font-semibold text-zinc-400 hover:text-white inline-flex items-center space-x-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>{showBootstrap ? 'Hide First-Admin Setup' : 'First-Time Deployment? Bootstrap First Admin'}</span>
            </button>

            {showBootstrap && (
              <form onSubmit={handleBootstrap} className="p-3.5 rounded-xl bg-[#0B101B] border border-white/10 space-y-2.5 text-xs">
                <p className="text-[11px] text-zinc-400">
                  Works strictly once when zero ADMIN accounts exist, verified against server <code className="text-emerald-300">BOOTSTRAP_ADMIN_SECRET</code>.
                </p>
                <input
                  type="text"
                  required
                  value={bootName}
                  onChange={(e) => setBootName(e.target.value)}
                  placeholder="Admin Full Name"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/12 text-white"
                />
                <input
                  type="email"
                  required
                  value={bootEmail}
                  onChange={(e) => setBootEmail(e.target.value)}
                  placeholder="Admin Email"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/12 text-white"
                />
                <input
                  type="password"
                  required
                  minLength={10}
                  value={bootPassword}
                  onChange={(e) => setBootPassword(e.target.value)}
                  placeholder="Strong Password (min 10 chars)"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/12 text-white"
                />
                <input
                  type="password"
                  required
                  value={bootSecret}
                  onChange={(e) => setBootSecret(e.target.value)}
                  placeholder="Server BOOTSTRAP_ADMIN_SECRET"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/12 text-white"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2 rounded-lg bg-amber-400 text-zinc-950 font-black cursor-pointer"
                >
                  Create Initial Admin Account
                </button>
              </form>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-white/10 text-center">
          <a
            href="./index.html"
            className="inline-flex items-center space-x-1.5 text-xs text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to GrowthPulse Website</span>
          </a>
        </div>
      </div>
    </div>
  );
};
