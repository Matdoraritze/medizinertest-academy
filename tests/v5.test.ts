import { describe, expect, it } from 'vitest';
import { lessonsOf } from '../src/content';
import { BILD_GROUPS, BILDER } from '../src/content/bilder';
import { AREAS } from '../src/core/areas';
import { TRAPS } from '../src/core/coach';
import { buildDay, buildEvening, isEve, MAX_STEPS, stepAt, stepGone, viewOf, withOpen, type DayInput } from '../src/core/day';
import { buildExam, restSecs } from '../src/core/exam';
import { fallRound, makeFall, SKIP, trapFalls } from '../src/core/fallen';
import { HERZ, herz, herzAt, mlAt, o2, P50, PARALLEL, parallel, REIHE, reihe, titr, WURF, wurf } from '../src/core/filmphysik';
import { CURABLE, fellIn, KUR_DAYS, KUR_N, kurDay, kurEnd, kurOpen, kurPhase, kurPick, kurTasks, trapTasks } from '../src/core/kur';
import { emptyProfile, upgrade, type Kur, type Profile, type ReviewItem } from '../src/core/model';
import { eveningSteps } from '../src/core/rounds';
import { getTask, templates } from '../src/core/tasks';
import { addDays } from '../src/lib/date';
import { Rng } from '../src/lib/rng';

const D = '2027-02-10', T = new Date(2027, 1, 10, 12).getTime();
const prof = (c: Partial<Profile> = {}): Profile => { const p = emptyProfile(addDays(D, -20)); p.onboarded = true; p.count.answers = 50; return { ...p, ...c }; };
const input = (p: Profile, day = D, due: ReviewItem[] = []): DayInput => ({ p, day, now: T, due });
const item = (id: string): ReviewItem => { const t = getTask(id); return { id, area: t.area, skill: t.skill, box: 0, due: D, wrong: 1, last: addDays(D, -1) }; };
const some = (n: number) => templates('natwi').slice(0, n).map(t => item(`${t.id}#3`));

describe('Tagesplan', () => {
  it('hat jeden Tag höchstens drei verschiedene Schritte und immer mindestens einen', () => {
    for (let k = 0; k < 60; k++) for (const due of [[], some(4), some(9)]) for (const goal of [30, 120]) {
      const s = buildDay(input(prof({ goal }), addDays(D, k), due)); expect(s.length).toBeGreaterThan(0); expect(s.length).toBeLessThanOrEqual(MAX_STEPS); expect(new Set(s.map(x => x.to)).size).toBe(s.length);
      for (const x of s) { expect(x.title && x.sub && x.why).toBeTruthy(); expect(x.mins).toBeGreaterThan(0); expect(x.to).toMatch(/^\//); }
    }
  });
  it('beginnt mit einer Lektion und einem Merkbild, wenn noch nichts gelernt wurde', () => { const s = buildDay(input(prof({ count: { ...emptyProfile(D).count } }))); expect(s.map(x => x.k)).toEqual(['lesson', 'bild']); });
  it('kommt auch dann zurecht, wenn alle Lektionen geschafft sind', () => {
    for (const answers of [0, 900]) { const p = prof(); p.count.answers = answers; AREAS.forEach(a => lessonsOf(a.id).forEach(l => { p.lessons[`${a.id}/${l.id}`] = { learn: true, practice: 1, best: 1, stars: 3, passed: true, tries: 1 }; })); for (let k = 0; k < 14; k++) expect(buildDay(input(p, addDays(D, k))).length).toBeGreaterThan(0); }
  });
  it('wärmt mit Fehlern auf, sobald drei fällig sind', () => { expect(buildDay(input(prof(), D, some(2))).some(s => s.k === 'review')).toBe(false); expect(buildDay(input(prof(), D, some(3)))[0].k).toBe('review'); });
  it('nimmt eine laufende Kur auf, aber nur einmal am Tag', () => {
    const kur: Kur = { trap: 'linear', start: addDays(D, -1), days: [{ d: addDays(D, -1), n: 8, ok: 4, fell: 3 }] }; expect(buildDay(input(prof({ kur }))).find(s => s.k === 'kur')?.title).toBe('Fehlerkur, Tag 2 von 5');
    expect(buildDay(input(prof({ kur: { ...kur, days: [{ d: D, n: 8, ok: 4, fell: 3 }] } }))).some(s => s.k === 'kur')).toBe(false);
  });
  it('hakt Schritte ab, die auf anderem Weg erledigt wurden, und zeigt dann den nächsten', () => {
    const i = input(prof(), D, some(4)), steps = buildDay(i), v0 = viewOf({ day: D, steps, done: [] }, i); expect(v0.cur).toBe(0); expect(v0.left).toBe(steps.reduce((s, x) => s + x.mins, 0));
    const v1 = viewOf({ day: D, steps, done: [] }, { ...i, due: [] }); expect(v1.ok[0]).toBe(true); expect(v1.cur).toBe(1); expect(viewOf({ day: D, steps, done: steps.map(s => s.to) }, i)).toMatchObject({ cur: -1, left: 0 });
    const l = steps.find(s => s.k === 'lesson')!, [, , a, id] = l.to.split('/'); expect(stepGone(l, i)).toBe(false); expect(stepGone(l, { ...i, p: { ...i.p, lessons: { [`${a}/${id}`]: { learn: true, practice: 1, best: 1, stars: 3, passed: true, tries: 1 } } } })).toBe(true);
  });
  it('stellt eine laufende Simulation an die nächste Stelle, auch wenn der Plan schon stand', () => {
    const i = input(prof()), steps = buildDay(i), oe = { ...i, openExam: { id: 'x1', title: 'Standortcheck' } }, plan = (done: string[]) => ({ day: D, steps, done });
    for (let k = 0; k <= steps.length; k++) { const v = viewOf(withOpen(plan(steps.slice(0, k).map(s => s.to)), oe), oe); expect(v.steps.length).toBeLessThanOrEqual(3); expect(v.steps[v.cur].to).toBe('/exam/run/x1'); expect(v.steps.filter(s => s.to === '/exam')).toHaveLength(0); expect(new Set(v.steps.map(s => s.to)).size).toBe(v.steps.length); }
    expect(withOpen(plan([]), i).steps).toEqual(steps);
    const alt = { day: D, steps: buildDay(oe), done: [] }, neu = { ...oe, openExam: { ...oe.openExam, mins: 9 } }; expect(withOpen(alt, neu).steps.find(s => s.to === '/exam/run/x1')?.mins).toBe(9);
    const e = buildExam({ kind: 'check' }, D, 1, 3, new Map()); expect(restSecs({ ...e, cur: e.sections.length - 1, left: 90 })).toBe(90); expect(restSecs(e)).toBe(e.sections.reduce((n, s) => n + s.secs, 0));
  });
  it('erkennt den Schritt auch in Unterseiten', () => { expect(stepAt({ day: D, done: [], steps: [{ k: 'kur', to: '/kur', title: '', sub: '', why: '', mins: 8 }] }, '/play/kur')?.k).toBe('kur'); const pl = { day: D, done: [], steps: [{ k: 'exam' as const, to: '/exam', title: '', sub: '', why: '', mins: 1 }, { k: 'bild' as const, to: '/bilder/zellstadt', title: '', sub: '', why: '', mins: 1 }] }; expect(stepAt(pl, '/exam/run/x')?.k).toBe('exam'); expect(stepAt(pl, '/play/bild/zellstadt')?.k).toBe('bild'); expect(stepAt(pl, '/examen')).toBeUndefined(); });
  it('schaltet von 21 bis 4 Uhr auf Abend', () => { expect([0, 3, 4, 12, 20, 21, 23].map(isEve)).toEqual([true, true, false, false, false, true, true]); expect(buildEvening(input(prof()))[0].to).toBe('/play/abend'); });
  it('stellt abends acht verschiedene Aufgaben zusammen, keine davon schwer', () => { for (const due of [[], some(12)]) for (let k = 0; k < 400; k++) { const s = eveningSteps(prof({ skills: k % 2 ? { 'natwi/mathe': { n: 9, ok: 8, m: .8, secs: 1, last: D, box: 2, due: D } } : {} }), D, due, new Map()); expect(s).toHaveLength(8); expect(new Set(s.map(x => x.t === 'task' && x.task.tpl)).size).toBe(8); expect(s.every(x => x.t === 'task' && x.task.diff < 3)).toBe(true); } });
});

describe('Fallen-Trainer', () => {
  it('stellt Runden aus acht verschiedenen Aufgaben, bei denen genau ein Grund stimmt', () => {
    for (let s = 1; s < 60; s++) { const r = fallRound({ seed: s, want: s % 2 ? ['linear', 'kehrwert'] : [] }); expect(r).toHaveLength(8); expect(new Set(r.map(f => f.task.tpl)).size).toBe(8);
      for (const f of r) { const L = f.task.options[f.lotte]; expect(L.ok).toBe(false); expect(L.trap && TRAPS[L.trap]).toBeTruthy(); expect(SKIP.has(f.task.tpl)).toBe(false); expect(f.dx.length).toBeGreaterThanOrEqual(3); expect(f.dx.filter(d => d.ok).map(d => d.t)).toEqual([L.why]); expect(new Set(f.dx.map(d => d.t)).size).toBe(f.dx.length); } }
  });
  it('findet genug brauchbare Vorlagen', () => { let n = 0; for (const a of ['natwi', 'mednat', 'quanti', 'arith', 'diagramme'] as const) for (const t of templates(a)) if ([1, 2, 3].some(s => makeFall(getTask(`${t.id}#${s}`), new Rng(s)))) n++; expect(n).toBeGreaterThan(130); });
  it('kennt alle aussortierten Vorlagen', () => { const ids = new Set(templates().map(t => t.id)); expect([...SKIP].filter(x => !ids.has(x))).toEqual([]); });
  it('füllt für jede Kur sechs Fälle', () => { for (const t of CURABLE) for (let s = 1; s < 6; s++) { const f = trapFalls(t, 6, s); expect(f.length, t).toBeGreaterThanOrEqual(5); expect(f[0].task.options[f[0].lotte].trap).toBe(t); } });
});

describe('Fehlerkur', () => {
  const kur = (trap: Kur['trap'], start = D): Kur => ({ trap, start, days: [] });
  it('misst vorher und nachher mit je acht verschiedenen Aufgaben, in denen die Falle steckt', () => {
    for (const t of CURABLE) for (const start of [D, addDays(D, 9), addDays(D, 40)]) { const a = kurTasks(kur(t, start), 0), b = kurTasks(kur(t, start), 4), ids = [...a, ...b].map(s => (s.t === 'task' ? s.task.tpl : '')); expect(a, t).toHaveLength(KUR_N); expect(b, t).toHaveLength(KUR_N); expect(new Set(ids).size, t).toBe(16);
      expect([...a, ...b].every(s => s.t === 'task' && s.task.options.some(o => o.trap === t))).toBe(true); const w = (l: typeof a) => l.reduce((x, s) => x + (s.t === 'task' ? s.task.diff : 0), 0); expect(Math.abs(w(a) - w(b)), t).toBeLessThanOrEqual(2); }
  });
  it('liefert für denselben Kurstart immer dieselbe Messung', () => { const id = () => kurTasks(kur('umkehr'), 0).map(s => (s.t === 'task' ? s.task.id : '')); expect(id()).toEqual(id()); });
  it('übt an den Tagen dazwischen acht Aufgaben', () => { for (const t of CURABLE) for (const d of [2, 3]) { const s = kurTasks(kur(t), d); expect(s, `${t} ${d}`).toHaveLength(KUR_N); } expect(trapTasks('linear', 5, { seed: 3 })).toHaveLength(5); });
  it('zählt nur die Antwort mit genau dieser Falle', () => { const t = trapTasks('linear', 1, { seed: 4 })[0], bad = t.options.findIndex(o => o.trap === 'linear'); expect(fellIn([{ task: t, choice: bad }, { task: t, choice: t.answer }, { task: t, choice: null }], 'linear')).toBe(1); });
  it('geht einen Tag nach dem anderen und vergleicht am Ende', () => {
    let k = kur('linear'); for (let i = 0; i < KUR_DAYS; i++) { expect(kurOpen(k, addDays(D, i))).toBe(true); expect(kurEnd(k)).toBeNull(); k = kurDay(k, { d: addDays(D, i), n: 8, ok: 4, fell: i === 0 ? 4 : i === 4 ? 1 : 2 }); expect(kurOpen(k, addDays(D, i))).toBe(false); }
    expect(kurEnd(k)).toEqual({ trap: 'linear', from: D, to: addDays(D, 4), before: .5, after: .125 }); expect(kurOpen(k, addDays(D, 9))).toBe(false); expect([0, 1, 3, 4].map(kurPhase)).toEqual(['vorher', 'ueben', 'ueben', 'nachher']);
  });
  it('schlägt den häufigsten behandelbaren Fehler vor', () => { expect(kurPick([{ trap: 'raten', n: 9 }, { trap: 'kehrwert', n: 5 }])).toBe('kehrwert'); expect(CURABLE).toContain(kurPick([])); });
  it('übersteht alte und kaputte Lernstände', () => { const p = upgrade({ ...emptyProfile(D), kur: { trap: 3 }, plan: 'x', kuren: null } as never, D); expect(p.kur).toBeNull(); expect(p.plan).toBeNull(); expect(p.kuren).toEqual([]); });
});

describe('Merkbilder', () => {
  it('sind achtzehn, jedes in einem Fachgebiet, das es gibt', () => { expect(BILDER).toHaveLength(18); expect(new Set(BILDER.map(b => b.id)).size).toBe(18); const G = BILD_GROUPS.map(g => g[0]); for (const b of BILDER) expect(G).toContain(b.g); for (const g of G) expect(BILDER.some(b => b.g === g), g).toBe(true); });
  it('nennen jeden Gegenstand mit Artikel und im ersten Fall richtig', () => { for (const b of BILDER) for (const s of b.spots) { expect(s.n, b.id).toMatch(/^(den|das|die) /); if (/^den [a-zäöü]/.test(s.n)) expect(s.nom, `${b.id}/${s.id}`).toMatch(/^Der [a-zäöü]+e /); } });
  it('verraten in der Frage weder Begriff noch Gegenstand', () => { for (const b of BILDER) for (const s of b.spots) { const q = s.q.toLowerCase(); expect(q.includes(s.f.toLowerCase()), `${b.id}/${s.id}: ${s.q}`).toBe(false); const thing = s.n.split(' ').at(-1)!.toLowerCase(); expect(thing.length > 4 && q.includes(thing), `${b.id}/${s.id}: ${s.q}`).toBe(false); } });
});

describe('Rechenmodelle der Filme', () => {
  const near = (a: number, b: number, t = 1e-9) => expect(Math.abs(a - b), `${a} statt ${b}`).toBeLessThanOrEqual(t);
  it('Wurf: oben steht der Ball still, die Beschleunigung bleibt', () => { const top = wurf(WURF.v0 / WURF.g); near(top.v, 0); near(top.h, 11.25); expect(top.a).toBe(-10); near(wurf(WURF.T).h, 0); near(wurf(WURF.T).v, -WURF.v0); for (let t = 0; t < 3; t += .1) near(wurf(t).v ** 2 / 2 + WURF.g * wurf(t).h, WURF.v0 ** 2 / 2); });
  it('Stromkreise: Spannungen und Ströme gehen auf', () => { near(reihe.U[0] + reihe.U[1], REIHE.U); near(reihe.I, .3); near(parallel.I[0] + parallel.I[1], parallel.sum); near(parallel.sum, .9); near(parallel.R, 1 / (1 / 10 + 1 / 20)); expect(parallel.R).toBeLessThan(Math.min(...PARALLEL.R)); });
  it('Sauerstoff: Werte aus Film und Aufgabe stimmen überein', () => { const p = (a: number, b = P50.normal) => Math.round(o2(a, b) * 100); expect([p(100), p(40), p(20), p(20, P50.muskel), p(100, P50.muskel)]).toEqual([97, 74, 31, 17, 94]); for (let x = 1; x < 120; x++) { expect(o2(x, P50.kind)).toBeGreaterThan(o2(x)); expect(o2(x)).toBeGreaterThan(o2(x, P50.muskel)); } });
  it('Titration: trifft die bekannten Punkte und steigt immer', () => { near(titr(0).pH, 2.88, .01); near(titr(12.5).pH, 4.75, .01); near(titr(25).pH, 8.72, .01); near(titr(0, true).pH, 1, .01); near(titr(25, true).pH, 7, .01); near(titr(12.5).base, .5, .01); for (const st of [false, true]) for (let v = 1; v <= 50; v++) expect(titr(v, st).pH).toBeGreaterThan(titr(v - 1, st).pH); });
  it('Herz: Klappen folgen dem Druck, bei geschlossenen Klappen bleibt das Volumen gleich', () => {
    let last = herz(0);
    for (let t = .002; t <= HERZ.T; t += .002) { const h = herz(t), wo = `${t.toFixed(3)} s`; if (!last.segel && !last.tasche && !h.segel && !h.tasche) near(h.vol, last.vol, 1e-6); expect(h.segel && h.tasche, wo).toBe(false); if (h.tasche) { expect(h.lv - h.aorta, wo).toBeGreaterThan(-.6); expect(h.vol, wo).toBeLessThanOrEqual(last.vol + 1e-9); } else expect(h.lv - h.aorta, wo).toBeLessThan(.6); if (h.segel) expect(h.vol, wo).toBeGreaterThanOrEqual(last.vol - 1e-9); else expect(h.lv, wo).toBeGreaterThan(h.vorhof - 5); expect(Math.abs(h.vol - last.vol), wo).toBeLessThan(3); last = h; }
    near(herz(HERZ.zu).vol, HERZ.edv, .01); near(herz(HERZ.ende).vol, HERZ.esv, .01); for (let u = 0; u < 1; u += .01) expect(herzAt(u + .01)).toBeGreaterThanOrEqual(herzAt(u)); for (let u = 0; u < 1; u += .01) expect(mlAt(u + .01)).toBeGreaterThanOrEqual(mlAt(u));
  });
});
