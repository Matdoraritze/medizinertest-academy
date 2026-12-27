import type { Body } from '../lib/gl3d';
import { add, ball, both, cross, dot, flip, grow, half, join, len, melt, minus, mixv, mul, net, norm, pipe, sBall, sCone, sEgg, shell, skin, sPath, sub, tube, uni, type Geo, type Sdf, type V3 } from '../lib/mesh';
import { Rng } from '../lib/rng';
import type { ModellId } from './modelle';
import { auge, blaeschen, lunge, nephron, niere, ohr } from './modell-organe';

/** Die Formen der 3D-Modelle. Moleküle folgen echten Winkeln und Abständen (in Ångström), Zelle und Herz sind Schemata mit richtiger Lage. */
export interface Marke { at: V3; t: string; part?: string }
export interface Form { bodies: Body[]; size: number; marks: Marke[]; /** Startblick: [um x, um y] */ look: [number, number]; plane?: { n: V3; zu: number; auf: number; /** Vergrößerung im offenen Zustand */ nah?: number }; /** Blick und Abstand, wenn die Teile auseinander schweben */ weit?: { look: [number, number]; fern: number } }
export interface Atom { e: 'C' | 'H' | 'O' | 'N'; at: V3; part: string }
export interface Bond { a: number; b: number; k: 1 | 2 }
export interface Mol { atoms: Atom[]; bonds: Bond[]; pairs?: { from: V3; dir: V3 }[]; pi?: V3[]; /** Winkel zwischen zwei Nachbarn von c */ winkel?: { c: number; a: number; b: number; t: string }; look: [number, number] }

export const FARBE = { C: '#4d5d69', H: '#eef2f3', O: '#e0474d', N: '#3f74e0' } as const;
const RAD = { C: .36, H: .24, O: .34, N: .35 }, VDW = { C: 1.7, H: 1.15, O: 1.52, N: 1.55 };
const LANG: Record<string, number> = { CH: 1.09, HN: 1.01, HO: .96, CO: 1.43, CN: 1.47, CC: 1.53 };
const rad = (g: number) => g * Math.PI / 180;
const spin = (v: V3, ax: V3, a: number): V3 => add(add(mul(v, Math.cos(a)), mul(cross(ax, v), Math.sin(a))), mul(ax, dot(ax, v) * (1 - Math.cos(a))));
/** Die übrigen drei Ecken eines Tetraeders, wenn eine Richtung vergeben ist */
export const rest3 = (d: V3, twist = 0): [V3, V3, V3] => { const a = norm(d), s = norm(cross(a, Math.abs(a[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), f = norm(add(mul(a, -1 / 3), mul(s, Math.sqrt(8) / 3))); return [0, 120, 240].map(k => spin(f, a, rad(k + twist))) as [V3, V3, V3]; };

function builder() {
  const atoms: Atom[] = [], bonds: Bond[] = [];
  const put = (e: Atom['e'], at: V3, part: string) => atoms.push({ e, at, part }) - 1;
  const grow1 = (from: number, dir: V3, e: Atom['e'], part: string, k: 1 | 2 = 1, l?: number) => { const n = put(e, add(atoms[from].at, mul(norm(dir), l ?? LANG[[atoms[from].e, e].sort().join('')])), part); bonds.push({ a: from, b: n, k }); return n; };
  /** Hängt H-Atome an alle freien Tetraederecken */
  const fillH = (c: number, away: V3, n: number, part: string, twist = 0) => rest3(away, twist).slice(0, n).map(d => grow1(c, d, 'H', part));
  return { atoms, bonds, put, grow1, fillH };
}

/** Drehung, bei der die Methylgruppe hinten liegt und die Aminogruppe wie in der Fischer-Projektion links (L) oder rechts (D) steht */
const blick = (atoms: Atom[], l: boolean) => { const c = atoms.find(a => a.part === 'ca')!.at, m = sub(atoms.find(a => a.part === 'me' && a.e === 'C')!.at, c); return Math.PI - Math.atan2(m[0], m[2]) + (l ? -.45 : .45); };
export function molekuel(id: string): Mol {
  const { atoms, bonds, put, grow1, fillH } = builder(), O: V3 = [0, 0, 0];
  const v2 = (w: number): [V3, V3] => { const a = rad(w / 2); return [[Math.sin(a), -Math.cos(a), 0], [-Math.sin(a), -Math.cos(a), 0]]; };
  if (id === 'ch4') { const c = put('C', O, 'C'), up: V3 = [0, 1, 0]; const h = [up, ...rest3(up, 20)].map(d => grow1(c, d, 'H', 'H')); return { atoms, bonds, winkel: { c, a: h[0], b: h[2], t: '109,5°' }, look: [.12, -.3] }; }
  if (id === 'nh3') {
    // Neigung zur Achse so, dass zwei N–H-Bindungen genau 107° einschließen
    const s = Math.sin(rad(107) / 2) * 2 / Math.sqrt(3), y = -Math.sqrt(1 - s * s), n = put('N', O, 'N'), h = [20, 140, 260].map(k => grow1(n, [s * Math.cos(rad(k)), y, s * Math.sin(rad(k))], 'H', 'H'));
    return { atoms, bonds, pairs: [{ from: O, dir: [0, 1, 0] }], winkel: { c: n, a: h[0], b: h[1], t: '107°' }, look: [.1, -.1] };
  }
  if (id === 'h2o') { const o = put('O', O, 'O'), h = v2(104.5).map(d => grow1(o, d, 'H', 'H')), a = rad(115) / 2; return { atoms, bonds, pairs: [1, -1].map(k => ({ from: O, dir: [0, Math.cos(a), k * Math.sin(a)] as V3 })), winkel: { c: o, a: h[0], b: h[1], t: '104,5°' }, look: [.18, -.55] }; }
  if (id === 'co2') { const c = put('C', O, 'C'), h = [1, -1].map(k => grow1(c, [k, 0, 0], 'O', 'O', 2, 1.16)); return { atoms, bonds, winkel: { c, a: h[0], b: h[1], t: '180°' }, look: [.3, -.35] }; }
  if (id === 'c2h4') {
    const a = put('C', [-.665, 0, 0], 'C'), b = grow1(a, [1, 0, 0], 'C', 'C', 2, 1.33), w = rad(180 - 121.5); let h0 = 0;
    for (const [c, k] of [[a, -1], [b, 1]] as const) for (const s of [1, -1]) { const h = grow1(c, [k * Math.cos(w), 0, s * Math.sin(w)], 'H', 'H'); if (c === b && s === 1) h0 = h; }
    return { atoms, bonds, pi: [[0, .72, 0], [0, -.72, 0]], winkel: { c: b, a, b: h0, t: '121,5°' }, look: [.5, -.45] };
  }
  if (id === 'l-ala' || id === 'd-ala') {
    const c = put('C', O, 'ca'), up: V3 = [0, 1, 0], [p, q, r] = rest3(up, 90), n = grow1(c, p, 'N', 'n'), k = grow1(c, up, 'C', 'cooh', 1, 1.52), m = grow1(c, q, 'C', 'me'); grow1(c, r, 'H', 'h');
    for (const d of rest3(mul(p, -1), 60).slice(0, 2)) grow1(n, d, 'H', 'n');
    // Carboxygruppe: flach, rund 120° zwischen den drei Nachbarn
    const flat = norm(sub(p, mul(up, dot(p, up)))), o1 = grow1(k, add(mul(up, .5), mul(flat, Math.sqrt(.75))), 'O', 'cooh', 2, 1.21), o2 = grow1(k, add(mul(up, .5), mul(flat, -Math.sqrt(.75))), 'O', 'cooh', 1, 1.34); grow1(o2, add(mul(up, .94), mul(flat, .34)), 'H', 'cooh'); void o1;
    fillH(m, mul(q, -1), 3, 'me', 60);
    if (id === 'l-ala') for (const a of atoms) a.at = [-a.at[0], a.at[1], a.at[2]];
    const mid = mul(atoms.reduce((s, a) => add(s, a.at), O), 1 / atoms.length); for (const a of atoms) a.at = sub(a.at, mid);
    return { atoms, bonds, look: [.2, blick(atoms, id === 'l-ala')] };
  }
  // Glucose im Sessel: Ringatome liegen abwechselnd tief und hoch, C1 rechts, von oben gesehen im Uhrzeigersinn
  const R = 1.42, dirR = (i: number): V3 => [Math.cos(rad(i * 60)), 0, Math.sin(rad(i * 60))], hi = (i: number) => (i % 2 ? 1 : -1), eq = (i: number): V3 => norm(add(mul(dirR(i), Math.sqrt(8) / 3), [0, -hi(i) / 3, 0])), ax = (i: number): V3 => [0, hi(i), 0], beta = id === 'glc-b';
  const ring = [0, 1, 2, 3, 4, 5].map(i => put(i === 5 ? 'O' : 'C', add(mul(dirR(i), R), [0, hi(i) * .25, 0]), i === 5 ? 'o' : i ? 'ring' : 'c1')); ring.forEach((a, i) => bonds.push({ a, b: ring[(i + 1) % 6], k: 1 }));
  const oh = (c: number, d: V3, part: string, tw: number) => { const o = grow1(c, d, 'O', part); grow1(o, rest3(mul(d, -1), tw)[0], 'H', part); };
  oh(ring[0], beta ? eq(0) : ax(0), 'oh1', 70); grow1(ring[0], beta ? ax(0) : eq(0), 'H', 'c1');
  for (const i of [1, 2, 3]) { oh(ring[i], eq(i), 'oh', 40 * i); grow1(ring[i], ax(i), 'H', 'ring'); }
  const c6 = grow1(ring[4], eq(4), 'C', 'c6'), free = rest3(mul(eq(4), -1), 50); grow1(ring[4], ax(4), 'H', 'ring'); oh(c6, free[0], 'c6', 30); grow1(c6, free[1], 'H', 'c6'); grow1(c6, free[2], 'H', 'c6');
  return { atoms, bonds, look: [.42, -.12] };
}

function molForm(m: Mol, raum: boolean): Form {
  const bodies: Body[] = [], marks: Marke[] = [], by = new Map<string, Geo[]>(), put = (part: string, color: string, g: Geo) => { const k = `${part}|${color}`; by.set(k, [...by.get(k) ?? [], g]); };
  for (const a of m.atoms) put(a.part, FARBE[a.e], ball(a.at, raum ? VDW[a.e] : RAD[a.e], raum ? 18 : 14));
  if (!raum) for (const b of m.bonds) {
    const A = m.atoms[b.a], B = m.atoms[b.b], mid = mixv(A.at, B.at, .5), d = norm(sub(B.at, A.at)), side = norm(cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), up = m.pi ? cross(side, d) : side;
    for (const s of b.k === 2 ? [-.15, .15] : [0]) { const o = mul(up, s), r = b.k === 2 ? .075 : .1; put(A.part, FARBE[A.e], tube([add(A.at, o), add(mid, o)], r)); put(B.part, FARBE[B.e], tube([add(mid, o), add(B.at, o)], r)); }
  }
  for (const [k, g] of by) { const [part, color] = k.split('|'); bodies.push({ part, color, geo: join(g) }); }
  if (!raum) {
    for (const p of m.pairs ?? []) { const c = add(p.from, mul(p.dir, .82)); bodies.push({ part: 'ep', color: '#c08a1e', alpha: .5, geo: ball(c, .34, 16, { d: p.dir, k: 1.7 }) }, { part: 'ep', color: '#7a4e00', geo: join([1, -1].map(s => ball(add(add(p.from, mul(p.dir, .95)), mul(norm(cross(p.dir, [1, 0, .01])), s * .14)), .07, 8))) }); }
    for (const p of m.pi ?? []) bodies.push({ part: 'pi', color: '#7a5bd6', alpha: .5, geo: ball(p, .36, 16, { d: [1, 0, 0], k: 2.3 }) });
    if (m.winkel) {
      const { c, a, b, t } = m.winkel, o = m.atoms[c].at, u = norm(sub(m.atoms[a].at, o)), v = norm(sub(m.atoms[b].at, o)), w = Math.acos(Math.max(-1, Math.min(1, dot(u, v)))), n = w > 3.1 ? [0, 0, 1] as V3 : norm(cross(u, v)), r = .72, path = Array.from({ length: 21 }, (_, i) => add(o, mul(spin(u, n, w * (.13 + .74 * i / 20)), r)));
      bodies.push({ part: '', color: '#c92f57', geo: tube(path, .03, 6) }); marks.push({ at: add(o, mul(spin(u, n, w / 2), r + .42)), t });
    }
  }
  const size = Math.max(...m.atoms.map(a => len(a.at) + (raum ? VDW : RAD)[a.e]), ...(raum ? [] : (m.pairs ?? []).map(() => 1.42)), ...(raum || !m.pi ? [] : [1.1]));
  return { bodies, marks, size, look: m.look };
}

/* DNA: rechtsgängig, zehn Paare je Windung. Strang 2 ist gegen Strang 1 um 145° versetzt, dadurch entstehen zwei ungleich breite Furchen. */
export const HELIX = { je: 10, hub: .34, versatz: 145, r: 1, folge: 'GATTACAGCTGCATC' };
export const strang = (i: number, k: 0 | 1, r = HELIX.r): V3 => { const t = rad(i * 360 / HELIX.je + (k ? HELIX.versatz : 0)), n = HELIX.folge.length - 1; return [r * Math.cos(t), (i - n / 2) * HELIX.hub, -r * Math.sin(t)]; };
function dna(): Form {
  const n = HELIX.folge.length, bodies: Body[] = [], line = (k: 0 | 1, r = HELIX.r) => Array.from({ length: (n - 1) * 6 + 13 }, (_, i) => strang(i / 6 - 1, k, r)), tip = (p: V3[]) => tube([p[1], p[0]], t => .24 * (1 - t) + .001, 14);
  const a = line(0), b = line(1), ahead = (p: V3[], up: boolean) => { const e = up ? p.at(-1)! : p[0], q = up ? p.at(-2)! : p[1], d = norm(sub(e, q)); return tip([add(e, mul(d, .5)), e]); };
  const perl = (k: 0 | 1) => Array.from({ length: n }, (_, i) => ball(strang(i, k), .17, 9));
  bodies.push({ part: 's1', color: '#2f6fd0', geo: join([tube(a, .1, 10), ahead(a, true), ...perl(0)]) }, { part: 's2', color: '#c92f57', geo: join([tube(b, .1, 10), ahead(b, false), ...perl(1)]) });
  const FB: Record<string, string> = { A: '#e08a2c', T: '#f0c04a', G: '#1f8f78', C: '#79c7a6' }, rods: Record<string, Geo[]> = {}, hb: Geo[] = [];
  [...HELIX.folge].forEach((c, i) => {
    const d = ({ A: 'T', T: 'A', G: 'C', C: 'G' } as Record<string, string>)[c], p = strang(i, 0), q = strang(i, 1), l = len(sub(q, p)), u = norm(sub(q, p)), pur = 'AG'.includes(c), x = (pur ? .56 : .36) * l, y = x + .1 * l, side = norm(cross(u, [0, 1, 0]));
    (rods[c] ??= []).push(tube([p, add(p, mul(u, x))], .1, 8)); (rods[d] ??= []).push(tube([add(p, mul(u, y)), q], .1, 8));
    for (const s of 'GC'.includes(c) ? [-.13, 0, .13] : [-.08, .08]) hb.push(tube([add(add(p, mul(u, x - .02)), mul(side, s)), add(add(p, mul(u, y + .02)), mul(side, s))], .026, 6));
  });
  for (const [c, g] of Object.entries(rods)) bodies.push({ part: 'AT'.includes(c) ? 'at' : 'gc', color: FB[c], geo: join(g) });
  bodies.push({ part: 'hb', color: '#7a2b8f', geo: join(hb) });
  // Furchen als durchscheinendes Band zwischen den Strängen
  const band = (von: number, bis: number): Geo => { const g = { pos: [] as number[], nor: [] as number[], idx: [] as number[] }, m = (n + 1) * 5, w = 12; for (let i = 0; i <= m; i++) for (let j = 0; j <= w; j++) { const y = -1 + i / 5, t = rad(y * 360 / HELIX.je + von + (bis - von) * (.09 + .82 * j / w)), r = 1.02; g.pos.push(r * Math.cos(t), (y - (n - 1) / 2) * HELIX.hub, -r * Math.sin(t)); g.nor.push(Math.cos(t), 0, -Math.sin(t)); if (i < m && j < w) { const k = i * (w + 1) + j; g.idx.push(k, k + 1, k + w + 1, k + 1, k + w + 2, k + w + 1); } } return g; };
  bodies.push({ part: 'gross', color: '#0f9a80', ghost: true, alpha: .62, geo: band(HELIX.versatz, 360) }, { part: 'klein', color: '#d18b00', ghost: true, alpha: .62, geo: band(0, HELIX.versatz) });
  const e = (k: 0 | 1, i: number, dy: number): V3 => add(strang(i, k, 1.3), [0, dy, 0]);
  return { bodies, size: 3.05, look: [.12, -.2], marks: [{ at: e(0, -1, -.12), t: '5′' }, { at: e(0, n, .5), t: '3′' }, { at: e(1, -1, -.5), t: '3′' }, { at: e(1, n, .12), t: '5′' }] };
}

/* Tierische Zelle, aufgeschnitten bei z = 0 */
function zelle(): Form {
  const rng = new Rng(7), K: V3 = [-.3, .1, -.06], kr = .37, bodies: Body[] = [], put = (part: string, color: string, geo: Geo, cut = false, cap?: string) => bodies.push({ part, color, geo, cut, cap });
  const haut = (k: number) => skin(([x, y, z]) => { const w = 1 + .014 * Math.sin(5 * x + 1) * Math.sin(6 * y) * Math.sin(5 * z + 2); return [x * w * (1.16 - k), y * w * (.96 - k), z * w * (.9 - k)]; });
  put('memb', '#e39a86', join([haut(0), flip(haut(.055))]), true, '#f6cabb');
  const poren = Array.from({ length: 34 }, (_, i) => { const y = 1 - 2 * (i + .5) / 34, r = Math.sqrt(1 - y * y), t = i * 2.39996; return sBall(add(K, mul([r * Math.cos(t), y, r * Math.sin(t)], kr + .012)), .035); });
  put('kern', '#7a62c9', net(minus(sBall(K, kr), ...poren), [-.72, -.32, -.48], [.12, .52, .36], .02), true, '#c9bdf0');
  put('nucl', '#4b3596', ball(add(K, [.06, .05, 0]), .125, 14), true, '#7d66cc');
  // Raues ER: drei Säcke, die sich um den Kern legen, außen mit Ribosomen
  const q = (x: number, y: number) => Math.atan2(y - K[1], x - K[0]), schale = (r: number, a: number, b: number): Sdf => { const m = (a + b) / 2, h = (b - a) / 2; return (x, y, z) => { const R = Math.hypot(x - K[0], y - K[1], z - K[2]), t = q(x, y), w = .014 * Math.sin(7 * t + r * 20); return Math.max(Math.abs(R - r - w) - .021, (Math.abs(((t - m + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) - h) * r, Math.abs(z - K[2] + .02) - .2); }; };
  const er: [number, number, number][] = [[.45, -2.75, -.35], [.535, -2.5, -.55], [.62, -2.25, -.8]];
  put('rer', '#2f86b8', net(uni(...er.map(e => schale(...e))), [-1, -.62, -.32], [.36, .1, .2], .018), true, '#a5d3ea');
  const ribo: Geo[] = []; for (const [r, a, b] of er) for (let t = a + .08; t < b - .04; t += .075 / r) for (const z of [-.02, .1]) { const w = .014 * Math.sin(7 * t + r * 20), s = r + w + .034; ribo.push(ball([K[0] + s * Math.cos(t), K[1] + s * Math.sin(t), z], .018, 6)); }
  put('rer', '#123f5c', join(ribo));
  // Glattes ER: verzweigte Röhren
  const g: V3[][] = [[[.12, -.3, -.1], [.28, -.38, -.05], [.4, -.3, -.12], [.55, -.36, -.06], [.7, -.27, -.12]], [[.28, -.38, -.05], [.32, -.54, -.08], [.46, -.6, -.04], [.6, -.52, -.1], [.55, -.36, -.06]], [[.46, -.6, -.04], [.4, -.72, -.1], [.22, -.68, -.06], [.32, -.54, -.08]], [[.4, -.3, -.12], [.45, -.16, -.08], [.6, -.14, -.1]]];
  put('ger', '#2ba39a', net(melt(.05, ...g.map(p => sPath(p, .034))), [.02, -.82, -.24], [.8, -.04, .06], .018));
  // Golgi: fünf gebogene Säcke mit Bläschen
  const G: V3 = [.46, .42, -.05], sack = (i: number): Sdf => { const c: V3 = [G[0] - .62, G[1] - .5, G[2]], d = norm([.62, .5, 0]), R = .62 + i * .062, w = .3 - Math.abs(i - 2) * .025; return (x, y, z) => { const v: V3 = [x - c[0], y - c[1], z - c[2]], r = len(v), u = dot(v, d), s = Math.sqrt(Math.max(0, r * r - u * u)); return Math.max(Math.abs(r - R) - .017 - .012 * Math.max(0, s / w - .55), (s - w) * .8, Math.abs(z - G[2]) - .17, -u); }; };
  put('golgi', '#d9962b', net(uni(...[0, 1, 2, 3, 4].map(sack)), [.1, .08, -.28], [.82, .82, .18], .0165), true, '#f6d79a');
  put('golgi', '#e6b25a', join(([[.72, .5, .02, .035], [.6, .66, .02, .04], [.78, .36, -.04, .03], [.5, .76, -.06, .03], [.2, .5, .02, .032]] as const).map(v => ball([v[0], v[1], v[2]], v[3], 9))));
  // Mitochondrien: eines aufgeschnitten mit gefalteter Innenmembran
  const mito = (c: V3, a: number, l: number, r: number, offen: boolean) => {
    const d: V3 = [Math.cos(a), Math.sin(a), 0], A = sub(c, mul(d, l)), B = add(c, mul(d, l)), e = l + r, box = (h: number): Geo => net(grow(sCone(A, B, r, r), 0), sub(c, [e + .05, e + .05, r + .05]), add(c, [e + .05, e + .05, r + .05]), h);
    put('mito', '#c4552d', box(.026), offen, '#f2b08e'); if (!offen) return;
    const o: V3 = [-d[1], d[0], 0], innen = sCone(A, B, r - .03, r - .03), falte: Sdf[] = []; for (let i = 0, s = -l - .02; s <= l + .03; s += .068, i++) { const p = add(c, mul(d, s)), k = i % 2 ? 1 : -1, von = add(p, mul(o, k * r)), bis = add(p, mul(o, -k * r * .42)); falte.push(both((x, y, z) => Math.abs(dot([x, y, z], d) - dot(p, d)) - .013, (x, y, z) => { const t = dot([x, y, z], o) * k, hi = dot(von, o) * k, lo = dot(bis, o) * k; return Math.max(lo - t, t - hi - .1); })); }
    put('mito', '#f6d2a2', net(minus(innen, ...falte), sub(c, [e + .05, e + .05, r + .05]), add(c, [e + .05, e + .05, r + .05]), .0125), true, '#ffe9c9');
  };
  mito([-.42, -.68, .01], .1, .17, .115, true); mito([.86, .08, -.16], 1.25, .12, .08, false); mito([-.86, .42, -.16], 1.05, .11, .08, false); mito([.1, .72, -.14], .15, .12, .075, false);
  put('lyso', '#c0428a', join([ball([.86, -.14, -.02], .07, 12), ball([-.9, -.1, -.03], .06, 12), ball([-.2, .74, -.02], .062, 12), ball([.1, -.8, -.12], .055, 12)]));
  const frei: Geo[] = []; for (let i = 0; frei.length < 46 && i < 4000; i++) { const p: V3 = [rng.int(-100, 100) / 100, rng.int(-84, 84) / 100, rng.int(-24, 2) / 100]; if (sEgg([0, 0, 0], [.98, .8, .75])(...p) < 0 && len(sub(p, K)) > .72 && len(sub(p, G)) > .4 && len(sub(p, [.42, -.42, 0])) > .36 && len(sub(p, [-.42, -.68, 0])) > .34 && Math.abs(p[0] - .1) + Math.abs(p[1] - .28) > .22) frei.push(ball(p, .019, 6)); }
  put('ribo', '#123f5c', join(frei));
  // Zentriolen: zwei Zylinder aus je neun Röhrchen, senkrecht zueinander
  const zyl = (c: V3, d: V3): Geo[] => { const u = norm(cross(d, [.3, .2, .9])), v = cross(d, u); return Array.from({ length: 9 }, (_, i) => { const t = rad(i * 40), p = add(c, add(mul(u, .055 * Math.cos(t)), mul(v, .055 * Math.sin(t)))); return tube([add(p, mul(d, -.075)), add(p, mul(d, .075))], .0165, 8); }); };
  put('zent', '#5d8a2f', join([...zyl([.17, .2, .01], norm([.5, .2, .85])), ...zyl([.22, .02, -.02], norm([.2, 1, 0]))]));
  return { bodies, size: 1.2, marks: [], look: [.2, -.16], plane: { n: [0, 0, 1], zu: 1.1, auf: .035 } };
}

/* Herz von vorn: x zeigt zur linken Körperseite, y nach oben, z nach vorn. Die Schnittebene läuft durch alle vier Räume. */
function herz(): Form {
  const bodies: Body[] = [], put = (part: string, color: string, cap: string, f: Sdf, lo: V3, hi: V3, h = .03) => bodies.push({ part, color, cap, cut: true, geo: net(f, lo, hi, h) });
  const rot = '#c8323c', rotC = '#f0a7a3', blau = '#3d6fc4', blauC = '#abc6ef';
  const lvA: V3 = [.22, .02, -.16], lvB: V3 = [.54, -.72, .1], lv = melt(.12, sCone(lvA, lvB, .37, .17), sBall([.17, .1, -.17], .33)), lvC = melt(.08, sCone([.21, .04, -.17], [.46, -.54, .04], .225, .07), sBall([.17, .1, -.17], .2));
  const rvB = melt(.14, sCone([-.26, -.1, .1], [.36, -.6, .26], .34, .15), sCone([-.06, -.12, .22], [.1, .36, .27], .3, .15)), rv = minus(rvB, grow(lv, .005)), rvC = grow(rvB, -.05);
  const raB = melt(.12, sBall([-.58, .28, -.06], .31), sCone([-.5, .42, .06], [-.28, .5, .2], .15, .07)), laB = melt(.12, sEgg([.1, .4, -.44], [.4, .28, .27]), sCone([.34, .42, -.24], [.5, .4, .06], .12, .06)), raC = grow(raB, -.045), laC = grow(laB, -.045);
  // Öffnungen zwischen Vorhof und Kammer und zu den großen Gefäßen
  const trik = sCone([-.5, .2, -.02], [-.26, -.06, .08], .17, .17), mitr = sCone([.12, .34, -.36], [.2, .04, -.14], .15, .15);
  const glatt = (p: V3[], n = 5): V3[] => { const o: V3[] = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as V3); } } return [...o, p.at(-1)!]; };
  const aP: V3[] = [[.02, .3, -.02], [-.04, .48, .02], [-.1, .7, .03], [-.06, .92, -.05], [.1, 1.05, -.2], [.27, .99, -.38], [.34, .8, -.55], [.35, .45, -.72], [.33, 0, -.8], [.31, -.54, -.82]], pP: V3[] = [[.09, .42, .27], [.13, .54, .22], [.19, .67, .1], [.24, .73, -.06]];
  const pR: V3[] = [[.2, .71, -.06], [.05, .69, -.19], [-.3, .66, -.24], [-.7, .62, -.28]], pL: V3[] = [[.24, .73, -.06], [.44, .75, -.2], [.74, .73, -.34]];
  const svc: V3[] = [[-.56, .5, -.1], [-.55, .78, -.1], [-.5, 1.06, -.1]], ivc: V3[] = [[-.56, .08, -.14], [-.52, -.2, -.22], [-.47, -.54, -.27]], ven: V3[][] = [[[.42, .47, -.53], [.6, .5, -.58], [.76, .53, -.6]], [[.4, .34, -.55], [.6, .28, -.62], [.76, .23, -.64]], [[-.24, .47, -.55], [-.42, .48, -.6], [-.68, .46, -.6]], [[-.22, .34, -.57], [-.42, .28, -.64], [-.66, .2, -.64]]];
  const vI = uni(sCone([-.56, .3, -.1], svc[1], .1, .1), sCone([-.56, .3, -.1], ivc[1], .105, .105)), lI = uni(...ven.map(p => sCone(p[0], p[1], .052, .052)), ...ven.map(p => sCone([p[0][0] < 0 ? -.05 : .25, .4, -.48], p[0], .052, .052)));
  put('lv', rot, rotC, minus(lv, lvC, mitr, sCone([.12, .1, -.12], [0, .42, 0], .1, .1)), [-.32, -.95, -.6], [.76, .52, .42], .026);
  put('rv', blau, blauC, minus(rv, rvC, trik, sCone([.05, .2, .27], [.1, .55, .25], .105, .105)), [-.66, -.86, -.3], [.6, .6, .6], .021);
  put('ra', '#6f9be0', '#cfdff7', minus(raB, raC, grow(rvB, .004), grow(lv, .004), vI, trik), [-.96, -.08, -.44], [-.12, .7, .34], .02);
  put('la', '#e2747a', '#f9d3d0', minus(laB, laC, grow(lv, .004), lI, mitr), [-.36, .06, -.78], [.62, .74, .18], .02);
  const rohr = (part: string, color: string, cap: string, g: Geo[]) => bodies.push({ part, color, cap, cut: true, geo: join(g) });
  rohr('aort', '#d94a45', '#f7bcb6', [pipe(glatt(aP), .135, .1), ...([[-.12, 1.03, -.02, -.19, 1.26, 0], [.03, 1.13, -.13, .02, 1.34, -.1], [.18, 1.11, -.27, .24, 1.33, -.24]] as const).map(q => pipe([[q[0], q[1], q[2]], [q[3], q[4], q[5]]], .053, .035, 16))]);
  rohr('pulm', '#5a86d6', '#c3d6f5', [pipe(glatt(pP), .14, .105), pipe(glatt(pR), .1, .068), pipe(glatt(pL), .098, .066)]);
  rohr('hohl', '#4a63a8', '#b4c2e6', [pipe(glatt(svc), .135, .1), pipe(glatt(ivc), .14, .105)]);
  rohr('lven', '#e98a7c', '#fbdcd4', ven.map(p => pipe(glatt(p), .084, .052, 18)));
  // Klappen: Segel ragen in die Kammer, Taschen liegen am Beginn der Arterien
  const klap = (f: Sdf, c: V3, r: number) => net(f, sub(c, [r, r, r]), add(c, [r, r, r]), .015);
  const segel = (a: V3, b: V3, r: number) => { const d = norm(sub(b, a)); return klap(both(shell(sCone(a, b, r, r * .3), .03), half(d, dot(d, b)), half(mul(d, -1), -dot(d, a))), mixv(a, b, .5), .27); }, tasche = (c: V3, d: V3, r: number) => klap(both(shell(sBall(c, r), .03), half(norm(d), dot(norm(d), c))), c, r + .05);
  bodies.push({ part: 'klap', color: '#e3b95a', cap: '#fff0c4', cut: true, geo: join([segel([-.4, .09, .02], [-.2, -.17, .1], .165), segel([.15, .22, -.27], [.23, -.06, -.1], .15)]) }, { part: 'klap', color: '#e3b95a', geo: join([tasche([.0, .36, -.01], [-.3, 1, .15], .098), tasche([.1, .46, .255], [.3, 1, -.35], .103)]) });
  const n = norm([.33, .575, .75]);
  return { bodies, size: 1.34, marks: [], look: [.05, -.12], plane: { n, zu: 1.3, auf: -.045, nah: 1.22 } };
}

/* Auseinandergezogen liegt jedes Teil dort, wo es im Körper sitzt, nur mit Abstand: das Auge entlang der Lichtachse, das Herz in alle Richtungen, die Niere in Schichten */
const STREU: Partial<Record<ModellId, { look: [number, number]; fern: number; weg: Record<string, V3>; folge: string[] }>> = {
  auge: { look: [.3, .62], fern: 2.2, folge: ['horn', 'iris', 'zili', 'linse', 'nerv', 'leder', 'ader', 'blind', 'fleck', 'netz'], weg: { horn: [-2.01, 0, 0], kamm: [-2.01, 0, 0], iris: [-1.28, 0, 0], zili: [-.74, 0, 0], linse: [-.28, 0, 0], glas: [.24, 0, 0], netz: [.64, 0, 0], fleck: [.64, 0, 0], blind: [.64, 0, 0], ader: [1.46, 0, 0], leder: [2.32, 0, 0], nerv: [2.84, -.1, 0] } },
  herz: { look: [.1, -.42], fern: 1.72, folge: ['aort', 'pulm', 'hohl', 'lven', 'ra', 'la', 'rv', 'lv', 'klap'], weg: { aort: [.1, .98, -.2], pulm: [.16, .62, .85], hohl: [-1.05, .1, -.1], lven: [.95, .42, -.75], ra: [-.62, .1, .1], la: [.28, .42, -.62], rv: [-.3, -.52, .72], lv: [.5, -.42, -.1], klap: [.05, -.06, .42] } },
  niere: { look: [.16, -.92], fern: 1.5, folge: ['art', 'vene', 'harn', 'becken', 'kelch', 'mark', 'rinde'], weg: { rinde: [0, 0, -1.15], mark: [0, 0, -.35], kelch: [0, 0, .42], becken: [0, 0, .95], harn: [0, 0, .95], art: [0, 0, 1.5], vene: [0, 0, 2.1] } },
};
function streue(id: ModellId, tab: string, f: Form) { const S = STREU[id]; if (!S || (id === 'niere' && tab !== 'n')) return; f.weit = { look: S.look, fern: S.fern }; const n = S.folge.length - 1; for (const b of f.bodies) { b.weg = S.weg[b.part]; b.wann = Math.max(0, S.folge.indexOf(b.part)) / n; } }
const lager = new Map<string, Form>();
/** Baut ein Modell beim ersten Ansehen und merkt es sich */
export function form(id: ModellId, tab: string, raum = false): Form {
  const k = `${id}/${tab}/${raum}`; let f = lager.get(k); if (f) return f;
  f = id === 'auge' ? auge() : id === 'ohr' ? ohr() : id === 'niere' ? (tab === 'e' ? nephron() : niere()) : id === 'lunge' ? (tab === 'b' ? blaeschen() : lunge()) : id === 'zelle' ? zelle() : id === 'herz' ? herz() : id === 'dna' ? dna() : id === 'glucose' ? molForm(molekuel(`glc-${tab}`), raum) : id === 'spiegel' ? molForm(molekuel(tab === 'd' ? 'd-ala' : 'l-ala'), raum) : molForm(molekuel(tab), raum);
  streue(id, tab, f); lager.set(k, f); return f;
}
/** Schwerpunkt eines Teils, damit es nach vorn gedreht werden kann */
export function mitte(f: Form, part: string): V3 { let s: V3 = [0, 0, 0], n = 0; for (const b of f.bodies) if (b.part === part) for (let i = 0; i < b.geo.pos.length; i += 3) { s = add(s, [b.geo.pos[i], b.geo.pos[i + 1], b.geo.pos[i + 2]]); n++; } return n ? mul(s, 1 / n) : s; }
