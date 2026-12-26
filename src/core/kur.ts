import { newSeed, Rng } from '../lib/rng';
import type { Attempt, Kur, KurDay, KurEnd } from './model';
import { freeSteps, NEEDS_MEMO } from './rounds';
import { getTask, templates } from './tasks';
import type { AreaId, Diff, Step, Task, Trap } from './types';

/** Fehlerkur: Tag 1 messen, Tag 2 bis 4 üben, Tag 5 noch einmal messen. Ein Tag Pause dazwischen gehört dazu. */
export const KUR_DAYS = 5, KUR_N = 8;
export type KurPhase = 'vorher' | 'ueben' | 'nachher';
export const kurPhase = (done: number): KurPhase => (done === 0 ? 'vorher' : done >= KUR_DAYS - 1 ? 'nachher' : 'ueben');
export const kurTask = (done: number) => ['Acht Aufgaben ohne Hilfe. So sehen wir, wie oft die Falle zuschnappt.', 'Die Regel lernen und an falschen Antworten erkennen.', 'Die Regel bei gemischten Aufgaben anwenden.', 'Schwerere Aufgaben, dieselbe Falle.', 'Wieder acht Aufgaben ohne Hilfe. Dann vergleichen wir.'][Math.min(KUR_DAYS - 1, done)];
/** Heute noch etwas zu tun? */
export const kurOpen = (k: Kur, day: string) => k.days.length < KUR_DAYS && k.days[k.days.length - 1]?.d !== day;
export const kurDay = (k: Kur, d: KurDay): Kur => ({ ...k, days: [...k.days, d].slice(0, KUR_DAYS) });
export const kurEnd = (k: Kur): KurEnd | null => { if (k.days.length < KUR_DAYS) return null; const q = (d: KurDay) => (d.n ? d.fell / d.n : 0); return { trap: k.trap, from: k.days[0].d, to: k.days[KUR_DAYS - 1].d, before: q(k.days[0]), after: q(k.days[KUR_DAYS - 1]) }; };

/* ── Aufgaben, in denen eine bestimmte Falle wirklich steckt ── */
/** Schnellschüsse und Seitenfehler lassen sich nicht über Antworten üben, Merkaufgaben brauchen ihre Liste. */
export const CURABLE: Trap[] = ['begriff', 'umkehr', 'uebersehen', 'zuviel', 'richtung', 'detail', 'formel', 'teilschritt', 'einheit', 'linear', 'kehrwert', 'prozentbasis'];
const AREAS_T: AreaId[] = ['natwi', 'mednat', 'quanti', 'diagramme', 'arith'];
const memo = new Map<Trap, { id: string; area: AreaId; diff: number }[]>();
/** Vorlagen, bei denen die Falle in mindestens einer von drei Ausprägungen vorkommt */
export function trapTemplates(t: Trap) {
  let l = memo.get(t); if (l) return l;
  l = AREAS_T.filter(a => !NEEDS_MEMO.includes(a)).flatMap(a => templates(a)).filter(x => [1, 2, 3].some(s => getTask(`${x.id}#${s}`).options.some(o => o.trap === t && o.why))).map(x => ({ id: x.id, area: x.area, diff: x.diff }));
  memo.set(t, l); return l;
}
/** n Aufgaben mit der Falle, möglichst aus verschiedenen Bereichen und lange nicht gesehen */
export function trapTasks(t: Trap, n: number, o: { diffs?: number[]; recent?: Map<string, number>; avoid?: Set<string>; seed?: number } = {}): Task[] {
  const r = new Rng(o.seed ?? newSeed()), out: Task[] = [], per = new Map<string, number>(), used = new Set(o.avoid);
  const pool = trapTemplates(t);
  for (let k = 0; k < n; k++) {
    const want = o.diffs?.[k % o.diffs.length] ?? 2;
    const list = pool.filter(x => !used.has(x.id)).map(x => ({ x, c: Math.abs(x.diff - want) * 3 + (per.get(x.area) ?? 0) * 2 + (o.recent?.get(x.id) ?? 0) * 4 + r.next() * 3 })).sort((a, b) => a.c - b.c);
    let got: Task | undefined;
    for (const { x } of list) { for (let i = 0; i < 12 && !got; i++) { const q = getTask(`${x.id}#${r.int(1, 999_999_999)}`); if (q.options.some(z => z.trap === t && z.why)) got = q; } if (got) break; }
    if (!got) break; out.push(got); used.add(got.tpl); per.set(got.area, (per.get(got.area) ?? 0) + 1);
  }
  return out;
}
/** Häufigste behandelbare Falle, sonst die im Test verbreitetste */
export const kurPick = (top: { trap: Trap; n: number }[]): Trap => top.find(x => CURABLE.includes(x.trap))?.trap ?? 'uebersehen';
/** Wie oft die Falle in den letzten Wochen zuschnappte, je hundert Antworten */
export function trapRate(att: Attempt[], t: Trap, since: number): number | null { const xs = att.filter(a => a.at >= since); return xs.length < 20 ? null : xs.filter(a => a.trap === t).length / xs.length; }

/* ── Inhalt der Kurtage ── */
const seedOf = (k: Kur, day: number) => [...`${k.start}${k.trap}`].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 7) % 900_000_000 + day * 977 + 1;
const MESS: Diff[] = [1, 2, 2, 3, 2, 3, 2, 2];
/** Beide Messungen haben denselben Aufbau, aber andere Aufgaben. Aus dem Startdatum folgt immer dieselbe Auswahl. */
export function kurTasks(k: Kur, day: number, recent = new Map<string, number>()): Step[] {
  const wrap = (ts: Task[]): Step[] => ts.map(task => ({ t: 'task', task }));
  if (kurPhase(day) !== 'ueben') { // Sechzehn Aufgaben nach Schwierigkeit sortiert und abwechselnd verteilt: So sind beide Messungen gleich schwer
    const all = trapTasks(k.trap, KUR_N * 2, { diffs: [...MESS, ...MESS], seed: seedOf(k, 0) }).sort((a, b) => a.diff - b.diff || a.secs - b.secs);
    return wrap(new Rng(seedOf(k, day)).shuffle(all.filter((_, i) => (i % 4 === 0 || i % 4 === 3) === (day === 0))));
  }
  if (day === 3) return wrap(trapTasks(k.trap, KUR_N, { diffs: [2, 3, 3, 3], seed: seedOf(k, 3), recent }));
  const own = wrap(trapTasks(k.trap, 5, { diffs: [1, 2, 2, 3, 2], seed: seedOf(k, day), recent })), used = new Set(own.map(s => (s.t === 'task' ? s.task.tpl : '')));
  const mix = freeSteps({ areas: ['natwi', 'mednat', 'quanti'], diff: 2, n: 6 }, recent).filter(s => s.t === 'task' && !used.has(s.task.tpl)).slice(0, KUR_N - own.length);
  return new Rng(seedOf(k, day)).shuffle([...own, ...mix]);
}
/** In die Falle getappt ist nur, wer genau die Antwort mit dieser Falle gewählt hat */
export const fellIn = (rs: { task?: Task; choice: number | null }[], t: Trap) => rs.filter(r => r.task && r.choice !== null && r.task.options[r.choice].trap === t).length;
