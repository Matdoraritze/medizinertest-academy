import 'fake-indexeddb/auto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

const mem = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } });
const H = await import('../src/core/himmel');
const Z = await import('../src/core/hoehle');
const G = await import('../src/core/gefuehle');
const P = await import('../src/core/plakate');
const B = await import('../src/core/boss-form');
const L = await import('../src/core/lotte-form');
const M = await import('../src/core/hoehle-form');
const S = await import('../src/state/store');
const { AREAS } = await import('../src/core/areas');
const { dayNum } = await import('../src/core/bilder');
const { emptyProfile, upgrade } = await import('../src/core/model');
const { jePerle } = await import('../src/components/glas');
const { MORPHS } = await import('../src/components/lotte');
const { addDays, weekStart } = await import('../src/lib/date');
type Day = import('../src/core/model').Day;
type Stueck = import('../src/lib/wesen').Stueck;

const BERLIN = { b: 52.52, l: 13.4 }, sauber = (s: string) => { expect(s).not.toMatch(/\u2014|undefined|NaN|  /); expect(s.trim()).toBe(s); };
/** Jede Zahl in jeder Lage und jedem Netz muss eine echte Zahl sein, sonst bleibt der Körper unsichtbar */
const heil = (l: Stueck[]) => { expect(l.length).toBeGreaterThan(1); for (const s of l) { expect(Array.from(s.m).every(Number.isFinite)).toBe(true); for (const k of Object.keys(s.netz) as (keyof typeof s.netz)[]) { const a = s.netz[k] as unknown; if (ArrayBuffer.isView(a)) expect((a as Float32Array).every(Number.isFinite)).toBe(true); } } };

describe('Echter Himmel', () => {
  it('kennt die Mittagshöhe der Sonne an den Sonnenwenden in Berlin', () => {
    expect(H.sonne(new Date('2026-12-21T11:05:00Z'), BERLIN).hoch).toBeCloseTo(14.04, 0); expect(H.sonne(new Date('2027-06-21T11:08:00Z'), BERLIN).hoch).toBeCloseTo(60.92, 0);
  });
  it('trifft Aufgang und Untergang auf wenige Minuten', () => {
    const wann = (tag: string, von: number, auf: boolean) => { for (let m = von * 60; m < 24 * 60; m++) { const h = H.sonne(new Date(Date.parse(`${tag}T00:00:00Z`) + m * 6e4), BERLIN).hoch; if (auf ? h > -.83 : h < -.83) return m; } return -1; };
    // Berlin, 21. Dezember: 8:15 bis 15:54 Uhr MEZ. 21. Juni: 4:43 bis 21:33 Uhr MESZ.
    expect(Math.abs(wann('2026-12-21', 3, true) - (7 * 60 + 15))).toBeLessThan(5); expect(Math.abs(wann('2026-12-21', 12, false) - (14 * 60 + 54))).toBeLessThan(5);
    expect(Math.abs(wann('2027-06-21', 0, true) - (2 * 60 + 43))).toBeLessThan(5); expect(Math.abs(wann('2027-06-21', 12, false) - (19 * 60 + 33))).toBeLessThan(5);
  });
  it('zeigt den Mond in seiner echten Phase', () => {
    // Vollmond 24.12.2026 1:28 und 22.1.2027 12:17, Neumond 7.1.2027 20:24 Weltzeit
    const voll = H.mond(new Date('2026-12-24T01:28:00Z'), BERLIN), voll2 = H.mond(new Date('2027-01-22T12:17:00Z'), BERLIN), neu = H.mond(new Date('2027-01-07T20:24:00Z'), BERLIN);
    expect(voll.phase).toBeCloseTo(.5, 1); expect(Math.abs(voll.phase - .5)).toBeLessThan(.012); expect(Math.abs(voll2.phase - .5)).toBeLessThan(.012); expect(Math.min(neu.phase, 1 - neu.phase)).toBeLessThan(.012);
    expect(voll.hell).toBeGreaterThan(.99); expect(neu.hell).toBeLessThan(.01); expect(voll.name).toMatch(/Vollmond/); expect(neu.name).toMatch(/Neumond/);
    const zu = H.mond(new Date('2027-01-14T20:00:00Z'), BERLIN), ab = H.mond(new Date('2027-01-30T04:00:00Z'), BERLIN); expect(zu.phase).toBeLessThan(.5); expect(ab.phase).toBeGreaterThan(.5);
  });
  it('liefert zu jeder Stunde des Jahres einen vollständigen Himmel', () => {
    const teile = new Set<string>(); for (let i = 0; i < 365 * 8; i++) { const h = H.himmel(new Date(Date.parse('2027-01-01T00:00:00Z') + i * 3 * 36e5), i % 2 === 0, BERLIN); teile.add(h.teil);
      expect(h.sonne || h.mond).toBeTruthy(); for (const k of [h.sonne, h.mond]) if (k) { expect(k.x).toBeGreaterThanOrEqual(0); expect(k.x).toBeLessThanOrEqual(1); expect(k.y).toBeGreaterThanOrEqual(0); expect(k.y).toBeLessThanOrEqual(1); }
      if (h.mond) expect(H.mondPfad(h.mond.phase, 20)).not.toMatch(/NaN/); }
    expect([...teile].sort()).toEqual(['abend', 'morgen', 'nacht', 'tag']);
  });
  it('kommt auch in unbekannten Zeitzonen und am Polarkreis zurecht', () => { const d = new Date('2027-06-21T22:00:00Z'); for (const o of [H.ortVon('Unbekannt/Ort', d), { b: 78, l: 15 }, { b: -34, l: 151 }]) { const h = H.himmel(d, false, o); expect(Number.isFinite(h.h)).toBe(true); expect(h.sonne || h.mond).toBeTruthy(); } });
});

describe('30 Gefühle', () => {
  it('sind genau dreißig, jedes mit eigenem Namen und Gesicht', () => {
    expect(G.GEFUEHLE).toHaveLength(30); expect(new Set(G.GEFUEHLE.map(g => g.id)).size).toBe(30); expect(new Set(G.GEFUEHLE.map(g => g.name)).size).toBe(30); expect(new Set(G.GEFUEHLE.map(g => JSON.stringify([g.m, g.z]))).size).toBe(30);
    for (const g of G.GEFUEHLE) { sauber(g.name); sauber(g.wann); for (const v of Object.values(g.m)) expect(Number.isFinite(v)).toBe(true); }
  });
  it('wählt immer eins, das es gibt', () => {
    for (let stunde = 0; stunde < 24; stunde++) for (const abend of [true, false]) for (const pause of [-1, 0, 5]) for (const bis of [-1, 1, 50]) for (const ziel of [true, false]) for (const schritt of [undefined, 'review', 'exam', 'lesson']) for (const boss of [true, false]) expect(G.GEFUEHL[G.gefuehlHeute({ stunde, monat: stunde % 12, abend, pause, bis, ziel, fertig: false, puls: stunde, schritt, boss, tag: stunde })]).toBeTruthy();
    for (let i = 0; i <= 20; i++) for (const passed of [undefined, true, false]) for (const extra of [{}, { record: true }, { back: true }, { bereich: true }, { need: .7 }]) expect(G.GEFUEHL[G.gefuehlErgebnis({ share: i / 20, n: 10, passed, ...extra })]).toBeTruthy();
    for (const k of Object.values(G.STIMMUNG)) expect(G.GEFUEHL[k]).toBeTruthy();
  });
  it('gähnt spät abends, ist nervös vor dem Testtag und stolz nach dem Tagesziel', () => {
    const l = { stunde: 21, monat: 5, abend: true, pause: 0, bis: 40, ziel: false, fertig: false, puls: 1, tag: 0 };
    expect(G.gefuehlHeute(l)).toBe('gaehnend'); expect(G.gefuehlHeute({ ...l, stunde: 23 })).toBe('schlafend'); expect(G.gefuehlHeute({ ...l, stunde: 14, abend: false, bis: 1 })).toBe('nervoes'); expect(G.gefuehlHeute({ ...l, stunde: 14, abend: false, ziel: true })).toBe('stolz'); expect(G.gefuehlErgebnis({ share: .3, n: 10 })).toBe('traurig');
  });
  it('baut Lotte in jeder Farbe, jeder Stufe und jedem Gefühl ohne Fehler', () => {
    const [farbe] = Object.keys(MORPHS); for (const g of G.GEFUEHLE) heil(L.lotteStuecke(L.ruhig(g.m), MORPHS[farbe], farbe, 'ohne', 4));
    for (const f of Object.keys(MORPHS)) for (let i = 0; i < 5; i++) heil(L.lotteStuecke(L.ruhig(G.GEFUEHL.froh.m), MORPHS[f], f, i % 2 ? 'brille' : 'ohne', i));
  });
});

describe('Lottes Zuhause und Schatztruhen', () => {
  const p = () => emptyProfile('2027-01-04'), tage = (o: Record<string, number>) => new Map(Object.entries(o).map(([day, n]) => [day, { day, n, ok: n, secs: 0, xp: 0 } as unknown as Day]));
  it('hat 24 Stücke: acht Plätze zu dritt, vierzehn erlernt und zehn aus Truhen', () => {
    expect(Z.STUECKE).toHaveLength(24); for (const [platz] of Z.PLAETZE) expect(Z.STUECKE.filter(s => s.platz === platz)).toHaveLength(3); expect(Z.STUECKE.filter(s => s.truhe).map(s => s.truhe).sort((a, b) => a! - b!)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const s of Z.STUECKE) { sauber(s.name); sauber(s.weg); expect(M.MOEBEL[s.id]).toBeTypeOf('function'); const [a, b] = s.von(p()); expect(a).toBe(0); expect(b).toBeGreaterThan(0); }
  });
  it('schaltet beim Lernen frei und stellt nichts auf, was dir nicht gehört', () => {
    const q = p(); expect(Z.besitz(q)).toEqual([]); expect(Z.gestellt(q, 'bett')).toBeNull(); q.count.lessons = 1; expect(Z.gestellt(q, 'bett')?.id).toBe('muschelbett');
    q.rec['h:bett'] = 2; expect(Z.gestellt(q, 'bett')?.id).toBe('muschelbett'); q.count.lessons = 20; expect(Z.gestellt(q, 'bett')?.id).toBe('seerosenbett'); q.rec['h:bett'] = 0; expect(Z.gestellt(q, 'bett')).toBeNull();
    q.count.correct = 490; expect(Z.naechstes(q)?.s.id).toBe('herzbild');
  });
  it('gibt eine Truhe ab drei Lerntagen in der Woche und lässt sie warten', () => {
    const q = p(); q.rec['truhe:ab'] = dayNum('2027-01-04'); expect(Z.LERNTAG).toBe(S.PULSE_MIN);
    expect(Z.truhen(q, tage({ '2027-01-04': 5, '2027-01-05': 9 }), '2027-01-06')).toEqual([]); expect(Z.truhen(q, tage({ '2027-01-04': 5, '2027-01-05': 9, '2027-01-06': 4 }), '2027-01-06')).toEqual([]);
    const d = tage({ '2027-01-04': 5, '2027-01-05': 9, '2027-01-10': 5, '2027-01-11': 8, '2027-01-12': 8, '2027-01-13': 8, '2026-12-28': 9, '2026-12-29': 9, '2026-12-30': 9 });
    expect(Z.truhen(q, d, '2027-01-13')).toEqual(['2027-01-04', '2027-01-11']); expect(Z.truhen(q, d, '2027-06-01')).toHaveLength(2); q.rec[`truhe:${dayNum('2027-01-04')}`] = 1; expect(Z.truhen(q, d, '2027-01-13')).toEqual(['2027-01-11']);
  });
  it('verrät den Inhalt fest nach Reihenfolge, ohne Zufall', () => {
    const q = p(); expect(Z.inhalt(q)).toMatchObject({ perlen: 25, stueck: { id: 'uhr' } }); q.rec['truhe:n'] = 9; expect(Z.inhalt(q).stueck?.id).toBe('leuchtkoralle'); q.rec['truhe:n'] = 10; expect(Z.inhalt(q)).toEqual({ perlen: 50, stueck: null });
  });
  it('öffnet jede Truhe genau einmal, auch nach „Alles löschen“', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2027-01-06T10:00:00')); await S.load(); await S.reset(); expect(S.state().p.rec['truhe:ab']).toBe(dayNum(addDays(weekStart('2027-01-06'), -7)));
    const alt = S.state().p.pearls; for (const t of ['2027-01-04', '2027-01-05', '2027-01-06']) S.state().days.set(t, tage({ [t]: 6 }).get(t)!); expect(Z.truhen(S.state().p, S.state().days, '2027-01-06')).toHaveLength(1);
    expect(S.oeffneTruhe()).toMatchObject({ perlen: 25, stueck: { id: 'uhr' } }); expect(S.state().p.pearls).toBe(alt + 25); expect(S.oeffneTruhe()).toBeNull(); expect(S.state().p.pearls).toBe(alt + 25); vi.useRealTimers();
  });
  it('bringt einen Stand aus Version 7 ohne Verlust mit', () => { const { rec, ...alt } = p(), q = upgrade({ ...alt, rec: { ...rec, album: 1, lotte: 3 }, xp: 777 } as never, '2027-01-04'); expect(q.xp).toBe(777); expect(q.rec.lotte).toBe(3); });
});

describe('Bosse und Filmplakate', () => {
  it('jeder Bereich, jeder Boss und Professor Blackout haben ein Plakat', () => {
    const soll = [...AREAS.flatMap(a => [a.id, `boss-${a.id}`]), 'boss-finale'].sort(); expect(P.PLAKATE.map(x => x.id).sort()).toEqual(soll); expect(readdirSync('src/plakate').sort()).toEqual(soll.map(x => `${x}.webp`).sort());
    for (const x of P.PLAKATE) { sauber(P.plakatText(x)); sauber(x.satz); sauber(x.fuss); const b = readFileSync(`src/plakate/${x.id}.webp`); expect(b.subarray(8, 12).toString()).toBe('WEBP'); expect(b.length).toBeLessThan(160_000); }
    expect(new Set(P.PLAKATE.map(x => x.satz)).size).toBe(P.PLAKATE.length);
  });
  it('baut jeden Boss in jeder Laune, auch wütend und als Albtraum', () => {
    for (const a of [...AREAS.map(x => x.id), 'blackout'] as Parameters<typeof B.bossStuecke>[0][]) for (const laune of Object.keys(B.LAUNE) as (keyof typeof B.LAUNE)[]) heil(B.bossStuecke(a, { m: B.LAUNE[laune], t: .5, T: 1.2, wut: laune === 'attack' ? 1 : 0, arme: [1, 1, 0, 1], flecken: Array.from({ length: 10 }, (_, i) => i / 10), bx: .2, by: 0, alb: laune === 'hit' }).s);
  });
});

describe('Perlenglas', () => { it('zeigt höchstens 88 Perlen, egal wie reich du bist', () => { for (const n of [0, 1, 88, 89, 176, 900, 4321, 60_000, 879_999]) expect(n / jePerle(n)).toBeLessThanOrEqual(88); expect(jePerle(40)).toBe(1); }); });

describe('Gestaltung', () => {
  const lauf = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? lauf(`${d}/${e.name}`) : [`${d}/${e.name}`]), css = lauf('src/styles').map(f => readFileSync(f, 'utf8')).join('\n'), code = lauf('src').filter(f => /\.tsx?$/.test(f)).map(f => readFileSync(f, 'utf8')).join('\n');
  it('jede benutzte Farbvariable ist irgendwo festgelegt', () => {
    const da = new Set([...(css + code).matchAll(/['"]?(--[\w-]+)['"]?\]?\s*:/g), ...code.matchAll(/setProperty\(\s*['"`](--[\w-]+)/g)].map(m => m[1])); const fehlt = [...new Set([...(css + code).matchAll(/var\((--[\w-]+)\)/g)].map(m => m[1]))].filter(v => !da.has(v)); expect(fehlt).toEqual([]);
  });
  it('die Plakate stecken als Dateien in der App und nicht im Code', () => { expect(existsSync('src/plakate')).toBe(true); expect(code).not.toMatch(/data:image\/webp/); });
});
