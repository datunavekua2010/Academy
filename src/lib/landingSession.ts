import { supabaseConfiguration } from './supabase';

const landingKey = 'axiom:landing-requested';

/** Marks that the user opened the landing page on purpose (logo click). */
export function requestLanding(): void {
  try { window.sessionStorage.setItem(landingKey, '1'); } catch { /* Storage is optional. */ }
}

/** The next visit to an app page starts a fresh "open the site" flow. */
export function clearLandingRequest(): void {
  try { window.sessionStorage.removeItem(landingKey); } catch { /* Storage is optional. */ }
}

/** True when a stored session belongs to an account with the student role. */
export async function signedInStudent(): Promise<boolean> {
  const client = supabaseConfiguration.client;
  if (!client) return false;
  try {
    const { data, error } = await client.auth.getSession();
    if (error || !data.session?.user) return false;
    const role = await client.from('user_roles').select('role')
      .eq('user_id', data.session.user.id).eq('role', 'student').maybeSingle();
    return !role.error && Boolean(role.data);
  } catch {
    return false;
  }
}

/** Reopening the site as a student goes to the dashboard unless the logo was clicked. */
export async function shouldOpenStudentDashboard(fromLanding: boolean): Promise<boolean> {
  if (fromLanding) {
    try { if (window.sessionStorage.getItem(landingKey) === '1') return false; } catch { /* Storage is optional. */ }
  }
  return signedInStudent();
}
