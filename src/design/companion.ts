/** Shared display preference, never a child's account or progress data. */
const key = 'axiom.hide-companion';
const eventName = 'axiom-companion-preference';
export function companionHidden(): boolean {
  try { return localStorage.getItem(key) === 'true'; } catch { return false; }
}
export function setCompanionHidden(hidden: boolean): void {
  try { localStorage.setItem(key, String(hidden)); } catch { /* Storage is optional. */ }
  window.dispatchEvent(new Event(eventName));
}
export function onCompanionChange(listener: () => void): () => void {
  window.addEventListener(eventName, listener); window.addEventListener('storage', listener);
  return () => { window.removeEventListener(eventName, listener); window.removeEventListener('storage', listener); };
}
