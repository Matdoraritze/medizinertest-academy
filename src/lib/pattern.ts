import type { Diff } from '../core/types';
import { Rng } from './rng';

/** Bildelement in Weltkoordinaten (0–100). Töne: 0 = hell … 4 = dunkel */
export interface El { s: 'cell' | 'rod' | 'tri' | 'star' | 'ring' | 'leaf' | 'line'; x: number; y: number; r: number; a: number; tone: number; tone2: number; q: number }
export interface Scene { kind: number; back: number; els: El[] }
export const KINDS = 6;
export const CROP = 27;

const cache = new Map<string, Scene>();
export function makeScene(seed: number, kind: number, level: Diff): Scene {
  const key = `${seed}/${kind}/${level}`, hit = cache.get(key);
  if (hit) return hit;
  const r = new Rng(seed * 101 + kind);
  const size = level === 1 ? 1 : level === 2 ? .86 : .74;
  const els: El[] = [];
  const spec: { s: El['s']; r: [number, number]; gap: number; n: number }[] = [
    [{ s: 'cell' as const, r: [3.4, 6] as [number, number], gap: .5, n: 260 }, { s: 'ring' as const, r: [1, 1.7] as [number, number], gap: .3, n: 200 }],
    [{ s: 'rod' as const, r: [3.2, 5] as [number, number], gap: -.6, n: 420 }, { s: 'ring' as const, r: [.9, 1.4] as [number, number], gap: .3, n: 120 }],
    [{ s: 'line' as const, r: [6, 10] as [number, number], gap: -3.4, n: 260 }, { s: 'cell' as const, r: [1.8, 2.8] as [number, number], gap: .4, n: 160 }],
    [{ s: 'tri' as const, r: [3, 5.4] as [number, number], gap: -.3, n: 420 }],
    [{ s: 'star' as const, r: [3.4, 5.4] as [number, number], gap: 0, n: 260 }, { s: 'ring' as const, r: [1.1, 1.8] as [number, number], gap: .2, n: 220 }],
    [{ s: 'leaf' as const, r: [3.6, 6] as [number, number], gap: -.8, n: 420 }, { s: 'ring' as const, r: [.9, 1.3] as [number, number], gap: .3, n: 120 }],
  ][kind];
  // leichte Strömung: benachbarte Elemente haben ähnliche Ausrichtung – das macht Fehler schwerer zu sehen
  const f = [r.float(.02, .06), r.float(.02, .06), r.float(0, 6)];
  const B = 20, cell = new Map<number, El[]>();
  const put = (e: El) => { els.push(e); const k = Math.floor((e.x + 12) / B) * 64 + Math.floor((e.y + 12) / B); (cell.get(k) ?? cell.set(k, []).get(k)!).push(e); };
  for (const g of spec) { let count = 0; for (let i = 0; i < g.n * 6 && count < g.n; i++) {
    const R = r.float(...g.r) * size, x = r.float(-4, 104), y = r.float(-4, 104);
    const cx = Math.floor((x + 12) / B), cy = Math.floor((y + 12) / B);
    let free = true;
    for (let i2 = -1; i2 <= 1 && free; i2++) for (let j = -1; j <= 1 && free; j++) for (const e of cell.get((cx + i2) * 64 + cy + j) ?? []) { const dx = e.x - x, dy = e.y - y, m = e.r + R + g.gap; if (dx * dx + dy * dy < m * m) { free = false; break; } }
    if (!free) continue;
    count++;
    put({ s: g.s, x, y, r: R, a: Math.sin(x * f[0] + f[2]) * 1.6 + Math.cos(y * f[1]) * 1.6 + r.float(-.5, .5), tone: r.int(0, 4), tone2: 0, q: r.int(0, 3) });
  } }
  els.forEach(e => { e.tone2 = (e.tone + 2 + (e.q % 2)) % 5; });
  const sc = { kind, back: r.pick([1, 2]), els };
  cache.set(key, sc);
  if (cache.size > 24) cache.delete(cache.keys().next().value!);
  return sc;
}

export interface Change { what: string; x: number; y: number }
/** Verändert genau ein gut sichtbares Element im Ausschnitt. */
export function alter(sc: Scene, crop: { x: number; y: number }, err: number, level: Diff): { scene: Scene; change: Change } {
  const r = new Rng(err * 71 + 9), c = CROP, pad = level === 1 ? 6 : 4.5;
  const inside = sc.els.map((e, i) => ({ e, i })).filter(({ e }) => e.x > crop.x + pad && e.x < crop.x + c - pad && e.y > crop.y + pad && e.y < crop.y + c - pad);
  const big = inside.filter(({ e }) => e.r > (level === 3 ? 1 : 2.2) * (level === 1 ? 1 : .8));
  const mid = c / 2, near = sc.els.map((e, i) => ({ e, i })).sort((p, q) => Math.hypot(p.e.x - crop.x - mid, p.e.y - crop.y - mid) - Math.hypot(q.e.x - crop.x - mid, q.e.y - crop.y - mid)).slice(0, 2);
  const { e, i } = r.pick(big.length ? big : inside.length ? inside : near);
  const els = sc.els.slice(), n: El = { ...e };
  const kinds = level === 1 ? ['weg', 'ton'] : level === 2 ? ['ton', 'weg', 'dreh', 'groesse'] : ['ton', 'dreh', 'groesse', 'schieb'];
  let what = r.pick(kinds);
  if (what === 'dreh' && (e.s === 'cell' || e.s === 'ring')) what = 'ton';
  if (what === 'weg') els.splice(i, 1);
  else {
    if (what === 'ton') { n.tone = (e.tone + (level === 3 ? 2 : r.pick([2, 3]))) % 5; n.tone2 = (n.tone + 2) % 5; }
    if (what === 'dreh') n.a += r.pick([-1, 1]) * (level === 3 ? .75 : 1.2);
    if (what === 'groesse') n.r *= e.r > 3 ? .58 : 1.7;
    if (what === 'schieb') { const t = r.float(0, 6.28), d = Math.max(2, e.r * .7); n.x += Math.cos(t) * d; n.y += Math.sin(t) * d; }
    els[i] = n;
  }
  const names: Record<string, string> = { weg: 'Ein Element fehlt.', ton: 'Ein Element hat einen anderen Farbton.', dreh: 'Ein Element ist gedreht.', groesse: 'Ein Element hat eine andere Größe.', schieb: 'Ein Element ist verschoben.' };
  return { scene: { ...sc, els }, change: { what: names[what], x: e.x, y: e.y } };
}

const PAL = [
  ['#f4e9ea', '#e2b9c1', '#c67f92', '#8f4460', '#4d1f3a'],
  ['#eef2e6', '#c4d6a8', '#8fb277', '#4e7a56', '#214136'],
  ['#f3efe4', '#dccba4', '#b89a68', '#7c6242', '#3d2f24'],
  ['#e9f0f4', '#b4cfdd', '#77a4bf', '#3f6f92', '#1c3851'],
  ['#f1ecf5', '#cfbfe0', '#a18cc2', '#66508f', '#31234f'],
  ['#e8f3ef', '#aed8ca', '#6bb0a0', '#317a70', '#123f3d'],
];
export function drawScene(ctx: CanvasRenderingContext2D, px: number, sc: Scene, view: { x: number; y: number; w: number }) {
  const p = PAL[sc.kind], k = px / view.w;
  ctx.save();
  ctx.fillStyle = p[sc.back]; ctx.fillRect(0, 0, px, px);
  ctx.scale(k, k); ctx.translate(-view.x, -view.y);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const e of sc.els) {
    if (e.x + e.r * 1.6 < view.x || e.x - e.r * 1.6 > view.x + view.w || e.y + e.r * 1.6 < view.y || e.y - e.r * 1.6 > view.y + view.w) continue;
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.a);
    ctx.fillStyle = p[e.tone]; ctx.strokeStyle = p[4]; ctx.lineWidth = .32;
    const R = e.r; ctx.beginPath();
    if (e.s === 'cell') {
      ctx.ellipse(0, 0, R, R * .86, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(R * .22, R * .1 * (e.q - 1.5), R * .4, R * .34, 0, 0, 7); ctx.fillStyle = p[e.tone2]; ctx.fill();
      if (e.q % 2) { ctx.beginPath(); ctx.arc(-R * .45, R * .25, R * .13, 0, 7); ctx.fill(); }
    } else if (e.s === 'ring') {
      ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.lineWidth = R * .34; ctx.strokeStyle = p[e.tone2]; ctx.stroke();
    } else if (e.s === 'rod') {
      ctx.roundRect(-R, -R * .42, R * 2, R * .84, R * .42); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p[e.tone2];
      if (e.q < 2) { ctx.beginPath(); ctx.roundRect(-R * .6, -R * .16, R * .7, R * .32, R * .16); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(R * .5, 0, R * .2, 0, 7); ctx.fill(); }
    } else if (e.s === 'tri') {
      ctx.moveTo(R, 0); ctx.lineTo(-R * .6, R * .8); ctx.lineTo(-R * .6, -R * .8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(R, 0); ctx.lineTo(-R * .6, R * .8 * (e.q < 2 ? 0 : 1)); ctx.lineTo(-R * .6, -R * .8); ctx.closePath(); ctx.fillStyle = p[e.tone2]; if (e.q < 3) ctx.fill();
    } else if (e.s === 'star') {
      const n = 5 + e.q % 2; for (let i = 0; i < n * 2; i++) { const t = i / n * Math.PI, q = i % 2 ? R * .52 : R; ctx.lineTo(q * Math.cos(t), q * Math.sin(t)); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R * .26, 0, 7); ctx.fillStyle = p[e.tone2]; ctx.fill();
    } else if (e.s === 'leaf') {
      ctx.moveTo(-R, 0); ctx.quadraticCurveTo(0, -R * .95, R, 0); ctx.quadraticCurveTo(0, R * .95, -R, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R * .6, 0); if (e.q > 1) { ctx.moveTo(-R * .2, 0); ctx.lineTo(R * .2, -R * .3); ctx.moveTo(-R * .2, 0); ctx.lineTo(R * .2, R * .3); }
      ctx.strokeStyle = p[e.tone2]; ctx.lineWidth = .5; ctx.stroke();
    } else {
      ctx.moveTo(-R, 0); ctx.bezierCurveTo(-R * .4, -R * .5, R * .3, R * .5, R, -R * .1); ctx.lineWidth = 1.7; ctx.strokeStyle = p[4]; ctx.stroke();
      ctx.lineWidth = 1.1; ctx.strokeStyle = p[e.tone]; ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
