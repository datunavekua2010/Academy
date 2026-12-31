import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ACCOUNT_MODE, TEST_ACCOUNT_MODE } from '../student/accountMode';

export type SupabaseConfiguration =
  | { mode: 'unconfigured'; client: null }
  | { mode: 'invalid'; client: null }
  | { mode: 'connected'; client: SupabaseClient };

/** Missing, partial or invalid configuration never creates a fake student session. */
export function createSupabaseConfiguration(url?: string, publishableKey?: string): SupabaseConfiguration {
  const endpoint = url?.trim() ?? '';
  const key = publishableKey?.trim() ?? '';
  if (!endpoint && !key) return { mode: 'unconfigured', client: null };
  if (!endpoint || !key || !key.startsWith('sb_publishable_')) return { mode: 'invalid', client: null };
  try {
    const parsed = new URL(endpoint);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash) {
      return { mode: 'invalid', client: null };
    }
    // Password recovery uses a separate client; do not consume callback URLs here.
    // PKCE is required for Google sign-in and also works for password sign-in.
    // Keep the signed-in account after the browser closes and refresh it while the site is open.
    return { mode: 'connected', client: createClient(endpoint, key, { auth: { detectSessionInUrl: false, flowType: 'pkce' as const, persistSession: true, autoRefreshToken: true } }) };
  } catch {
    return { mode: 'invalid', client: null };
  }
}

// The temporary test account must not restore an existing Supabase session,
// contact the real service, or expose real account data, even if env vars exist.
export const supabaseConfiguration: SupabaseConfiguration = TEST_ACCOUNT_MODE
  ? { mode: 'unconfigured', client: null }
  : ACCOUNT_MODE === 'invalid' ? { mode: 'invalid', client: null }
  : createSupabaseConfiguration(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
