import { Rng } from './rng';

type P = [number, number];
export interface Blob { cells: P[][]; labels: P[]; outline: P[] }

function clip(poly: P[], ax: number, ay: number, bx: number, by: number): P[] {
  // behält den Teil, der näher an a als an b liegt
  const mx = (ax + bx) / 2, my = (ay + by) / 2, nx = bx - ax, ny = by - ay;
  const side = (p: P) => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], a = side(p), b = side(q);
    if (a <= 0) out.push(p);
    if (a * b < 0) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}
export function area(poly: P[]): number {
  let s = 0;
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; s += p[0] * q[1] - q[0] * p[1]; }
  return s / 2;
}
function centroid(poly: P[]): P {
  let x = 0, y = 0, s = 0;
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], c = p[0] * q[1] - q[0] * p[1]; s += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }
  return s ? [x / (3 * s), y / (3 * s)] : poly[0];
}
/** Punkt mit dem größten Abstand zum Rand – dort sitzt der Buchstabe */
function core(poly: P[]): P {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const m = centroid(poly); let best: P = m, top = -1;
  for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) {
    const x = x0 + (x1 - x0) * i / 14, y = y0 + (y1 - y0) * j / 14; let inside = false, d = 1e9;
    for (let k = 0, l = poly.length - 1; k < poly.length; l = k++) { const a = poly[k], b = poly[l]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; d = Math.min(d, Math.hypot(a[0] - x, a[1] - y)); }
    const q = d - Math.hypot(x - m[0], y - m[1]) * .15; if (inside && q > top) { top = q; best = [x, y]; }
  }
  return best;
}
function subdivide(poly: P[], step: number): P[] {
  const out: P[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(d / step));
    for (let k = 0; k < n; k++) out.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]);
  });
  return out;
}

/** Unregelmäßige Figur mit fünf Flächen, Koordinaten etwa im Bereich −50…50. */
export function makeBlob(seed: number): Blob {
  for (let tries = 0; tries < 40; tries++) {
    const r = new Rng(seed * 31 + tries * 7919 + 5);
    const h = [2, 3, 4, 5].map(k => ({ k, a: r.float(.05, .19) / Math.sqrt(k / 2), f: r.float(0, 6.28) }));
    const sx = r.float(.82, 1.12), sy = 1.9 - sx - r.float(0, .1);
    const outline: P[] = Array.from({ length: 96 }, (_, i) => {
      const t = i / 96 * Math.PI * 2, R = 36 * (1 + h.reduce((s, c) => s + c.a * Math.cos(c.k * t + c.f), 0));
      return [R * Math.cos(t) * sx, R * Math.sin(t) * sy];
    });
    let sites: P[] = Array.from({ length: 5 }, (_, i) => { const t = (i + r.float(-.3, .3)) / 5 * 6.283 + h[0].f, R = i === 0 && r.chance(.6) ? r.float(0, 8) : r.float(12, 26); return [R * Math.cos(t), R * Math.sin(t)]; });
    const cut = () => sites.map((s, i) => sites.reduce((p, o, j) => (i === j || !p.length ? p : clip(p, s[0], s[1], o[0], o[1])), outline as P[]));
    let cells = cut();
    if (cells.some(c => c.length < 3)) continue;
    sites = cells.map((c, i) => { const m = centroid(c); return [sites[i][0] * .5 + m[0] * .5, sites[i][1] * .5 + m[1] * .5]; });
    cells = cut();
    const total = Math.abs(area(outline)), parts = cells.map(c => Math.abs(area(c)) / total);
    if (cells.some(c => c.length < 3) || Math.min(...parts) < .1 || Math.max(...parts) > .36) continue;
    // weiche Verzerrung lässt die geraden Grenzen organisch wirken
    const w = Array.from({ length: 4 }, () => [r.float(-.09, .09), r.float(-.09, .09), r.float(0, 6.28), r.float(1.6, 3.4)]);
    const warp = ([x, y]: P): P => {
      let dx = 0, dy = 0;
      w.forEach(([a, b, f, m], i) => { const s = Math.sin(a * x + b * y + f) * m; if (i % 2) dx += s; else dy += s; });
      return [+(x + dx).toFixed(2), +(y + dy).toFixed(2)];
    };
    const wc = cells.map(c => subdivide(c, 2.2).map(warp));
    return { cells: wc, labels: wc.map(core), outline: subdivide(outline, 2.2).map(warp) };
  }
  return makeBlob(seed + 100003);
}
/** Nummer der schwarzen Fläche (0–4) */
export const blobFill = (seed: number) => new Rng(seed * 17 + 3).int(0, 4);
export const polyPath = (p: P[]) => 'M' + p.map(q => q.join(' ')).join('L') + 'Z';
