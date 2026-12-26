import 'fake-indexeddb/auto';
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mem = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } });
const { CONTENT } = await import('../src/content');
const { getTask, pickTasks, templates } = await import('../src/core/tasks');
const { calibration, confLine } = await import('../src/core/coach');
const { emptyProfile, upgrade } = await import('../src/core/model');
const { sentences, stepsOf } = await import('../src/core/steps');
const { dirOf } = await import('../src/lib/router');
const { WIDGETS } = await import('../src/components/widgets');
const S = await import('../src/state/store');

const at = (iso: string) => vi.setSystemTime(new Date(iso));
beforeEach(async () => { vi.useFakeTimers({ toFake: ['Date'] }); at('2027-01-04T10:00:00'); mem.clear(); await S.load(); await S.reset(); });
const one = () => pickTasks('natwi', { diffs: [2] })[0];
const ans = (id: string, ok: boolean, conf?: 1 | 2 | 3) => { const t = getTask(id); return S.record({ task: t, choice: ok ? t.answer : t.options.findIndex(o => !o.ok), secs: 40, mode: 'free', conf }); };

describe('Sicherheit', () => {
  it('Glückstreffer kommen am nächsten Tag wieder, sichere Fehler zuerst', () => {
    const [a, b, c] = pickTasks('natwi', { diffs: [1, 2, 3] }); ans(a.id, true, 1); ans(b.id, false, 2); ans(c.id, false, 3);
    expect(S.state().review.get(a.id)).toMatchObject({ guess: true, wrong: 0 }); expect(S.dueReviews()).toEqual([]);
    at('2027-01-05T10:00:00'); expect(S.dueReviews().map(r => r.id)[0]).toBe(c.id); expect(S.dueReviews().length).toBe(3);
    ans(a.id, true, 3); expect(S.state().review.get(a.id)!.guess).toBeUndefined(); expect(S.state().review.get(a.id)!.due).toBe('2027-01-08');
  });
  it('sicher und richtig landet nicht in der Wiederholung und zählt voll', () => {
    const t = one(); ans(t.id, true, 3); expect(S.state().review.size).toBe(0); expect(S.state().p.conf).toEqual([[0, 0], [0, 0], [1, 1]]);
    const full = S.state().p.skills[`natwi/${t.skill}`].m; const u = one(); void u; return expect(full).toBeGreaterThan(0);
  });
  it('erkennt Überschätzung, Unterschätzung und häufiges Raten', () => {
    const p = emptyProfile('2027-01-04'), c = (g: number[], u: number[], s: number[]) => calibration({ ...p, conf: [g, u, s] as [number, number][] });
    expect(c([1, 0], [2, 1], [3, 2]).text).toContain('9 weiteren'); expect(c([0, 0], [6, 3], [20, 10]).mood).toBe('think'); expect(c([0, 0], [20, 18], [10, 10]).mood).toBe('wow'); expect(c([20, 5], [5, 3], [10, 9]).mood).toBe('focus'); expect(c([2, 0], [10, 6], [30, 28]).mood).toBe('happy');
    expect(confLine(false, 3, true)!.line).toContain('falsch'); expect(confLine(true, 3, false)).toBeUndefined();
  });
  it('Lernstände aus Version 1 bekommen die neuen Felder', () => {
    const old = emptyProfile('2026-12-01') as unknown as Record<string, unknown>; for (const k of ['conf', 'rec', 'tank', 'memo', 'check']) delete old[k];
    const p = upgrade({ ...old, xp: 777 } as never, '2027-01-04'); expect(p).toMatchObject({ xp: 777, conf: [[0, 0], [0, 0], [0, 0]], rec: {}, check: [], tank: { off: [], meals: 0 }, memo: { route: [], notes: [] } });
  });
});
describe('Trainer', () => {
  it('drillDone merkt sich Bestwerte, belohnt Rekorde und zählt für den Tag', () => {
    expect(S.drillDone('calc:x', 5, { xp: 10, n: 6, ok: 5, secs: 60 })).toMatchObject({ record: false, pearls: 0 }); expect(S.state().p.streak.cur).toBe(1);
    expect(S.drillDone('calc:x', 5, { xp: 10, n: 6, ok: 5, secs: 60 }).record).toBe(false); expect(S.drillDone('calc:x', 9, { xp: 10, n: 9, ok: 9, secs: 60 })).toMatchObject({ record: true, pearls: 5 });
    expect(S.state().p.rec['calc:x']).toBe(9); expect(S.dayOf('2027-01-04')).toMatchObject({ n: 21, ok: 19, secs: 180 });
  });
});
describe('Rechenwege', () => {
  it('trennt Sätze, ohne Abkürzungen oder Gleichungen zu zerreißen', () => {
    expect(sentences('Erst z. B. 3 g. Dann 4 g.')).toEqual(['Erst z. B. 3 g.', 'Dann 4 g.']); expect(sentences('Am 3. Tag sind es 5. Danach mehr.')).toEqual(['Am 3. Tag sind es 5. Danach mehr.'].flatMap(s => sentences(s)));
  });
  it('kein Schritt geht verloren und keiner ist leer', () => {
    let n = 0;
    for (const a of ['natwi', 'quanti', 'arith'] as const) for (const t of templates(a)) for (const s of [3, 11, 29]) {
      const k = getTask(`${t.id}#${s}`), w = stepsOf(k); if (!w) continue; n++;
      expect(w.steps.length, k.id).toBeGreaterThanOrEqual(2); w.steps.forEach(x => { expect(x.text.trim().length, k.id).toBeGreaterThan(1); expect((x.text.match(/\*\*/g) ?? []).length % 2, `${k.id}: ${x.text}`).toBe(0); });
      const nums = (z: string) => (z.replace(/[~^][^~^]*[~^]/g, '').match(/\d[\d.,]*\d|\d/g) ?? []), have = new Set(nums(w.steps.map(x => x.text).join(' ') + ' ' + w.note)); for (const z of nums(k.explain)) expect(have.has(z), `${k.id}: ${z} fehlt`).toBe(true);
    }
    expect(n).toBeGreaterThan(150);
  });
});
describe('Oberfläche', () => {
  it('kein Suchmuster, an dem ältere iPhones scheitern (Lookbehind)', () => {
    const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]));
    expect(walk('src').filter(f => /\.tsx?$/.test(f) && /\(\?<[=!]/.test(readFileSync(f, 'utf8')))).toEqual([]);
  });
  it('jede Grafikkarte hat ihre Grafik', () => {
    const miss: string[] = []; for (const c of Object.values(CONTENT)) for (const l of c.lessons) for (const k of l.learn) if (k.k === 'widget' && !WIDGETS[k.w]) miss.push(`${l.id}: ${k.w}`);
    expect(miss).toEqual([]);
  });
  it('Übergänge kennen ihre Richtung', () => { expect(dirOf('/', '/lernen')).toBe(''); expect(dirOf('/lernen', '/lernen/natwi')).toBe('fwd'); expect(dirOf('/lernen/natwi', '/lernen')).toBe('bwd'); expect(dirOf('/play/daily', '/training')).toBe('bwd'); expect(dirOf('/lernen', '/themen')).toBe('fwd'); });
});
