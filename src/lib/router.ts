import { useEffect, useState } from 'preact/hooks';
/** Hash-Router: läuft ohne Serverregeln auf jedem statischen Host und offline. */
export const path = () => decodeURI(location.hash.replace(/^#/, '')) || '/';
export function go(to: string, replace = false) {
  if (to === path()) return;
  if (replace) { history.replaceState(null, '', `#${to}`); dispatchEvent(new HashChangeEvent('hashchange')); } else location.hash = to;
}
export const back = (fallback: string) => { if (history.length > 1 && document.referrer !== '' ) history.back(); else go(fallback, true); };
export function usePath() { const [p, set] = useState(path); useEffect(() => { const f = () => set(path()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return p; }
