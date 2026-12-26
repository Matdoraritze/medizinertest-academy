import { CLAUDE } from './lib/host';
let waiting: ServiceWorker | null = null, want = false; const subs = new Set<() => void>();
export const onUpdate = (f: () => void) => { subs.add(f); if (waiting) f(); return () => { subs.delete(f); }; };
export function applyUpdate() { want = true; waiting?.postMessage('skip'); }
/** Registriert den Service Worker. Neue Versionen werden erst nach Zustimmung aktiv – nie mitten in einer Aufgabe. */
export function registerSW() {
  if (CLAUDE || !('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  const had = !!navigator.serviceWorker.controller; let re = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if ((had || want) && !re) { re = true; location.reload(); } });
  const found = (w: ServiceWorker | null) => { if (w && navigator.serviceWorker.controller) { waiting = w; subs.forEach(f => f()); } };
  addEventListener('load', async () => {
    try { const r = await navigator.serviceWorker.register('./sw.js'); found(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') found(w); }); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); }); } catch { /* offline weiterarbeiten */ }
  });
}
