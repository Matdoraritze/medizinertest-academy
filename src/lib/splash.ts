import { reduced } from '../state/settings';
/** Startbild aus index.html entfernen: Das Wasser steigt, und man taucht in die App. fade: nur ausblenden, wenn der Einstieg dasselbe Bild zeigt. */
export function unsplash(fade = false) {
  const e = document.getElementById('splash'); if (!e || e.className) return;
  if (reduced()) { e.remove(); return; }
  e.className = fade ? 'fade' : 'go'; setTimeout(() => e.remove(), 620);
}
