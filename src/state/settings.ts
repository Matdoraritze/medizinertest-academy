/** Einfache Anzeige-Einstellungen liegen im LocalStorage, damit sie vor dem ersten Bild feststehen. */
export interface Settings { mode: 'auto' | 'light' | 'dark'; sound: boolean; motion: 'auto' | 'less'; size: 'normal' | 'gross'; timer: boolean; vibrate: boolean }
const KEY = 'mta.settings', DEF: Settings = { mode: 'auto', sound: true, motion: 'auto', size: 'normal', timer: true, vibrate: true };
let cur: Settings = DEF; const subs = new Set<() => void>();
try { cur = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* Voreinstellung */ }
export const settings = () => cur;
export function setSettings(c: Partial<Settings>) { cur = { ...cur, ...c }; try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch { /* nur für diese Sitzung */ } applySettings(); subs.forEach(f => f()); }
export const onSettings = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const reduced = () => cur.motion === 'less' || matchMedia('(prefers-reduced-motion: reduce)').matches;
export function applySettings(theme?: string) {
  if (typeof document === 'undefined') return;
  const d = document.documentElement, dark = cur.mode === 'dark' || (cur.mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  d.dataset.mode = dark ? 'dark' : 'light'; d.dataset.motion = cur.motion; d.dataset.size = cur.size;
  if (theme) { d.dataset.theme = theme; try { localStorage.setItem('mta.theme', theme); } catch { /* egal */ } }
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0f1420' : '#f6f7f9');
}
