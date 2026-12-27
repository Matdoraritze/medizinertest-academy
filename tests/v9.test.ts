import type { VNode } from 'preact';
import { fachSetz } from '../src/components/fachtext';
import { inline } from '../src/components/rich';
import { raffer, PLAETZE, SPANNE } from '../src/core/zeitraffer';
import { vorschau } from '../src/core/montag';
import { corals, scheduleSkill, updateSkill } from '../src/core/engine';
import { skillKey, type Attempt, type Profile, type SkillStat } from '../src/core/model';
import { dayNum } from '../src/core/bilder';
import { himmel } from '../src/core/himmel';
import { wurfVon } from '../src/core/schatten';
import { tangPfad } from '../src/components/tang';
import { zugewachsen } from '../src/components/algen';
import { describe, expect, it } from 'vitest';
import '../src/content';
import { ENTRY, LEX } from '../src/content/lexikon';
import { SKIZZE, skizze, WIE } from '../src/content/skizzen';
import { fachwort } from '../src/core/fach';
import { antikoerper, blutzucker, fluss, KONTAKT, protonen, sarkomer, SARKO, zuckerAt, zuckerEnde } from '../src/core/filmphysik2';
import { FILMS } from '../src/core/films';
import { alsText, FORMELN, frage, rechne, stelleUm, ziele } from '../src/core/formeln';
import { DINGE, STUFEN } from '../src/core/klein';
import { HALB, liegt, ORTE, wasIst } from '../src/core/roentgen';
import { sandText } from '../src/core/sand';
import { stepsOf } from '../src/core/steps';
import { getTask, templates } from '../src/core/tasks';
import { WANDEL } from '../src/core/wandel';
import { kann, schreibe } from '../src/lib/handschrift';
import { Rng } from '../src/lib/rng';
import { CONTENT } from '../src/content';
import { setze } from '../src/components/brief';
import { AREAS, EXAM_AREAS } from '../src/core/areas';
import { besuch, freunde, SPRUCH } from '../src/core/besuch';
import { GEFUEHL } from '../src/core/gefuehle';
import { emptyProfile, type Day } from '../src/core/model';
import { brief, istSonntag, MALT, sonntage } from '../src/core/post';
import { STUECK, THEATER } from '../src/core/theater';
import { addDays } from '../src/lib/date';

describe('Formeln umstellen', () => {
  it('jeder Schritt bleibt wahr und die gesuchte Größe steht am Ende allein links', () => {
    for (const f of FORMELN) {
      expect(rechne(f, f.l), f.id).toBeCloseTo(rechne(f, f.r), 6);
      for (const x of ziele(f)) {
        const l = stelleUm(f, x), e = l[l.length - 1];
        for (const s of l) if (!s.r.w) expect(rechne(f, s.l), `${f.id} nach ${x}: ${alsText(f, s.l)} = ${alsText(f, s.r)}`).toBeCloseTo(rechne(f, s.r), 6);
        expect([e.l.o, e.l.u], `${f.id} nach ${x}`).toEqual([[x], []]); expect([...e.r.o, ...e.r.u]).not.toContain(x); expect(rechne(f, e.r), `${f.id} nach ${x}`).toBeCloseTo(f.z[x], 6);
      }
    }
  });
  it('Fragen haben vier verschiedene Antworten und genau eine richtige', () => {
    const r = new Rng(7); for (let n = 0; n < 40; n++) for (const f of FORMELN) { const q = frage(f, r); expect(q.o.length, f.id).toBe(4); expect(new Set(q.o.map(o => o.t)).size, q.o.map(o => o.t).join('|')).toBe(4); expect(q.o.filter(o => o.ok).length).toBe(1); }
  });
});
describe('Handschrift im Sand', () => {
  it('schreibt jede Zeile, die aus einem Rechenschritt kommt', () => {
    let n = 0; for (const a of ['quanti', 'natwi', 'arith', 'diagramme'] as const) for (const t of templates(a)) for (const seed of [3, 11]) { const s = stepsOf(getTask(`${t.id}#${seed}`)); for (const x of s?.steps ?? []) { const z = sandText(x); if (!z) continue; n++; expect([...z.replace(/[~^]/g, '')].every(kann), z).toBe(true); expect(z, x.text).toMatch(/[=≈]/); expect(schreibe(z, { gr: 12 }).z.length).toBeGreaterThan(3); } }
    expect(n).toBeGreaterThan(500);
  });
  it('bricht lange Zeilen um und bleibt in der Breite', () => { const s = schreibe('Liebe Grüße aus dem Riff, wo heute die Strömung kitzelt', { gr: 10, breite: 180 }); expect(s.y.length).toBeGreaterThan(1); expect(Math.max(...s.z.flatMap(z => z.p.map(p => p[0])))).toBeLessThan(190); });
});
describe('Neue Räume', () => {
  it('Röntgen: jede Stelle ist an ihrer Mitte auch wirklich sie selbst', () => { for (const [lage, l] of Object.entries(ORTE)) { expect(new Set(l.map(o => o.id)).size).toBe(l.length); for (const o of l) { const [x, y] = o.f[0]; const q = wasIst(lage as keyof typeof ORTE, x, y); expect(q, `${lage}:${o.id}`).toBeTruthy(); expect(Math.abs(y)).toBeLessThan(HALB); } } });
  it('Klein: Stufen werden immer kleiner, Maße sind sinnvoll', () => { for (let i = 1; i < STUFEN.length; i++) expect(STUFEN[i].S).toBeLessThan(STUFEN[i - 1].S); for (const d of DINGE) { expect(d.m).toBeGreaterThan(1e-15); expect(d.m).toBeLessThan(3); } });
  it('Gesund und krank: acht Vergleiche mit eigenen Kennungen', () => { expect(WANDEL.length).toBe(8); expect(new Set(WANDEL.map(w => w.id)).size).toBe(8); });
});
describe('Auswahl der Sandzeilen', () => {
  const s = (text: string) => sandText({ text });
  it('schreibt nur wahre, ganze Gleichungen', () => {
    expect(s('Durch 5 Ω fließen 16 V : 5 Ω = 3,2 A.')).toBe('16 V : 5 Ω = 3,2 A'); expect(s('Gesamt: 4 + 3 = 7 Ω, also I = 28 V : 7 Ω = 4 A.')).toBe('4 + 3 = 7 Ω'); expect(s('Grundfläche: π · r² ≈ 3 · 9 = 27 cm².')).toBe('π · r² ≈ 3 · 9 = 27 cm²');
    for (const t of ['Die Trockenmasse bleibt gleich: 25 % von 12 kg = 3 kg.', 'Minus 100 € = 1.640 €.', 'Dazu 3 Nukleotide für das Stoppcodon = 903.', '1 m/s = 3.600 m in der Stunde.', 'Kraftanteil: 200 N · cos 60° = 100 N.', 'Volumen: 5³ = 125-fach.']) expect(s(t), t).toBeNull();
  });
});

describe('Neue Filme rechnen richtig', () => {
  it('Muskel: Nur die Überlappung ändert sich, nie die Länge der Fäden', () => {
    for (const k of [0, .3, .7, 1]) { const s = sarkomer(k); expect(s.A).toBe(SARKO.myosin); expect(s.L).toBeCloseTo(s.A + s.I, 6); } expect(sarkomer(1).L).toBeLessThan(sarkomer(0).L); expect(sarkomer(1).H).toBeLessThan(sarkomer(0).H);
  });
  it('Blutzucker: gesund bleibt er in der Mitte, ohne Insulin steigt er über die Nierenschwelle', () => {
    const l = Array.from({ length: 101 }, (_, i) => blutzucker('gesund', i / 10).g); expect(Math.max(...l)).toBeLessThan(141); expect(Math.min(...l)).toBeGreaterThan(70); expect(blutzucker('gesund', 4).g).toBeLessThan(100);
    expect(blutzucker('typ1', 3).g).toBeGreaterThan(180); expect(blutzucker('typ1', 3).ins).toBeLessThan(.05); expect(blutzucker('typ1', 8).g).toBeLessThan(140);
    for (const v of ['gesund', 'typ1'] as const) { expect(zuckerAt(v, 0)).toBe(0); expect(zuckerAt(v, 1)).toBeCloseTo(zuckerEnde(v), 6); for (let u = .02; u <= 1; u += .02) expect(zuckerAt(v, u)).toBeGreaterThan(zuckerAt(v, u - .02)); }
  });
  it('Gefäß, Impfung und pH folgen ihren Gesetzen', () => {
    expect(fluss(.5)).toBeCloseTo(1 / 16, 9); expect(fluss(2 ** .25)).toBeCloseTo(2, 9);
    expect(antikoerper(KONTAKT + 10, false)).toBeGreaterThan(antikoerper(21, false) * 50); expect(antikoerper(42, true) / antikoerper(21, true)).toBeCloseTo(.5, 2); expect(antikoerper(KONTAKT + 10, true)).toBeLessThan(2);
    expect(protonen(3) / protonen(4)).toBeCloseTo(10, 6); expect(protonen(7.1) / protonen(7.4)).toBeCloseTo(2, 1);
  });
  it('jeder Film hat vier Antworten und eine Übung, die es gibt', () => { for (const f of FILMS) { expect(new Set(f.check.opts).size, f.id).toBe(4); expect(f.practice).toMatch(/^\/play\//); for (const id of f.tpl) expect(getTask(`${id}#1`).stem.length + getTask(`${id}#1`).options.length, id).toBeGreaterThan(4); } });
});
describe('Fachwörter und ihre Zeichnungen', () => {
  it('erklärt rund 400 Begriffe, jeder zeigt auf vorhandene', () => {
    expect(LEX.length).toBeGreaterThanOrEqual(400); expect(ENTRY.size).toBe(LEX.length); for (const e of LEX) { for (const s of e.see) expect(ENTRY.has(s), `${e.id} > ${s}`).toBe(true); expect(e.see, e.id).not.toContain(e.id); expect(e.body, e.id).toMatch(/[.!?)]$/); expect(e.body, e.id).not.toMatch(/\u2014|  /); }
  });
  it('führt ein Wort zu seinem eigenen Eintrag und lässt Alltagswörter in Ruhe', () => {
    for (const [w, id] of [['Glucagon', 'glucagon'], ['Glykogen', 'glykogen'], ['Rezeptoren', 'rezeptor'], ['Trägheit', 'traegheit'], ['Helferzellen', 'tzelle'], ['Bakterien', 'bakterium'], ['Steigung', 'steigung'], ['Anämie', 'anaemie'], ['T-Zellen', 'tzelle'], ['Introns', 'exon']]) expect(fachwort(w)?.id, w).toBe(id);
    for (const w of ['Stärke', 'Leiter', 'Achse', 'Fluss', 'Wege', 'Wurzeln', 'Addition', 'gelber', 'Drei', 'Körper']) expect(fachwort(w), w).toBeUndefined();
  });
  it('zeichnet mindestens 40 Begriffe, und alles bleibt auf dem Blatt', () => {
    expect(Object.keys(SKIZZE).length).toBeGreaterThanOrEqual(40);
    for (const [k, w] of Object.entries(WIE)) { expect(ENTRY.has(k), k).toBe(true); expect(SKIZZE[w], w).toBeTruthy(); expect(SKIZZE[k], `${k} doppelt`).toBeUndefined(); }
    for (const k of Object.keys(SKIZZE)) { expect(ENTRY.has(k), k).toBe(true); for (const x of skizze(k)!) if ('t' in x) { const b = x.t.length * 6.1, l = x.a === 'end' ? x.x - b : x.a === 'middle' ? x.x - b / 2 : x.x; expect(l, `${k}: ${x.t}`).toBeGreaterThan(-4); expect(l + b, `${k}: ${x.t}`).toBeLessThan(284); expect(x.y).toBeLessThan(129); } else expect(x.d, k).not.toMatch(/NaN|undefined/); }
  });
});

describe('Lottes Theater', () => {
  it('hat sechs vollständige Stücke', () => {
    expect(THEATER.length).toBe(6);
    for (const s of THEATER) {
      expect(s.szenen.length, s.id).toBe(5); expect(STUECK.get(s.id)).toBe(s);
      for (const z of s.szenen) { expect(z.s.length, s.id).toBeGreaterThan(10); expect(z.g === undefined || !!GEFUEHL[z.g], `${s.id}: ${z.g}`).toBe(true); expect(JSON.stringify(z)).not.toContain('—'); }
      expect(s.frage.o.length).toBeGreaterThanOrEqual(3); expect(new Set(s.frage.o.map(o => o[0])).size).toBe(s.frage.o.length); expect(s.frage.ex.length).toBeGreaterThan(20);
    }
  });
});

describe('Besuch in der Höhle', () => {
  const P = (n: number) => { const p = emptyProfile('2026-12-01'); AREAS.slice(0, n).forEach(a => { p.lessons[`${a.id}/boss`] = { learn: true, practice: 1, best: .9, stars: 3, passed: true, tries: 1 } as never; }); return p; };
  it('zeigt nur besiegte Bosse, höchstens zwei, jeden Tag andere', () => {
    expect(besuch(P(0), 5)).toEqual([]); expect(besuch(P(1), 5).length).toBe(1);
    const p = P(11), da = new Set<string>(); for (let d = 0; d < 12; d++) { const l = besuch(p, d); expect(new Set(l).size).toBe(2); l.forEach(x => da.add(x)); } expect(da.size).toBe(11); expect(da.has('blackout')).toBe(false);
    p.rec['finale:won'] = 1; expect(freunde(p)).toContain('blackout');
  });
  it('hat für jeden Freund einen Gruß und zwei Tipps', () => { for (const [k, v] of Object.entries(SPRUCH)) { expect(v.length, k).toBe(3); v.forEach(t => { expect(t.length, t).toBeLessThan(105); expect(t).not.toContain('—'); }); } expect(Object.keys(SPRUCH).length).toBe(12); });
});

describe('Flaschenpost', () => {
  const tage = (l: [string, number][]) => new Map(l.map(([day, n]) => [day, { day, xp: n * 5, n, ok: Math.round(n * .7), secs: n * 60 }])) as never as Map<string, Day>;
  it('kommt sonntags, in langen Pausen nur einmal', () => {
    const d = tage([['2026-11-03', 12], ['2026-11-10', 5]]); // Dienstage
    expect(sonntage(d, '2026-11-07')).toEqual([]); expect(sonntage(d, '2026-11-08')).toEqual(['2026-11-08']);
    expect(sonntage(d, '2026-12-27')).toEqual(['2026-11-22', '2026-11-15', '2026-11-08']); for (const s of sonntage(d, '2026-12-27')) expect(istSonntag(s)).toBe(true);
    expect(sonntage(tage([['2026-11-08', 9]]), '2026-11-08')).toEqual([]);
  });
  it('ändert sich nicht, wenn am Sonntag weitergelernt wird', () => {
    const p = emptyProfile('2026-11-01'), a = tage([['2026-11-03', 12]]), b = tage([['2026-11-03', 12], ['2026-11-08', 40]]); expect(brief(p, a, [], '2026-11-08')).toEqual(brief(p, b, [], '2026-11-08'));
  });
  it('schreibt nur Zeichen, die Lottes Handschrift kennt, und malt immer etwas', () => {
    for (let w = 0; w < 40; w++) for (const n of [0, 4, 80]) { const so = addDays('2026-11-08', w * 7), p = emptyProfile('2026-11-01'); p.name = ['Mia', '李', ''][w % 3]; p.exam = '2027-05-08'; if (w % 2) p.rec['finale:won'] = 1; const b = brief(p, tage([[addDays(so, -4), n], [addDays(so, -12), 20]]), [], so), t = [b.anrede, ...b.absaetze, b.gruss, b.ps].join(' '); for (const c of t) expect(kann(c), `${c} in ${t}`).toBe(true); expect(SKIZZE[b.bild], b.bild).toBeTruthy(); expect(ENTRY.get(b.bild), b.bild).toBeTruthy(); expect(t).not.toContain('—'); }
    for (const [k, l] of Object.entries(MALT)) l.forEach(id => { expect(SKIZZE[id], `${k}: ${id}`).toBeTruthy(); expect(ENTRY.get(id), `${k}: ${id}`).toBeTruthy(); });
    for (const c of Object.values(CONTENT)) for (const n of Object.values(c.skills)) for (const z of n) expect(kann(z), `${z} in ${n}`).toBe(true);
  });
  it('setzt den Brief in jede Breite', () => { const b = brief(emptyProfile('2026-11-01'), tage([['2026-11-03', 30]]), [], '2026-11-08'); for (const W of [236, 300, 480]) { const s = setze(b, W); for (const z of s.zuege) for (const [x, y] of z.p) { expect(x).toBeGreaterThan(-3); expect(x, `${W}`).toBeLessThan(W + 8); expect(y).toBeLessThan(s.h + 2); } } });
});

describe('Lebendige Welt', () => {
  it('Schatten fallen morgens nach rechts, abends nach links und sind mittags am kürzesten', () => {
    const w = (h: number, m = 0) => wurfVon(himmel(new Date(Date.UTC(2026, 5, 21, h - 2, m)), false)), frueh = w(7), mittag = w(13, 20), spaet = w(20);
    expect(frueh.x).toBeGreaterThan(.4); expect(spaet.x).toBeLessThan(-.4); expect(Math.abs(mittag.x)).toBeLessThan(.25); expect(mittag.l).toBeLessThan(frueh.l); expect(mittag.l).toBeLessThan(spaet.l);
  });
  it('bleibt zu jeder Stunde des Jahres in vernünftigen Grenzen', () => {
    for (let d = 0; d < 365; d += 9) for (let h = 0; h < 24; h++) { const q = wurfVon(himmel(new Date(Date.UTC(2026, 0, 1 + d, h, 20)), false)); expect(Math.abs(q.x)).toBeLessThanOrEqual(1); expect(q.l).toBeGreaterThanOrEqual(.7); expect(q.l).toBeLessThanOrEqual(2.1); expect(q.a).toBeGreaterThan(.3); expect(q.a).toBeLessThanOrEqual(1); }
  });
  it('Seegras steht unten fest und biegt sich oben', () => {
    const f = (b: number) => tangPfad(100, 300, 120, 1, 6, b)[0].slice(1).split('L').map(q => q.split(' ').map(Number)), a = f(0), b = f(60);
    expect(b[0]).toEqual(a[0]); expect(b[8][0] - a[8][0]).toBeCloseTo(60, 0); expect(b[2][0] - a[2][0]).toBeLessThan(12); expect(tangPfad(0, 0, 80, 1, 5, -90).join()).not.toMatch(/NaN|Infinity/);
  });
  it('Das Glas wächst erst nach drei Tagen Pause zu und nur, bis es geputzt oder gelernt wurde', () => {
    const t = '2026-12-29', n = dayNum(t); expect(zugewachsen('', t, 0, {})).toBe(0); expect(zugewachsen('2026-12-27', t, 0, {})).toBe(0); expect(zugewachsen('2026-12-26', t, 0, {})).toBe(3); expect(zugewachsen('2026-12-20', t, 4, {})).toBe(0); expect(zugewachsen('2026-12-20', t, 0, { alge: n })).toBe(0); expect(zugewachsen('2026-12-20', t, 0, { alge: n - 1 })).toBe(9);
  });
});

/** Vier Wochen Lernen, wie die App sie speichert */
function lernzeit(day: string, wochen = 5): { p: Profile; days: Map<string, Day>; l: Attempt[] } {
  const r = new Rng(5), ts = templates().filter(t => ['natwi', 'quanti', 'text', 'diagramme'].includes(t.area)), sk = [...new Set(ts.map(t => skillKey(t.area, t.skill)))], S: Record<string, SkillStat> = {}, days = new Map<string, Day>(), l: Attempt[] = [], von = wochen * 7;
  for (let d = von; d >= 0; d--) { const k = addDays(day, -d); if (d % 6 === 4) continue; let n = 0; for (let q = 0; q < 3; q++) { const key = sk[r.int(0, Math.min(sk.length - 1, 2 + (von - d)))], t = ts.find(x => skillKey(x.area, x.skill) === key)!; let ok = 0; for (let i = 0; i < 4; i++) { const a: Attempt = { at: n, day: k, task: `${t.id}#${i}`, area: t.area, skill: t.skill, diff: t.diff, ok: r.next() < .7, secs: 40, budget: 90, mode: 'free' }; l.push(a); S[key] = updateSkill(S[key], a); ok += +a.ok; n++; } S[key] = scheduleSkill(S[key], ok / 4, k); } days.set(k, { day: k, xp: n * 5, n, ok: n / 2, secs: 60 * n, lessons: 0 }); }
  return { p: { ...emptyProfile(addDays(day, -von)), skills: S, onboarded: true, count: { ...emptyProfile(day).count, answers: l.length } }, days, l };
}
describe('Riff im Zeitraffer', () => {
  const day = '2026-12-28', { p, days, l } = lernzeit(day), R = raffer(p, days, l, day)!;
  it('hat für jeden Tag ein Bild und endet genau beim Riff von heute', () => {
    expect(R.bilder).toHaveLength(SPANNE + 1); expect(R.bilder[SPANNE].day).toBe(day); expect(R.k.length).toBeLessThanOrEqual(PLAETZE);
    R.k.forEach((k, i) => { const c = corals(p, k.area, day).find(x => x.skill === k.skill)!; expect(R.bilder[SPANNE].m[i]).toBeCloseTo(c.m, 6); expect(R.bilder[SPANNE].v[i]).toBeCloseTo(c.v, 6); });
  });
  it('rechnet den Tag davor genauso wie die App damals', () => { const g = addDays(day, -1), S: Record<string, SkillStat> = {}; for (const [d] of days) { if (d > g) continue; const h: Record<string, [number, number]> = {}; for (const a of l.filter(a => a.day === d)) { const k = skillKey(a.area, a.skill); S[k] = updateSkill(S[k], a); (h[k] ??= [0, 0])[0] += +a.ok; h[k][1]++; } for (const [k, [ok, n]] of Object.entries(h)) S[k] = scheduleSkill(S[k], ok / n, d); } const q = { ...p, skills: S }; R.k.forEach((k, i) => { const c = corals(q, k.area, g).find(x => x.skill === k.skill)!; expect(R.bilder[SPANNE - 1].m[i]).toBeCloseTo(c.n ? c.m : -1, 6); }); });
  it('Themen kommen nur dazu, und ohne zwei Lerntage gibt es keinen Film', () => {
    for (let i = 1; i <= SPANNE; i++) expect(R.bilder[i].themen).toBeGreaterThanOrEqual(R.bilder[i - 1].themen); expect(R.themen[1]).toBeGreaterThan(R.themen[0]);
    expect(raffer(emptyProfile(day), new Map(), [], day)).toBeNull(); const eins = l.filter(a => a.day === day); expect(raffer(p, new Map([[day, days.get(day)!]]), eins, day)).toBeNull();
  });
});
describe('Montagsfilm', () => {
  const montag = '2026-12-28', { p, days } = lernzeit(montag), ein = (day: string, q = p) => ({ p: q, day, due: [], now: Date.parse(`${day}T12:00:00Z`) });
  it('zeigt sieben Tage, jede Lektion nur einmal und sonntags Lottes Post', () => {
    for (const start of [0, 2, 6]) { const V = vorschau(ein(addDays(montag, start)), days, []), l = V.tage.filter(t => t.was.k === 'lektion').map(t => t.was.t + t.was.area); expect(V.tage).toHaveLength(7); expect(V.from).toBe(montag); expect(V.tage.filter(t => t.vorbei)).toHaveLength(start); expect(V.tage.findIndex(t => t.heute)).toBe(start); expect(new Set(l).size).toBe(l.length); expect(V.lektionen).toBe(l.length); expect(V.tage[6].dazu.some(d => d.k === 'post')).toBe(true); for (const t of V.tage) { expect(t.was.t).toBeTruthy(); expect(t.dazu.length).toBeLessThanOrEqual(2); } }
  });
  it('zählt jedes Thema an dem Tag, an dem es fällig wird', () => { const V = vorschau(ein(montag), days, []), n = EXAM_AREAS.flatMap(a => corals(p, a.id, montag)).filter(c => c.n && c.due! <= V.to).length; expect(V.auffrischen).toBe(n); });
  it('kennt den Testtag und kommt mit einem leeren Profil zurecht', () => {
    const V = vorschau(ein(montag, { ...p, exam: addDays(montag, 4) }), days, []); expect(V.tage[4].was.k).toBe('test'); expect(V.left).toBe(4);
    const L = vorschau(ein(montag, emptyProfile(montag)), new Map(), []); expect(L.tage.every(t => t.was.t)).toBe(true); expect(L.tage[0].was.k).toBe('lektion');
  });
});

describe('Fachwörter im Text', () => {
  /** Was wirklich auf der Seite steht: alle Buchstaben, auch die in Knöpfen */
  const zeigt = (x: unknown): string => x == null || typeof x === 'boolean' ? '' : typeof x === 'string' || typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(zeigt).join('') : 'props' in (x as object) ? ((x as VNode<{ t?: string; children?: unknown }>).props.children !== undefined ? zeigt((x as VNode<{ children?: unknown }>).props.children) : (x as VNode<{ t?: string }>).props.t ?? '') : `[verloren: ${JSON.stringify(x).slice(0, 60)}]`;
  const sammle = (o: unknown, l: string[] = []): string[] => { if (typeof o === 'string') l.push(o); else if (Array.isArray(o)) o.forEach(x => sammle(x, l)); else if (o && typeof o === 'object') Object.values(o).forEach(x => sammle(x, l)); return l; };
  it('kein Wort verschwindet, wenn es anklickbar wird, auch nicht ein einzelnes fettes', () => {
    expect(zeigt(inline('Er wickelt sich um **Histone**. *Osmose* zieht Wasser.', fachSetz()))).toBe('Er wickelt sich um Histone. Osmose zieht Wasser.');
    const alle = [...sammle(Object.values(CONTENT).flatMap(c => c.lessons.map(l => l.learn))), ...sammle([LEX, FILMS, STUFEN, DINGE, ORTE, WANDEL, THEATER]), ...['natwi', 'mednat', 'quanti', 'diagramme'].flatMap(a => templates(a as 'natwi')).flatMap(t => sammle([getTask(`${t.id}#3`).explain, getTask(`${t.id}#3`).options.map(o => o.why ?? '')]))]; expect(alle.length).toBeGreaterThan(4000);
    const weg = alle.filter(s => zeigt(inline(s, fachSetz('', 6))) !== zeigt(inline(s))); expect(weg.slice(0, 5)).toEqual([]);
  });
});
it('Röntgen fragt in richtigem Deutsch: Rippen liegen, die Leber liegt', () => { const alle = Object.values(ORTE).flat(), viele = alle.filter(o => liegt(o.a) === 'liegen').map(o => o.a); expect(viele).toEqual(expect.arrayContaining(['die Rippen', 'die Handknochen', 'die Fußknochen', 'die Nieren', 'die Nebennieren', 'die Harnleiter', 'die Hauptbronchien', 'die Nierenarterien', 'die Lungengefäße'])); for (const a of ['die Leber', 'die Oberarmarterie', 'der Oberschenkelknochen', 'die Luftröhre', 'die Elle', 'die Aorta']) expect(liegt(a)).toBe('liegt'); expect(new Set(viele).size).toBe(12); });
