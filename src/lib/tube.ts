import type { Diff, TubeView } from '../core/types';
import { Rng } from './rng';

export type V3 = [number, number, number];
export const VIEWS: TubeView[] = ['rechts', 'links', 'oben', 'unten', 'hinten'];
/** Bildschirm-x, Bildschirm-y (nach oben), Tiefe (größer = näher) */
export const project: Record<TubeView, (p: V3) => V3> = {
  vorne: ([x, y, z]) => [x, y, z],
  rechts: ([x, y, z]) => [-z, y, x],
  links: ([x, y, z]) => [z, y, -x],
  oben: ([x, y, z]) => [x, -z, y],
  unten: ([x, y, z]) => [x, z, -y],
  hinten: ([x, y, z]) => [-x, y, -z],
};

function spline(ctrl: V3[], per: number): V3[] {
  const out: V3[] = [], g = (i: number) => ctrl[Math.max(0, Math.min(ctrl.length - 1, i))];
  for (let i = 0; i < ctrl.length - 1; i++) for (let k = 0; k < per; k++) {
    const t = k / per, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    out.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as V3);
  }
  out.push(ctrl[ctrl.length - 1]);
  return out;
}

/** Silhouette in einem groben Raster – damit prüfen wir, dass jede Ansicht eindeutig ist. */
function mask(tubes: V3[][], v: TubeView): Set<number> {
  const s = new Set<number>(), N = 14;
  for (const t of tubes) for (const p of t) {
    const [x, y] = project[v](p), cx = Math.floor((x + 1.15) / 2.3 * N), cy = Math.floor((y + 1.15) / 2.3 * N);
    s.add(cy * N + cx);
  }
  return s;
}
export function differ(tubes: V3[][], a: TubeView, b: TubeView): number {
  const A = mask(tubes, a), B = mask(tubes, b); let both = 0;
  A.forEach(k => { if (B.has(k)) both++; });
  return 1 - both / (A.size + B.size - both);
}

const cache = new Map<string, V3[][]>();
export function makeTubes(seed: number, level: Diff): V3[][] {
  const key = `${seed}/${level}`, hit = cache.get(key);
  if (hit) return hit;
  let best: V3[][] = [], score = -1;
  for (let tries = 0; tries < 30 && score < .62; tries++) {
    const r = new Rng(seed * 13 + tries * 104729 + level), n = level === 3 ? 2 : 1, tubes: V3[][] = [];
    for (let k = 0; k < n; k++) {
      const len = level === 1 ? 5 : level === 2 ? 7 : 5, pts: V3[] = [];
      let guard = 0;
      while (pts.length < len && guard++ < 400) {
        const p: V3 = [r.float(-.8, .8), r.float(-.8, .8), r.float(-.8, .8)];
        const last = pts[pts.length - 1];
        if (last) {
          const d = Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]);
          if (d < .7 || d > 1.75) continue;
          const pre = pts[pts.length - 2];
          if (pre) {
            // keine Spitzkehren: Richtungswechsel höchstens etwa 125 Grad
            const u = [0, 1, 2].map(i => last[i] - pre[i]), w = [0, 1, 2].map(i => p[i] - last[i]);
            const dot = u.reduce((s, a, i) => s + a * w[i], 0) / (Math.hypot(...u) * Math.hypot(...w));
            if (dot < -.55) continue;
          }
          if (pts.slice(0, -1).some(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < .5)) continue;
        }
        pts.push(p);
      }
      tubes.push(spline(pts, 26).map(p => p.map(c => Math.max(-.87, Math.min(.87, c))) as V3));
    }
    const all: TubeView[] = ['vorne', ...VIEWS]; let min = 1;
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) min = Math.min(min, differ(tubes, all[i], all[j]));
    if (min > score) { score = min; best = tubes; }
  }
  cache.set(key, best);
  if (cache.size > 60) cache.delete(cache.keys().next().value!);
  return best;
}

export interface TubeColors { body: string[]; edge: string; shine: string; frame: string; frameBack: string }
/** Zeichnet Würfel und Schlauch. rot: beliebige Drehung für die Demo, sonst feste Ansicht. */
export function drawTubes(ctx: CanvasRenderingContext2D, size: number, tubes: V3[][], map: (p: V3) => V3, c: TubeColors, zoom = .36) {
  const s = size * zoom, m = size / 2, dist = 5.2;
  const scr = (p: V3): V3 => { const [x, y, z] = map(p), f = dist / (dist - z); return [m + x * s * f, m - y * s * f, z]; };
  ctx.clearRect(0, 0, size, size);
  const corners: V3[] = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x, y, z]);
  const edges: [V3, V3][] = [];
  corners.forEach((a, i) => corners.forEach((b, j) => { if (j > i && a.filter((v, k) => v !== b[k]).length === 1) edges.push([a, b]); }));
  const line = (pts: V3[], col: string, w: number, cap: CanvasLineCap) => { ctx.lineCap = cap; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
  const dot = (p: V3, r: number, col: string) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); };
  ctx.lineJoin = 'round';
  const depth = (e: [V3, V3]) => (map(e[0])[2] + map(e[1])[2]) / 2, w = s * .236, rim = Math.max(1, size * .007);
  edges.filter(e => depth(e) < 0).forEach(e => line([scr(e[0]), scr(e[1])], c.frameBack, size * .006, 'round'));
  const segs: { k: number; i: number; z: number }[] = [], Q = tubes.map(t => t.map(scr));
  // Glanzlicht: Linie parallel zur Achse, immer zur Lichtquelle links oben versetzt
  const G = Q.map(q => q.map((p, i) => { const a = q[Math.max(0, i - 2)], b = q[Math.min(q.length - 1, i + 2)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, d = (-dy / L) * -.6 + (dx / L) * -.8, o = w * dist / (dist - p[2]) * .24 * d; return [p[0] - dy / L * o, p[1] + dx / L * o, p[2]] as V3; }));
  Q.forEach((q, k) => { for (let i = 0; i < q.length - 1; i++) segs.push({ k, i, z: (q[i][2] + q[i + 1][2]) / 2 }); });
  segs.sort((p, q) => p.z - q.z);
  // Von hinten nach vorn: erst der dunkle Rand, dann der Körper samt Nachbarstücken – so bleibt die Kontur durchgehend.
  for (const { k, i, z } of segs) {
    const q = Q[k], n = q.length - 1, W = w * dist / (dist - z), need = W / 2 + rim * 2; let lo = i, hi = i + 1, d = 0;
    while (lo > 0 && d < need) { d += Math.hypot(q[lo][0] - q[lo - 1][0], q[lo][1] - q[lo - 1][1]); lo--; }
    d = 0; while (hi < n && d < need) { d += Math.hypot(q[hi][0] - q[hi + 1][0], q[hi][1] - q[hi + 1][1]); hi++; }
    const col = c.body[k % c.body.length], span = q.slice(lo, hi + 1);
    line([q[i], q[i + 1]], c.edge, W + rim * 2, 'round');
    line(span, col, W, 'butt');
    if (lo === 0) dot(q[0], W / 2, col);
    if (hi === n) dot(q[n], W / 2, col);
    line(G[k].slice(lo, hi + 1), c.shine, W * .2, 'butt');
  }
  edges.filter(e => depth(e) >= 0).forEach(e => line([scr(e[0]), scr(e[1])], c.frame, size * .008, 'round'));
}
