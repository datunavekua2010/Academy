import type { SupabaseClient } from '@supabase/supabase-js';

export type SelfServiceRole = 'student' | 'parent';

async function choose(client: SupabaseClient, rpc: 'choose_email_role' | 'choose_google_role', role: SelfServiceRole, expected: string): Promise<void> {
  const result = await client.rpc(rpc, { p_expected_user: expected, p_role: role });
  if (result.error || (result.data !== 'created' && result.data !== 'already_enrolled')) throw new Error('Unavailable');
  // A concurrent account change must not navigate the new user into this role.
  const after = await client.auth.getUser();
  if (after.error || after.data.user?.id !== expected) throw new Error('Unavailable');
}

/** The database independently verifies the current password session and role. */
export async function chooseEmailRole(client: SupabaseClient, role: SelfServiceRole): Promise<void> {
  if (role !== 'student' && role !== 'parent') throw new Error('Unavailable');
  const first = await client.auth.getUser();
  if (first.error || !first.data.user?.id || !first.data.user.email_confirmed_at) throw new Error('Unavailable');
  await choose(client, 'choose_email_role', role, first.data.user.id);
}

/** Use the function that matches the sign-in method: Google OAuth or email/password. */
export async function chooseSigninRole(client: SupabaseClient, role: SelfServiceRole): Promise<void> {
  if (role !== 'student' && role !== 'parent') throw new Error('Unavailable');
  const first = await client.auth.getUser();
  if (first.error || !first.data.user?.id || !first.data.user.email_confirmed_at) throw new Error('Unavailable');
  const rpc = first.data.user.app_metadata?.provider === 'google' ? 'choose_google_role' : 'choose_email_role';
  await choose(client, rpc, role, first.data.user.id);
}
