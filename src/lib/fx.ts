import { reduced } from '../state/settings';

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
