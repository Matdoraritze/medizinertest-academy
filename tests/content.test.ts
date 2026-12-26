import { describe, expect, it } from 'vitest';
import { CONTENT, lessonsOf } from '../src/content';
import { getTask, pickTasks, templates } from '../src/core/tasks';
import { AREAS } from '../src/core/areas';
import type { AreaId, Diff, Step } from '../src/core/types';
import { Rng } from '../src/lib/rng';
import { questions, makePersons } from '../src/content/fakten';
import { SUBJECT } from '../src/content/natwi';

const BAD = /undefined|NaN(?!O)|Infinity|\[object|,,|\.\.(?!\.)|  \S/;
const N = 160;
/** Zahlen wie im Deutschen üblich: Minus als „−“, Tausenderpunkt, Dezimalkomma */
const FORM: [RegExp, string][] = [[/(^|[\s(=:·^])-\d/, 'Bindestrich statt Minus'], [/(?<![\d,.])\d{5,}(?![\d]*,)/, 'Tausenderpunkt fehlt'], [/\d\.\d{1,2}(?!\d|\.)/, 'Punkt statt Komma'], [/[+−·] [+−] ?\d/, 'zwei Rechenzeichen hintereinander'], [/(?<![\d,.])1 (Stunden|Tage|Minuten|Tabletten|Personen|Zellen)\b/, 'Einzahl mit Mehrzahl']];
/** Zahlenwert einer Antwort samt Einheit, damit „0,5 l“ und „1/2 l“ nicht gemeinsam auftauchen */
const value = (t: string) => { const m = /^([−-]?[\d.]+(?:,\d+)?)(?:\s*\/\s*(\d+))?(?:\s*·\s*10\^([−-]?\d+)\^)?\s*([^\d]*)$/.exec(t.trim()); if (!m) return null; const n = (x: string) => +x.replace(/\./g, '').replace(',', '.').replace('−', '-'); return `${(n(m[1]) / (m[2] ? +m[2] : 1) * (m[3] ? 10 ** n(m[3]) : 1)).toPrecision(9)}|${m[4].trim()}`; };
const seedsFor = (id: string) => Array.from({ length: N }, (_, i) => (id.startsWith('fakten') ? (i + 1) * 100 + i % 12 : i * 7919 + 1));

describe('Aufgaben', () => {
  it('jede Vorlage liefert über viele Zufallswerte gültige Aufgaben', () => {
    const problems = new Map<string, string>();
    for (const t of templates()) for (const s of seedsFor(t.id)) {
      const id = `${t.id}#${s}`;
      const say = (m: string) => { const k = `${t.id}: ${m.split(':')[0]}`; if (!problems.has(k)) problems.set(k, `${m}   [${id}]`); };
      let q; try { q = getTask(id); } catch (e) { say(`wirft ${(e as Error).message}`); continue; }
      const ts = q.options.map(o => o.t);
      if (q.options.length !== 5) say(`${q.options.length} Optionen: ${ts.join(' | ')}`);
      if (new Set(ts).size !== ts.length) say(`doppelte Option: ${ts.join(' | ')}`);
      if (q.options.filter(o => o.ok).length !== 1 || q.answer < 0) say('nicht genau eine richtige Antwort');
      const all = [q.stem, q.ask ?? '', q.explain, ...(q.statements ?? []), ...ts, ...q.options.map(o => o.why ?? '')];
      for (const x of all) if (BAD.test(x)) say(`verdächtiger Text: ${x.match(BAD)![0]} in „${x.slice(0, 160)}“`);
      for (const x of all) for (const [re, why] of FORM) { const m = re.exec(x); if (m) say(`${why}: „${x.slice(Math.max(0, m.index - 40), m.index + 50)}“`); }
      if (ts.some(t => /^0 (g|mg|µg|ml|l|%|km|m|€|Tropfen|µg\/min)\b/.test(t)) && !/^0 /.test(ts[q.answer]) && !/%/.test(q.stem) && t.id.startsWith('quanti')) say(`Null als Antwort: ${ts.join(' | ')}`);
      const vs = ts.map(value).filter(v => v !== null); if (new Set(vs).size !== vs.length) say(`gleicher Zahlenwert: ${ts.join(' | ')}`);
      if (!q.explain.trim()) say('keine Erklärung');
      if (q.explain.length < 12) say(`sehr kurze Erklärung: ${q.explain}`);
      if (!q.stem.trim() && !q.ask) say('keine Frage');
      if (!(q.secs > 0)) say('keine Zeitvorgabe');
      if ((q.stem + q.explain).split('**').length % 2 === 0) say('** nicht geschlossen');
    }
    const list = [...problems].map(([k, v]) => `${k.split(':')[0]}: ${v}`);
    expect(list.length, list.join('\n')).toBe(0);
  });
  it('ist deterministisch', () => {
    for (const t of templates()) { const id = `${t.id}#${seedsFor(t.id)[7]}`; expect(JSON.stringify(getTask(id))).toBe(JSON.stringify(getTask(id))); }
  });
  it('hat keine erkennbaren Antwortmuster: jede Position kommt etwa gleich oft vor', () => {
    for (const a of AREAS) {
      const ts = templates(a.id); if (!ts.length) continue;
      const c = [0, 0, 0, 0, 0]; let n = 0;
      for (const t of ts) for (const s of seedsFor(t.id)) { c[getTask(`${t.id}#${s}`).answer]++; n++; }
      const share = c.map(x => x / n);
      expect(Math.max(...share), `${a.id}: ${share.map(x => x.toFixed(2))}`).toBeLessThan(.31);
      expect(Math.min(...share), `${a.id}: ${share.map(x => x.toFixed(2))}`).toBeGreaterThan(.1);
    }
  });
  it('verrät die Lösung nicht durch die Länge der Antwort', () => {
    for (const a of ['natwi', 'mednat', 'text'] as AreaId[]) {
      let longest = 0, n = 0;
      for (const t of templates(a)) { const q = getTask(`${t.id}#5`); if (q.statements) continue; const L = q.options.map(o => o.t.length); n++; if (L[q.answer] === Math.max(...L) && L.filter(x => x === L[q.answer]).length === 1) longest++; }
      expect(longest / n, `${a}: ${longest}/${n} richtige Antworten sind die längsten`).toBeLessThan(.5);
    }
  });
});

describe('Lektionen', () => {
  it('sind vollständig und eindeutig', () => {
    for (const a of AREAS) {
      const ls = lessonsOf(a.id), c = CONTENT[a.id];
      expect(ls.length, a.id).toBeGreaterThanOrEqual(8);
      expect(new Set(ls.map(l => l.id)).size).toBe(ls.length);
      expect(ls[ls.length - 1].id).toBe('boss');
      for (const l of c.lessons) {
        expect(l.learn.length, `${a.id}/${l.id}`).toBeGreaterThanOrEqual(2);
        expect(l.learn.some(k => k.k === 'check'), `${a.id}/${l.id} ohne Verständnisfrage`).toBe(true);
        for (const k of l.learn) if (k.k === 'check') { expect(new Set(k.opts).size, k.q).toBe(k.opts.length); expect(k.a).toBeLessThan(k.opts.length); expect(k.ex.length).toBeGreaterThan(10); }
        for (const s of l.skills) expect(c.skills[s], `${a.id}/${l.id}: ${s}`).toBeTruthy();
        expect(JSON.stringify(l.learn), `${a.id}/${l.id}`).not.toMatch(/undefined|NaN(?!O)|Infinity|\[object/);
      }
      for (const t of c.templates) expect(c.skills[t.skill], `${t.id}: ${t.skill}`).toBeTruthy();
    }
    expect(lessonsOf('natwi').slice(0, -1).every(l => SUBJECT[l.id])).toBe(true);
  });
  it('jede Phase lässt sich mit genügend verschiedenen Aufgaben aufbauen', () => {
    const out: string[] = [];
    for (const a of AREAS) for (const l of lessonsOf(a.id)) for (const phase of ['practice', 'test'] as const) {
      if (l.id === 'boss' && phase === 'practice') continue;
      for (let s = 1; s < 8; s++) {
        const r = new Rng(s * 99);
        const diffs: Diff[] = phase === 'practice' ? l.practice ?? [1, 1, 1, 2, 2, 2, 3] : l.test ?? [1, 1, 2, 2, 2, 3];
        const steps: Step[] = l.build ? l.build(phase, r) : pickTasks(a.id, { skills: l.skills, diffs, r }).map(task => ({ t: 'task', task }));
        const ts = steps.filter(x => x.t === 'task');
        if (!steps.length || (!l.build && ts.length !== diffs.length)) out.push(`${a.id}/${l.id}/${phase}: ${ts.length} Aufgaben`);
        const key = ts.map(x => x.t === 'task' ? x.task.stem + (x.task.ask ?? '') + JSON.stringify(x.task.figure ?? '') + (x.task.statements ?? []).join() : '');
        if (new Set(key).size !== key.length) out.push(`${a.id}/${l.id}/${phase}: gleiche Aufgabe doppelt (Saat ${s})`);
      }
    }
    expect(out.length, [...new Set(out)].join('\n')).toBe(0);
  });
});

describe('Fakten lernen', () => {
  it('jede Frage trifft auf genau eine Person zu', () => {
    for (const n of [6, 9, 12, 15]) for (let s = 1; s < 120; s++) {
      const P = makePersons(s, n);
      expect(P.length).toBe(n);
      expect(new Set(P.map(p => p.name)).size).toBe(n);
      expect(new Set(P.map(p => p.job)).size).toBe(n);
      for (const k of ['trait', 'diag'] as const) { expect(P.every(p => p[k])).toBe(true); const c = new Map<string, number>(); P.forEach(p => c.set(p[k], (c.get(p[k]) ?? 0) + 1)); expect(Math.max(...c.values())).toBeLessThanOrEqual(2); }
      const q = questions(s, n);
      expect(q.length).toBe(Math.min(20, n * 2));
      expect(new Set(q.map(x => x.q)).size).toBe(q.length);
    }
  });
});
