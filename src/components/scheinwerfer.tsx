import type { RefObject } from 'preact';
import { useEffect, useId, useRef } from 'preact/hooks';
import { reduced } from '../state/settings';

interface Licht { x: number; y: number; rx: number; ry: number; a: number }
const weich = (t: number) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** Rechteck um alles, was der Schritt markiert, in Punkten des Kastens. Hilfslinien zu den Achsen zählen nicht mit. */
function stelle(box: HTMLElement): Licht | null {
  const alle = [...box.querySelectorAll<Element>('.lk *,td.hit,th.hit')].filter(e => !e.children.length && !e.matches('.lk-g') && !e.closest('defs')), r0 = box.getBoundingClientRect(); let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const e of alle) { const r = e.getBoundingClientRect(); if (r.width + r.height < 1) continue; a = Math.min(a, r.left); b = Math.min(b, r.top); c = Math.max(c, r.right); d = Math.max(d, r.bottom); }
  if (a > c) return null; a = Math.max(a, r0.left); c = Math.min(c, r0.right); return { x: (a + c) / 2 - r0.left, y: (b + d) / 2 - r0.top, rx: Math.max(46, (c - a) / 2 * 1.2 + 20), ry: Math.max(40, (d - b) / 2 * 1.2 + 18), a: 1 };
}
/** Die Abbildung wird dunkel, ein Lichtkegel wandert zur markierten Stelle. Ändert sich key, wandert er weiter. */
export function Scheinwerfer({ box, i, an }: { box: RefObject<HTMLDivElement | null>; /** Schritt */ i: number; /** Vorführung läuft */ an: boolean }) {
  const id = `sw${useId().replace(/[^a-z0-9]/gi, '')}`, svg = useRef<SVGSVGElement>(null), S = useRef<{ l: Licht; raf: number }>({ l: { x: 0, y: 0, rx: 60, ry: 60, a: 0 }, raf: 0 });
  const setz = (l: Licht) => { const s = svg.current, b = box.current; if (!s || !b) return; S.current.l = l; const W = b.clientWidth, H = b.clientHeight, n = (q: string) => s.querySelector(q)!, L = W * .5 + (l.x - W * .5) * .25; s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.style.opacity = String(l.a); s.style.visibility = l.a > .01 ? 'visible' : 'hidden'; const e = n('.sw-e'); e.setAttribute('cx', String(l.x)); e.setAttribute('cy', String(l.y)); e.setAttribute('rx', String(l.rx * 1.25)); e.setAttribute('ry', String(l.ry * 1.25)); const k = `M${L - 9} -4L${l.x - l.rx * .94} ${l.y}A${l.rx} ${l.ry} 0 0 0 ${l.x + l.rx * .94} ${l.y}L${L + 9} -4Z`; n('.sw-k').setAttribute('d', k); n('.sw-m').setAttribute('d', k); };
  const fahr = (z: Licht, ms: number) => { cancelAnimationFrame(S.current.raf); const a = { ...S.current.l }; if (a.a < .02) { a.x = z.x; a.y = z.y - 30; a.rx = z.rx * 1.5; a.ry = z.ry * 1.5; } if (reduced()) { setz(z); return; } const t0 = performance.now(), f = (t: number) => { const k = weich(Math.min(1, (t - t0) / ms)); setz({ x: a.x + (z.x - a.x) * k, y: a.y + (z.y - a.y) * k, rx: a.rx + (z.rx - a.rx) * k, ry: a.ry + (z.ry - a.ry) * k, a: a.a + (z.a - a.a) * k }); if (t - t0 < ms) S.current.raf = requestAnimationFrame(f); }; S.current.raf = requestAnimationFrame(f); };
  const erst = useRef(true);
  useEffect(() => {
    if (reduced()) return; if (erst.current && !an) { erst.current = false; return; } erst.current = false; const b = box.current; if (!b) return; const z = () => stelle(b), t1 = setTimeout(() => { const q = z(); fahr(q ?? { ...S.current.l, a: 0 }, 720); }, 90), t2 = setTimeout(() => { const q = z(); if (q && Math.hypot(q.x - S.current.l.x, q.y - S.current.l.y) + Math.abs(q.rx - S.current.l.rx) > 6) fahr(q, 260); }, 980);
    // Von Hand gewählt: kurz anleuchten, dann geht das Licht wieder an
    const t3 = an ? 0 : setTimeout(() => fahr({ ...S.current.l, a: 0 }, 600), 2600); return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [i, an]);
  useEffect(() => () => cancelAnimationFrame(S.current.raf), []);
  return <svg ref={svg} class="sw" style={{ opacity: 0, visibility: 'hidden' }} aria-hidden="true"><defs><radialGradient id={`${id}r`}><stop offset="0" stop-color="#000" /><stop offset=".66" stop-color="#000" /><stop offset="1" stop-color="#000" stop-opacity="0" /></radialGradient><linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d0" stop-opacity=".62" /><stop offset="1" stop-color="#fff6d0" stop-opacity="0" /></linearGradient><mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="2000" height="2000"><path d="M-20 -20h2000v2000h-2000z" fill="#fff" /><path class="sw-m" fill="#000" opacity=".34" /><ellipse class="sw-e" fill={`url(#${id}r)`} /></mask></defs><path d="M-20 -20h2000v2000h-2000z" fill="#04141c" opacity=".74" mask={`url(#${id}m)`} /><path class="sw-k" fill={`url(#${id}l)`} /></svg>;
}
