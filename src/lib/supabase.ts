import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '';
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';

function looksValid(url: string, key: string): boolean {
  if (!url || !key) return false;
  if (url.includes('PASTE_YOUR_') || key.includes('PASTE_YOUR_')) return false;
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = looksValid(rawUrl, rawKey);

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are missing or invalid. The site will render in preview mode until you set them in .env and restart the dev server.'
  );
}

// Use a safe placeholder URL so createClient never throws. All requests will fail
// silently until real credentials are provided, but the UI will still render.
const safeUrl = isSupabaseConfigured ? rawUrl : 'https://placeholder.supabase.co';
const safeKey = isSupabaseConfigured ? rawKey : 'placeholder-anon-key';

export const supabase: SupabaseClient = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: isSupabaseConfigured,
    autoRefreshToken: isSupabaseConfigured,
    detectSessionInUrl: isSupabaseConfigured,
  },
});
