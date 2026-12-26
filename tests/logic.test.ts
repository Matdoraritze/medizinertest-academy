import { describe, expect, it } from 'vitest';
import { CONTENT, lessonsOf } from '../src/content';
import { AREAS, EXAM_AREAS } from '../src/core/areas';
import { buildExam, EXAMS, scoreExam, singleInfo } from '../src/core/exam';
import { detectTrap, lessonState, levelOf, masteryNow, nextActivities, scheduleSkill, studyPlan, totalProgress, updateSkill, xpFor } from '../src/core/engine';
import { DEKO } from '../src/core/tank';
import { DAILY, itemLock, newTrophies, SHOP, TROPHIES } from '../src/core/game';
import { insights, TRAPS } from '../src/core/coach';
import { emptyProfile, lessonKey, skillKey, upgrade, type Profile } from '../src/core/model';
import { blitzTasks, dailySteps, freeSteps, passOf, practiceSteps, practisable, repairSteps, skillSteps, testSecs, testSteps } from '../src/core/rounds';
import { getTask } from '../src/core/tasks';
import type { AreaId } from '../src/core/types';
import { addDays } from '../src/lib/date';

const D = '2026-12-26', none = new Map<string, number>();
const pass = (p: Profile, a: AreaId, ids: string[]) => ids.forEach(id => { p.lessons[lessonKey(a, id)] = { learn: true, practice: 1, best: 1, stars: 3, passed: true, tries: 1 }; });
const att = (ok: boolean, secs = 60, diff: 1 | 2 | 3 = 2) => ({ ok, diff, secs, budget: 90, day: D });

describe('Lernmodell', () => {
  it('öffnet Lektionen erst nach bestandener Vorgängerin', () => {
    const p = emptyProfile(D), ls = lessonsOf('quanti');
    expect(lessonState(p, 'quanti', 0)).toBe('open'); expect(lessonState(p, 'quanti', 1)).toBe('locked');
    pass(p, 'quanti', [ls[0].id]); expect(lessonState(p, 'quanti', 0)).toBe('passed'); expect(lessonState(p, 'quanti', 1)).toBe('open'); expect(lessonState(p, 'quanti', 2)).toBe('locked');
  });
  it('schätzt Können plausibel: steigt mit Erfolg, fällt mit Fehlern und mit der Zeit', () => {
    let s = updateSkill(undefined, att(true)); for (let i = 0; i < 12; i++) s = updateSkill(s, att(true)); expect(s.m).toBeGreaterThan(.8);
    const f = updateSkill(s, att(false)); expect(f.m).toBeLessThan(s.m);
    const slow = updateSkill(undefined, att(true, 200)), fast = updateSkill(undefined, att(true, 60)); expect(slow.m).toBeLessThan(fast.m);
    expect(masteryNow(s, addDays(D, 60))).toBeLessThan(masteryNow(s, D)); expect(masteryNow(s, addDays(D, 900))).toBeGreaterThan(s.m * .55);
  });
  it('verlängert Abstände bei Erfolg und verkürzt sie bei Misserfolg', () => {
    let s = updateSkill(undefined, att(true)); const due: string[] = []; for (let i = 0; i < 5; i++) { s = scheduleSkill(s, 1, D); due.push(s.due); }
    expect([...due].sort()).toEqual(due); expect(new Set(due).size).toBe(5); expect(scheduleSkill(s, .2, D).due).toBe(addDays(D, 1));
  });
  it('erkennt Raten und benennt sonst den Denkfehler der gewählten Antwort', () => {
    expect(detectTrap({ ok: false, trap: 'einheit' }, 2, 90)).toBe('raten'); expect(detectTrap({ ok: false, trap: 'einheit' }, 40, 90)).toBe('einheit'); expect(detectTrap({ ok: true }, 1, 90)).toBeUndefined();
  });
  it('Stufen wachsen gleichmäßig und stimmen mit xpFor überein', () => { for (const l of [1, 2, 5, 10, 30]) { expect(levelOf(xpFor(l)).level).toBe(l); if (l > 1) expect(levelOf(xpFor(l) - 1).level).toBe(l - 1); } });
});

describe('Empfehlungen und Plan', () => {
  it('schlägt immer etwas Sinnvolles und Erreichbares vor – vom ersten Tag bis zum letzten Pfad', () => {
    const p = emptyProfile(D); let guard = 0;
    for (;;) {
      const next = nextActivities({ p, day: D, due: [] }); expect(next.length).toBeGreaterThan(0); expect(next.every(n => n.to.startsWith('/') && n.why && n.mins > 0)).toBe(true);
      const l = next.find(n => n.kind === 'lesson' && EXAM_AREAS.some(a => a.id === n.area)); if (!l) break;
      const [, , a, id] = l.to.split('/'); expect(lessonState(p, a as AreaId, lessonsOf(a as AreaId).findIndex(x => x.id === id))).toBe('open'); pass(p, a as AreaId, [id]); if (++guard > 200) throw Error('hängt');
    }
    expect(totalProgress(p)).toBeCloseTo(1); expect(guard).toBe(EXAM_AREAS.reduce((s, a) => s + lessonsOf(a.id).length, 0));
  });
  it('stellt fällige Fehler und offene Prüfungen nach vorn', () => {
    const p = emptyProfile(D), due = Array.from({ length: 7 }, (_, i) => ({ id: `x${i}`, area: 'natwi' as const, skill: 'mathe', box: 0, due: D, wrong: 1, last: D }));
    expect(nextActivities({ p, day: D, due })[0].kind).toBe('review'); expect(nextActivities({ p, day: D, due, openExam: { id: 'a', title: 'x' } })[0].kind).toBe('exam-resume');
  });
  it('Lernplan enthält jede offene Lektion genau einmal und endet am Testtag', () => {
    for (const exam of ['2027-05-08', '2027-01-10', '']) { const p = { ...emptyProfile(D), exam }; pass(p, 'natwi', ['mathe']); const w = studyPlan(p, D), all = w.flatMap(x => x.lessons.map(l => l.area + l.id)); expect(new Set(all).size).toBe(all.length); expect(all.length).toBe(EXAM_AREAS.reduce((s, a) => s + lessonsOf(a.id).length, 0) - 1); if (exam) expect(w[w.length - 1].to).toBe(exam); }
  });
  it('Coach hat zu jedem Denkfehler Erklärung und Gegenmittel und meldet sich bei leerem Stand', () => { Object.values(TRAPS).forEach(t => { expect(t.name && t.what && t.fix).toBeTruthy(); }); expect(insights(emptyProfile(D), D, [], Date.now()).length).toBeGreaterThan(0); });
});

describe('Runden', () => {
  it('Übung, Test und Nacharbeit lassen sich für jede Lektion bauen; der Test zeigt neue Aufgaben', () => {
    const p = emptyProfile(D);
    for (const a of AREAS) for (const l of lessonsOf(a.id)) {
      if (l.id !== 'boss') expect(practiceSteps(p, D, a.id, l, none, 7).length, `${a.id}/${l.id}`).toBeGreaterThan(0);
      const pr = practiceSteps(p, D, a.id, l, none, 7).flatMap(s => s.t === 'task' ? [s.task] : []), t = testSteps(a.id, l, none, new Set(pr.map(x => x.tpl)), 9);
      expect(t.length).toBeGreaterThan(0); expect(passOf(l)).toBeGreaterThanOrEqual(.55);
      if (t.some(s => s.t === 'task')) expect(testSecs(t, l)).toBeGreaterThan(30);
      const ids = t.flatMap(s => s.t === 'task' ? [s.task.id] : []); expect(new Set(ids).size, `${a.id}/${l.id} doppelt`).toBe(ids.length);
      if (!l.build && l.id !== 'boss') expect(ids.filter(i => pr.some(x => x.id === i)).length, `${a.id}/${l.id} wiederholt Übungsaufgaben`).toBe(0);
      const wrong = t.flatMap(s => s.t === 'task' && !s.filler ? [s.task] : []).slice(0, 3); expect(repairSteps(a.id, wrong, l, none).length).toBeGreaterThan(0);
    }
  });
  it('freies Training, Themen-, Tages- und Blitzrunden funktionieren', () => {
    for (const a of AREAS) for (const diff of [0, 1, 2, 3] as const) expect(freeSteps({ areas: [a.id], diff, n: 10 }, none).length).toBeGreaterThan(1);
    const all = freeSteps({ areas: AREAS.map(a => a.id), diff: 0, n: 20 }, none); expect(all.length).toBeGreaterThanOrEqual(18);
    for (const a of AREAS.filter(x => practisable(x.id))) for (const s of Object.keys(CONTENT[a.id].skills)) expect(skillSteps(a.id, s, .5, none).length, `${a.id}/${s}`).toBeGreaterThan(2);
    for (let i = 0; i < 14; i++) { const s = dailySteps(addDays(D, i)); expect(s.length).toBe(5); expect(JSON.stringify(dailySteps(addDays(D, i)))).toBe(JSON.stringify(s)); }
    expect(DAILY.length).toBe(7); const b = blitzTasks(); expect(b.length).toBeGreaterThan(30);
  });
});

describe('Prüfungssimulation', () => {
  it('entspricht der veröffentlichten TMSnat-Planung', () => {
    const e = buildExam({ kind: 'full' }, D, 1, 5, none), shape = e.sections.map(s => s.kind === 'tasks' ? [s.area, s.ids.length, s.secs / 60] : [s.kind, s.kind === 'persons' ? s.n : 0, s.secs / 60]);
    expect(shape).toEqual([['natwi', 40, 60], ['mednat', 20, 50], ['quanti', 20, 50], ['break', 0, 60], ['persons', 15, 6], ['text', 20, 50], ['fakten', 20, 7], ['diagramme', 20, 50], ['arith', 16, 25]]);
    expect(EXAMS[0]).toMatchObject({ mins: 298, n: 156 });
  });
  it('alle Varianten haben fünf Antworten je Aufgabe, keine Doppelungen und nur Prüfungsbereiche', () => {
    for (const kind of ['full', 'vormittag', 'nachmittag', 'kompakt', 'check'] as const) for (let s = 1; s < 5; s++) {
      const e = buildExam({ kind }, D, s, s * 77, none), ids = e.sections.flatMap(x => x.kind === 'tasks' ? x.ids : []), ts = ids.map(getTask);
      expect(new Set(ids).size, kind).toBe(ids.length); expect(ts.every(t => t.options.length === 5)).toBe(true); expect(ts.every(t => EXAM_AREAS.some(a => a.id === t.area))).toBe(true); expect(e.sections.some(x => x.kind === 'tasks' && !x.ids.length)).toBe(false);
      const pos = [0, 0, 0, 0, 0]; ts.forEach(t => pos[t.answer]++); if (kind === 'full') expect(Math.max(...pos)).toBeLessThan(60);
    }
    for (const a of EXAM_AREAS) { const e = buildExam({ kind: 'single', area: a.id }, D, 1, 3, none); expect(scoreExam(e).n, a.id).toBe(singleInfo(a.id).n); }
  });
  it('wertet richtig, falsch und offen korrekt', () => {
    const e = buildExam({ kind: 'check' }, D, 1, 5, none); let k = 0;
    e.sections.forEach((s, i) => { if (s.kind === 'tasks') s.ids.forEach((id, j) => { const t = getTask(id); if (k % 3 === 0) e.ans[`${i}:${j}`] = t.answer; if (k % 3 === 1) e.ans[`${i}:${j}`] = (t.answer + 1) % 5; k++; }); });
    const r = scoreExam(e); expect([r.ok, r.n]).toEqual([5, 15]); expect(r.areas.reduce((s, a) => s + a.open, 0)).toBe(5);
  });
});

describe('Belohnungen', () => {
  it('jede Trophäe ist erreichbar definiert und wird nur einmal vergeben', () => {
    expect(new Set(TROPHIES.map(t => t.id)).size).toBe(TROPHIES.length); expect(TROPHIES.length).toBeGreaterThanOrEqual(30);
    const p = emptyProfile(D); expect(newTrophies(p, D).length).toBe(0); expect(TROPHIES.every(t => t.prog(p, D)[1] > 0)).toBe(true);
    p.count.correct = 100; const n = newTrophies(p, D); expect(n.length).toBeGreaterThan(0); n.forEach(t => { p.trophies[t.id] = D; }); expect(newTrophies(p, D).length).toBe(0);
    for (const a of AREAS) pass(p, a.id, lessonsOf(a.id).map(l => l.id));
    Object.keys(p.count).forEach(k => { p.count[k as 'run'] = 1e6; }); Object.keys(p.best).forEach(k => { p.best[k as 'day'] = 1; }); p.best.day = p.best.blitz = 1e5; p.xp = 1e6; p.streak.best = p.streak.cur = 500;
    for (const a of AREAS) for (const s of Object.keys(CONTENT[a.id].skills)) p.skills[skillKey(a.id, s)] = { n: 99, ok: 99, m: .99, secs: .5, last: D, box: 5, due: D };
    p.owned.push(...DEKO.map(d => `deko:${d.id}`)); p.tank.meals = 30; p.rec = { 'calc:mal': 30, 'palast:bilder': 10, 'finale:won': 1, ...Object.fromEntries(AREAS.map(a => [`alb:${a.id}`, 1])) }; p.conf = [[0, 0], [0, 0], [120, 118]];
    p.backupAt = D; p.trophies = {}; const got = newTrophies(p, D).map(t => t.id), miss = TROPHIES.filter(t => !got.includes(t.id)).map(t => t.id); expect(miss).toEqual([]);
  });
  it('Shop: alles ist freischaltbar', () => { const p = { ...emptyProfile(D), xp: 1e6, trophies: Object.fromEntries(TROPHIES.map(t => [t.id, D])) }; expect(SHOP.filter(i => itemLock(p, i))).toEqual([]); });
  it('alte oder unvollständige Profile werden ergänzt', () => { const p = upgrade({ xp: 5, count: { answers: 3 } } as unknown as Profile, D); expect(p.count.lessons).toBe(0); expect(p.count.answers).toBe(3); expect(p.streak.defis).toBe(1); });
});
