import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { passend, type Zug } from '../lib/handschrift';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { useStore } from '../state/store';
import { lotteStep } from '../core/grow';
import { Lotte } from './lotte';

const ZEILE = 46, JE = 3, HOCH = ZEILE * JE + 30;
const zufall = (n: number) => { const s = Math.sin(n * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };
/** Glatter Sand mit feinen Körnern und zwei flachen Rippeln */
function grund(W: number, H: number, d: number, dunkel: boolean) {
  const c = document.createElement('canvas'); c.width = Math.round(W * d); c.height = Math.round(H * d); const g = c.getContext('2d')!; g.scale(d, d); const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, dunkel ? '#a48d64' : '#f0ddb0'); l.addColorStop(1, dunkel ? '#86704a' : '#e0c68d'); g.fillStyle = l; g.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 26; i++) { g.fillStyle = zufall(i) > .5 ? '#fff8e033' : '#7a56242e'; g.fillRect(zufall(i + .3) * W, zufall(i + .7) * H, 1.2, 1.2); }
  for (let k = 0; k < 4; k++) { const y = H * (.14 + k * .27); g.lineWidth = 1.6; for (const [o, f] of [[0, '#7a56241c'], [1.6, '#fffbe838']] as const) { g.strokeStyle = f; g.beginPath(); for (let x = -4; x <= W + 4; x += 6) g.lineTo(x, y + o + 3.5 * Math.sin(x * .021 + k * 2) + 1.5 * Math.sin(x * .06 + k)); g.stroke(); } }
  return c;
}
/** Eine Rille: Schatten an der Kante zum Licht, heller Wall gegenüber */
function ritze(g: CanvasRenderingContext2D, p: Zug, bis: number, dunkel: boolean) {
  let l = 0; const q: Zug = [p[0]]; for (let i = 1; i < p.length; i++) { const w = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (l + w >= bis) { const k = w ? (bis - l) / w : 0; q.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]); break; } l += w; q.push(p[i]); }
  g.lineCap = g.lineJoin = 'round'; const strich = (dx: number, dy: number, w: number, f: string) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); if (q.length === 1) g.lineTo(q[0][0] + dx + .1, q[0][1] + dy); g.stroke(); };
  strich(1.3, 1.6, 6.2, dunkel ? '#d9c292a0' : '#fffaeac0'); strich(0, 0, 5, dunkel ? '#5e4a28' : '#b28a4c'); strich(-.6, -.8, 2.8, dunkel ? '#3b2c14' : '#7d5a29'); return q[q.length - 1];
}
/** Lotte schreibt mit einem Stöckchen in den Sand. Passt nichts mehr hin, wischt eine Welle alles glatt. */
export function Sand({ zeilen }: { zeilen: string[] }) {
  const { p } = useStore(), box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), fig = useRef<HTMLDivElement>(null), S = useRef({ W: 0, da: 0, raf: 0, bg: null as HTMLCanvasElement | null, fest: null as HTMLCanvasElement | null, d: 1, x: 0, y: 0 }), ziel = useRef(zeilen); ziel.current = zeilen;
  const dunkel = () => document.documentElement.dataset.mode === 'dark';
  const stell = (x: number, y: number) => { const s = S.current, f = fig.current; s.x = x; s.y = y; if (f) f.style.transform = `translate(${Math.min(s.W - 62, x + 13).toFixed(1)}px,${Math.min(HOCH - 60, y - 6).toFixed(1)}px)`; };
  const zeig = (tip?: [number, number]) => { const s = S.current, g = cv.current?.getContext('2d'); if (!g || !s.fest) return; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.fest, 0, 0); g.setTransform(s.d, 0, 0, s.d, 0, 0); const x = Math.min(s.W - 62, s.x + 13) + 13, y = Math.min(HOCH - 60, s.y - 6) + 34, e = tip ?? [s.x + 2, s.y + 8]; g.lineCap = 'round'; for (const [w, f, o] of [[4.5, '#4a2f16', 0], [2.2, '#a87443', -.7]] as const) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.moveTo(e[0], e[1] + o); g.lineTo(x, y + o); g.stroke(); } };
  const satz = (t: string, k: number) => passend(t, S.current.W - 30, 13.5, 8).s.z.map(z => ({ l: z.l, p: z.p.map(([x, y]): [number, number] => [x + 15, y + 11 + (k % JE) * ZEILE]) }));
  const fg = () => { const c = S.current.fest!, g = c.getContext('2d')!; g.setTransform(S.current.d, 0, 0, S.current.d, 0, 0); return g; };
  /** Alles sofort fertig, bis zur Zeile n */
  const fertig = (n: number) => { const s = S.current; if (!s.bg) return; s.fest = document.createElement('canvas'); s.fest.width = s.bg.width; s.fest.height = s.bg.height; const g = s.fest.getContext('2d')!; g.drawImage(s.bg, 0, 0); g.setTransform(s.d, 0, 0, s.d, 0, 0); let e: [number, number] = [s.W * .4, 18]; for (let k = Math.max(0, Math.floor((n - 1) / JE) * JE); k < n; k++) for (const z of satz(ziel.current[k], k)) e = ritze(g, z.p, 1e9, dunkel()); s.da = n; stell(e[0], e[1]); zeig(); };
  const los = () => {
    const s = S.current; if (s.raf || !s.fest || s.da >= ziel.current.length) return; if (reduced() || !box.current?.isConnected) { fertig(ziel.current.length); return; } const k = s.da, d = dunkel(); let vor = performance.now();
    const schreib = () => { const z = satz(ziel.current[k], k), l = z.reduce((a, q) => a + q.l, 0), v = l / Math.max(700, Math.min(2100, l * 2.7)); let i = 0, w = 0; play('sand'); vor = performance.now(); const f = (t: number) => { w += Math.min(60, t - vor) * v; vor = t; while (i < z.length && w >= z[i].l) { ritze(fg(), z[i].p, 1e9, d); w -= z[i].l; i++; } if (i >= z.length) { const e = z[z.length - 1].p; stell(...e[e.length - 1]); zeig(); s.da = k + 1; s.raf = 0; los(); return; } const g = cv.current?.getContext('2d'); if (!g) return; zeig(); g.setTransform(s.d, 0, 0, s.d, 0, 0); const e = ritze(g, z[i].p, w, d); stell(...e); zeig(e); g.setTransform(s.d, 0, 0, s.d, 0, 0); ritze(g, z[i].p, w, d); s.raf = requestAnimationFrame(f); }; s.raf = requestAnimationFrame(f); };
    if (k > 0 && k % JE === 0) { play('wisch'); const alt = s.fest, t0 = performance.now(), f = (t: number) => { const u = Math.min(1, (t - t0) / 900), g = cv.current?.getContext('2d'); if (!g || !s.bg) return; const x = (s.W + 90) * u - 40, kante = (y: number) => x + 11 * Math.sin(y * .07 + t * .004) + 6 * Math.sin(y * .17 + 2); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(alt, 0, 0); g.setTransform(s.d, 0, 0, s.d, 0, 0); g.save(); g.beginPath(); g.moveTo(-5, 0); for (let y = 0; y <= HOCH; y += 6) g.lineTo(kante(y), y); g.lineTo(-5, HOCH); g.closePath(); g.clip(); g.drawImage(s.bg, 0, 0, s.W, HOCH); const l = g.createLinearGradient(x - 90, 0, x + 14, 0); l.addColorStop(0, '#7fc8d600'); l.addColorStop(1, '#7fc8d6d0'); g.fillStyle = l; g.fillRect(0, 0, s.W + 40, HOCH); g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); for (let y = 0; y <= HOCH; y += 6) g.lineTo(kante(y), y); g.stroke(); if (u < 1) { s.raf = requestAnimationFrame(f); return; } const c = document.createElement('canvas'); c.width = s.bg.width; c.height = s.bg.height; c.getContext('2d')!.drawImage(s.bg, 0, 0); s.fest = c; schreib(); }; s.raf = requestAnimationFrame(f); }
    else schreib();
  };
  useLayoutEffect(() => { const el = box.current!, mess = () => { const W = el.clientWidth, s = S.current; if (!W || W === s.W) return; s.W = W; s.d = Math.min(2.5, devicePixelRatio || 1); cv.current!.width = Math.round(W * s.d); cv.current!.height = Math.round(HOCH * s.d); s.bg = grund(W, HOCH, s.d, dunkel()); cancelAnimationFrame(s.raf); s.raf = 0; fertig(s.da); los(); }; mess(); const o = new ResizeObserver(mess); o.observe(el); return () => { o.disconnect(); cancelAnimationFrame(S.current.raf); S.current.raf = 0; }; }, []);
  useEffect(() => { if (zeilen.length < S.current.da) fertig(zeilen.length); else los(); }, [zeilen.length]);
  return <div class="sd" ref={box} style={{ height: `${HOCH}px` }} aria-hidden="true"><canvas ref={cv} /><div class="sd-l" ref={fig}><Lotte still size={60} step={lotteStep(p)} morph={p.avatar.morph} /></div></div>;
}
