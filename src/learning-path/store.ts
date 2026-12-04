import type { SupabaseClient } from '@supabase/supabase-js';
import type { GradeId } from '../practice/types';
import { createPreviewSnapshot, parseSnapshot, type PathSnapshot } from './path';

const PREVIEW_KEY = 'axiom-academy.preview.learning-path.v1';

export async function readPath(client: SupabaseClient | null, preview: boolean): Promise<PathSnapshot | null> {
  let value: unknown;
  if (preview) {
    const raw = localStorage.getItem(PREVIEW_KEY);
    value = raw ? JSON.parse(raw) : null;
  } else {
    if (!client) throw new Error('Unavailable');
    const { data, error } = await client.rpc('student_learning_path', { p_create: false });
    if (error) throw error;
    value = data;
  }
  if (value === null) return null;
  const snapshot = parseSnapshot(value);
  if (!snapshot) throw new Error('Invalid snapshot');
  return snapshot;
}

export async function createPath(client: SupabaseClient | null, preview: boolean, grade: GradeId): Promise<PathSnapshot> {
  if (preview) {
    const existing = await readPath(null, true);
    if (existing) return existing;
    const path = createPreviewSnapshot(grade);
    localStorage.setItem(PREVIEW_KEY, JSON.stringify(path));
    return path;
  }
  if (!client) throw new Error('Unavailable');
  const { data, error } = await client.rpc('student_learning_path', { p_create: true });
  if (error) throw error;
  const path = parseSnapshot(data);
  if (!path) throw new Error('Invalid snapshot');
  return path;
}
