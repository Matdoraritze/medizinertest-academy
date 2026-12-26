import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mem = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } });
const { lessonsOf } = await import('../src/content');
const { KARTEN, gaeste, hatKarte, neueKarten } = await import('../src/core/album');
const { emptyProfile, lessonKey } = await import('../src/core/model');
const { lathe } = await import('../src/lib/mesh');
const { AREAS } = await import('../src/core/areas');
const { welle, reaktion } = await import('../src/components/feier');
const { JUBILAEUM } = await import('../src/components/szenen');
const S = await import('../src/state/store');
const B = await import('../src/state/backup');

const alles = () => {
  const p = emptyProfile('2027-01-04');
  for (const { id: a } of AREAS) for (const l of lessonsOf(a)) p.lessons[lessonKey(a, l.id)] = { learn: true, practice: 1, best: 1, stars: 3, passed: true, tries: 1 };
  Object.assign(p.count, { correct: 999, reviews: 99, hard: 99, exams: 9, perfect: 9 }); p.best.blitz = 99; p.streak.best = 365; return p;
};
beforeEach(async () => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2027-01-04T10:00:00')); mem.clear(); await S.load(); await S.reset(); });

describe('Sammelalbum', () => {
  it('jede Karte ist eindeutig, hat eine Tatsache und ein erreichbares Ziel', () => {
    expect(new Set(KARTEN.map(k => k.id)).size).toBe(KARTEN.length); expect(KARTEN.length).toBe(18);
    for (const k of KARTEN) { const [a, b] = k.prog(emptyProfile('2027-01-04')); expect(a, k.id).toBe(0); expect(b, k.id).toBeGreaterThan(0); expect(k.fakt.length, k.id).toBeGreaterThan(40); expect(k.fakt + k.wie + k.name, k.id).not.toMatch(/—/); }
  });
  it('ohne Lernen keine Karte, mit allem Lernen jede', () => {
    expect(neueKarten(emptyProfile('2027-01-04'))).toEqual([]); const p = alles(); expect(neueKarten(p).length).toBe(KARTEN.length);
  });
  it('höchstens sechs Gäste im Becken, die neuesten zuerst', () => {
    const p = alles(); KARTEN.forEach((k, i) => { p.rec[`karte:${k.id}`] = i; }); const g = gaeste(p); expect(g.length).toBe(6); expect(g.every(k => k.schwimmt)).toBe(true); expect(g[0].id).toBe('unsterblich');
  });
  it('eine neue Karte wird genau einmal gemeldet', () => {
    S.patch({ count: { ...S.state().p.count, correct: 25 } }); expect(S.takeCards()).toEqual(['seestern']); expect(hatKarte(S.state().p, 'seestern')).toBe(true); S.patch({}); expect(S.takeCards()).toEqual([]);
  });
  it('wer schon gelernt hat, findet die Karten still im Album', async () => {
    const d = await B.makeBackup(), p = alles(); delete p.rec.album; d.kv.profile = p;
    const c = B.checkBackup(JSON.stringify(d)); if (!c.ok) throw Error(c.why); await B.restore(c.data);
    expect(KARTEN.every(k => hatKarte(S.state().p, k.id))).toBe(true); expect(S.state().party.filter(x => x.k === 'karte')).toEqual([]);
  });
});

describe('Feiern', () => {
  it('Serien-Welle bei 3, 5, 10 und dann alle fünf', () => expect(Array.from({ length: 21 }, (_, i) => i).filter(welle)).toEqual([3, 5, 10, 15, 20]));
  it('Lotte tanzt, staunt oder tröstet', () => { expect(reaktion(1)).toBe('tanz'); expect(reaktion(.8)).toBe('staun'); expect(reaktion(.4)).toBe('trost'); expect(reaktion(.9, false)).toBe('trost'); });
  it('Jubiläen an Tag 7, 30, 100 und jedem vollen Jahr', () => expect(Array.from({ length: 731 }, (_, i) => i).filter(JUBILAEUM)).toEqual([7, 30, 100, 365, 730]));
  it('die erste bestandene Lektion merkt ihre Perle vor, ein Bossieg seine Figur', () => {
    const [l] = lessonsOf('quanti'); S.testDone('quanti', l, 1, .8, []); expect(S.state().p.rec['perle:quanti']).toBe(1); expect(S.state().party.some(x => x.k === 'figur')).toBe(false);
    const boss = lessonsOf('quanti').find(x => x.id === 'boss')!; S.testDone('quanti', boss, 1, .8, []); expect(S.state().party.some(x => x.k === 'figur')).toBe(true); expect(S.state().party.some(x => x.k === 'welt')).toBe(false);
  });
  it('ein ganzer Bereich erwacht nur beim letzten Schritt', () => {
    for (const l of lessonsOf('quanti')) S.testDone('quanti', l, 1, .8, []); expect(S.state().party.filter(x => x.k === 'welt').length).toBe(1);
  });
});

describe('Pokal-Drehkörper', () => {
  it('Normalen haben Länge eins, alle Ecken existieren', () => {
    const g = lathe([[0, -1], [.6, -1], [.6, -.8], [.2, -.4], [.7, .9], [0, .1]], 12), n = g.pos.length / 3;
    expect(g.nor.length).toBe(g.pos.length); for (let i = 0; i < n; i++) expect(Math.hypot(g.nor[i * 3], g.nor[i * 3 + 1], g.nor[i * 3 + 2])).toBeCloseTo(1, 5);
    expect(Math.max(...g.idx)).toBeLessThan(n); expect(g.idx.length % 3).toBe(0);
  });
});
