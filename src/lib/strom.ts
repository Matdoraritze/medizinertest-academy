/** Strömung beim Scrollen: misst, wie schnell die Seite rutscht. Sprünge beim Seitenwechsel zählen nicht. */
type Hoerer = (v: number, dy: number) => void;
const hoerer = new Set<Hoerer>(); let y0 = 0, t0 = 0, v = 0, ruhig = 0;
const misst = () => { const t = performance.now(), y = scrollY, dy = y - y0, dt = t - t0; y0 = y; t0 = t; if (dt > 160 || t < ruhig || Math.abs(dy) > innerHeight * 1.2) { v = 0; return; } v += (dy / Math.max(8, dt) - v) * .5; hoerer.forEach(f => f(v, dy)); };
const wechsel = () => { ruhig = performance.now() + 450; v = 0; };
/** Meldet Tempo in Punkten je Millisekunde, positiv nach unten. Liefert die Abmeldung. */
export function beiStrom(f: Hoerer): () => void {
  if (!hoerer.size) { y0 = scrollY; t0 = performance.now(); addEventListener('scroll', misst, { passive: true }); addEventListener('hashchange', wechsel); wechsel(); } hoerer.add(f);
  return () => { hoerer.delete(f); if (!hoerer.size) { removeEventListener('scroll', misst); removeEventListener('hashchange', wechsel); } };
}
