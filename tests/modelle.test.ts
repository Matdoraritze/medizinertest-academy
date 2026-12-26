import { describe, expect, it } from 'vitest';
import { skillName } from '../src/content';
import { form, HELIX, mitte, molekuel, strang, type Mol } from '../src/core/modell-form';
import { MODELLE } from '../src/core/modelle';
import { cross, dot, len, net, norm, sBall, sub, type V3 } from '../src/lib/mesh';
import { Rng } from '../src/lib/rng';
import { modellQuiz } from '../src/screens/modelle';

const nach = (m: Mol, i: number) => m.bonds.flatMap(b => (b.a === i ? [b.b] : b.b === i ? [b.a] : [])), grad = (m: Mol, c: number, a: number, b: number) => Math.acos(dot(norm(sub(m.atoms[a].at, m.atoms[c].at)), norm(sub(m.atoms[b].at, m.atoms[c].at)))) * 180 / Math.PI;
const Z = { H: 1, C: 6, N: 7, O: 8 };
/** Rangfolge nach Cahn, Ingold und Prelog über den Baum der Nachbarn, Ebene für Ebene */
function rang(m: Mol, c: number) {
  const baum = (von: number, zu: number, tiefe: number): number[][] => { // je Ebene die sortierten Ordnungszahlen
    let reihe = [{ von, zu }]; const e: number[][] = [[Z[m.atoms[zu].e]]];
    for (let t = 0; t < tiefe; t++) { const gruppen = reihe.map(r => nach(m, r.zu).filter(x => x !== r.von).flatMap(x => { const k = m.bonds.find(b => (b.a === x && b.b === r.zu) || (b.b === x && b.a === r.zu))!.k; return Array.from({ length: k }, () => ({ von: r.zu, zu: x })); }).sort((a, b) => Z[m.atoms[b.zu].e] - Z[m.atoms[a.zu].e])); reihe = gruppen.flat(); e.push(gruppen.flatMap(g => [...g.map(x => Z[m.atoms[x.zu].e]), 0, 0, 0].slice(0, 3))); }
    return e;
  };
  const cmp = (a: number[][], b: number[][]) => { for (let i = 0; i < a.length; i++) for (let j = 0; j < Math.max(a[i].length, b[i].length); j++) { const d = (b[i][j] ?? 0) - (a[i][j] ?? 0); if (d) return d; } return 0; };
  return nach(m, c).map(i => ({ i, b: baum(c, i, 3) })).sort((x, y) => cmp(x.b, y.b)).map(x => x.i);
}
/** R oder S: kleinste Gruppe weg von der betrachtenden Person, dann Drehsinn von 1 nach 2 nach 3 */
const rs = (m: Mol, c: number) => { const [a, b, d, h] = rang(m, c).map(i => sub(m.atoms[i].at, m.atoms[c].at)); expect(h).toBeDefined(); return dot(cross(a, b), d) > 0 ? 'S' : 'R'; };

describe('3D-Modelle: Geometrie der Moleküle', () => {
  it('hat die richtigen Winkel', () => {
    for (const [id, w] of [['ch4', 109.47], ['nh3', 107], ['h2o', 104.5], ['co2', 180], ['c2h4', 121.5]] as const) { const m = molekuel(id), k = m.winkel!; expect(grad(m, k.c, k.a, k.b), id).toBeCloseTo(w, 1); expect(k.t.replace(',', '.')).toContain(String(id === 'ch4' ? 109.5 : w)); }
    const m = molekuel('ch4'), h = nach(m, 0); for (const a of h) for (const b of h) if (a < b) expect(grad(m, 0, a, b)).toBeCloseTo(109.47, 1);
    const e = molekuel('c2h4'); for (const a of e.atoms) expect(a.at[1]).toBeCloseTo(0, 6); // Ethen ist flach
    const n = molekuel('nh3'); expect(n.pairs).toHaveLength(1); for (const b of nach(n, 0)) expect(grad(n, 0, b, nach(n, 0).find(x => x !== b)!)).toBeCloseTo(107, 1); expect(molekuel('h2o').pairs).toHaveLength(2);
  });
  it('unterscheidet L- und D-Alanin als echte Spiegelbilder', () => {
    const l = molekuel('l-ala'), d = molekuel('d-ala'), c = l.atoms.findIndex(a => a.part === 'ca');
    expect(rs(l, c)).toBe('S'); expect(rs(d, c)).toBe('R'); expect(l.atoms.map(a => a.e).sort().join('')).toBe('CCCHHHHHHHNOO');
    // Text: H zeigt weg, dann läuft NH2 → COOH → CH3 bei L gegen den Uhrzeigersinn
    const p = (t: string) => sub(l.atoms[nach(l, c).find(i => l.atoms[i].part === t)!].at, l.atoms[c].at); expect(dot(cross(p('n'), p('cooh')), p('me'))).toBeGreaterThan(0);
  });
  it('baut Glucose mit den richtigen Zentren, α und β nur an C1 verschieden', () => {
    for (const [id, c1] of [['glc-a', 'S'], ['glc-b', 'R']] as const) {
      const m = molekuel(id), ring = [0, 1, 2, 3, 4]; expect(ring.map(i => rs(m, i)).join(''), id).toBe(`${c1}RSSR`);
      expect(m.atoms.map(a => a.e).sort().join('')).toBe('CCCCCCHHHHHHHHHHHHOOOOOO');
      const o = m.atoms.findIndex(a => a.part === 'oh1' && a.e === 'O'), v = norm(sub(m.atoms[o].at, m.atoms[0].at)); expect(Math.abs(v[1])).toBeCloseTo(c1 === 'S' ? 1 : 1 / 3, 1);
      expect(nach(m, 0).filter(i => m.atoms[i].e === 'O')).toHaveLength(2); // C1 hängt an zwei O
    }
  });
  it('hält Bindungslängen ein und lässt keine Atome ineinander liegen', () => {
    for (const id of ['ch4', 'nh3', 'h2o', 'co2', 'c2h4', 'l-ala', 'd-ala', 'glc-a', 'glc-b']) {
      const m = molekuel(id), val = { H: 1, C: 4, N: 3, O: 2 };
      m.atoms.forEach((a, i) => expect(m.bonds.reduce((s, b) => s + (b.a === i || b.b === i ? b.k : 0), 0), `${id} ${a.e}${i}`).toBe(val[a.e]));
      for (const b of m.bonds) { const l = len(sub(m.atoms[b.a].at, m.atoms[b.b].at)); expect(l, id).toBeGreaterThan(.94); expect(l, id).toBeLessThan(1.6); }
      for (let i = 0; i < m.atoms.length; i++) for (let j = 0; j < i; j++) if (!nach(m, i).includes(j)) expect(len(sub(m.atoms[i].at, m.atoms[j].at)), `${id} ${i}-${j}`).toBeGreaterThan(1.5);
    }
  });
  it('windet DNA rechtsherum, mit großer und kleiner Furche', () => {
    const [a, b, c, d] = [0, 1, 2, 3].map(i => strang(i, 0)), v1 = sub(b, a), v2 = sub(c, b), v3 = sub(d, c); expect(dot(v1, cross(v2, v3))).toBeGreaterThan(0);
    expect(HELIX.versatz).toBeLessThan(180); const f = form('dna', 'd'), hb = f.bodies.find(x => x.part === 'hb')!, je = hb.geo.pos.length / 3 / [...HELIX.folge].reduce((s, x) => s + ('GC'.includes(x) ? 3 : 2), 0); expect(Number.isInteger(je)).toBe(true);
    // Stränge laufen gegeneinander: 5′ und 3′ sind oben und unten vertauscht
    const oben = f.marks.filter(m => m.at[1] > 0).map(m => m.t).sort(), unten = f.marks.filter(m => m.at[1] < 0).map(m => m.t).sort(); expect(oben).toEqual(['3′', '5′']); expect(unten).toEqual(['3′', '5′']);
  });
});
describe('3D-Modelle: Körper und Fragen', () => {
  it('baut geschlossene Netze', () => {
    const g = net(sBall([0, 0, 0], 1), [-1.2, -1.2, -1.2], [1.2, 1.2, 1.2], .12), kanten = new Map<string, number>(); for (let i = 0; i < g.idx.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const p = g.idx[i + a], q = g.idx[i + b]; kanten.set(`${p}>${q}`, (kanten.get(`${p}>${q}`) ?? 0) + 1); }
    for (const k of kanten.keys()) { const [p, q] = k.split('>'); expect(kanten.get(`${q}>${p}`)).toBe(1); }
    let vol = 0; const P = (i: number): V3 => [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]]; for (let i = 0; i < g.idx.length; i += 3) vol += dot(P(g.idx[i]), cross(P(g.idx[i + 1]), P(g.idx[i + 2]))) / 6; expect(vol).toBeGreaterThan(4.05); expect(vol).toBeLessThan(4.3);
  });
  it('kennt zu jedem Teil einen Körper und passt in die Grafikkarte', () => {
    for (const m of MODELLE) for (const t of m.paar ? [{ ...m.tabs[0], id: 'l' }, { ...m.tabs[0], id: 'd' }] : m.tabs) {
      const f = form(m.id, t.id), da = new Set(f.bodies.map(b => b.part)); for (const x of t.teile) expect(da.has(x.id), `${m.id}/${t.id}/${x.id}`).toBe(true); for (const x of da) if (x) expect(t.teile.some(y => y.id === x), `${m.id} ${x}`).toBe(true);
      for (const b of f.bodies) { const n = b.geo.pos.length / 3; expect(n, `${m.id} ${b.part}`).toBeLessThan(65536); expect(n).toBeGreaterThan(0); expect(b.geo.nor.length).toBe(b.geo.pos.length); expect(b.geo.pos.every(Number.isFinite) && b.geo.nor.every(Number.isFinite), `${m.id} ${b.part}`).toBe(true); expect(Math.max(...[b.geo.idx.reduce((s, v) => Math.max(s, v), 0)])).toBeLessThan(n); }
      if (m.raum) expect(form(m.id, t.id, true).bodies.length).toBeGreaterThan(0);
    }
  });
  it('zeigt das Herz richtig herum', () => {
    const f = form('herz', 'h'), p = (t: string) => mitte(f, t); // x zeigt zur linken Körperseite, z nach vorn
    expect(p('ra')[0]).toBeLessThan(p('la')[0]); expect(p('rv')[0]).toBeLessThan(p('lv')[0]); expect(p('rv')[2]).toBeGreaterThan(p('lv')[2]); expect(p('la')[2]).toBeLessThan(p('ra')[2]); expect(p('ra')[1]).toBeGreaterThan(p('rv')[1]); expect(p('hohl')[0]).toBeLessThan(p('ra')[0] + .15); expect(p('pulm')[2]).toBeGreaterThan(p('aort')[2]);
  });
  it('stellt eindeutige Fragen mit vier Antworten', () => {
    for (const m of MODELLE) {
      expect(m.fragen.length, m.id).toBeGreaterThanOrEqual(5); const w = m.practice.split('/'); expect(w.slice(0, 3).join('/')).toBe('/play/skill'); expect(skillName(w[3] as 'natwi', w[4]), m.practice).not.toBe(w[4]);
      for (let seed = 0; seed < 12; seed++) for (const q of modellQuiz(m, new Rng(seed), true)) { expect(new Set(q.opts).size, `${m.id} ${q.q}`).toBe(4); expect(q.right).toBeGreaterThanOrEqual(0); expect(q.opts[q.right]).toBeTruthy(); }
      expect(modellQuiz(m, new Rng(1), false).every(q => q.f.k === 'frage')).toBe(true); expect(modellQuiz(m, new Rng(1), false).length).toBeGreaterThan(1);
      for (const t of m.tabs) for (const x of t.teile) expect(x.t.length, x.n).toBeGreaterThan(60);
    }
  });
});
