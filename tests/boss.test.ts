import { describe, expect, it } from 'vitest';
import { lessonsOf } from '../src/content';
import { AREAS } from '../src/core/areas';
import { ARM_NAMES, armNeed, armOf, blow, BOSSES, reserve, rope, startFight, verdict, type Fight } from '../src/core/boss';
import { passOf, testSecs, testSteps } from '../src/core/rounds';

const hit = { ok: true, secs: 200, budget: 60, diff: 2 as const }, miss = { ...hit, ok: false };
describe('Bosskämpfe', () => {
  it('haben für jeden Bereich Namen, Geschichte und Regeln', () => { for (const a of AREAS) { const b = BOSSES[a.id]; expect(b.rules.length).toBeGreaterThanOrEqual(2); expect(b.name && b.story && b.win && b.lose && b.home).toBeTruthy(); } expect(new Set(AREAS.map(a => BOSSES[a.id].name)).size).toBe(AREAS.length); });
  it('Sieg genau dann, wenn die Bestehensgrenze des normalen Tests erreicht ist', () => {
    for (const a of AREAS) { const l = lessonsOf(a.id).at(-1)!, pass = passOf(l), steps = testSteps(a.id, l, new Map(), new Set()), n = steps.filter(s => s.t === 'task' && !s.filler).length; if (!n) continue;
      for (let ok = 0; ok <= n; ok++) for (const first of [true, false]) {
        let f: Fight = startFight(n, pass); const seq = Array.from({ length: n }, (_, i) => (first ? i < ok : i >= n - ok));
        for (const s of seq) { if (verdict(f) !== 'open') break; f = blow(a.id, f, s ? hit : miss).f; }
        expect(verdict(f), `${a.id} ${ok}/${n}`).toBe(ok / n >= pass - 1e-9 ? 'won' : 'lost');
      } }
  });
  it('Nebenwirkungen ändern Treffer und Fehler nie und bleiben klein', () => {
    for (const a of AREAS) { let f = startFight(20, .7), t = 0; for (let i = 0; i < 20; i++) { const ok = i % 5 !== 4, e = blow(a.id, f, { ok, secs: 5, budget: 60, diff: 3, sure: true, arm: i % 6 === 0, row: i % 5 === 0, gold: i % 7 === 0, rival: .3 }); expect(e.f.hits + e.f.miss).toBe(i + 1); expect(e.note.length).toBeGreaterThan(5); f = e.f; t += e.time; } expect(f.pearls).toBeLessThanOrEqual(12); expect(f.swaps).toBeLessThanOrEqual(2); expect(Math.abs(t)).toBeLessThanOrEqual(20 * 30); }
  });
  it('Muräne belohnt ehrliche Einschätzung', () => { const f = startFight(10, .7); expect(blow('mednat', f, { ...hit, sure: true }).time).toBe(30); expect(blow('mednat', f, { ...miss, sure: true }).time).toBe(-45); expect(blow('mednat', f, { ...hit, sure: false }).time).toBe(0); expect(blow('mednat', f, { ...miss, sure: false }).time).toBe(0); });
  it('Kugelfisch verteilt genau die Testzeit', () => { for (const [t, n] of [[1800, 12], [600, 7]]) { const r = reserve(t, n); expect(r.start + r.step * n).toBeCloseTo(t); expect(r.start).toBeGreaterThan(t / n * 2); } });
  it('Krake: jede Aufgabe gehört zu genau einem Arm, jeder Arm ist lösbar', () => { const l = lessonsOf('natwi').at(-1)!; for (let k = 0; k < 8; k++) { const ts = testSteps('natwi', l, new Map(), new Set()).flatMap(s => (s.t === 'task' ? [s.task] : [])), c = ARM_NAMES.map((_, i) => ts.filter(t => armOf(t) === i).length); expect(c.reduce((a, b) => a + b)).toBe(ts.length); for (const n of c) if (n) expect(armNeed(n)).toBeLessThanOrEqual(n); expect(c.filter(Boolean).length).toBe(4); } });
  it('Tauziehen läuft von Zacke zu dir', () => { let f = startFight(10, .7); expect(rope(f)).toBe(.5); while (verdict(f) === 'open') f = blow('diagramme', f, hit).f; expect(rope(f)).toBe(1); f = startFight(10, .7); while (verdict(f) === 'open') f = blow('diagramme', f, miss).f; expect(rope(f)).toBe(0); });
  it('hat für jeden Boss genug Zeit', () => { for (const a of AREAS) { const l = lessonsOf(a.id).at(-1)!, s = testSteps(a.id, l, new Map(), new Set()); if (s.some(x => x.t === 'task')) expect(testSecs(s, l)).toBeGreaterThan(120); } });
});
