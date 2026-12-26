import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mem = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } });
const { lessonsOf } = await import('../src/content');
const { getTask, pickTasks } = await import('../src/core/tasks');
const S = await import('../src/state/store');
const B = await import('../src/state/backup');
const { lessonKey } = await import('../src/core/model');

const at = (iso: string) => vi.setSystemTime(new Date(iso)), T = () => pickTasks('quanti', { diffs: [1, 2, 2, 2, 3] });
const play = (ok: boolean, ts = T()) => ts.forEach(t => S.record({ task: t, choice: ok ? t.answer : t.options.findIndex(o => !o.ok), secs: 40, mode: 'free' }));
beforeEach(async () => { vi.useFakeTimers({ toFake: ['Date'] }); at('2027-01-04T10:00:00'); mem.clear(); await S.load(); await S.reset(); });

describe('Speichern', () => {
  it('Antworten, XP, Tagesstatistik und Profil überstehen einen Neustart', async () => {
    play(true); S.patch({ name: 'Mia', goal: 120 }); await S.flushed(); const a = structuredClone(S.state().p), d = S.dayOf(S.today());
    S.state().p = { ...a, name: 'weg', xp: 0 }; await S.load();
    expect(S.state().p).toEqual(a); expect(S.dayOf(S.today())).toEqual(d); expect(d).toMatchObject({ n: 5, ok: 5 }); expect(S.state().attempts.length).toBe(5); expect(a.xp).toBeGreaterThan(20);
  });
  it('Lektion: Bestehen schaltet frei, vergibt Sterne einmalig und senkt nie das Beste', () => {
    const l = lessonsOf('natwi')[0], r1 = S.testDone('natwi', l, .5, .7, []); expect(r1).toMatchObject({ passed: false, stars: 0, xp: 0 }); expect(S.state().p.lessons[lessonKey('natwi', l.id)].passed).toBe(false);
    const r2 = S.testDone('natwi', l, 1, .7, []); expect(r2).toMatchObject({ passed: true, first: true, stars: 3 }); const pearls = S.state().p.pearls;
    const r3 = S.testDone('natwi', l, .75, .7, []); expect(r3).toMatchObject({ passed: true, first: false, pearls: 0 }); expect(S.state().p.lessons[lessonKey('natwi', l.id)]).toMatchObject({ stars: 3, best: 1, tries: 3 }); expect(S.state().p.pearls).toBe(pearls);
  });
});
describe('Puls', () => {
  it('zählt Tage, Defis retten Lücken, sonst beginnt die Serie neu', async () => {
    play(true); expect(S.state().p.streak.cur).toBe(1); play(true); expect(S.state().p.streak.cur).toBe(1);
    at('2027-01-05T10:00:00'); play(true); expect(S.state().p.streak.cur).toBe(2);
    at('2027-01-07T10:00:00'); S.checkStreak(); expect(S.state().p.streak).toMatchObject({ cur: 2, defis: 0, saved: ['2027-01-06'] }); play(true); expect(S.state().p.streak.cur).toBe(3);
    at('2027-01-10T10:00:00'); S.checkStreak(); expect(S.state().p.streak).toMatchObject({ cur: 0, best: 3 }); play(true); expect(S.state().p.streak.cur).toBe(1);
  });
});
describe('Wiederholung', () => {
  it('Fehler kommen am nächsten Tag wieder und verschwinden nach drei Erfolgen mit wachsendem Abstand', () => {
    const t = T()[0], ans = (ok: boolean) => play(ok, [getTask(t.id)]);
    ans(false); expect(S.dueReviews().length).toBe(0); ans(true); expect(S.state().review.get(t.id)!.box).toBe(0);
    at('2027-01-05T09:00:00'); expect(S.dueReviews().map(r => r.id)).toEqual([t.id]); ans(true); expect(S.dueReviews().length).toBe(0); expect(S.state().review.get(t.id)!.due).toBe('2027-01-08');
    at('2027-01-08T09:00:00'); ans(true); at('2027-01-15T09:00:00'); expect(S.dueReviews().length).toBe(1); ans(true); expect(S.state().review.size).toBe(0);
  });
});
describe('Simulation und Shop', () => {
  it('unterbrochene Simulation bleibt erhalten und wird einmal gewertet', async () => {
    const e = S.startExam('check'), s = e.sections[0]; if (s.kind !== 'tasks') throw Error(); e.ans['0:0'] = getTask(s.ids[0]).answer; e.left = 111; S.saveExam({ ...e }); await S.flushed(); await S.load();
    const o = S.openExam()!; expect(o).toMatchObject({ id: e.id, left: 111 }); const d = S.finishExam(o), xp = S.state().p.xp; expect(d.score).toMatchObject({ ok: 1, n: 15 }); expect(S.openExam()).toBeUndefined(); expect(S.finishExam(d)).toBe(d); expect(S.state().p.xp).toBe(xp);
  });
  it('Kaufen kostet Perlen und geht nicht ohne Guthaben', () => {
    expect(S.buy('morph:wild')).toBe(false); const id = 'item:brille', ok = S.state().p.pearls; S.patch({ pearls: 500 }); const it = ['morph:wild', id].filter(x => { try { return S.buy(x); } catch { return false; } }); expect(it.length).toBeGreaterThan(0); expect(S.state().p.pearls).toBeLessThan(500); expect(S.buy(it[0])).toBe(false); expect(ok).toBe(0);
  });
});
describe('Sicherung', () => {
  it('Export → Löschen → Import stellt alles exakt wieder her', async () => {
    play(true); play(false); S.patch({ name: 'Mia' }); S.finishExam(S.startExam('check')); const b = JSON.stringify(await B.makeBackup()), p = structuredClone(S.state().p), n = S.state().attempts.length, rev = S.state().review.size;
    await S.reset(); expect(S.state().p.xp).toBe(0); const c = B.checkBackup(b); if (!c.ok) throw Error(c.why); await B.restore(c.data);
    expect(S.state().p).toEqual(p); expect(S.state().attempts.length).toBe(n); expect(S.state().review.size).toBe(rev); expect(S.doneExams().length).toBe(1);
  });
  it('lehnt fremde, kaputte und neuere Dateien ab, ohne etwas zu ändern', async () => {
    play(true); const xp = S.state().p.xp, good = await B.makeBackup();
    for (const bad of ['', '{', '[]', 'null', '{"app":"x"}', JSON.stringify({ ...good, format: 99 }), JSON.stringify({ ...good, kv: {} }), JSON.stringify({ ...good, days: 3 })]) { const r = B.checkBackup(bad); expect(r.ok, bad.slice(0, 40)).toBe(false); if (!r.ok) expect(r.why.length).toBeGreaterThan(10); }
    const mixed = B.checkBackup(JSON.stringify({ ...good, attempts: [...good.attempts, null, { area: 'xxx' }], exams: [{ id: 'a', sections: [{ kind: 'tasks', ids: ['gibt/es-nicht#1'] }] }] })); expect(mixed.ok && mixed.data.attempts.length).toBe(5); expect(mixed.ok && mixed.data.exams.length).toBe(0); expect(S.state().p.xp).toBe(xp);
  });
});
