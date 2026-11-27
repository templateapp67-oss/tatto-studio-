import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAdminAuth } from './useAdminAuth';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { refresh } = useAdminAuth();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-bone-50">
      <div className="relative hidden lg:block bg-ink-950 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1568515387631-8b04580ea3f4?auto=format&fit=crop&w=1400&q=80"
          alt="Studio interior"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950/60 via-ink-950/80 to-ink-950" />
        <div className="absolute inset-0 grain opacity-20" />
        <div className="relative h-full flex flex-col justify-between p-12 text-bone-50">
          <Link to="/" className="inline-flex items-center gap-2 text-bone-100/70 hover:text-bone-50 text-sm">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M11 7H3m0 0l3.5-3.5M3 7l3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to studio
          </Link>
          <div>
            <p className="text-[11px] uppercase tracking-widest-3 text-accent-gold/80">— Studio Console</p>
            <h1 className="display-lg mt-5 text-balance">
              Manage appointments, services, and studio hours.
            </h1>
            <p className="mt-5 text-bone-100/65 max-w-md leading-relaxed">
              A private workspace for the studio team. Sign in with your admin credentials.
            </p>
          </div>
          <p className="text-[11px] uppercase tracking-widest-2 text-bone-100/40">
            Ink Atelier · Admin
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-12">
        <form onSubmit={onSubmit} className="w-full max-w-md">
          <div className="lg:hidden mb-6">
            <Link to="/" className="text-sm text-ink-500 hover:text-ink-900">← Back to studio</Link>
          </div>
          <p className="eyebrow mb-3">— Sign in</p>
          <h2 className="display-md">Studio admin access</h2>
          <p className="mt-3 text-sm text-ink-500">
            Use your authorized admin credentials.
          </p>

          <div className="mt-8 space-y-5">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                required
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@studio.com"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                required
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
          </div>

          {error && (
            <div className="mt-5 rounded-lg border border-accent-rust/30 bg-accent-rust/5 px-4 py-3 text-sm text-accent-rust">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full mt-7 disabled:opacity-50">
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="mt-8 text-[12px] text-ink-400 text-center leading-relaxed">
            Admin access is granted only to studio team members.
            <br />
            Bookings and contact requests use the public site.
          </p>
        </form>
      </div>
    </div>
  );
}
