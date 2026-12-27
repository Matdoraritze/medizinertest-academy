import { describe, expect, it } from 'vitest';
import '../src/content';
import { ENTRY, LEX } from '../src/content/lexikon';
import { SKIZZE, skizze, WIE } from '../src/content/skizzen';
import { fachwort } from '../src/core/fach';
import { antikoerper, blutzucker, fluss, KONTAKT, protonen, sarkomer, SARKO, zuckerAt, zuckerEnde } from '../src/core/filmphysik2';
import { FILMS } from '../src/core/films';
import { alsText, FORMELN, frage, rechne, stelleUm, ziele } from '../src/core/formeln';
import { DINGE, STUFEN } from '../src/core/klein';
import { HALB, ORTE, wasIst } from '../src/core/roentgen';
import { sandText } from '../src/core/sand';
import { stepsOf } from '../src/core/steps';
import { getTask, templates } from '../src/core/tasks';
import { WANDEL } from '../src/core/wandel';
import { kann, schreibe } from '../src/lib/handschrift';
import { Rng } from '../src/lib/rng';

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
