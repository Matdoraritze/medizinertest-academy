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
        const p: V3 = [r.float(-.86, .86), r.float(-.86, .86), r.float(-.86, .86)];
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
      tubes.push(spline(pts, 26).map(p => p.map(c => Math.max(-.97, Math.min(.97, c))) as V3));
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
export function drawTubes(ctx: CanvasRenderingContext2D, size: number, tubes: V3[][], map: (p: V3) => V3, c: TubeColors) {
  const s = size * .36, m = size / 2, dist = 5.2;
  const scr = (p: V3): V3 => { const [x, y, z] = map(p), f = dist / (dist - z); return [m + x * s * f, m - y * s * f, z]; };
  ctx.clearRect(0, 0, size, size);
  const corners: V3[] = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x, y, z]);
  const edges: [V3, V3][] = [];
  corners.forEach((a, i) => corners.forEach((b, j) => { if (j > i && a.filter((v, k) => v !== b[k]).length === 1) edges.push([a, b]); }));
  const line = (a: V3, b: V3, col: string, w: number) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const depth = (e: [V3, V3]) => (map(e[0])[2] + map(e[1])[2]) / 2;
  edges.filter(e => depth(e) < 0).forEach(e => line(scr(e[0]), scr(e[1]), c.frameBack, size * .006));
  const segs: { a: V3; b: V3; z: number; k: number; pre: V3; post: V3 }[] = [];
  tubes.forEach((t, k) => { const q = t.map(scr); for (let i = 0; i < q.length - 1; i++) segs.push({ a: q[i], b: q[i + 1], z: (q[i][2] + q[i + 1][2]) / 2, k, pre: q[Math.max(0, i - 1)], post: q[Math.min(q.length - 1, i + 2)] }); });
  segs.sort((p, q) => p.z - q.z);
  const w = size * .085;
  for (const g of segs) {
    const f = dist / (dist - g.z), W = w * f;
    ctx.lineCap = 'butt';
    line(g.a, g.b, c.edge, W + size * .012);
    ctx.lineCap = 'round';
    line(g.a, g.b, c.body[g.k % c.body.length], W);
    const dx = g.b[0] - g.a[0], dy = g.b[1] - g.a[1], L = Math.hypot(dx, dy) || 1;
    // Glanzlicht immer links oben
    const n: [number, number] = [-dy / L, dx / L], sgn = n[0] * -.6 + n[1] * -.8 > 0 ? 1 : -1, o = W * .2 * Math.abs(n[0] * -.6 + n[1] * -.8) * sgn;
    ctx.lineCap = 'round';
    line([g.a[0] + n[0] * o, g.a[1] + n[1] * o, 0], [g.b[0] + n[0] * o, g.b[1] + n[1] * o, 0], c.shine, W * .24);
  }
  edges.filter(e => depth(e) >= 0).forEach(e => line(scr(e[0]), scr(e[1]), c.frame, size * .008));
}
