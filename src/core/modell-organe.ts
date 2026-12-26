import type { Body } from '../lib/gl3d';
import { add, ball, both, cross, dot, flip, grow, half, join, lathe, melt, minus, mixv, mul, net, norm, pipe, sBall, sCone, sEgg, shell, sPath, sub, tube, uni, type Geo, type Sdf, type V3 } from '../lib/mesh';
import { Rng } from '../lib/rng';
import type { Form } from './modell-form';

/** Vier Organe als Schemata mit richtiger Lage. Kleine Teile sind größer gezeichnet, als sie sind, damit man sie trifft. */
const rad = (g: number) => g * Math.PI / 180;
/** Weiche Kurve durch alle Punkte */
export const glatt = (p: V3[], n = 6): V3[] => { const o: V3[] = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as V3); } } return [...o, p.at(-1)!]; };
const wendel = (n: number, f: (t: number) => V3): V3[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** Drehkörper um die x-Achse: Profil aus [Abstand, x] */
const rund = (p: [number, number][], seg = 56): Geo => { const g = lathe(p, seg), t = (v: number[]) => { const o: number[] = []; for (let i = 0; i < v.length; i += 3) o.push(v[i + 1], -v[i], v[i + 2]); return o; }; return { pos: t(g.pos), nor: t(g.nor), idx: g.idx }; };
/** Bogen auf einem Kreis um cx, von x-Winkel a bis b (0° zeigt nach hinten, 180° nach vorn) */
const bogen = (cx: number, r: number, a: number, b: number, n = 18): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const w = rad(a + (b - a) * i / n); return [Math.max(0, r * Math.sin(w)), cx + r * Math.cos(w)]; });
const sammler = () => { const bodies: Body[] = []; return { bodies, put: (part: string, color: string, geo: Geo, o: Partial<Body> = {}) => bodies.push({ part, color, geo, ...o }) }; };
const auf = { n: [0, 0, 1] as V3 };

/* Rechtes Auge, waagerecht geschnitten: vorn ist −x, die Nase läge bei −y */
export function auge(): Form {
  const { bodies, put } = sammler(), schale = (R: number, r: number, bis: number) => rund([...bogen(0, R, bis, 0, 26), ...bogen(0, r, 0, bis, 26), bogen(0, R, bis, bis, 1)[0]]);
  put('leder', '#f3f0ea', schale(1, .945, 149), { cut: true, cap: '#ffffff' });
  put('ader', '#8f2b3d', schale(.944, .902, 139), { cut: true, cap: '#c04a5c' });
  put('netz', '#f0b483', schale(.9, .855, 118), { cut: true, cap: '#ffd9a8' });
  const cx = -.455, horn = rund([...bogen(cx, .65, 180, 129, 14), ...bogen(cx, .605, 129, 180, 14)]);
  put('horn', '#8fcbe6', horn, { cut: true, alpha: .34, bei: 'zu' });
  put('horn', '#8fcbe6', horn, { cut: true, cap: '#cfeaf6', bei: 'auf' });
  // Iris: flacher Trichter mit Loch, darauf feine Fasern
  put('iris', '#3d7fae', rund([[.19, -.8], [.52, -.75], [.52, -.715], [.19, -.77], [.19, -.8]]), { cut: true, cap: '#9cc6e0' });
  put('iris', '#245a80', join(Array.from({ length: 60 }, (_, i) => { const a = rad(i * 6 + (i % 2) * 1.5), p = (r: number, x: number): V3 => [x, r * Math.cos(a), r * Math.sin(a)]; return tube([p(.21 + (i % 3) * .03, -.802), p(.5, -.758)], .0045, 5); })), { cut: true });
  put('iris', '#0d1418', rund([[0, -.772], [.192, -.772], [.192, -.768], [0, -.768]], 36), { bei: 'zu' });
  put('linse', '#f2dd95', ball([-.585, 0, 0], .36, 22, { d: [1, 0, 0], k: .5 }), { cut: true, cap: '#fbf0c4' });
  put('zili', '#a8433f', rund([[.6, -.73], [.83, -.42], [.72, -.45], [.51, -.6], [.53, -.68], [.6, -.73]]), { cut: true, cap: '#e58f83' });
  put('zili', '#c9a36a', join(Array.from({ length: 44 }, (_, i) => { const a = rad(i * 360 / 44 + 4), p = (r: number, x: number): V3 => [x, r * Math.cos(a), r * Math.sin(a)]; return tube([p(.53, -.62), p(.372, -.585 + (i % 2 ? .02 : -.02))], .006, 5); })), { cut: true });
  const w = rad(-19), d: V3 = [Math.cos(w), Math.sin(w), 0], raus: V3[] = [mul(d, .87), mul(d, 1.02), add(mul(d, 1.2), [.03, -.03, 0]), [1.42, -.56, 0]];
  put('fleck', '#e9b81f', ball([.853, 0, 0], .1, 14, { d: [1, 0, 0], k: .25 }));
  put('blind', '#fff3c9', ball(mul(d, .853), .115, 14, { d, k: .25 }));
  put('nerv', '#e2b84c', tube(glatt(raus), .125, 20), { cut: true, cap: '#f7e2a2' });
  // Netzhautgefäße strahlen vom blinden Fleck aus und lassen den gelben Fleck frei
  const gef = (z: number, o: number, l: number) => glatt([0, .3, .62, 1].map(t => { const a = w + o * t * l, h = z * Math.sin(t * 1.5) * .8; const c = Math.sqrt(1 - h * h); return mul([c * Math.cos(a), c * Math.sin(a), h] as V3, .85); }), 5);
  put('netz', '#c22f3a', join([gef(-.75, 1.4, 1), gef(-.8, -1, 1), gef(-.35, -1.2, 1), gef(.75, 1.4, 1), gef(.8, -1, 1)].map(p => tube(p, t => .013 * (1 - t * .7), 6))));
  put('glas', '#5fb8d6', ball([.06, 0, 0], .8, 24), { alpha: .5, ghost: true });
  put('kamm', '#6fd0d8', rund([...bogen(cx, .6, 180, 133, 12), [.46, -.79], [.19, -.81], [0, -.81]]), { alpha: .6, ghost: true });
  return { bodies, size: 1.27, marks: [], look: [.14, 1.02], plane: { ...auf, zu: 1.1, auf: 0 } };
}

/* Rechtes Ohr von vorn: x läuft von außen (−) nach innen (+), z zeigt nach vorn */
export function ohr(): Form {
  const { bodies, put } = sammler(), s = (f: Sdf, c: V3, r: V3, h: number) => net(f, sub(c, r), add(c, r), h);
  const rand = sPath(glatt([[-1.08, .06, .1], [-1.14, .26, .2], [-1.18, .5, .2], [-1.24, .68, .03], [-1.31, .7, -.2], [-1.36, .54, -.42], [-1.37, .26, -.52], [-1.33, -.02, -.47], [-1.26, -.26, -.31], [-1.18, -.46, -.12]], 4), .072), innen = sPath(glatt([[-1.2, .46, -.08], [-1.27, .32, -.29], [-1.27, .04, -.32], [-1.2, -.18, -.16]], 4), .055);
  const platte: Sdf = (x, y, z) => sEgg([0, .08, -.14], [.055, .64, .38])(x + 1.17 - .32 * (z + .14), y, z), mulde: Sdf = both(shell(sBall([-1.24, .02, -.06], .27), .05), half([-1, 0, 0], 1.2)), lapp = sEgg([-1.14, -.5, -.04], [.075, .2, .17]), trag = sEgg([-1.12, -.04, .19], [.09, .1, .055]);
  put('musch', '#eebb9d', s(minus(melt(.07, rand, innen, platte, mulde, lapp, trag), sCone([-1.6, 0, .02], [-.8, 0, .02], .13, .13), sBall([-1.3, .02, -.05], .2)), [-1.2, .1, -.14], [.32, .86, .5], .026), { cut: true, cap: '#f9ddcb' });
  put('gang', '#e2a283', pipe(glatt([[-1.03, 0, .02], [-.74, .045, 0], [-.4, .03, 0], [-.04, 0, 0]], 7), .165, .125, 26), { cut: true, cap: '#f6cfb8' });
  const fell = rund([[0, .055], [.15, 0], [.15, -.014], [0, .04]], 30), kipp = rad(-24), dreh = (v: V3): V3 => [v[0] * Math.cos(kipp) - v[1] * Math.sin(kipp), v[0] * Math.sin(kipp) + v[1] * Math.cos(kipp), v[2]], um = (a: number[], o: V3) => { const r: number[] = []; for (let i = 0; i < a.length; i += 3) r.push(...add(dreh([a[i], a[i + 1], a[i + 2]]), o)); return r; };
  put('tromm', '#8fb6d9', { pos: um(fell.pos, [-.02, 0, 0]), nor: um(fell.nor, [0, 0, 0]), idx: fell.idx });
  put('hammer', '#efe3c4', s(melt(.04, sBall([.11, .3, 0], .075), sCone([.11, .3, 0], [.09, .15, .01], .05, .032), sCone([.09, .15, .01], [.035, -.015, 0], .032, .02)), [.08, .16, 0], [.16, .24, .12], .013));
  put('amboss', '#c79a55', s(melt(.04, sEgg([.225, .29, -.015], [.075, .085, .06]), sCone([.24, .33, -.02], [.35, .37, -.05], .045, .018), sCone([.24, .25, -.01], [.285, .03, 0], .035, .02), sCone([.285, .03, 0], [.325, .012, 0], .02, .02)), [.25, .2, -.02], [.17, .26, .13], .013));
  put('steig', '#b5654a', join([tube([[.335, .01, 0], [.37, .008, 0]], .024, 10), tube(glatt([[.36, .01, 0], [.4, .045, .03], [.45, .06, .035], [.5, .045, .03]], 5), .0145, 8), tube(glatt([[.36, .01, 0], [.4, -.025, .03], [.45, -.04, .035], [.5, -.025, .03]], 5), .0145, 8), ball([.505, .01, .02], .085, 14, { d: [1, 0, 0], k: .2 })]));
  put('tube', '#d77f8d', pipe(glatt([[.22, -.16, .06], [.34, -.36, .13], [.52, -.58, .23], [.72, -.78, .34]], 6), .08, .05, 20));
  put('pauk', '#8fd3c4', s(melt(.12, sEgg([.23, .14, 0], [.2, .32, .16]), sBall([.2, -.12, .04], .1)), [.22, .12, 0], [.3, .42, .24], .03), { alpha: .5, ghost: true });
  // Innenohr: Vorhof, drei Bogengänge in drei Ebenen, Schnecke mit gut zweieinhalb Windungen
  const V: V3 = [.62, .03, -.03], kreis = (c: V3, u: V3, v: V3, r: number, a: number, b: number) => wendel(30, t => { const q = rad(a + (b - a) * t); return add(c, add(mul(u, r * Math.cos(q)), mul(v, r * Math.sin(q)))); }), k = Math.SQRT1_2;
  const vorn = kreis([.68, .27, .04], [k, 0, k], [0, 1, 0], .2, -60, 215), hint = kreis([.7, .2, -.2], [k, 0, -k], [0, 1, 0], .19, -70, 215), seit = kreis([.55, .13, -.14], [-1, 0, 0], [0, 0, -1], .19, -80, 200);
  put('bogen', '#2f86b8', join([...[vorn, hint, seit].map(p => tube(p, .036, 12)), ...[vorn, hint, seit].map(p => ball(p[0], .058, 10)), ball(V, .125, 16, { d: [0, 1, 0], k: 1.25 })]));
  const C: V3 = [.93, -.2, .02], schnecke = wendel(110, t => { const a = rad(200 - t * 2.6 * 360), r = .235 * (1 - t) ** .85 + .02; return add(C, [r * Math.cos(a), r * Math.sin(a), .02 + .24 * t]); });
  put('schn', '#7a62c9', join([tube(glatt([[.63, -.04, 0], [.67, -.12, .01], schnecke[0]], 6), .078, 16), tube(schnecke, t => .08 - .048 * t, 16), ball(schnecke.at(-1)!, .034, 10)]));
  put('nerv', '#e2b438', join([tube(glatt([[.93, -.18, -.02], [1, -.08, -.12], [1.16, .02, -.16], [1.36, .06, -.17]], 6), t => .05 + .012 * t, 14), tube(glatt([[.64, .06, -.12], [.8, .06, -.17], [1, .07, -.18], [1.34, .11, -.18]], 6), t => .034 + .014 * t, 12)]));
  return { bodies, size: 1.3, marks: [], look: [.1, .62], plane: { ...auf, zu: .5, auf: .03, nah: 1.12 } };
}

/* Rechte Niere von vorn: Die Pforte zeigt nach +x zur Körpermitte */
export function niere(): Form {
  const { bodies, put } = sammler(), bohne: Sdf = (x, y, z) => sEgg([0, 0, 0], [.55, .98, .37])(x + .12 - .3 * y * y, y, z) * .86, kern: Sdf = (x, y, z) => bohne((x + .03) / .8, y / .82, z / .74) * .78, mulde = sEgg([.38, 0, 0], [.34, .36, .2]), lo: V3 = [-.8, -1.08, -.45], hi: V3 = [.75, 1.08, .45], S: V3 = [.14, 0, 0];
  const w = [76, 105, 134, 163, 197, 226, 255, 284], spitze = w.map(a => add(S, [.27 * Math.cos(rad(a)), .36 * Math.sin(rad(a)), 0] as V3));
  const pyr = w.map((a, i): Sdf => { const d: V3 = [Math.cos(rad(a)), 1.25 * Math.sin(rad(a)), 0], n = norm(d); let l = 0; while (kern(...add(spitze[i], mul(n, l + .02))) < 0 && l < 1.2) l += .02; return both(sCone(spitze[i], add(spitze[i], mul(n, l)), .035, .16), kern); });
  put('rinde', '#b04a3e', net(minus(bohne, ...pyr.map(p => grow(p, .006)), mulde), lo, hi, .026), { cut: true, cap: '#ecab95' });
  pyr.forEach((p, i) => { const e = add(spitze[i], mul(norm([Math.cos(rad(w[i])), 1.25 * Math.sin(rad(w[i])), 0]), .25)); put('mark', '#8a2432', net(p, sub(e, [.45, .45, .2]), add(e, [.45, .45, .2]), .02), { cut: true, cap: '#a93a49' }); });
  // Kelche umfassen jede Spitze und laufen im Becken zusammen
  const B: V3 = [.42, -.03, 0], kelch = uni(...spitze.map(p => both(shell(sBall(p, .085), .03), half(norm(sub(p, B)), dot(norm(sub(p, B)), p) + .015)))), baum = melt(.05, ...spitze.map(p => sCone(mixv(p, B, .3), mixv(p, B, .85), .05, .06)));
  put('kelch', '#e8c04c', net(melt(.03, kelch, baum), [-.2, -.55, -.16], [.5, .5, .16], .017), { cut: true, cap: '#fdf0bf' });
  put('becken', '#d99b1f', net(melt(.08, sEgg(B, [.15, .22, .1]), sCone([.45, -.04, 0], [.66, -.2, 0], .15, .07)), [.2, -.4, -.2], [.86, .3, .2], .02), { cut: true, cap: '#f8dd90' });
  put('harn', '#c98a1a', pipe(glatt([[.64, -.18, 0], [.75, -.32, 0], [.78, -.6, .01], [.73, -.95, .01], [.76, -1.3, .02]], 7), .062, .034, 18), { cut: true, cap: '#f8dd90' });
  // Gefäße: Arterie zwischen Vene und Becken, Äste laufen zwischen den Pyramiden zur Rinde
  const zw = [90, 119, 148, 180, 212, 241, 270], ast = (z: number, r0: number, von: V3) => zw.map(a => { const n: V3 = norm([Math.cos(rad(a)), 1.25 * Math.sin(rad(a)), 0]); let l = .2; while (kern(...add(S, mul(n, l + .02))) < .02 && l < 1.4) l += .02; return tube(glatt([von, add(S, [.2 * Math.cos(rad(a)), .28 * Math.sin(rad(a)), z]), add(S, add(mul(n, l * .62), [0, 0, z])), add(S, add(mul(n, l), [0, 0, z * .6]))], 6), t => r0 * (1 - .6 * t), 9); });
  put('art', '#d3343c', join([tube(glatt([[1.3, .34, .05], [1, .3, .06], [.72, .17, .07], [.5, .1, .06]], 6), t => .075 - .02 * t, 16), ...ast(.022, .034, [.52, .1, .06])]));
  put('vene', '#3f6fcb', join([tube(glatt([[1.3, .1, .13], [1, .1, .14], [.74, .02, .16], [.52, .02, .14]], 6), t => .095 - .03 * t, 16), ...ast(-.03, .036, [.54, .02, .12])]));
  return { bodies, size: 1.34, marks: [], look: [.08, -.35], plane: { ...auf, zu: .5, auf: 0 } };
}

/* Nephron: vereinfacht in eine Ebene gelegt, Rinde oben, Mark unten */
export function nephron(): Form {
  const { bodies, put } = sammler(), K: V3 = [-.72, .74, 0], r = .27;
  put('art', '#d3343c', tube(glatt([[-1.2, 1.16, .02], [-1.02, 1.1, .02], [-.84, .98, 0], [-.76, .88, 0]], 6), .058, 14));
  put('art', '#a3474c', tube(glatt([[-.68, .88, 0], [-.62, 1.02, 0], [-.46, 1.14, .02], [-.26, 1.16, .02]], 6), .036, 12));
  // Knäuel: eine einzige Schlinge, viele Male gefaltet
  put('knae', '#c92a35', tube(wendel(230, t => { const a = t * Math.PI * 2; return add(K, [.165 * Math.sin(5 * a) * Math.cos(2 * a), .165 * Math.sin(5 * a + .9) * Math.sin(3 * a + .4) + .01, .165 * Math.cos(5 * a) * Math.cos(a + .3)]); }), .036, 9));
  put('kaps', '#e7c79a', net(melt(.06, minus(shell(sBall(K, r), .034), sCone(K, add(K, [.1, .5, 0]), .13, .13), sCone(K, add(K, [.4, -.14, 0]), .05, .05)), shell(both(sCone(add(K, [.24, -.09, 0]), add(K, [.36, -.13, 0]), .09, .07), half([-1, .35, 0], .47)), .03)), add(K, [-.36, -.36, -.36]), add(K, [.46, .36, .36]), .017), { cut: true, cap: '#fbe8cc' });
  const prox = glatt([[-.4, .62, 0], [-.28, .66, .06], [-.2, .86, .1], [-.32, .98, .02], [-.44, .86, -.12], [-.3, .72, -.18], [-.1, .8, -.1], [-.02, .98, .02], [.08, .84, .1], [-.02, .62, .08], [-.12, .44, .02], [-.14, .24, 0]], 7);
  put('prox', '#dd8f2a', tube(prox, .066, 14));
  put('henle', '#58b39c', tube(glatt([[-.14, .24, 0], [-.14, .1, 0], [-.14, -.3, 0], [-.13, -.8, 0], [-.05, -1.02, 0], [.05, -.96, 0], [.06, -.8, 0]], 7), t => (t < .06 ? .066 - t * .5 : .036), 12));
  put('henle', '#1f7f6d', tube(glatt([[.06, -.8, 0], [.07, -.7, 0], [.09, -.2, 0], [.12, .24, 0], [.16, .44, 0]], 7), t => (t < .1 ? .036 + t * .22 : .058), 13));
  put('dist', '#7a62c9', tube(glatt([[.16, .44, 0], [.22, .62, .06], [.24, .84, .08], [.38, .98, .02], [.52, .86, -.1], [.42, .68, -.12], [.5, .54, -.02], [.66, .6, .06], [.78, .68, .02], [.9, .62, 0]], 7), .056, 13));
  put('samm', '#b8791b', join([tube([[.94, 1.12, 0], [.94, .3, 0], [.94, -.6, 0], [.94, -1.24, 0]], t => .075 + .025 * t, 18), tube(glatt([[1.26, .4, -.05], [1.12, .36, -.02], [.95, .24, 0]], 5), .05, 12), tube(glatt([[1.26, -.02, .05], [1.12, -.06, .02], [.95, -.18, 0]], 5), .05, 12)]));
  return { bodies, size: 1.34, marks: [{ at: [-1.12, .3, 0], t: 'Rinde' }, { at: [-.62, -.62, 0], t: 'Mark' }], look: [.06, -.18], plane: { ...auf, zu: .5, auf: .06 } };
}

/* Lunge von vorn: Die rechte Lunge liegt links im Bild. Schräge Spalten trennen die Lappen. */
export function lunge(): Form {
  const { bodies, put } = sammler(), kuppel: V3[] = [[-.5, -1.42, -.02], [.5, -1.5, -.02]], KR = [.74, .76];
  const lunge1 = (s: 1 | -1): Sdf => { const i = s < 0 ? 0 : 1, leib = melt(.2, sEgg([.53 * s, -.12, -.03], [.42, .84, .46]), sEgg([.42 * s, .42, -.05], [.26, .42, .3])); return minus(both(leib, half([-s, 0, 0], -.13)), sBall(kuppel[i], KR[i]), sEgg(s < 0 ? [0, -.3, .16] : [.12, -.34, .24], s < 0 ? [.2, .36, .34] : [.3, .42, .4])); };
  const R = lunge1(-1), L = lunge1(1), schraeg: V3 = norm([0, 1, 1.25]), k = dot(schraeg, [0, -.1, 0]), spalt = .011;
  const vorn = half(mul(schraeg, -1), -k - spalt), hint = half(schraeg, k - spalt), oben = half([0, -1, 0], -.08 - spalt), unten = half([0, 1, 0], .08 - spalt), lo = (s: number): V3 => (s < 0 ? [-1.02, -1.05, -.55] : [.08, -1.05, -.55]), hi = (s: number): V3 => (s < 0 ? [-.08, .92, .5] : [1.02, .92, .5]);
  const lapp = (part: string, color: string, cap: string, s: number, ...f: Sdf[]) => put(part, color, net(both(s < 0 ? R : L, ...f), lo(s), hi(s), .027), { cut: true, cap });
  lapp('rol', '#ee9a94', '#f9cfca', -1, vorn, oben); lapp('rml', '#d8677c', '#f2b3bf', -1, vorn, unten); lapp('rul', '#a9516f', '#dba3b6', -1, hint);
  lapp('lol', '#ef9f8c', '#fad2c6', 1, vorn); lapp('lul', '#b4586f', '#e0a9b7', 1, hint);
  const G: V3 = [0, .36, -.03]; put('trach', '#e9dcc0', tube([[0, 1.24, 0], [0, .9, 0], [0, .6, -.02], G], .07, 20));
  put('trach', '#c4a874', join(Array.from({ length: 10 }, (_, i) => { const y = 1.18 - i * .078; return tube(wendel(20, t => { const a = rad(-215 + 250 * t); return [.077 * Math.cos(a), y, .077 * Math.sin(-a) - .01] as V3; }), .015, 7); })));
  const RB = glatt([G, [-.12, .24, -.02], [-.27, .06, 0], [-.35, -.06, 0]], 6), LB = glatt([G, [.14, .27, -.02], [.31, .16, 0], [.46, .06, 0]], 6);
  put('bronch', '#cf9a34', join([tube(RB, .058, 16), tube(LB, .046, 16)]));
  // Verzweigung: Jeder Ast teilt sich in zwei dünnere, solange er in der Lunge bleibt
  const rng = new Rng(11), aeste: Geo[] = [], zweig = (f: Sdf, p: V3, d: V3, l: number, w: number, tief: number) => {
    const e = add(p, mul(d, l)); if (f(...e) > -.05) { if (l > .07) zweig(f, p, d, l * .6, w, tief); return; }
    const m = add(mixv(p, e, .5), [rng.int(-9, 9) / 1000, rng.int(-9, 9) / 1000, rng.int(-9, 9) / 1000]); aeste.push(tube([p, m, e], t => w * (1 - .25 * t), tief > 2 ? 9 : 6)); if (!tief) return;
    const q = norm(cross(d, [rng.int(-3, 3) / 10, rng.int(-3, 3) / 10, 1])), o = norm(cross(d, q)); for (const s of [1, -1]) { const a = .42 + rng.int(0, 28) / 100; zweig(f, e, norm(add(add(mul(d, Math.cos(a)), mul(q, s * Math.sin(a))), mul(o, rng.int(-22, 22) / 100))), l * (.74 + rng.int(0, 14) / 100), w * .7, tief - 1); }
  };
  for (const [p, d] of [[RB[8], [-.55, .9, .05]], [RB.at(-1)!, [-.8, .1, .35]], [RB.at(-1)!, [-.35, -1, -.12]]] as [V3, V3][]) zweig(R, p, norm(d), .2, .034, 5);
  for (const [p, d] of [[LB[11], [.5, .95, .05]], [LB.at(-1)!, [.9, .25, .1]], [LB.at(-1)!, [.42, -1, -.12]]] as [V3, V3][]) zweig(L, p, norm(d), .19, .031, 5);
  put('ast', '#e3b95a', join(aeste));
  put('zwerch', '#8f3b34', net(both(shell(melt(.25, ...kuppel.map((c, i) => sBall(c, KR[i] - .035))), .06), sEgg([0, -.86, 0], [1.14, .3, .54])), [-1.2, -1.24, -.6], [1.2, -.6, .6], .026), { cut: true, cap: '#d98a7c' });
  return { bodies, size: 1.3, marks: [], look: [.04, -.22], plane: { ...auf, zu: .6, auf: -.09 } };
}

/* Traube aus Lungenbläschen am Ende einer Bronchiole */
export function blaeschen(): Form {
  const { bodies, put } = sammler(), C: V3 = [0, -.3, 0], B: { c: V3; r: number }[] = [];
  for (let i = 0; i < 15; i++) { const y = 1 - 2 * (i + .5) / 15, q = Math.sqrt(1 - y * y), a = i * 2.39996 + .5; if (y < .9) B.push({ c: add(C, [.47 * q * Math.cos(a), .5 * y, .47 * q * Math.sin(a)]), r: .295 }); }
  const traube = melt(.05, ...B.map(b => sBall(b.c, b.r)), sCone([0, .55, 0], [0, .1, 0], .13, .17)), hohl = uni(...B.map(b => sBall(b.c, b.r - .045)), sCone([0, .9, 0], [0, .1, 0], .09, .14), sBall(C, .33));
  put('alv', '#f3b3a6', join([net(traube, [-.86, -1.16, -.86], [.86, .7, .86], .033), flip(net(hohl, [-.86, -1.16, -.86], [.86, .8, .86], .033))]), { cut: true, cap: '#cf6a64' });
  put('brl', '#e0a27a', pipe(glatt([[-.06, 1.24, 0], [0, .95, 0], [0, .55, 0]], 6), .135, .1, 24), { cut: true, cap: '#f8d8c0' });
  put('brl', '#b4553f', join(Array.from({ length: 5 }, (_, i) => tube(wendel(26, t => { const a = 2 * Math.PI * t; return [.143 * Math.cos(a) - (i ? 0 : .025), 1.14 - i * .115 + .03 * Math.sin(a), .143 * Math.sin(a)] as V3; }), .017, 6))));
  // Haargefäße: Maschennetz knapp über der Oberfläche. Von links blau nach rechts rot.
  const haut = (d: V3): V3 => { let a = .2, b = 1.2; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (traube(...add(C, mul(d, m))) < 0) a = m; else b = m; } return add(C, mul(d, a + .022)); }, kugel = (th: number, ph: number): V3 => [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
  const teil: Record<string, Geo[]> = { '#4a76cf': [], '#9a4f9c': [], '#d43d44': [] }, lege = (p: V3[]) => { for (let i = 0; i < p.length - 1; i += 4) { const s = p.slice(i, i + 5), x = s[Math.floor(s.length / 2)][0]; if (s.length > 1) teil[x < -.2 ? '#4a76cf' : x > .2 ? '#d43d44' : '#9a4f9c'].push(tube(s, .021, 6)); } };
  for (const th of [38, 66, 92, 118, 144]) lege(wendel(72, t => haut(kugel(rad(th + 7 * Math.sin(t * Math.PI * 8)), t * 2 * Math.PI))));
  for (let j = 0; j < 12; j++) lege(wendel(24, t => haut(kugel(rad(34 + 122 * t), rad(j * 30 + 9 * Math.sin(t * Math.PI * 4))))));
  for (const [c, g] of Object.entries(teil)) put('kap', c, join(g), { cut: true, cap: c });
  const rauf = (x: number): V3[] => glatt([[x * 1.05, 1.22, .06], [x * .8, .86, .1], [x * .95, .5, .1], haut(kugel(rad(38), x < 0 ? rad(170) : rad(10)))], 7);
  put('artl', '#3f6fcb', tube(rauf(-.34), t => .062 - .032 * t, 14)); put('venl', '#d3343c', tube(rauf(.34), t => .066 - .036 * t, 14));
  return { bodies, size: 1.3, marks: [], look: [.06, -.3], plane: { ...auf, zu: 1, auf: .1 } };
}
