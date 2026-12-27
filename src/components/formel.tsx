import { useLayoutEffect, useMemo, useRef } from 'preact/hooks';
import type { Formel, Schritt, Seite } from '../core/formeln';
import { reduced } from '../state/settings';
import { useWidth } from './ui';

interface Teil { k: string; t: string; x: number; y: number; art: 'g' | 'mal' | 'gl' | 'eins' }
interface Satz { teile: Teil[]; balken: { k: string; x: number; y: number; b: number }[]; wurzel: { x: number; y: number; b: number; h: number } | null; b: number }
let mess: CanvasRenderingContext2D | null = null;
const breit = (t: string, gr: number) => { mess ??= document.createElement('canvas').getContext('2d'); if (!mess) return t.length * gr * .6; mess.font = `640 ${gr}px "Gabarito Variable",system-ui,sans-serif`; return mess.measureText(t).width; };
/** Setzt beide Seiten als Brüche, Mitte des Gleichheitszeichens bei 0 */
function setze(f: Formel, s: Schritt, gr: number): Satz {
  const teile: Teil[] = [], balken: Satz['balken'] = [], mal = gr * .62, zn = (k: string, w?: 1) => (w ? f.b[k][0].replace('²', '') : f.b[k][0]); let wurzel: Satz['wurzel'] = null;
  const zeile = (l: string[], w?: 1) => l.reduce((a, k, i) => a + breit(zn(k, w), gr) + (i ? mal : 0), 0), malK = (l: string[], x0: number, y: number, w?: 1) => { let x = x0; l.forEach((k, i) => { if (i) { teile.push({ k: `mal-${l[i - 1]}-${k}`, t: '·', x: x + mal / 2, y, art: 'mal' }); x += mal; } const b = breit(zn(k, w), gr); teile.push({ k, t: zn(k, w), x: x + b / 2, y, art: 'g' }); x += b; }); };
  const seite = (q: Seite, dir: -1 | 1, w?: 1) => {
    const o = q.o.length ? zeile(q.o, w) : breit('1', gr), u = q.u.length ? zeile(q.u) : 0, bruch = q.u.length > 0, b = Math.max(o, u) + (bruch ? gr * .3 : 0), rand = q.w ? gr * .5 : 0, luft = gr * .56, x0 = dir > 0 ? luft + rand : -luft - b, m = x0 + b / 2, h = bruch ? gr * .66 : 0;
    if (q.o.length) malK(q.o, m - o / 2, -h, w); else teile.push({ k: `eins${dir}`, t: '1', x: m, y: -h, art: 'eins' }); if (bruch) { malK(q.u, m - u / 2, h); balken.push({ k: `b${dir}`, x: m, y: 0, b }); }
    if (q.w) wurzel = { x: x0 - rand, y: -h - gr * .72, b: b + rand + gr * .1, h: h * 2 + gr * 1.36 }; return luft + rand + b;
  };
  const a = seite(s.l, -1, s.r.w), b = seite(s.r, 1); teile.push({ k: '=', t: '=', x: 0, y: 0, art: 'gl' }); const v = (a - b) / 2; for (const t of teile) t.x += v; for (const t of balken) t.x += v; if (wurzel) (wurzel as { x: number }).x += v;
  return { teile, balken, wurzel, b: a + b };
}
/** Größte Schrift, bei der alle Schritte in die Breite passen */
const gross = (f: Formel, l: Schritt[], W: number) => { let g = 58; while (g > 24 && l.some(s => setze(f, s, g).b > W - 24)) g -= 2; return g; };
const weg = (el: HTMLElement) => { const m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(el.style.transform); return m ? [+m[1], +m[2]] : null; };
/** Die Formel als Bühne: Beim Umstellen fliegt jedes Zeichen im Bogen an seinen neuen Platz. */
export function FormelBild({ f, l, i, ziel, waehl, aus, h = 190, max = 58 }: { f: Formel; l: Schritt[]; i: number; ziel?: string; waehl?: (k: string) => void; aus?: boolean; h?: number; max?: number }) {
  const [ref, W] = useWidth(320), box = useRef<HTMLDivElement>(null), war = useRef(i), gr = useMemo(() => Math.min(max, gross(f, l, W)), [f, l, W, max]), s = l[Math.min(i, l.length - 1)], z = useMemo(() => setze(f, s, gr), [f, s, gr]), vor = useRef<{ f: Formel; m: Map<string, [number, number]>; l: Schritt[] }>({ f, m: new Map(), l });
  useLayoutEffect(() => {
    const el = box.current; if (!el) return; const alt = vor.current, neu = new Map(z.teile.map(t => [t.k, [t.x, t.y] as [number, number]])), ruhig = reduced() || alt.f !== f || !alt.m.size || i === war.current && alt.l === l, vorw = i >= war.current, akt = vorw ? s : l[i + 1] ?? s; war.current = i; vor.current = { f, m: neu, l }; if (ruhig) return;
    for (const e of el.querySelectorAll<HTMLElement>('[data-k]')) {
      const k = e.dataset.k!, n = neu.get(k), a = alt.m.get(k); if (!n) continue; if (!a) { e.animate([{ opacity: 0, transform: `translate(${n[0]}px,${n[1]}px) translate(-50%,-50%) scale(.3)` }, { opacity: 1, transform: `translate(${n[0]}px,${n[1]}px) translate(-50%,-50%)` }], { duration: 320, delay: 520, fill: 'backwards', easing: 'cubic-bezier(.3,1.5,.5,1)' }); continue; }
      const d = Math.hypot(n[0] - a[0], n[1] - a[1]); if (d < 1) continue; const flieg = akt.was.includes(k) || akt.art === 'tausch', hoch = akt.art === 'tausch' ? (n[0] > a[0] ? -1 : 1) * Math.min(h * .3, d * .3) : flieg ? -Math.min(h * .34, 26 + d * .25) : 0, N = 16;
      e.animate(Array.from({ length: N + 1 }, (_, q) => { const u = q / N, x = a[0] + (n[0] - a[0]) * u, y = a[1] + (n[1] - a[1]) * u + hoch * 4 * u * (1 - u) * .9, g = flieg && akt.art !== 'tausch' ? 1 + .34 * Math.sin(Math.PI * u) : 1; return { transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${g})` }; }), { duration: flieg ? 860 : 620, easing: 'cubic-bezier(.45,.05,.25,1)' });
    }
    for (const e of el.querySelectorAll<HTMLElement>('.fo-i')) { const m = weg(e), g = e.dataset.b!; if (m && !(`b:${g}` in (el as unknown as Record<string, unknown>))) e.animate([{ opacity: 0, clipPath: 'inset(-4px 50% -4px 50%)' }, { opacity: 1, clipPath: 'inset(-4px 0 -4px 0)' }], { duration: 420, delay: 180, fill: 'backwards', easing: 'ease-out' }); }
  }, [z, i]);
  const fassen = waehl && !aus, name = (k: string) => `${f.b[k][1]}, ${f.b[k][0]}`;
  return <div class="fo-b" ref={ref} style={{ height: `${h}px`, fontSize: `${gr}px` }}><div class="fo-m" ref={box}>
    {z.teile.map(t => (t.art === 'g' && fassen && t.k !== 'zwei' ? <button type="button" key={t.k} data-k={t.k} class={`fo-z ${ziel === t.k ? 'an' : ''}`} aria-label={`Nach ${name(t.k)} umstellen`} aria-pressed={ziel === t.k} style={{ transform: `translate(${t.x}px, ${t.y}px) translate(-50%,-50%)` }} onClick={() => waehl(t.k)}>{t.t}</button> : <span key={t.k} data-k={t.k} class={`fo-z ${ziel === t.k ? 'an' : ''} ${t.art}`} aria-hidden="true" style={{ transform: `translate(${t.x}px, ${t.y}px) translate(-50%,-50%)` }}>{t.t}</span>))}
    {z.balken.map(b => <i key={`${b.k}-${s.l.u.length}-${s.r.u.length}`} class="fo-i" data-b={b.k} style={{ width: `${b.b}px`, marginLeft: `${-b.b / 2}px`, transform: `translate(${b.x}px, ${b.y}px)` }} />)}
    {z.wurzel && <svg class="fo-w" key="w" width={z.wurzel.b} height={z.wurzel.h} style={{ transform: `translate(${z.wurzel.x}px, ${z.wurzel.y}px)` }}><path pathLength={1} d={`M2 ${z.wurzel.h * .6}L${gr * .13} ${z.wurzel.h * .54}L${gr * .27} ${z.wurzel.h - 2}L${gr * .44} 2H${z.wurzel.b - 2}`} /></svg>}
  </div></div>;
}
