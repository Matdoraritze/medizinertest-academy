import { useEffect, useState } from 'preact/hooks';
/** Hash-Router: läuft ohne Serverregeln auf jedem statischen Host und offline. */
export const path = () => decodeURI(location.hash.replace(/^#/, '')) || '/';
/** Richtung des letzten Wechsels für den Übergang: tiefer hinein, zurück oder nur gewechselt */
export type Dir = '' | 'fwd' | 'bwd';
const TAB = new Set(['', 'lernen', 'bibliothek', 'training', 'exam', 'profil']);
const depth = (p: string) => { const s = p.split('/').slice(1); return s[0] === 'lesson' || s[0] === 'play' ? 3 : s.length === 1 && TAB.has(s[0]) ? 0 : s.length; };
export const dirOf = (from: string, to: string): Dir => { const a = depth(from), b = depth(to); return a === b ? (a ? 'fwd' : '') : b > a ? 'fwd' : 'bwd'; };
export function go(to: string, replace = false) {
  if (to === path()) return;
  if (replace) { history.replaceState(null, '', `#${to}`); dispatchEvent(new HashChangeEvent('hashchange')); } else location.hash = to;
}
export const back = (fallback: string) => { if (history.length > 1 && document.referrer !== '' ) history.back(); else go(fallback, true); };
export function usePath() { const [p, set] = useState(path); useEffect(() => { const f = () => set(path()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return p; }
