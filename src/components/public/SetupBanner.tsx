import { isSupabaseConfigured } from '../../lib/supabase';

export function SetupBanner() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)]">
      <div className="rounded-xl border border-ink-900/15 bg-ink-900 text-bone-50 shadow-lift p-4 text-sm flex items-start gap-3">
        <span className="mt-0.5 h-2 w-2 rounded-full bg-accent-gold animate-pulse" />
        <div>
          <p className="font-medium">Supabase isn't configured yet</p>
          <p className="mt-1 text-bone-100/70 text-[12px] leading-relaxed">
            Add your <code className="text-accent-gold">VITE_SUPABASE_URL</code> and
            {' '}<code className="text-accent-gold">VITE_SUPABASE_ANON_KEY</code> to{' '}
            <code className="text-accent-gold">.env</code> and restart the dev server.
            The UI is fully rendered — services and slots will load once connected.
          </p>
        </div>
      </div>
    </div>
  );
}
