import { CLAUDE } from '../lib/host';
/** Einfache Anzeige-Einstellungen liegen im LocalStorage, damit sie vor dem ersten Bild feststehen. */
export interface Settings { /** Wasser und Licht folgen der Neigung. auto: ja, wenn das Gerät nicht erst fragen muss */ kippen: 'auto' | 'an' | 'aus'; mode: 'auto' | 'light' | 'dark'; sound: boolean; motion: 'auto' | 'less'; size: 'normal' | 'gross'; timer: boolean; vibrate: boolean; /** Sicherheit abfragen */ sure: boolean; /** Hinweis, wenn eine Aufgabe zu lange dauert */ takt: boolean; /** Wie laut Erfolge gefeiert werden */ feier: 'ruhig' | 'normal' | 'voll'; /** Klangwelt im Hintergrund */ amb: 'aus' | 'tiefe' | 'riff' | 'regen'; vol: number; /** Abends ab 21 Uhr dunkler und ruhiger */ abend: 'auto' | 'aus' }
const KEY = 'mta.settings', DEF: Settings = { kippen: 'auto', mode: 'auto', sound: true, motion: 'auto', size: 'normal', timer: true, vibrate: true, sure: true, takt: true, amb: 'aus', vol: .6, abend: 'auto', feier: 'normal' };
let cur: Settings = DEF, eve = false; const subs = new Set<() => void>();
try { cur = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* Voreinstellung */ }
const H = new Date().getHours(); eve = cur.abend !== 'aus' && (H >= 21 || H < 4);
export const settings = () => cur;
export function setSettings(c: Partial<Settings>) { cur = { ...cur, ...c }; try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch { /* nur für diese Sitzung */ } applySettings(); subs.forEach(f => f()); }
export const onSettings = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** Abendmodus an oder aus. Wer „Hell“ fest eingestellt hat, behält es hell. */
export function setEvening(on: boolean) { if (on !== eve) { eve = on; applySettings(); } }
export const isEvening = () => eve;
export const reduced = () => cur.motion === 'less' || matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Feierstärke an einer Stelle: 0 still (weniger Bewegung), 1 ruhig, 2 normal, 3 voll */
export const feierStufe = (): 0 | 1 | 2 | 3 => (reduced() ? 0 : cur.feier === 'ruhig' ? 1 : cur.feier === 'voll' ? 3 : 2);
/** Auf claude.ai gibt der Rahmen hell oder dunkel vor, sonst das Gerät. */
const wantsDark = () => { const t = CLAUDE ? document.documentElement.dataset.theme : ''; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
if (CLAUDE && typeof document !== 'undefined') new MutationObserver(() => applySettings()).observe(document.documentElement, { attributeFilter: ['data-theme'] });
export function applySettings(theme?: string) {
  if (typeof document === 'undefined') return;
  const d = document.documentElement, dark = cur.mode === 'dark' || (cur.mode === 'auto' && (wantsDark() || eve));
  d.dataset.mode = dark ? 'dark' : 'light'; d.dataset.motion = cur.motion; d.dataset.size = cur.size; d.dataset.abend = eve ? 'an' : '';
  if (theme) { d.dataset.skin = theme; try { localStorage.setItem('mta.theme', theme); } catch { /* egal */ } }
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(d).getPropertyValue('--bg').trim() || (dark ? '#06171d' : '#e8f4f2'));
}
