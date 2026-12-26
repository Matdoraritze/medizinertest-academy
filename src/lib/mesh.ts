/** Kleine Werkzeugkiste für Körper aus Dreiecken: Kugel, Schlauch und beliebige Formen aus einer Abstandsfunktion. */
export type V3 = [number, number, number];
export interface Geo { pos: number[]; nor: number[]; idx: number[] }

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
export const mixv = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const empty = (): Geo => ({ pos: [], nor: [], idx: [] });
export function join(list: Geo[]): Geo {
  const g = empty();
  for (const x of list) { const o = g.pos.length / 3; for (const v of x.pos) g.pos.push(v); for (const v of x.nor) g.nor.push(v); for (const i of x.idx) g.idx.push(i + o); }
  return g;
}

/** Kugel oder Ellipsoid; axis streckt entlang einer Richtung (für Elektronenpaare) */
export function ball(c: V3, r: number, n = 14, stretch?: { d: V3; k: number }): Geo {
  const g = empty(), d = stretch && norm(stretch.d), k = stretch?.k ?? 1;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n * 2; j++) {
    const a = Math.PI * i / n, b = Math.PI * j / n, u: V3 = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
    let p = mul(u, r), q = u; if (d) { const s = dot(u, d); p = add(p, mul(d, s * r * (k - 1))); q = norm(add(u, mul(d, s * (1 / k - 1)))); }
    g.pos.push(...add(c, p)); g.nor.push(...q);
  }
  const w = n * 2 + 1;
  for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) { const a = i * w + j, b = a + w; if (i) g.idx.push(a, a + 1, b); if (i < n - 1) g.idx.push(a + 1, b + 1, b); }
  return g;
}
/** Schlauch entlang eines Wegs, an beiden Enden geschlossen */
export function tube(path: V3[], r: number | ((t: number) => number), seg = 10): Geo {
  const g = empty(), n = path.length, w = (i: number) => (typeof r === 'number' ? r : r(i / (n - 1))); let u: V3 = [0, 0, 0];
  const dir = (i: number) => norm(sub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)]));
  for (let i = 0; i < n; i++) {
    const t = dir(i); if (!i) u = norm(cross(t, Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0])); else u = norm(sub(u, mul(t, dot(u, t))));
    const v = cross(t, u);
    for (let j = 0; j < seg; j++) { const a = 2 * Math.PI * j / seg, q = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))); g.pos.push(...add(path[i], mul(q, w(i)))); g.nor.push(...q); }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; g.idx.push(a, b, a + seg, b, b + seg, a + seg); }
  for (const e of [0, n - 1]) { const o = g.pos.length / 3, t = mul(dir(e), e ? 1 : -1); g.pos.push(...path[e]); g.nor.push(...t); for (let j = 0; j < seg; j++) { g.pos.push(...g.pos.slice((e * seg + j) * 3, (e * seg + j) * 3 + 3)); g.nor.push(...t); } for (let j = 0; j < seg; j++) { const a = o + 1 + j, b = o + 1 + (j + 1) % seg; if (e) g.idx.push(o, a, b); else g.idx.push(o, b, a); } }
  return g;
}

/** Dieselbe Fläche, von innen gesehen */
export const flip = (g: Geo): Geo => ({ pos: g.pos, nor: g.nor.map(v => -v), idx: g.idx.flatMap((_, i) => (i % 3 ? [] : [g.idx[i], g.idx[i + 2], g.idx[i + 1]])) });
/** Rohr mit Wand: außen Radius R, innen Radius r, an den Enden offen */
export function pipe(path: V3[], R: number, r: number, seg = 22): Geo {
  const side = (g: Geo): Geo => { const n = path.length * seg; return { pos: g.pos.slice(0, n * 3), nor: g.nor.slice(0, n * 3), idx: g.idx.slice(0, (path.length - 1) * seg * 6) }; }, a = side(tube(path, R, seg)), b = side(tube(path, r, seg)), rand = empty();
  for (const e of [0, path.length - 1]) { const o = rand.pos.length / 3, t = norm(mul(sub(path[e], path[e ? e - 1 : 1]), 1)); for (let j = 0; j < seg; j++) for (const g of [a, b]) { const i = (e * seg + j) * 3; rand.pos.push(g.pos[i], g.pos[i + 1], g.pos[i + 2]); rand.nor.push(...t); } for (let j = 0; j < seg; j++) { const p = o + j * 2, q = o + (j + 1) % seg * 2; if (e) rand.idx.push(p, q, p + 1, q, q + 1, p + 1); else rand.idx.push(p, p + 1, q, q, p + 1, q + 1); } }
  return join([a, flip(b), rand]);
}
/** Geschlossene Haut um den Ursprung: r gibt zu jeder Richtung den Punkt */
export function skin(r: (d: V3) => V3, n = 34): Geo {
  const g = ball([0, 0, 0], 1, n), w = n * 2 + 1; for (let i = 0; i < g.pos.length; i += 3) { const p = r([g.pos[i], g.pos[i + 1], g.pos[i + 2]]); g.pos[i] = p[0]; g.pos[i + 1] = p[1]; g.pos[i + 2] = p[2]; }
  const at = (i: number, j: number): V3 => { const k = (Math.max(0, Math.min(n, i)) * w + (j + n * 2) % (n * 2)) * 3; return [g.pos[k], g.pos[k + 1], g.pos[k + 2]]; };
  for (let i = 1; i < n; i++) for (let j = 0; j < w; j++) { const q = norm(cross(sub(at(i, j + 1), at(i, j - 1)), sub(at(i + 1, j), at(i - 1, j)))), k = (i * w + j) * 3; g.nor[k] = q[0]; g.nor[k + 1] = q[1]; g.nor[k + 2] = q[2]; }
  return g;
}

/* Formen aus Abstandsfunktionen: innen negativ, außen positiv */
export type Sdf = (x: number, y: number, z: number) => number;
export const sBall = (c: V3, r: number): Sdf => (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r;
export const sEgg = (c: V3, r: V3): Sdf => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = Math.hypot(a, b, d), g = Math.hypot(a / r[0], b / r[1], d / r[2]); return g < 1e-9 ? -Math.min(...r) : k * (k - 1) / g; };
/** Strecke mit Radius ra am Anfang und rb am Ende */
export const sCone = (a: V3, b: V3, ra: number, rb: number): Sdf => { const d = sub(b, a), l = dot(d, d); return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * d[0] + py * d[1] + pz * d[2]) / l)); return Math.hypot(px - d[0] * t, py - d[1] * t, pz - d[2] * t) - (ra + (rb - ra) * t); }; };
export const sPath = (p: V3[], r: number): Sdf => { const s = p.slice(1).map((b, i) => sCone(p[i], b, r, r)); return (x, y, z) => { let m = 1e9; for (const f of s) { const d = f(x, y, z); if (d < m) m = d; } return m; }; };
export const uni = (...f: Sdf[]): Sdf => (x, y, z) => { let m = 1e9; for (const g of f) { const d = g(x, y, z); if (d < m) m = d; } return m; };
/** Weich verschmolzen: k ist die Breite des Übergangs */
export const melt = (k: number, ...f: Sdf[]): Sdf => (x, y, z) => { let m = f[0](x, y, z); for (let i = 1; i < f.length; i++) { const d = f[i](x, y, z), h = Math.max(k - Math.abs(m - d), 0) / k; m = Math.min(m, d) - h * h * k / 4; } return m; };
export const minus = (a: Sdf, ...b: Sdf[]): Sdf => (x, y, z) => { let m = a(x, y, z); for (const g of b) { const d = -g(x, y, z); if (d > m) m = d; } return m; };
export const both = (...f: Sdf[]): Sdf => (x, y, z) => { let m = -1e9; for (const g of f) { const d = g(x, y, z); if (d > m) m = d; } return m; };
export const grow = (f: Sdf, k: number): Sdf => (x, y, z) => f(x, y, z) - k;
export const shell = (f: Sdf, t: number): Sdf => (x, y, z) => Math.abs(f(x, y, z) + t / 2) - t / 2;
/** Halbraum: alles, wofür n·p < d gilt */
export const half = (n: V3, d: number): Sdf => (x, y, z) => n[0] * x + n[1] * y + n[2] * z - d;

/** Oberfläche einer Abstandsfunktion als Dreiecksnetz (Surface Nets): geschlossen und glatt */
export function net(f: Sdf, lo: V3, hi: V3, h: number): Geo {
  const n = [0, 1, 2].map(i => Math.max(3, Math.ceil((hi[i] - lo[i]) / h) + 1)), [nx, ny, nz] = n, v = new Float32Array(nx * ny * nz), at = new Int32Array(nx * ny * nz).fill(-1), g = empty(), sx = nx, sy = nx * ny;
  // Erst grob abtasten: Blöcke, die weit weg von der Oberfläche liegen, brauchen keine genaue Rechnung
  const B = 5, far = h * B * .87 * 1.25;
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let L = 0; L < nx; L += B) {
    const m = f(lo[0] + (L + B / 2) * h, lo[1] + (J + B / 2) * h, lo[2] + (K + B / 2) * h), skip = Math.abs(m) > far;
    for (let k = K; k < Math.min(nz, K + B); k++) for (let j = J; j < Math.min(ny, J + B); j++) for (let l = L; l < Math.min(nx, L + B); l++) v[l + j * sx + k * sy] = !(l && j && k && l < nx - 1 && j < ny - 1 && k < nz - 1) ? 1e3 : skip ? m : f(lo[0] + l * h, lo[1] + j * h, lo[2] + k * h);
  }
  const C = [0, 1, sx, sx + 1, sy, sy + 1, sy + sx, sy + sx + 1], E: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], e = h * .5;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let l = 0; l < nx - 1; l++) {
    const i = l + j * sx + k * sy; let m = 0; for (let c = 0; c < 8; c++) if (v[i + C[c]] < 0) m |= 1 << c; if (!m || m === 255) continue;
    let x = 0, y = 0, z = 0, q = 0;
    for (const [a, b] of E) { if ((m >> a & 1) === (m >> b & 1)) continue; const va = v[i + C[a]], t = va / (va - v[i + C[b]]), w = (s: number) => (a >> s & 1) + ((b >> s & 1) - (a >> s & 1)) * t; x += w(0); y += w(1); z += w(2); q++; }
    x = lo[0] + (l + x / q) * h; y = lo[1] + (j + y / q) * h; z = lo[2] + (k + z / q) * h;
    const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), L = Math.hypot(gx, gy, gz) || 1;
    at[i] = g.pos.length / 3; g.pos.push(x, y, z); g.nor.push(gx / L, gy / L, gz / L);
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (flip) g.idx.push(a, c, b, b, c, d); else g.idx.push(a, b, c, b, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let l = 1; l < nx - 1; l++) {
    const i = l + j * sx + k * sy, s = v[i] < 0;
    if (s !== v[i + 1] < 0) quad(at[i - sx - sy], at[i - sy], at[i - sx], at[i], !s);
    if (s !== v[i + sx] < 0) quad(at[i - 1 - sy], at[i - 1], at[i - sy], at[i], !s);
    if (s !== v[i + sy] < 0) quad(at[i - 1 - sx], at[i - sx], at[i - 1], at[i], !s);
  }
  return g;
}

/** Drehkörper: Profil aus [Radius, Höhe], von der Mitte unten außen hoch und innen wieder herunter. Kanten bleiben scharf, Rundungen weich. */
export function lathe(prof: [number, number][], seg = 40): Geo {
  const g = empty(), nor = prof.slice(1).map((b, i) => { const dr = b[0] - prof[i][0], dy = b[1] - prof[i][1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l] as const; });
  const ring = (p: [number, number], n: readonly [number, number]) => { const at = g.pos.length / 3; for (let j = 0; j <= seg; j++) { const a = 2 * Math.PI * j / seg, c = Math.cos(a), s = Math.sin(a); g.pos.push(p[0] * c, p[1], p[0] * s); g.nor.push(n[0] * c, n[1], n[0] * s); } return at; };
  const weich = (a: readonly [number, number], b: readonly [number, number]) => { if (a[0] * b[0] + a[1] * b[1] < .75) return null; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l] as const; };
  nor.forEach((n, i) => {
    const u = ring(prof[i], (i ? weich(nor[i - 1], n) : null) ?? n), o = ring(prof[i + 1], (i < nor.length - 1 ? weich(n, nor[i + 1]) : null) ?? n);
    for (let j = 0; j < seg; j++) g.idx.push(u + j, o + j, u + j + 1, u + j + 1, o + j, o + j + 1);
  });
  return g;
}
