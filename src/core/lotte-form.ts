import { ball, join, lathe, melt, minus, net, sBall, sCone, sEgg, tube, type Geo, type V3 } from '../lib/mesh';
import { heften, lage, lin, mal, webe, type M4, type Netz, type Stueck } from '../lib/wesen';
import type { Mimik } from './gefuehle';

/*
 * Lotte als Körper. Einheiten wie in der Zeichnung: 1 = 50 Punkte im Feld 200 × 200, Mitte (0, 0). Kopfmitte liegt bei y = 0,18, die Füße bei −1,75.
 * Kopf, Leib, Beine und Arme sind verschmolzene Grundformen, Kiemen und Schwanz biegsame Glieder.
 */
export interface Palette { body: string; shade: string; belly: string; gill: string; barb: string; cheek: string; eye: string; spots?: string; line: string }
export interface Haltung { m: Mimik; /** Blick zum Finger, −1 bis 1 */ bx: number; by: number; /** Kopf folgt */ kx: number; ky: number; /** Lidschlag links und rechts, 1 = zu */ zl: number; zr: number; /** ganze Figur: Drehung, Neigung, Höhe, Stauchung */ dreh: number; neig: number; roll: number; hoch: number; stauch: number; /** Trägheit der Kiemen: seitlich, hoch, vor */ zug: V3; /** Schwanzschlag */ schlag: number; t: number; /** Strömung 0 bis 1 */ strom: number }

const PI = Math.PI, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), glatt = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Glied mit ovalem Querschnitt: x läuft 0 bis 1, y ist die breite, z die dünne Seite */
export function glied(ry: (u: number) => number, rz: (u: number) => number, n = 20, seg = 12, schaerfe = 1): Geo {
  const g: Geo = { pos: [], nor: [], idx: [] };
  for (let i = 0; i <= n; i++) for (let j = 0; j < seg; j++) { const u = i / n, a = 2 * PI * j / seg, c = Math.cos(a), s = Math.sin(a), y = ry(u) * c, z = rz(u) * Math.sign(s) * Math.abs(s) ** schaerfe, e = .02, k = (ry(Math.min(1, u + e)) - ry(Math.max(0, u - e))) / (2 * e), ny = c / Math.max(.02, ry(u)), nz = s / Math.max(.02, rz(u)), l = Math.hypot(ny, nz); g.pos.push(u, y, z); g.nor.push(clamp(-k * .5 * Math.abs(c), -1.4, 1.4), ny / l, nz / l); }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; g.idx.push(a, b, a + seg, b, b + seg, a + seg); }
  for (const e of [0, n]) { const o = g.pos.length / 3; g.pos.push(e ? 1 : 0, 0, 0); g.nor.push(e ? 1 : -1, 0, 0); for (let j = 0; j < seg; j++) { const a = e * seg + j, b = e * seg + (j + 1) % seg; if (e) g.idx.push(o, a, b); else g.idx.push(o, b, a); } }
  return g;
}
/** Ein Kiemenast: Stiel und zwei Reihen feiner Fransen, alles in den Koordinaten des biegsamen Glieds */
function feder(len: number, je: number): Netz {
  const teile: Netz[] = [webe(glied(u => .092 * (1 - u) ** .55 + .012, u => .085 * (1 - u) ** .55 + .012, 14, 8), { mix: p => [p[0] * .35, 0], w: p => p[0], glanz: .12, duenn: .3 })];
  for (const s of [-1, 1]) for (let i = 0; i < je; i++) {
    const k = i / (je - 1), u0 = .14 + .84 * k, L = (.16 + .25 * Math.sin(PI * (.18 + .74 * k))), z = ((i * 7 + (s > 0 ? 3 : 0)) % 5 - 2) * .16, vor = .5 + .7 * k, d = Math.hypot(1, vor, z), weg: V3[] = Array.from({ length: 5 }, (_, q) => { const t = q / 4, b = t * t * .3; return [u0 + (t * vor / d + b * .5) * L / len, s * (.03 + (t / d) * L * (1 - b * .3)), z * t * L / d - b * .12]; });
    // Im Glied zählt x in Anteilen der Länge: Dicke dort mit umrechnen
    const g = tube(weg, t => .036 * (1 - t) ** .7 + .007, 5); for (let q = 0; q < g.pos.length; q += 3) { const at = weg.reduce((a, w) => (Math.hypot((w[0] - g.pos[q]) * len, w[1] - g.pos[q + 1], w[2] - g.pos[q + 2]) < Math.hypot((a[0] - g.pos[q]) * len, a[1] - g.pos[q + 1], a[2] - g.pos[q + 2]) ? w : a)); g.pos[q] = at[0] + (g.pos[q] - at[0]) / len; }
    teile.push(webe(g, { mix: p => { const r = clamp(Math.abs(p[1]) / .3, 0, 1); return [.35 + r * .65, 0]; }, w: p => p[0] * .5 + clamp(Math.abs(p[1]) / .3, 0, 1) * .6, phase: k * 5 + s, glanz: .08, duenn: p => .35 + .65 * clamp(Math.abs(p[1]) / .28, 0, 1) }));
  }
  return heften(teile);
}
const eimer = new Map<string, unknown>();
/** Jede Form wird einmal gebaut und dann behalten */
export function einmal<T>(k: string, f: () => T): T { let v = eimer.get(k) as T | undefined; if (v === undefined) { v = f(); eimer.set(k, v); } return v; }

export const kopfForm = melt(.42, sEgg([0, .03, -.06], [1.28, .86, .98]), sEgg([0, -.28, .3], [1.06, .5, .76]), sBall([-.66, .16, .56], .27), sBall([.66, .16, .56], .27));
const kopfNetz = () => einmal('kopf', () => webe(net(kopfForm, [-1.45, -.95, -1.2], [1.45, 1.02, 1.22], .062), { ao: kopfForm, aoWeite: .5, mix: p => [glatt(-.02, -.62, p[1] + p[2] * .06) * .9, glatt(-.1, -1, p[2]) * .5], glanz: p => .46 + .2 * glatt(.2, .8, p[1]), duenn: p => glatt(.75, 1.25, Math.abs(p[0])) * .5 }));
const leibForm = melt(.34, sEgg([0, -.12, .04], [.72, .6, .62]), sEgg([0, .46, -.06], [.44, .46, .4]), sEgg([-.32, -.42, .08], [.34, .26, .36]), sEgg([.32, -.42, .08], [.34, .26, .36]));
const leibNetz = () => einmal('leib', () => webe(net(leibForm, [-.92, -.85, -.78], [.92, 1.05, .86], .055), { ao: (x, y, z) => Math.min(leibForm(x, y, z), kopfForm(x, y - 1.28, z - .05)), aoWeite: .7, mix: p => [glatt(.02, .34, p[2] - Math.abs(p[0]) * .42) * .92, glatt(.1, -.6, p[2]) * .5], glanz: .5 }));
/** Bein von der Hüfte aus, mit vier Zehen nach vorn */
const beinNetz = () => einmal('bein', () => { const f = melt(.12, sCone([0, 0, 0], [.1, -.3, .1], .2, .17), sEgg([.12, -.36, .2], [.2, .12, .26]), ...[-.13, -.04, .05, .14].map(x => sBall([.12 + x * 1.15, -.4, .43 - Math.abs(x) * .4], .068))); return webe(net(f, [-.28, -.56, -.28], [.42, .26, .58], .034), { ao: f, aoWeite: .25, mix: () => [0, 0], glanz: .5 }); });
/** Arm von der Schulter aus, hängt nach unten, mit vier Fingern */
const armNetz = () => einmal('arm', () => { const f = melt(.09, sCone([0, .02, 0], [.05, -.42, .04], .165, .115), sEgg([.05, -.5, .05], [.13, .11, .1]), ...[-.1, -.033, .033, .1].map(x => sCone([.05 + x * .7, -.52, .05], [.05 + x * 1.5, -.66 + Math.abs(x) * .5, .06], .05, .04))); return webe(net(f, [-.24, -.76, -.24], [.32, .26, .24], .03), { ao: f, aoWeite: .22, mix: p => [glatt(-.3, -.7, p[1]) * .25, 0], glanz: .5, duenn: p => glatt(-.45, -.7, p[1]) * .5 }); });
/** Schwanz mit Flossensaum: innen fest, außen dünn und durchscheinend */
const schwanzNetz = (larve: boolean) => einmal(larve ? 'schwanzL' : 'schwanz', () => { const kern = (u: number) => .3 * (1 - u) ** .75 + .02, saum = (u: number) => kern(u) + (larve ? .3 * glatt(.08, .5, u) : .22) * Math.sin(PI * clamp(u * 1.04, 0, 1) ** .7) ** .8; return webe(glied(u => (u > .985 ? .03 : saum(u)), u => kern(u) * (larve ? .8 : .85) + .012, 26, 20, 1.7), { mix: p => { const r = clamp((Math.abs(p[1]) - kern(p[0]) * .8) / .22, 0, 1); return [r * .1, r * .62]; }, w: p => p[0], glanz: .1, duenn: p => glatt(.6, 1.25, Math.abs(p[1]) / kern(p[0])) }); });
const augeNetz = () => einmal('auge', () => webe(ball([0, 0, 0], 1, 20), { glanz: 1 }));
/** Leib einer Larve: schmal und ohne Beine */
const larveNetz = () => einmal('larve', () => { const f = melt(.32, sEgg([0, .3, 0], [.46, .5, .42]), sEgg([.02, -.2, -.03], [.4, .46, .38]), sEgg([.16, -.56, -.06], [.3, .28, .28])); return webe(net(f, [-.65, -1.0, -.62], [.7, .98, .6], .05), { ao: (x, y, z) => Math.min(f(x, y, z), kopfForm(x, y - 1.1, z)), aoWeite: .6, mix: p => [glatt(0, .3, p[2] - Math.abs(p[0]) * .4) * .9, 0], glanz: .5 }); });
const kugel = (r = 1, n = 22) => einmal(`kugel${r}/${n}`, () => webe(ball([0, 0, 0], r, n), { glanz: 1 }));
const scheibe = () => einmal('scheibe', () => { const g: Geo = { pos: [0, 0, 0], nor: [0, 1, 0], idx: [] }; for (let i = 0; i <= 28; i++) { const a = 2 * PI * i / 28; g.pos.push(Math.cos(a), 0, Math.sin(a)); g.nor.push(0, 1, 0); if (i) g.idx.push(0, i + 1, i); } return webe(g); });

/* ── Accessoires, räumlich ── */
const ringWeg = (rx: number, ry: number, n = 28): V3[] => Array.from({ length: n + 1 }, (_, i) => { const a = 2 * PI * i / n; return [Math.cos(a) * rx, Math.sin(a) * ry, 0]; });
/** Punkt auf der Kopfhaut in Richtung a (0 = vorn) auf Höhe y, mit etwas Abstand */
const aufKopf = (a: number, y: number, ab: number): V3 => { let r = 1.9; for (let i = 0; i < 40; i++) r -= (kopfForm(Math.sin(a) * r, y, Math.cos(a) * r) - ab) * .8; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
const reifWeg = (y: number, vorn: number, ab: number, n = 44): V3[] => Array.from({ length: n + 1 }, (_, i) => { const a = 2 * PI * i / n; return aufKopf(a, y + Math.cos(a) * vorn, ab); });
interface Ding { netz: () => Netz; f: string[]; art?: Stueck['art']; glanz?: number; alpha?: number; gluehen?: number; am: 'kopf' | 'leib' }
const DINGE: Record<string, Ding[]> = {
  brille: [{ am: 'kopf', f: ['#2a2f45'], glanz: 1.6, netz: () => einmal('brille', () => webe(join([...[-1, 1].map(s => { const g = tube(ringWeg(.37, .35), .042, 8); for (let i = 0; i < g.pos.length; i += 3) { const x = g.pos[i], z = g.pos[i + 2]; g.pos[i] = s * .64 + x * .95 + z * .3 * s; g.pos[i + 1] += .12; g.pos[i + 2] = 1.03 + z - x * s * .3; } return g; }), tube([[-.29, .17, 1.12], [-.14, .23, 1.17], [0, .25, 1.18], [.14, .23, 1.17], [.29, .17, 1.12]], .04, 8), ...[-1, 1].map(s => tube([[s * .98, .16, .92], [s * 1.2, .2, .62], [s * 1.3, .2, .2]], .036, 8))]), { glanz: .8 })) },
    ...[-1, 1].map((s): Ding => ({ am: 'kopf', f: ['#dff6ff', '#ffffff'], art: 'glas', alpha: .32, netz: () => einmal(`glas${s}`, () => { const g = ball([0, 0, 0], .345, 10); for (let i = 0; i < g.pos.length; i += 3) { const x = g.pos[i], z = g.pos[i + 2] * .12; g.pos[i] = s * .64 + x * .95; g.pos[i + 1] += .12; g.pos[i + 2] = 1.035 + z - x * s * .3; } return webe(g); }) }))],
  stetho: [{ am: 'leib', f: ['#2f4a63'], glanz: 1.3, netz: () => einmal('stetho', () => webe(join([tube([[-.5, .66, -.1], [-.6, .42, .28], [-.42, .06, .56], [-.12, -.16, .64], [.12, -.16, .64], [.42, .06, .56], [.6, .42, .28], [.5, .66, -.1]].flatMap((p, i, a) => (i < a.length - 1 ? [0, .34, .67].map(t => p.map((v, k) => v + (a[i + 1][k] - v) * t) as V3) : [p as V3])), .042, 8), tube([[0, -.17, .65], [.03, -.27, .66], [0, -.34, .65]], .036, 8)]), { glanz: .7 })) },
    { am: 'leib', f: ['#dbe3ee', '#8fa3b8'], glanz: 2, netz: () => einmal('scheibeS', () => { const g = lathe([[0, -.05], [.13, -.05], [.15, -.02], [.15, .02], [.13, .05], [.1, .05], [.09, .035], [0, .035]], 24); for (let i = 0; i < g.pos.length; i += 3) { const [y, z, b, c] = [g.pos[i + 1], g.pos[i + 2], g.nor[i + 1], g.nor[i + 2]]; g.pos[i + 1] = -.42 - z; g.pos[i + 2] = .63 + y; g.nor[i + 1] = -c; g.nor[i + 2] = b; } return webe(g, { glanz: 1, mix: p => [Math.hypot(p[0], p[1] + .42) < .09 ? .7 : 0] }); }) }],
  haube: [{ am: 'kopf', f: ['#3fa796', '#2a7f71', '#8fdccd'], glanz: .5, netz: () => einmal('haube', () => { const a = sEgg([0, .1, -.08], [1.33, .97, 1.04]), b = minus(melt(.12, a, sEgg([0, .5, -.3], [1, .62, .8])), sEgg([0, .03, -.06], [1.27, .85, .97]), (_x, y, z) => y - .34 - z * .12); return webe(net(b, [-1.5, .2, -1.3], [1.5, 1.35, 1.15], .062), { ao: b, aoWeite: .2, mix: p => [glatt(.52, .44, p[1] - p[2] * .12), glatt(.9, 1.1, p[1]) * .5] }); }) }],
  lampe: [{ am: 'kopf', f: ['#2a2f45', '#d7dee8'], glanz: 1.4, netz: () => einmal('lampe', () => { const g = lathe([[0, -.09], [.2, -.09], [.23, -.04], [.23, .07], [.2, .11], [.165, .11], [.15, .06], [0, .05]], 26); for (let i = 0; i < g.pos.length; i += 3) { const [y, z, b, c] = [g.pos[i + 1], g.pos[i + 2], g.nor[i + 1], g.nor[i + 2]], ca = Math.cos(.55), sa = Math.sin(.55); g.pos[i + 1] = .6 + y * sa - z * ca; g.pos[i + 2] = .8 + y * ca + z * sa; g.nor[i + 1] = b * sa - c * ca; g.nor[i + 2] = b * ca + c * sa; } return heften([webe(tube(reifWeg(.42, .1, .015), .052, 6), { glanz: .4 }), webe(g, { glanz: .9, mix: () => [1] })]); }) },
    { am: 'kopf', f: ['#fff3b0', '#ffd55c'], art: 'schein', gluehen: .7, netz: () => einmal('birne', () => webe(ball([0, .68, .92], .15, 12))) },
    { am: 'kopf', f: ['#fff3b0', '#fff3b0'], art: 'schein', alpha: .13, netz: () => einmal('kegel', () => webe(tube(Array.from({ length: 9 }, (_, i): V3 => [0, .72 + i * .11, .98 + i * .19]), t => .15 + t * .5, 22), { duenn: p => clamp((p[2] - .98) / 1.5, 0, 1) })) }],
  krone: [{ am: 'kopf', f: ['#f7b92e', '#ffe48f', '#d93862'], glanz: 2.2, netz: () => einmal('krone', () => { const n = 5, g: Geo = { pos: [], nor: [], idx: [] }, seg = 80; for (let i = 0; i <= seg; i++) { const a = 2 * PI * i / seg, z = Math.abs((i * n / seg) % 1 - .5) * 2, h = .2 + .36 * z ** 1.3, R = .56 + .1 * z; for (const [r, y, q] of [[.54, 0, 1], [R, h, 1], [R - .05, h, -1], [.49, 0, -1]] as [number, number, number][]) { g.pos.push(Math.sin(a) * r, y, Math.cos(a) * r); g.nor.push(Math.sin(a) * q * .97, .25 * q, Math.cos(a) * q * .97); } if (i) for (let k = 0; k < 3; k++) { const o = (i - 1) * 4 + k, w = i * 4 + k; g.idx.push(o, w, o + 1, w, w + 1, o + 1); } } const perl = join(Array.from({ length: n }, (_, i) => { const a = 2 * PI * i / n; return ball([Math.sin(a) * .66, .6, Math.cos(a) * .66], .062, 8); })), rot = join(Array.from({ length: n }, (_, i) => { const a = 2 * PI * (i + .5) / n; return ball([Math.sin(a) * .56, .1, Math.cos(a) * .56], .055, 8); })), hebe = (x: Geo) => { for (let i = 0; i < x.pos.length; i += 3) { x.pos[i + 1] += .74; x.pos[i + 2] -= .08; } return x; }; return heften([webe(hebe(g), { glanz: .9 }), webe(hebe(perl), { glanz: 1, mix: () => [1] }), webe(hebe(rot), { glanz: 1, mix: () => [0, 1] })]); }) }],
  laterne: [{ am: 'kopf', f: ['#33406a'], glanz: .9, netz: () => einmal('laterne', () => webe(tube(Array.from({ length: 22 }, (_, i): V3 => { const t = i / 21; return [.05 + t * 1.2, .82 + Math.sin(t * PI * .86) * .74, .1 + t * .85]; }), t => .055 * (1 - t) + .022, 8))) },
    { am: 'kopf', f: ['#fff6cf', '#ffd35c'], art: 'schein', gluehen: .8, netz: () => einmal('licht', () => webe(ball([1.26, 1.02, .96], .19, 14))) }, { am: 'kopf', f: ['#ffe9a3', '#ffd35c'], art: 'schein', alpha: .22, netz: () => einmal('hof', () => webe(ball([1.26, 1.02, .96], .4, 14))) }],
};

/** Größe je Entwicklungsstufe: Ei, Larve, Larve mit Vorderbeinen, Jungtier, ausgewachsen */
const GROSS = [1, .8, .86, .93, 1], KIEME = [.5, .62, .76, .9, 1];
const KI: [number, number, number, number][] = [[1.04, -.2, -.14, 1.86], [1.1, .17, -.2, 1.3], [.9, .5, -.22, .82]];
interface Farben { body: V3; shade: V3; belly: V3; gill: V3; barb: V3; cheek: V3; eye: V3; spots: V3; line: V3 }
const farben = (p: Palette): Farben => einmal(`f${p.body}${p.gill}${p.eye}`, () => { const b = p.body === 'split' ? '#fbe1e0' : p.body; return { body: lin(b), shade: lin(p.shade), belly: lin(p.belly), gill: lin(p.gill), barb: lin(p.barb), cheek: lin(p.cheek), eye: lin(p.eye), spots: lin(p.spots ?? b), line: lin(p.line) }; });
/** Baut alle Teile für ein Bild. Reihenfolge ist egal, die Bühne sortiert selbst. */
export function lotteStuecke(H: Haltung, p: Palette, morph: string, item: string, step: number, basis?: M4): Stueck[] {
  const m = H.m, F = farben(p), out: Stueck[] = [], larve = step < 3, ei = step === 0, gl = KIEME[step], sk = ei ? .68 : GROSS[step], T = H.t, wipp = Math.sin(T * 2.1 * m.ht), hub = Math.abs(m.hu) * (m.hu > .08 ? Math.abs(wipp) * 1.3 : wipp * .5), zit = m.zi ? Math.sin(T * 43) * .012 * m.zi : 0;
  const halb = p.body === 'split' ? lin('#4a4660') : null, sss: [number, number, number, number] = morph === 'melanoid' || morph === 'nacht' ? [.45, .4, 1, .5] : morph === 'gfp' ? [.6, 1, .3, .7] : [1, .36, .3, .62], haut = { durch: sss, glanz: morph === 'melanoid' ? 1.35 : 1, gluehen: morph === 'gfp' ? .12 : morph === 'nacht' ? .07 : 0, halb };
  const fleck = p.spots ? { fleckF: F.spots, fleck: (morph === 'nacht' ? [4.4, .2, .95, .9] : morph === 'gold' ? [4.6, .3, .6, .1] : [3.3, .44, .72, 0]) as [number, number, number, number] } : {};
  // Boden bleibt, die Figur wippt und staucht sich darüber
  const boden = ei ? 0 : -1.78, atmen = 1 + Math.sin(T * 1.7 * m.kt) * .008, st = H.stauch + hub * .35, wurzel = mal(basis ?? lage(), mal(lage([zit - (ei ? .08 : 0), boden + (ei ? .38 : 0) + H.hoch + Math.max(0, hub) * (m.hu > .08 ? 1.2 : .4), 0], [H.neig, H.dreh, H.roll + zit]), mal(lage([0, 0, 0], [0, 0, 0], [sk * (1 - st * .5), sk * (1 + st), sk * (1 - st * .5)]), lage([0, -boden, 0]))));
  const k = mal(wurzel, mal(lage([0, -.5, -.1]), mal(lage([0, 0, 0], [m.hx + H.ky, m.hy + H.kx, m.hz]), lage([0, .68, .1]))));
  // Kopf mit gemaltem Mund, Brauen und Wangen: So bleibt jede Linie in jeder Größe scharf
  out.push({ netz: kopfNetz(), art: 'gesicht', m: k, f: [F.body, F.belly, F.shade], ...haut, ...fleck, linie: F.line, wange: [...F.cheek, Math.min(1, m.w * .8)], wangeP: [.93, -.24, .3], mund: { b: m.mb * (1 - .16 * m.kau * (.5 + .5 * Math.sin(T * 5.2))), x: m.kau * Math.sin(T * 2.6) * .03, y: -.3, k: m.mk * .5, o: m.mo, s: m.ms + m.kau * Math.sin(T * 5.2) * .1, z: m.mz, w: m.mw, d: .036 }, braue: { x: .6, b: .15, y: m.by, n: m.bn, k: m.bk, a: m.ba, u: m.bu } });
  for (const s of [-1, 1]) {
    const zu = s < 0 ? H.zl : H.zr, t = m.t + (-.06 - m.t) * zu, u = m.u + (-.04 - m.u) * zu, bo = m.k + (.5 - m.k) * zu * (m.t > .3 ? 1 : 0);
    out.push({ netz: augeNetz(), art: 'auge', m: mal(k, lage([s * .63, .08, .845], [-.15, s * .27, 0], [.295, .315, .22])), f: [F.body, F.eye, lin(morph === 'nacht' ? '#7f6be0' : morph === 'gfp' ? '#1f8a4c' : p.eye === '#2A1B2B' ? '#7a3f63' : p.eye), lin('#ffffff')], halb: null, durch: sss, gluehen: haut.gluehen, linie: F.line, seite: s, blick: { x: clamp(m.gx + H.bx * .5, -.62, .62) - s * .27 * .5, y: clamp(m.gy + H.by * .42, -.5, .5), t, u, n: m.n, k: bo, p: m.p, q: m.p } });
    if (halb && s > 0) out[out.length - 1].f[0] = halb;
  }
  // Kiemen: sechs Federn, die der Strömung und jeder Kopfbewegung nachhängen
  const lens = [.74, .86, .78];
  for (const s of [-1, 1]) KI.forEach(([x, y, z, a], i) => {
    const w = a - m.ki * .2 * (i + .6), len = lens[i] * gl, d: V3 = [s * Math.sin(w), Math.cos(w), -.28], bie = (u: number): V3 => { const q = u * u, stm = Math.sin(T * 1.3 * m.kt + i * 1.1 + s) * .07 * H.strom + Math.sin(T * .7 + i * 2) * .04 * H.strom; return [(-H.zug[0] * .5 + stm * d[1]) * q, (-H.zug[1] * .5 - .1 + m.ki * .1 + stm * Math.abs(d[0])) * q, (-H.zug[2] * .4 - .1) * q]; };
    const kurve = Array.from({ length: 6 }, (_, j): V3 => { const u = j / 5, b = bie(u); return [x * s + d[0] * len * u + b[0], y + d[1] * len * u + b[1], z + d[2] * len * u + b[2]]; });
    out.push({ netz: einmal(`feder${i}`, () => feder(lens[i], 13)), art: 'glied', m: k, f: [F.gill, F.barb, F.barb], kurve, quer: [0, 0, 1], durch: [1, .5, .45, morph === 'gfp' ? .8 : .7], gluehen: morph === 'gfp' ? .34 : morph === 'nacht' ? .4 : .3, glanz: .8, welle: [.02, .025, .06 * (.4 + H.strom * .6), 2.4 * m.kt, 7] });
  });
  const hb = Math.sin(T * 1.15 * m.ht) * .07 + H.schlag, K: V3[] = larve ? [[.04, -1.22, -.08], [.2, -1.52, -.1], [.5, -1.68, -.06 + hb * .3], [.84, -1.6, .04 + hb * .6], [1.12, -1.3 + hb * .3, .1 + hb], [1.22, -.9 + hb * .5, .1 + hb * 1.3]] : [[.02, -1.36, -.26], [.42, -1.5, -.42], [.9, -1.46, -.36 + hb * .3], [1.3, -1.2, -.2 + hb * .6], [1.5 + hb * .1, -.82, -.1 + hb], [1.45 + hb * .25, -.44, -.05 + hb * 1.4]];
  out.push({ netz: schwanzNetz(larve), art: 'glied', m: wurzel, f: halb ? [halb, F.belly, F.gill] : [F.body, F.belly, F.barb], kurve: K, quer: [0, 0, 1], ...haut, halb: null, durch: [...sss.slice(0, 3), .8] as [number, number, number, number], gluehen: haut.gluehen + .16, welle: [0, 0, .05, 1.7, 5] });
  if (larve) out.push({ netz: larveNetz(), art: 'haut', m: mal(wurzel, lage([0, -.92, -.04], [0, 0, 0], [atmen, 1, atmen])), f: [F.body, F.belly, F.shade], ...haut, ...fleck });
  else {
    out.push({ netz: leibNetz(), art: 'haut', m: mal(wurzel, lage([0, -1.1, -.04], [0, 0, 0], [atmen, 1, atmen])), f: [F.body, F.belly, F.shade], ...haut, ...fleck });
    for (const s of [-1, 1]) out.push({ netz: beinNetz(), art: 'haut', m: mal(wurzel, lage([s * .34, -1.3, .12], [0, s * .22, 0], [s, 1, 1])), f: halb && s > 0 ? [halb, F.belly, F.shade] : [F.body, F.belly, F.shade], ...haut, halb: null });
  }
  if (step >= 2) for (const s of [-1, 1]) { const roh = s < 0 ? m.al : m.ar, vor = Math.max(0, m.av), a = Math.min(1.62, roh) * (1 - .3 * Math.min(1.6, vor)), lang = 1 + .2 * Math.min(1.6, roh), swing = Math.sin(T * 1.6 * m.ht * (roh > 1.4 && m.ht > 1.5 ? 2.2 : 1) + s) * (roh > 1.4 && vor < .5 ? .2 : .06); out.push({ netz: armNetz(), art: 'haut', m: mal(wurzel, lage([s * (larve ? .36 : .5), larve ? -.74 : -.74, .14], [-m.av * .62 - .12 - .28 * Math.min(1, a), -s * vor * .62, s * (.34 + a + swing)], [s * (larve ? .8 : 1), (larve ? .8 : 1) * lang, larve ? .8 : 1])), f: halb && s > 0 ? [halb, F.belly, F.shade] : [F.body, F.belly, F.shade], ...haut, halb: null }); }
  for (const d of DINGE[item] ?? []) if (d.am === 'kopf' || !larve) out.push({ netz: d.netz(), art: d.art ?? 'haut', m: d.am === 'kopf' ? k : mal(wurzel, lage([0, -1.1, -.04])), f: d.f.map(lin), glanz: d.glanz, alpha: d.alpha, gluehen: d.gluehen });
  if (ei) { const e = basis ?? lage(); out.push({ netz: kugel(1.62, 30), art: 'glas', m: mal(e, lage([0, .02, 0], [0, 0, 0], 1 + Math.sin(T * 1.2) * .006)), f: [lin('#bfeef0'), lin('#f4ffff')], alpha: .62 }, { netz: kugel(1.28, 24), art: 'glas', m: mal(e, lage([0, .02, 0])), f: [lin('#eafcfc'), lin('#ffffff')], alpha: .2 }); }
  out.push({ netz: scheibe(), art: 'schatten', m: mal(basis ?? lage(), lage([ei ? 0 : .12, -1.8, .05], [0, 0, 0], [(ei ? 1.1 : 1.05) * (1 - Math.min(.5, H.hoch * .4)), 1, .5])), f: [[.004, .03, .045]], alpha: .34 * (1 - Math.min(.7, H.hoch * .6)) });
  return out;
}
export const ruhig = (m: Mimik): Haltung => ({ m, bx: 0, by: 0, kx: 0, ky: 0, zl: 0, zr: 0, dreh: 0, neig: 0, roll: 0, hoch: 0, stauch: 0, zug: [0, 0, 0], schlag: 0, t: 1.2, strom: 1 });
export { kugel, scheibe };
/** Alle Netze, die jede Lotte braucht, als kleine Arbeitsschritte */
export const vorbauen = (): (() => unknown)[] => [kopfNetz, leibNetz, beinNetz, armNetz, augeNetz, () => schwanzNetz(false), ...[.74, .86, .78].map((l, i) => () => einmal(`feder${i}`, () => feder(l, 13))), scheibe];
