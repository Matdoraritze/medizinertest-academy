import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { beiFach, type Zeig } from '../lib/fachzeig';
import { LexCard } from './lex';

/** Kurze Erklärung direkt am Wort. Ein Tipp daneben, Scrollen oder Escape schließt sie. */
export function FachBlase() {
  const [z, set] = useState<Zeig | null>(null), box = useRef<HTMLDivElement>(null), wort = useRef<HTMLElement | null>(null);
  const zu = (zurueck = false) => { if (zurueck) wort.current?.focus({ preventScroll: true }); wort.current?.setAttribute('aria-expanded', 'false'); wort.current = null; set(null); };
  useEffect(() => beiFach(n => { const el = wort.current; if (el) zu(); if (n && n.el !== el) { wort.current = n.el; n.el.setAttribute('aria-expanded', 'true'); set(n); } }), []);
  useLayoutEffect(() => {
    const b = box.current; if (!z || !b) return;
    const lege = () => {
      const r = z.el.getClientRects()[0] ?? z.el.getBoundingClientRect(), w = Math.min(380, innerWidth - 24), m = r.left + r.width / 2, x = Math.max(12, Math.min(innerWidth - w - 12, m - w / 2)), unten = innerHeight - r.bottom, oben = r.top, hoch = unten < Math.min(b.scrollHeight + 24, 300) && oben > unten;
      b.style.width = `${w}px`; b.style.left = `${x}px`; b.style.maxHeight = `${Math.max(150, (hoch ? oben : unten) - 28)}px`; b.style.top = hoch ? 'auto' : `${r.bottom + 12}px`; b.style.bottom = hoch ? `${innerHeight - r.top + 12}px` : 'auto'; b.dataset.hoch = hoch ? '1' : ''; b.style.setProperty('--x', `${Math.max(18, Math.min(w - 18, m - x))}px`);
    };
    lege(); b.focus({ preventScroll: true });
    const y = scrollY, weg = (e: Event) => { const t = e.target as Node; if (!b.contains(t) && !z.el.contains(t)) zu(); }, scroll = () => { if (Math.abs(scrollY - y) > 24) zu(); }, esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); zu(true); } }, hash = () => zu();
    addEventListener('pointerdown', weg, true); addEventListener('scroll', scroll, { passive: true }); addEventListener('keydown', esc, true); addEventListener('hashchange', hash); addEventListener('resize', hash);
    return () => { removeEventListener('pointerdown', weg, true); removeEventListener('scroll', scroll); removeEventListener('keydown', esc, true); removeEventListener('hashchange', hash); removeEventListener('resize', hash); };
  }, [z]);
  if (!z) return null;
  return <div class="fwb" role="dialog" aria-label={`Erklärung: ${z.e.title}`} tabIndex={-1} ref={box}><div class="fwb-in"><LexCard key={z.e.id} start={z.e} onClose={() => zu(true)} /></div></div>;
}
