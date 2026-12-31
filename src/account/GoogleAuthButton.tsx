import { useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { startGoogleAuth } from '../lib/googleAuth';

export function GoogleAuthButton({ client, allowed = true }: { client: SupabaseClient | null; allowed?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  if (!client) return null;
  const start = async () => {
    if (pending.current) return;
    if (!allowed) { setError('ჯერ დაადასტურეთ, რომ სრულწლოვანი ხართ და ანგარიშის მოთხოვნის უფლება გაქვთ.'); return; }
    pending.current = true; setBusy(true); setError('');
    try { await startGoogleAuth(client, window.location.origin, window.location.pathname, window.sessionStorage); }
    catch { setError('Google-ით შესვლა ვერ დაიწყო. თუ უკვე შესული ხართ, ჯერ გამოდით ანგარიშიდან და სცადეთ ხელახლა.'); pending.current = false; setBusy(false); }
  };
  return <div><button type="button" disabled={busy} onClick={() => void start()}>{busy ? 'იტვირთება…' : 'Google-ით გაგრძელება'}</button>
    <p>Google-ით პირველად გაგრძელებამ შეიძლება შექმნას ანგარიში. შემდეგ აირჩევთ სივრცეს: მოსწავლე ან მშობელი.</p>{error && <p role="alert">{error}</p>}</div>;
}
