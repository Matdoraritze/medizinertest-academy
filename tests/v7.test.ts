import 'fake-indexeddb/auto';
import { describe, expect, it, vi } from 'vitest';

const mem = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } });
const { lessonsOf } = await import('../src/content');
const { AUSSAGEN } = await import('../src/content/aussagen');
const { TEXTS, LANG } = await import('../src/content/text');
const { AREAS, EXAM_AREAS } = await import('../src/core/areas');
const Z = await import('../src/core/zeit');
const F = await import('../src/core/fach');
const Q = await import('../src/core/suche');
const W = await import('../src/core/aussagen');
const K = await import('../src/core/kurven');
const D = await import('../src/core/faelle');
const { REISEN } = await import('../src/core/reisen');
const L = await import('../src/core/labor2');
const P = await import('../src/core/filmphysik');
const { karte, lage } = await import('../src/core/karte');
const { emptyProfile, lessonKey } = await import('../src/core/model');
const { addDays } = await import('../src/lib/date');
const { getTask, templates } = await import('../src/core/tasks');
const { zuletzt } = await import('../src/screens/merkliste');

const day = '2027-01-04', route = (r: string) => { const m = r.match(/^\/(lesson|lernen|play\/skill)\/(\w+)(?:\/([\w-]+))?/); if (!m) return r.startsWith('/'); const a = AREAS.find(x => x.id === m[2]); return !!a && (m[1] !== 'lesson' || lessonsOf(a.id).some(l => l.id === m[3])) && (m[1] !== 'play/skill' || lessonsOf(a.id).some(l => l.skills.includes(m[3]))); };
const sauber = (s: string) => { expect(s).not.toMatch(/\u2014|undefined|NaN|  /); expect(s.trim()).toBe(s); expect((s.match(/\*\*/g) ?? []).length % 2).toBe(0); };

describe('Takt und Zeitfresser', () => {
  const r = (secs: number, budget: number, ok: boolean) => ({ secs, budget, ok, choice: ok ? 0 : null });
  it('meldet erst deutlich über der geplanten Zeit', () => { expect(Z.taktAb(100)).toBe(125); expect(Z.taktAb(20)).toBe(40); });
  it('nennt die teuersten Aufgaben zuerst und rechnet die verlorene Zeit aus', () => {
    const f = Z.zeitfresser([r(90, 100, true), r(200, 100, false), r(130, 100, true), r(400, 100, false)]);
    expect(f.liste.map(x => x.secs)).toEqual([400, 200, 130]); expect(f).toMatchObject({ zuviel: 430, statt: 4, umsonst: 2 }); expect(Z.zeitfresser([]).liste).toEqual([]);
  });
});
describe('Zuletzt gelöst', () => {
  it('zeigt jede Aufgabe einmal, die neueste zuerst, höchstens 20, und übergeht gelöschte Vorlagen', () => {
    const at = Array.from({ length: 60 }, (_, i) => ({ task: i % 7 === 0 ? 'gibts/nicht#1' : `natwi/z-phase#${i % 30}`, at: i, ok: true })) as never[], l = zuletzt(at);
    expect(l).toHaveLength(20); expect(new Set(l.map(a => a.task)).size).toBe(20); expect((l[0] as { at: number }).at).toBe(59); expect(l.every(a => a.task.startsWith('natwi/'))).toBe(true);
  });
});
describe('Suche und Fachwörter', () => {
  const alle = (q: string) => Q.suche(q).gruppen.flatMap(g => g.l);
  it('findet alles Neue an der richtigen Stelle', () => {
    for (const [q, to] of [['Zellatmung', '/film/atmung'], ['Ohr', '/modelle/ohr'], ['Stammbaum', '/labor/erbgang'], ['Widerstand', '/labor/strom'], ['Halbwertszeit', '/kurven/zerfall'], ['Lernplan', '/plan'], ['Merkliste', '/merkliste'], ['Blutkörperchen', '/reise/muskel']]) expect(alle(q).map(f => f.to), q).toContain(to);
  });
  it('versteht Tippfehler, bleibt bei Unsinn leer und verrät keine Diagnose', () => {
    expect(Q.suche('Osmsoe').n).toBeGreaterThan(0); expect(Q.suche('qqqxyz').n).toBe(0); expect(Q.suche('').n).toBe(0);
    for (const f of D.FAELLE) expect(alle(f.v[0]).filter(x => x.to.startsWith('/faelle/')).map(x => x.to), f.id).not.toContain(`/faelle/${f.id}`);
  });
  it('jeder Treffer führt zu einer gültigen Stelle', () => { for (const q of ['a', 'e', 'niere', 'zelle', 'säure', 'lernen', 'kurve']) for (const f of alle(q)) expect(route(f.to), f.to).toBe(true); });
  it('erklärt höchstens sechs Wörter je Karte und keines doppelt', () => {
    const f = F.neuFach('Osmose'), t = F.fachTeile('Osmose, Diffusion, Enzym, Diffusion, Ribosom, Mitochondrium, Glykolyse, Hormon und Enzym', f), w = t.filter(x => typeof x !== 'string') as { t: string; e: { id: string } }[];
    expect(w.length).toBe(6); expect(new Set(w.map(x => x.e.id)).size).toBe(6); expect(w.map(x => x.t)).not.toContain('Osmose'); expect(t.map(x => (typeof x === 'string' ? x : x.t)).join('')).toBe('Osmose, Diffusion, Enzym, Diffusion, Ribosom, Mitochondrium, Glykolyse, Hormon und Enzym');
  });
});
describe('Wahr oder falsch', () => {
  it('hat zu jeder Aussage einen Grund und zu jeder Lektion beides, Wahres und Falsches', () => {
    expect(AUSSAGEN).toHaveLength(252); expect(new Set(AUSSAGEN.map(a => a.id)).size).toBe(252); expect(new Set(AUSSAGEN.map(a => a.t)).size).toBe(252); const je = new Map<string, boolean[]>();
    for (const a of AUSSAGEN) { sauber(a.t); sauber(a.warum); expect(a.warum.length, a.t).toBeGreaterThan(9); expect(a.t, a.id).toMatch(/[.!?“%)]$/); expect(W.lektOf(a).l, a.lekt).toBeTruthy(); je.set(a.lekt, [...(je.get(a.lekt) ?? []), a.ok]); }
    for (const [k, v] of je) { expect(v.includes(true) && v.includes(false), k).toBe(true); expect(v.length, k).toBeGreaterThanOrEqual(4); }
  });
  it('holt Irrtümer am nächsten Tag zuerst und bleibt bei Gelerntem', () => {
    const p = emptyProfile(day); p.lessons['natwi/mathe'] = p.lessons['natwi/zelle'] = p.lessons['natwi/atom'] = { learn: true, practice: 1, best: 1, stars: 3, passed: true, tries: 1 }; const a = AUSSAGEN.filter(x => x.lekt === 'natwi/zelle')[0]; p.aus[a.id] = [0, addDays(day, -1)];
    const r = W.ziehe(p, day, 5); expect(r).toHaveLength(12); expect(new Set(r.map(x => x.id)).size).toBe(12); expect(r).toContain(a); if (AUSSAGEN.filter(x => ['natwi/mathe', 'natwi/zelle', 'natwi/atom'].includes(x.lekt)).length >= 12) expect(r.every(x => /natwi\/(mathe|zelle|atom)/.test(x.lekt))).toBe(true); expect(W.ziehe(emptyProfile(day), day, 1)).toHaveLength(12);
  });
  it('fragt abends nur nach heutigen Themen', () => {
    const p = emptyProfile(day); p.lessons['natwi/mathe'] = { learn: true, practice: 1, best: 1, stars: 3, passed: true, tries: 1, at: day }; p.lessons['natwi/zelle'] = { ...p.lessons['natwi/mathe'], at: addDays(day, -1) };
    expect(W.heutige(p, [], day)).toEqual(['natwi/mathe']); expect(W.heutige(emptyProfile(day), [], day)).toEqual([]); expect(W.merksaetze(p, 'natwi/mathe', 3)).toHaveLength(3);
  });
});
describe('Kurve zeichnen', () => {
  it.each(K.KURVEN.map(k => [k.id, k] as const))('%s: die echte Kurve holt alles, eine Gerade nicht', (_, k) => {
    const v = Array.from({ length: K.N + 1 }, (_, i) => k.f(K.xAt(k, i))), h = k.y.max - k.y.min; expect(v.every(Number.isFinite)).toBe(true); expect(Math.min(...v)).toBeGreaterThanOrEqual(k.y.min - h * .001); expect(Math.max(...v)).toBeLessThanOrEqual(k.y.max + h * .001);
    expect(K.werte(k, v).punkte).toBe(100); expect(K.werte(k, v.map(() => (k.y.min + k.y.max) / 2)).punkte).toBeLessThan(65); expect(K.werte(k, v.map(y => k.y.min + k.y.max - y)).punkte).toBeLessThan(65); expect(k.m.length).toBeGreaterThanOrEqual(3); k.m.forEach(m => sauber(m.t)); sauber(k.q);
    // Ein zittriger Finger darf nicht bestraft werden
    expect(K.werte(k, v.map((y, i) => Math.max(k.y.min, Math.min(k.y.max, y + h * .012 * Math.sin(i * 1.7))))).punkte).toBeGreaterThanOrEqual(75);
  });
  it('rechnet die Titration wie das Labor: Halbäquivalenz beim pKs, danach basisch', () => { expect(K.titration(.5)).toBeCloseTo(4.76, 1); expect(K.titration(1)).toBeGreaterThan(8); expect(K.titration(1)).toBeLessThan(9.2); });
});
describe('Fall-Detektiv', () => {
  it.each(D.FAELLE.map(f => [f.id, f] as const))('%s ist vollständig und verrät sich nicht', (_, f) => {
    expect(f.h).toHaveLength(5); expect(f.v).toHaveLength(6); expect(new Set(f.v).size).toBe(6); expect(route(f.practice), f.practice).toBe(true); [f.intro, f.ex, ...f.h.flatMap(h => [h.t, h.w])].forEach(sauber);
    const kern = f.v[0].toLowerCase().split(/[ ,]+/).filter(w => w.length > 7); for (const h of f.h.slice(0, 3)) for (const w of kern) expect(h.t.toLowerCase(), `${f.id}: ${w}`).not.toContain(w);
  });
  it('gibt früher mehr Punkte, zieht Fehlgriffe ab und bleibt bei mindestens einem', () => { expect([1, 2, 3, 4, 5].map(n => D.punkte(n, 0))).toEqual([5, 4, 3, 2, 1]); expect(D.punkte(2, 1)).toBe(3); expect(D.punkte(5, 4)).toBe(1); });
});
describe('Körperreise', () => {
  it.each(REISEN.map(r => [r.id, r] as const))('%s: jede Station hat drei Wege und eine Erklärung', (_, r) => {
    expect(r.s.length).toBeGreaterThanOrEqual(5); expect(route(r.practice)).toBe(true); sauber(r.start.t); sauber(r.ende);
    for (const s of r.s) { expect(new Set(s.o.map(o => o[0])).size).toBe(3); expect(s.o[1][1].length).toBeGreaterThan(20); expect(s.o[2][1].length).toBeGreaterThan(20); [s.t, s.q, s.ex].forEach(sauber); expect(s.o2).toBeGreaterThan(0); expect(s.o2).toBeLessThanOrEqual(100); }
  });
  it('Sauerstoff steigt nur in der Lunge', () => { for (const r of REISEN) r.s.forEach((s, i) => { const vor = i ? r.s[i - 1].o2 : r.start.o2; if (s.o2 > vor + .01) expect(s.ort, `${r.id} ${s.n}`).toMatch(/lunge|aus|herz/); }); });
});
describe('Stromkreis und Erbgang', () => {
  it('hält die Kirchhoffschen Regeln in jeder Schaltung ein', () => {
    for (const art of ['eine', 'reihe', 'parallel', 'misch'] as const) for (const U of [3, 12, 24]) for (const R of [[10, 60, 35], [20, 20, 20]] as [number, number, number][]) for (const raus of [false, true]) {
      const e = L.strom({ art, U, R, raus: raus && art !== 'eine' }); if (Number.isFinite(e.R)) expect(e.I * e.R).toBeCloseTo(U, 6);
      if (art === 'reihe') { expect(e.l[0].U + e.l[1].U).toBeCloseTo(U, 6); expect(e.l[0].I).toBeCloseTo(e.l[1].I, 9); } if (art === 'parallel') expect(e.l[0].I + e.l[1].I).toBeCloseTo(e.I, 9); if (art === 'misch') { expect(e.l[1].I + e.l[2].I).toBeCloseTo(e.I, 9); expect(e.l[0].U + e.l[2].U).toBeCloseTo(U, 6); } expect(e.l.reduce((s, x) => s + x.P, 0)).toBeCloseTo(U * e.I, 6);
    }
  });
  it('kennt die Lehrbuchzahlen der Erbgänge', () => { expect(L.krank('rez', 1, false)).toBe(false); expect(L.krank('dom', 1, false)).toBe(true); expect(L.krank('x', 1, true)).toBe(true); expect(L.krank('x', 1, false)).toBe(false); expect(L.traegt('x', 1, false)).toBe(true); });
});
describe('Neue Filme rechnen richtig', () => {
  it('Zellatmung ergibt 30 ATP', () => { expect(P.KETTE + P.ATMUNG.glyk.atp + P.ATMUNG.citrat.atp).toBe(30); expect(P.ATMUNG.citrat.co2).toBe(6); });
  it('Proteinbildung: Matrize, mRNA und Anticodon passen zusammen', () => { expect(P.mrna).toBe('AUGUUUGGCUGA'); expect(P.codon(0)).toBe('AUG'); expect(P.anticodon(1)).toBe('AAA'); expect(P.codierend).toBe('ATGTTTGGCTGA'); expect(P.GEN.kette).toEqual(['Met', 'Phe', 'Gly']); });
  it('Niere: 180 Liter hinein, mit ADH wenig Harn, Glucose vollständig zurück', () => { expect(P.wasser(1, true)).toBe(180); expect(P.wasser(5, true)).toBe(1.5); expect(P.wasser(5, false)).toBeGreaterThan(10); expect(P.zucker(2)).toBe(0); for (let x = 1; x < 5; x += .1) expect(P.wasser(x + .1, true)).toBeLessThanOrEqual(P.wasser(x, true) + 1e-9); });
  it('Auge: Bild auf der Netzhaut, Kurzsichtige brauchen Minus, Weitsichtige Plus', () => { expect(P.bildweite(P.P0)).toBeCloseTo(P.AUGE.normal, 9); expect(P.korrektur(P.AUGE.kurz)).toBeLessThan(0); expect(P.korrektur(P.AUGE.weit)).toBeGreaterThan(0); expect(P.bildweite(P.P0, 0, P.korrektur(P.AUGE.kurz))).toBeCloseTo(P.AUGE.kurz, 9); });
  it('Hemmung: kompetitiv verschiebt K_M, nicht kompetitiv senkt das Höchsttempo', () => { expect(P.enzym(2).v).toBeCloseTo(50, 6); expect(P.enzym(6, 'komp').v).toBeCloseTo(50, 6); expect(P.enzym(2, 'nicht').v).toBeCloseTo(25, 6); expect(P.enzym(1e6, 'komp').v).toBeCloseTo(100, 1); expect(P.enzym(1e6, 'nicht').v).toBeCloseTo(50, 1); });
});
describe('Lange Texte', () => {
  it.each(LANG.map(l => [l] as const))('%s hat Prüfungslänge und fünf beantwortbare Fragen', id => {
    expect(TEXTS).toContain(id); const fragen = templates('text').filter(x => x.group === id).map(x => getTask(`${x.id}#1`)); expect(fragen).toHaveLength(5);
    for (const t of fragen) { const f = t.figure as { k: string; body: string }; expect(f.k).toBe('passage'); expect(f.body.split(/\s+/).length).toBeGreaterThan(380); expect(new Set(t.options.map(o => JSON.stringify(o))).size).toBe(5); expect(t.answer).toBeGreaterThanOrEqual(0); expect(JSON.stringify(t)).not.toMatch(/\u2014/); }
  });
});
describe('Tauchkarte', () => {
  const alles = EXAM_AREAS.flatMap(a => lessonsOf(a.id).map(l => lessonKey(a.id, l.id))), prof = (n: number, seit = 42, bis: number | null = 100) => { const p = emptyProfile(addDays(day, -seit)); if (bis !== null) p.exam = addDays(day, bis); alles.slice(0, n).forEach((k, i) => { p.lessons[k] = { learn: true, practice: 1, best: 1, stars: 3, passed: true, tries: 1, at: addDays(day, -(i % seit)) }; }); return p; };
  it('zählt alle Lektionen und steht am ersten Tag auf Heute', () => { const k = karte(prof(0, 0), day); expect(k).toMatchObject({ all: 70, done: 0, past: [], z: 0, diff: null }); expect(k.weeks).toHaveLength(15); });
  it('unterscheidet zurück, im Plan und voraus', () => { const a = karte(prof(3), day), b = karte(prof(70), day), soll = Math.round(70 * 42 / (142 * .7)), c = karte(prof(soll), day); expect(a.diff!).toBeLessThan(-1); expect(a.z).toBeLessThan(0); expect(a.z).toBeGreaterThanOrEqual(-1); expect(b.diff!).toBeGreaterThan(1); expect(b.z).toBeGreaterThan(0); expect(b.z).toBeLessThanOrEqual(b.weeks.length); expect(Math.abs(c.diff!)).toBeLessThanOrEqual(1); expect(lage(c, 'eine Lektion')).toBe('Du bist genau im Plan.'); });
  it('steigt mit jeder Lektion und bleibt ohne Termin ohne Urteil', () => { let v = -9; for (let n = 0; n <= 70; n += 5) { const z = karte(prof(n), day).z; expect(z).toBeGreaterThanOrEqual(v); v = z; } expect(karte(prof(5, 42, null), day).diff).toBeNull(); expect(karte(prof(5, 42, -3), day).diff).toBeNull(); });
});
