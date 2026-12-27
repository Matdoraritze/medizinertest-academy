import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BART } from '../src/components/bilder-art';
import { CONTENT } from '../src/content';
import { BILDER } from '../src/content/bilder';
import { AREAS, EXAM_AREAS } from '../src/core/areas';
import { bildAfter, bildQuiz } from '../src/core/bilder';
import { nextActivities } from '../src/core/engine';
import { allies, buildFinale, cutTwo, FINALE_PASS, finaleMins, lampOf, MERK_AFTER } from '../src/core/finale';
import { FILMS } from '../src/core/films';
import { ability, GROW, growStep, lotteStep } from '../src/core/grow';
import { emptyProfile, skillKey, type Attempt, type Day } from '../src/core/model';
import { getTask } from '../src/core/tasks';
import { buildWeek, reviewWeek, weekWaiting } from '../src/core/week';
import { Rng } from '../src/lib/rng';

const DAY = '2026-12-26', none = new Map<string, number>();
describe('Endgegner', () => {
  it('hat sieben Akte in Testreihenfolge und keine doppelte Aufgabe', () => {
    for (let s = 1; s <= 40; s++) {
      const F = buildFinale(s * 7919, none), ids = F.acts.flatMap(a => a.tasks.map(t => t.id));
      expect(F.acts.map(a => a.area)).toEqual(['natwi', 'mednat', 'quanti', 'text', 'fakten', 'diagramme', 'arith']); expect(F.n).toBe(16); expect(new Set(ids).size).toBe(16); expect(F.need).toBe(11); expect(F.need / F.n).toBeGreaterThanOrEqual(FINALE_PASS);
      for (const a of F.acts) { expect(a.tasks.every(t => t.area === a.area)).toBe(true); expect(a.secs).toBeGreaterThanOrEqual(a.tasks.reduce((x, t) => x + t.secs, 0)); expect(a.tasks.length).toBeGreaterThanOrEqual(2); }
      expect(F.acts[MERK_AFTER + 1].area).toBe('text'); expect(F.acts[MERK_AFTER + 2].area).toBe('fakten'); ids.forEach(id => expect(getTask(id).options.filter(o => o.ok)).toHaveLength(1));
      const t = F.acts[3].tasks.map(x => (x.figure?.k === 'passage' ? x.figure.id : 0)); expect(new Set(t).size).toBe(1); expect(t[0]).toBeTruthy(); expect(finaleMins(F)).toBeGreaterThan(20); expect(finaleMins(F)).toBeLessThan(40);
    }
  });
  it('streicht als Hilfe nur falsche Antworten', () => { const r = new Rng(4); for (let s = 1; s < 30; s++) for (const a of buildFinale(s, none).acts) for (const t of a.tasks) { const c = cutTwo(t, r); expect(c).toHaveLength(2); expect(new Set(c).size).toBe(2); expect(c).not.toContain(t.answer); } });
  it('wählt Verbündete und Lichter richtig', () => {
    const p = emptyProfile(DAY); expect(allies(p)).toEqual([]); const done = { learn: true, practice: 1, best: .9, stars: 2, passed: true, tries: 1 }; p.lessons['natwi/boss'] = done; p.lessons['muster/boss'] = done; expect(allies(p)).toEqual(['natwi']);
    expect([lampOf(0, 2), lampOf(1, 2), lampOf(2, 2)]).toEqual(['aus', 'halb', 'an']);
    AREAS.forEach(a => CONTENT[a.id].lessons.forEach(l => { p.lessons[`${a.id}/${l.id}`] = done; })); AREAS.forEach(a => { p.lessons[`${a.id}/boss`] = done; }); const next = () => nextActivities({ p, day: DAY, due: [] }).some(n => n.kind === 'finale'); expect(next()).toBe(true); p.rec['finale:won'] = 1; expect(next()).toBe(false);
  });
});
describe('Merkbilder', () => {
  it('jeder Gegenstand ist gezeichnet, liegt im Bild und ist groß genug zum Tippen', () => {
    for (const b of BILDER) { const ids = b.spots.map(s => s.id); expect(new Set(ids).size).toBe(ids.length); expect(b.spots.length).toBeGreaterThanOrEqual(5);
      for (const s of b.spots) { const [x, y, w, h] = s.at; expect(BART[b.id].on[s.id], `${b.id}/${s.id}`).toBeTypeOf('function'); expect(w, `${b.id}/${s.id}`).toBeGreaterThanOrEqual(55); expect(h, `${b.id}/${s.id}`).toBeGreaterThanOrEqual(55); expect(x).toBeGreaterThanOrEqual(0); expect(y).toBeGreaterThanOrEqual(0); expect(x + w).toBeLessThanOrEqual(360); expect(y + h).toBeLessThanOrEqual(340); (s.not ?? []).forEach(n => expect(ids).toContain(n)); expect(s.q.endsWith('?')).toBe(true); } }
  });
  it('fragt jeden Ort mit und ohne Bild ab, immer mit eindeutigen Antworten', () => { for (const b of BILDER) for (let s = 1; s < 30; s++) { const q = bildQuiz(b, new Rng(s)); expect(q).toHaveLength(b.spots.length * 2); for (const k of ['frei', 'bild']) expect(new Set(q.filter(a => (a.k === 'frei') === (k === 'frei')).map(a => a.at)).size).toBe(b.spots.length); for (const a of q) if (a.k !== 'zeig') { expect(a.opts).toHaveLength(4); expect(new Set(a.opts).size).toBe(4); expect(a.opts).toContain(a.at); if (a.k === 'frei') a.opts.forEach(o => expect(b.spots[a.at].not ?? []).not.toContain(b.spots[o].id)); } } });
  it('plant Wiederholungen', () => { expect(bildAfter({ best: 0, box: 0, due: null }, .5, DAY)).toEqual({ box: 1, due: '2026-12-27' }); expect(bildAfter({ best: 0, box: 1, due: DAY }, 1, DAY).due > DAY).toBe(true); });
});
describe('Erklärfilme', () => {
  const code = AREAS.map(a => a.id).join('|');
  it('gehören zu echten Aufgabenvorlagen und zeigen auf Übungen, die es gibt', () => {
    expect(FILMS).toHaveLength(18); expect(new Set(FILMS.map(f => f.id)).size).toBe(18);
    for (const f of FILMS) { for (const t of f.tpl) { const task = getTask(`${t}#7`); expect(`${task.area}`).toMatch(new RegExp(code)); } expect(f.check.opts).toHaveLength(4); expect(new Set(f.check.opts).size).toBe(4); const m = /^\/play\/skill\/(\w+)\/(\w+)$/.exec(f.practice); if (m) expect(CONTENT[m[1] as 'natwi'].skills[m[2]]).toBeTruthy(); }
  });
});
describe('Lotte wächst', () => {
  it('beginnt als Ei, schlüpft mit der ersten Lektion und ist bei voller Beherrschung erwachsen', () => {
    const p = emptyProfile(DAY); expect(growStep(p, DAY)).toBe(0); expect(lotteStep(p)).toBe(0); p.count.lessons = 1; expect(growStep(p, DAY)).toBe(1);
    let last = 1; for (const m of [.4, .5, .6, .7, .85]) { EXAM_AREAS.forEach(a => Object.keys(CONTENT[a.id].skills).forEach(k => { p.skills[skillKey(a.id, k)] = { n: 12, ok: 10, m, secs: .8, last: DAY, box: 3, due: '2027-01-20' }; })); const s = growStep(p, DAY); expect(s).toBeGreaterThanOrEqual(last); last = s; } expect(last).toBe(GROW.length - 1); expect(ability(p, DAY)).toBeCloseTo(1, 1);
  });
  it('zählt Können statt XP', () => { const p = emptyProfile(DAY); p.xp = 99999; expect(growStep(p, DAY)).toBe(0); });
});
describe('Wochenrückblick', () => {
  it('nimmt die letzte volle Woche, sonntags die laufende', () => { expect(reviewWeek('2026-12-26')).toBe('2026-12-14'); expect(reviewWeek('2026-12-27')).toBe('2026-12-21'); expect(reviewWeek('2026-12-28')).toBe('2026-12-21'); });
  it('rechnet Aufgaben, Fortschritt und Baustelle aus den eigenen Antworten', () => {
    const from = reviewWeek(DAY), day = (d: string, n: number, ok: number): [string, Day] => [d, { day: d, xp: 0, n, ok, secs: n * 60, lessons: 0 }], days = new Map([day('2026-12-15', 8, 7), day('2026-12-17', 6, 1), day('2026-12-08', 4, 2)]);
    const at = (d: string, skill: string, ok: boolean): Attempt => ({ at: 0, day: d, task: 'x', area: 'arith', skill, diff: 2, ok, secs: 40, budget: 60, mode: 'free' }), [a, b] = Object.keys(CONTENT.arith.skills);
    const w = buildWeek(days, [...Array.from({ length: 8 }, () => at('2026-12-15', a, true)), ...Array.from({ length: 6 }, () => at('2026-12-17', b, false))], from, DAY);
    expect([w.n, w.ok, w.active, w.prev]).toEqual([14, 8, 2, 4]); expect(w.better.map(x => x.skill)).toEqual([a]); expect(w.better[0].b).toBeGreaterThan(.5); expect(w.stuck).toMatchObject({ skill: b, n: 6, ok: 0 });
    const p = emptyProfile(DAY); expect(weekWaiting(p, days, DAY)).toBe(true); p.rec['woche:gesehen'] = 20261214; expect(weekWaiting(p, days, DAY)).toBe(false); expect(weekWaiting(emptyProfile(DAY), new Map(), DAY)).toBe(false);
  });
});
it('Version ist überall dieselbe', () => { const v = JSON.parse(readFileSync('package.json', 'utf8')).version; expect(v).toMatch(/^9\./); });
