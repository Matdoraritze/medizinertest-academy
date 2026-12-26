import { feierStufe, reduced } from '../state/settings';

const mid = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const seen = (e: Element | null | undefined): e is Element => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
export interface Fly { n?: number; cls?: string; ms?: number; gap?: number; spread?: number; land?: (last: boolean) => void }
/** Lässt Perlen im Bogen von einem Element zum anderen fliegen. Rein schmückend: Alles Wichtige steht auch ohne da. */
export function fly(a: Element | null | undefined, b: Element | null | undefined, { n = 1, cls = '', ms = 760, gap = 70, spread = 0, land }: Fly = {}) {
  if (reduced() || document.hidden || !seen(a) || !seen(b)) { land?.(true); return; }
  const s = mid(a), z = mid(b);
  for (let i = 0; i < n; i++) {
    const o = document.createElement('i'), k = document.createElement('b'), q = i / Math.max(1, n - 1) - .5, dx = q * spread, dy = -Math.abs(q) * spread * .3;
    o.className = `fly ${cls}`; o.setAttribute('aria-hidden', 'true'); o.append(k); document.body.append(o);
    const delay = i * gap, X = z.x - s.x, Y = z.y - s.y, up = Math.min(-60, Y - 40) < 0 ? -34 : 0;
    o.animate([{ transform: `translateX(${s.x}px)` }, { transform: `translateX(${s.x + dx}px)`, offset: .28, easing: 'ease-in-out' }, { transform: `translateX(${s.x + X}px)` }], { duration: ms, delay, fill: 'both' });
    const f = k.animate([{ transform: `translateY(${s.y}px) scale(.2)`, opacity: 0, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: `translateY(${s.y + dy + up}px) scale(1.15)`, opacity: 1, offset: .28, easing: 'cubic-bezier(.5,0,.75,.6)' }, { transform: `translateY(${s.y + Y}px) scale(.55)`, opacity: 1 }], { duration: ms, delay, fill: 'both' });
    const done = () => { if (o.isConnected) { o.remove(); if (b.isConnected) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); land?.(i === n - 1); } };
    void f.finished.then(done, done); setTimeout(done, delay + ms + 200);
  }
}

/** Wasserring vom Berührungspunkt über einen Knopf. data-p hält die letzte Stelle („x,y“), sonst zählt die Mitte. */
export function ripple(el: Element | null | undefined, cls = '') {
  if (!feierStufe() || document.hidden || !seen(el)) return;
  const r = el.getBoundingClientRect(), [px, py] = ((el as HTMLElement).dataset.p ?? '').split(',').map(Number), x = px >= 0 ? px : r.width / 2, y = py >= 0 ? py : r.height / 2;
  const o = document.createElement('i'), b = document.createElement('b'), d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
  o.className = `ripple ${cls}`; o.setAttribute('aria-hidden', 'true');
  o.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(el).borderRadius}`;
  b.style.cssText = `left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px`; o.append(b); document.body.append(o);
  const done = () => o.remove();
  void b.animate([{ transform: 'scale(.04)', opacity: 1 }, { opacity: .7, offset: .6 }, { transform: 'scale(1)', opacity: 0 }], { duration: 640, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }).finished.then(done, done);
  setTimeout(done, 900);
}
/** Merkt sich, wo getippt wurde; bei Tastatur gilt die Mitte */
export const mark = (e: MouseEvent) => { const el = e.currentTarget as HTMLElement, r = el.getBoundingClientRect(); if (e.detail) el.dataset.p = `${Math.round(e.clientX - r.left)},${Math.round(e.clientY - r.top)}`; else delete el.dataset.p; };
