import { describe, expect, it } from 'vitest';
import { CONTENT } from '../src/content';
import { EXAM_AREAS } from '../src/core/areas';
import { bestLesson, corals, fading, freshness, isGap, lessonState } from '../src/core/engine';
import { emptyProfile, skillKey, type ReviewItem } from '../src/core/model';
import { BLOCKS, levelFrom, probe, QUICK, skippable, STRESS, stressSteps, tempoOf, timePlan, type Level } from '../src/core/smart';
import { pickTasks } from '../src/core/tasks';
import { reefSteps } from '../src/core/rounds';
import { addDays } from '../src/lib/date';
import { Rng } from '../src/lib/rng';

const DAY = '2026-12-26', stat = (m: number, late: number, box = 2) => ({ n: 10, ok: 6, m, secs: .8, last: addDays(DAY, -late - 3), box, due: addDays(DAY, -late) });
const none = new Map<string, number>();
describe('Gedächtnisriff', () => {
  it('verliert erst mit der Fälligkeit Farbe und dann stetig', () => {
    expect(freshness(undefined, DAY).f).toBe('neu');
    expect(freshness(stat(.6, -1), DAY)).toEqual({ f: 'frisch', v: 1 });
    const v = [0, 1, 3, 6, 12, 40].map(d => freshness(stat(.6, d), DAY).v);
    for (let i = 1; i < v.length; i++) expect(v[i]).toBeLessThanOrEqual(v[i - 1]);
    expect(freshness(stat(.6, 0), DAY).f).toBe('blass'); expect(freshness(stat(.6, 40), DAY)).toEqual({ f: 'bleich', v: 0 });
  });
  it('kennt jedes Thema und stellt das Dringendste nach vorn', () => {
    const p = emptyProfile(DAY); for (const a of EXAM_AREAS) expect(corals(p, a.id, DAY).length).toBe(Object.keys(CONTENT[a.id].skills).length);
    p.skills = { 'natwi/zelle': stat(.7, 2), 'quanti/dosis': stat(.3, 30), 'natwi/genetik': stat(.7, -3) };
    const f = fading(p, DAY); expect(f.map(c => c.skill)).toEqual(['dosis', 'zelle']);
    const st = reefSteps(f, none); expect(st.length).toBe(6); expect(new Set(st.map(s => s.t === 'task' ? s.task.skill : '')).size).toBe(2);
  });
});
describe('Zeitrunde', () => {
  const due = pickTasks('natwi', { diffs: [1, 2, 2, 2, 3, 2, 2, 1], r: new Rng(5) }).map((t): ReviewItem => ({ id: t.id, area: t.area, skill: t.skill, box: 0, due: DAY, wrong: 1, last: DAY }));
  const cost = (st: ReturnType<typeof timePlan>, n: number) => st.steps.slice(0, n).reduce((s, x) => s + (x.t === 'task' ? x.task.secs * .8 + 14 : 0), 0);
  for (const kind of ['neu', 'erfahren', 'voll'] as const) for (const m of [5, 10, 20, 30, 45]) it(`${kind}, ${m} Minuten: füllt die Zeit und hat Vorrat`, () => {
    for (let seed = 1; seed <= 25; seed++) {
      const p = emptyProfile(DAY); let i = 0; if (kind !== 'neu') for (const a of EXAM_AREAS) for (const k of Object.keys(CONTENT[a.id].skills)) { i++; if (kind === 'erfahren' && i % 3) continue; p.skills[skillKey(a.id, k)] = stat(.2 + (i * 7 % 6) / 10, i % 4 ? -5 : 4); }
      const pl = timePlan(p, DAY, m, kind === 'neu' ? [] : due, [], none, seed), n = pl.parts.reduce((s, x) => s + x.n, 0), c = cost(pl, n);
      expect(pl.steps.length).toBeGreaterThanOrEqual(n); expect(pl.parts.length).toBeGreaterThan(0); expect(pl.parts.every(x => x.title.length > 3 && !x.title.includes('undefined'))).toBe(true);
      expect(c).toBeGreaterThan(m * 60 * .55); expect(c).toBeLessThan(m * 60 * 1.2 + 45);
      const ids = pl.steps.map(s => s.t === 'task' ? s.task.id : ''); expect(new Set(ids).size).toBe(ids.length);
      if (kind !== 'neu') expect(pl.parts[0].k).toBe('fehler');
      // Texte bleiben als Block zusammen
      const tx = pl.steps.map(s => s.t === 'task' && s.task.area === 'text'), a = tx.indexOf(true), b = tx.lastIndexOf(true); if (a >= 0) expect(tx.slice(a, b + 1).every(Boolean)).toBe(true);
    }
  });
  it('schätzt das eigene Tempo, aber nur mit genug Daten', () => { expect(tempoOf([], 'natwi')).toBe(.8); const at = Array.from({ length: 9 }, (_, i) => ({ at: i, day: DAY, task: 'x', area: 'natwi' as const, skill: 'zelle', diff: 1 as const, ok: true, secs: 45, budget: 90, mode: 'free' as const })); expect(tempoOf(at, 'natwi')).toBeCloseTo(.5); });
});
describe('Einstufung', () => {
  it('deckt jedes schnelle Prüfungsthema genau einmal ab', () => { const all = BLOCKS.flatMap(b => b.skills.map(s => skillKey(...s))), want = QUICK.flatMap(a => Object.keys(CONTENT[a].skills).map(k => skillKey(a, k))); expect([...all].sort()).toEqual([...want].sort()); });
  it('stellt zu jedem Thema zwei verschiedene Aufgaben, die zweite nicht leichter', () => { const r = new Rng(3); for (const [a, k] of BLOCKS.flatMap(b => b.skills)) { const used = new Set<string>(), t1 = probe(a, k, false, used, r); used.add(t1.tpl); const t2 = probe(a, k, true, used, r); expect(t1.skill).toBe(k); expect(t2.skill).toBe(k); expect(t2.id).not.toBe(t1.id); expect(t2.diff, `${a}/${k}`).toBeGreaterThanOrEqual(t1.diff); } });
  it('überspringt nur Lektionen, deren Themen alle sitzen, nie den Abschlusstest', () => {
    expect([levelFrom(false), levelFrom(true, false), levelFrom(true, true)]).toEqual(['luecke', 'wackelt', 'sitzt']);
    const p = emptyProfile(DAY), lv = new Map<string, Level>(QUICK.flatMap(a => Object.keys(CONTENT[a].skills).map(k => [skillKey(a, k), 'sitzt' as Level]))), all = skippable(p, lv);
    expect(all.length).toBeGreaterThan(30); expect(all.some(x => x.l.id === 'boss' || x.l.id === 'experte')).toBe(false); lv.set('natwi/zelle', 'wackelt'); expect(skippable(p, lv).some(x => x.l.id === 'zelle')).toBe(false); expect(skippable(p, new Map())).toEqual([]);
  });
  it('öffnet Lektionen mit einer Lücke sofort und schlägt sie zuerst vor', () => {
    const p = emptyProfile(DAY), ls = CONTENT.natwi.lessons, i = ls.findIndex(l => l.id === 'nerven'); expect(lessonState(p, 'natwi', i)).toBe('locked'); p.rec['luecke:natwi/nerven'] = 1; expect(isGap(p, 'natwi', ls[i])).toBe(true); expect(lessonState(p, 'natwi', i)).toBe('open'); expect(bestLesson(p, 'natwi')!.lesson.id).toBe('nerven');
    p.lessons['natwi/nerven'] = { learn: true, practice: 1, best: 1, stars: 3, passed: true, tries: 1 }; expect(bestLesson(p, 'natwi')!.i).toBe(0);
  });
});
describe('Stresstraining', () => { it('mischt zwölf verschiedene Aufgaben und wird je Stufe enger', () => { for (let s = 1; s < 30; s++) { const st = stressSteps(emptyProfile(DAY), DAY, none, s); expect(st.length).toBe(12); expect(new Set(st.map(x => x.t === 'task' ? x.task.id : '')).size).toBe(12); } expect(STRESS.map(s => s.pace)).toEqual([1, .85, .7]); }); });
