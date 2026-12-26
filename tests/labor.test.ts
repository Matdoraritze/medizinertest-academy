import { describe, expect, it } from 'vitest';
import { skillName } from '../src/content';
import { SIMS } from '../src/components/labor';
import { AUFTRAEGE, gas, GAS, ggw, GGW, ggwSchritt, Kc, LABORE, osm, OSM, PLATZT, tempo, type GasS, type GgwS, type OsmS } from '../src/core/labor';

const lauf = (s: { step(dt: number): void }, sek: number) => { for (let i = 0; i < sek * 60; i++) s.step(1 / 60); };
describe('Teilchenlabor: Gesetze', () => {
  it('rechnet mit dem idealen Gasgesetz', () => {
    expect(gas(GAS).p).toBeCloseTo(99.77, 1); expect(gas({ ...GAS, T: 600 }).p / gas(GAS).p).toBeCloseTo(2, 6); // 1 mol, 300 K, 25 l sind rund 1 bar
    const f = gas({ ...GAS, fest: 'p', p: 101.325, T: 273.15 }); expect(f.V).toBeCloseTo(22.41, 1); expect(tempo(1200)).toBe(2); // molares Volumen unter Normbedingungen
    for (const n of [.5, 1.5]) for (const T of [200, 450]) for (const p of [100, 250]) { const g = gas({ fest: 'p', p, V: 0, T, n }); expect(g.V).toBeLessThanOrEqual(60); expect(g.V).toBeGreaterThan(3); } // passt immer in den Zylinder
  });
  it('kennt isoton, hypoton und hyperton und den Sonderfall Harnstoff', () => {
    expect(osm(OSM)).toMatchObject({ osmol: 300, v: 1, tonus: 'isoton', platzt: false }); expect(osm({ stoff: 'zucker', c: 300 }).tonus).toBe('isoton'); expect(osm({ stoff: 'zucker', c: 150 }).tonus).toBe('hypoton'); expect(osm({ stoff: 'salz', c: 300 }).v).toBeCloseTo(.7, 6);
    for (const c of [0, 300, 600]) expect(osm({ stoff: 'harn', c })).toMatchObject({ tonus: 'hypoton', platzt: true, osmol: c });
  });
  it('trifft das Gleichgewicht von N2O4 und NO2', () => {
    expect(Kc(298) * .08314 * 298).toBeCloseTo(.148, 6); // Kp bei 25 °C in bar
    for (const s of [GGW, { ...GGW, T: 350 }, { ...GGW, V: 10 }, { ...GGW, plus: 1 }] as GgwS[]) { const z = ggw(s); expect((z.mono / s.V) ** 2 / (z.dim / s.V)).toBeCloseTo(Kc(s.T), 8); expect(z.dim + z.mono / 2).toBeCloseTo(1 + s.plus / 2, 8); // Stoffmenge an Stickstoff bleibt
      let m = { dim: 1 + s.plus / 2, mono: 0, hin: 0, her: 0 }; for (let i = 0; i < 60 * 60; i++) m = ggwSchritt(m, s, 1 / 60); expect(m.mono).toBeCloseTo(z.mono, 2); expect(m.hin).toBeCloseTo(m.her, 3); }
    // Katalysator: gleiche Lage, schneller da
    const zeit = (kat: boolean) => { const s = { ...GGW, kat }, z = ggw(s); let m = { dim: 1, mono: 0, hin: 0, her: 0 }, t = 0; while (m.mono < z.mono * .95) { m = ggwSchritt(m, s, 1 / 60); t++; } return t; }; expect(ggw({ ...GGW, kat: true })).toEqual(ggw(GGW)); expect(zeit(false) / zeit(true)).toBeGreaterThan(4);
  });
});
describe('Teilchenlabor: Aufträge', () => {
  it('hat zu jedem Auftrag die Antwort, die das Gesetz verlangt', () => {
    const p = (a: { von: GasS; zu: GasS }) => gas(a.zu).p / gas(a.von).p, V = (a: { von: GasS; zu: GasS }) => gas(a.zu).V / gas(a.von).V, G = AUFTRAEGE.gas, O = AUFTRAEGE.osmose, Q = AUFTRAEGE.gleichgewicht;
    expect(p(G[0])).toBeCloseTo(2, 6); expect(G[0].opts[0]).toContain('verdoppelt'); expect(p(G[1])).toBeCloseTo(1.09, 6); expect(G[1].opts[0]).toContain('9 %'); expect(V(G[2])).toBeCloseTo(.5, 6); expect(G[2].opts[0]).toContain('halbiert'); expect(p(G[3])).toBeCloseTo(4, 6); expect(G[3].opts[0]).toContain('vervierfacht'); expect(p(G[4])).toBeCloseTo(1, 6); expect(G[4].opts[0]).toContain('gleich'); expect(tempo(G[5].zu.T) / tempo(G[5].von.T)).toBeCloseTo(Math.SQRT2, 6);
    const v = (s: OsmS) => osm(s).v; expect(v(O[0].zu)).toBeLessThan(.9); expect(v(O[1].zu)).toBeGreaterThan(1.1); expect(v(O[1].zu)).toBeLessThan(PLATZT); expect(v(O[2].zu)).toBe(1); expect(osm(O[3].zu)).toMatchObject({ platzt: true, osmol: 300 }); expect(v(O[4].von)).toBeLessThan(.9); expect(v(O[4].zu)).toBe(1);
    const m = (s: GgwS) => ggw(s).mono; expect(m(Q[0].zu)).toBeGreaterThan(m(Q[0].von) * 1.5); expect(m(Q[1].zu)).toBeLessThan(m(Q[1].von)); expect(m(Q[1].zu) / Q[1].zu.V).toBeGreaterThan(m(Q[1].von) / Q[1].von.V); // trotzdem dichter, also dunkler
    expect(Q[1].von.V / Q[1].zu.V).toBeCloseTo(4, 0); expect(m(Q[2].zu)).toBe(m(Q[2].von)); expect(m(Q[3].zu)).toBeGreaterThan(m(Q[3].von)); expect(m(Q[3].zu)).toBeLessThan(m(Q[3].von) + 1); expect(Kc(Q[4].zu.T)).toBe(Kc(Q[4].von.T)); expect(Q[5].zu).toEqual(Q[5].von);
    for (const l of Object.values(AUFTRAEGE)) for (const a of l) { expect(new Set(a.opts).size, a.q).toBe(4); expect(a.ex.length).toBeGreaterThan(50); }
    for (const l of LABORE) { const w = l.practice.split('/'); expect(skillName(w[3] as 'natwi', w[4])).not.toBe(w[4]); }
  });
});
describe('Teilchenlabor: Bewegung', () => {
  it('hält Gasteilchen im Zylinder und ihre Energie bei der Temperatur', () => {
    const s = SIMS.gas(GAS); lauf(s, 4); s.set({ ...GAS, V: 10, T: 450, n: 1.5 }); lauf(s, 6); const l = s.teilchen(), v = s.live(); expect(l).toHaveLength(51); expect(v.V).toBeCloseTo(10, 1); expect(v.p).toBeCloseTo(1.5 * 8.314 * 450 / 10, 0);
    for (const q of l) { expect(q.x).toBeGreaterThanOrEqual(0); expect(q.x).toBeLessThanOrEqual(100); expect(q.y).toBeGreaterThanOrEqual(0); expect(q.y).toBeLessThanOrEqual(100 * 10 / 60 + 2.5); } expect(l.reduce((a, q) => a + q.vx ** 2 + q.vy ** 2, 0) / l.length).toBeCloseTo(2, 0);
    s.set({ ...GAS, fest: 'p', p: 100, T: 450, n: 1.5 }); lauf(s, 4); expect(s.live().V).toBeCloseTo(56.1, 0); s.ruhe(); for (const q of s.teilchen()) expect(Number.isFinite(q.x + q.y)).toBe(true);
  });
  it('lässt die Zelle schrumpfen, sich erholen und platzen', () => {
    const s = SIMS.osmose(OSM), ab = () => s.teilchen().map(q => Math.hypot(q.x - 175, q.y - 140)); lauf(s, 1); expect(s.live().v).toBeCloseTo(1, 2); s.set({ stoff: 'salz', c: 300 }); lauf(s, 6); expect(s.live().v).toBeCloseTo(.7, 2); const r = 78 * Math.sqrt(.7), d = ab(); expect(d.slice(0, 26).every(x => x < r)).toBe(true); expect(d.slice(26).every(x => x > r)).toBe(true); // niemand geht durch die Membran
    s.set(OSM); lauf(s, 6); expect(s.live().v).toBeCloseTo(1, 2); s.set({ stoff: 'harn', c: 300 }); lauf(s, 5); expect(s.live().v).toBe(-1); s.set(OSM); lauf(s, 1); expect(s.live().v).toBeCloseTo(1, 1); s.set({ stoff: 'zucker', c: 0 }); s.ruhe(); expect(s.live().v).toBe(-1);
  });
  it('zeigt im Kasten so viele Teilchen, wie das Gleichgewicht verlangt', () => {
    const s = SIMS.gleichgewicht(GGW), n = () => s.teilchen().length; lauf(s, 2); expect(Math.abs(n() - 24 - Math.round(24 * ggw(GGW).mono / 2))).toBeLessThanOrEqual(1);
    const warm = { ...GGW, T: 360 }; s.set(warm); lauf(s, 20); expect(s.live().mono).toBeCloseTo(ggw(warm).mono, 1); expect(Math.abs(n() - 24 - 24 * ggw(warm).teil)).toBeLessThanOrEqual(1.5); s.set({ ...warm, plus: 1 }); expect(s.live().mono).toBeCloseTo(ggw(warm).mono + 1, 1); lauf(s, 20); expect(s.live().mono).toBeCloseTo(ggw({ ...warm, plus: 1 }).mono, 1); s.set(GGW); expect(s.live().mono).toBeCloseTo(ggw(GGW).mono, 6); s.ruhe(); expect(Math.abs(n() - 24 - 24 * ggw(GGW).teil)).toBeLessThanOrEqual(1);
  });
});
