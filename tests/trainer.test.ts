import { describe, expect, it } from 'vitest';
import '../src/content';
import { BRIDGES, ROUTES, THINGS } from '../src/content/merken';
import { makePalace, PALACES, routeOf, SPRINT } from '../src/core/memo';
import { emptyProfile, type Attempt } from '../src/core/model';
import { TEMPO, tempoReport, tempoRound, timeUse, type Spent } from '../src/core/tempo';

describe('Tempotraining', () => {
  it('hat mehr Aufgaben als Zeit, verschiedene Aufgaben und Zeitfresser am Anfang', () => {
    for (const t of TEMPO) for (let s = 1; s < 12; s++) { const r = tempoRound(t, undefined, s * 77), full = r.tasks.reduce((a, x) => a + x.secs, 0); expect(r.secs / full, t.id).toBeGreaterThan(.58); expect(r.secs / full, t.id).toBeLessThan(.74); expect(new Set(r.tasks.map(x => x.id)).size).toBe(r.tasks.length); expect(r.tasks.length).toBe(t.plan.reduce((a, [, d]) => a + d.length, 0)); expect(r.tasks.slice(0, Math.ceil(r.tasks.length / 2)).some(x => x.diff === 3), t.id).toBe(true); }
  });
  const x = (secs: number, ok: boolean | null, diff: 1 | 2 | 3 = 2, seen = true): Spent => ({ secs, budget: 90, ok: ok === true, answered: ok !== null, seen, diff });
  it('erkennt Zeitfresser und rechnet aus, was drin gewesen wäre', () => {
    const r = tempoReport([x(60, true), x(300, false, 3), x(60, true), x(0, null, 1, false), x(0, null, 1, false), x(0, null, 3, false)], 420);
    expect(r).toMatchObject({ points: 2, thieves: [1], lost: 300, unseen: [3, 4, 5], easy: 2, more: 2, mood: 'think' }); expect(r.text).toContain('2 weitere Aufgaben');
  });
  it('lobt gute Einteilung und meldet ungesehene Aufgaben', () => {
    expect(tempoReport([x(50, true), x(60, true), x(70, true)], 180).mood).toBe('wow'); expect(tempoReport([x(80, true), x(85, true), x(0, null, 1, false)], 180).text).toContain('nie gesehen'); expect(tempoReport([x(80, true), x(30, null), x(85, true)], 200).text).toContain('Kreuz'); expect(tempoReport([], 100).points).toBe(0);
  });
  it('Zeitverbrauch zählt nur neue Antworten aus Testbereichen', () => {
    const a = (i: number, o: Partial<Attempt>): Attempt => ({ at: 1000 + i, day: '2027-01-01', task: `natwi/x#${i}`, area: 'natwi', skill: 'zelle', diff: 1, ok: true, secs: 45, budget: 90, mode: 'free', ...o });
    const list = [...Array.from({ length: 6 }, (_, i) => a(i, {})), ...Array.from({ length: 4 }, (_, i) => a(i, { ok: false, secs: 180 })), a(1, { mode: 'blitz', secs: 900 }), a(2, { at: 1, secs: 900 }), a(3, { area: 'konz' })];
    expect(timeUse(list, 500)).toEqual([{ area: 'natwi', n: 10, right: .5, wrong: 2, over: .4 }]); expect(timeUse([], 0)).toEqual([]);
  });
});
describe('Merktechniken', () => {
  it('jeder Palast hat eindeutige Fragen mit genau einer richtigen Antwort', () => {
    for (const k of PALACES) for (let s = 1; s < 60; s++) { const P = makePalace(k.id, ROUTES[0].stops, s * 13); expect(P.places.length).toBe(k.n); expect(new Set(P.places.map(p => p.stop)).size).toBe(k.n); expect(new Set(P.places.map(p => p.title)).size).toBe(k.n); for (const q of P.recall) { expect(new Set(q.opts).size).toBe(q.opts.length); expect(q.opts.length).toBeGreaterThanOrEqual(3); const p = P.places[q.at], v = q.opts[q.a]; expect(p.title === v || p.lines.includes(v), `${k.id} ${q.ask} ${v}`).toBe(true); } }
  });
  it('eigene Orte ersetzen die Standardroute, Lücken werden gefüllt', () => { const p = emptyProfile('2027-01-01'); expect(routeOf(p)).toEqual(ROUTES[0].stops); expect(routeOf({ memo: { route: ['Garage', ' '], notes: [] } }).slice(0, 2)).toEqual(['Garage', ROUTES[0].stops[1]]); });
  it('Inhalte sind vollständig und eindeutig', () => { ROUTES.forEach(r => expect(new Set(r.stops).size).toBe(10)); expect(new Set(THINGS.map(t => t[0])).size).toBe(THINGS.length); THINGS.forEach(t => expect(t[1], t[0]).toMatch(/\bhier\b.*[.]$/)); expect(new Set(BRIDGES.map(b => b.id)).size).toBe(BRIDGES.length); BRIDGES.forEach(b => { expect(b.ask).toMatch(/\?$/); expect((b.body.match(/\*\*/g) ?? []).length % 2, b.id).toBe(0); }); expect(SPRINT.some(s => s.n === 15 && s.per === 24)).toBe(true); });
});
