import { personTasks } from '../content/fakten';
import { SUBJECT } from '../content/natwi';
import { textBlock, TEXTS } from '../content/text';
import { Rng } from '../lib/rng';
import { EXAM_AREAS } from './areas';
import { isPassed } from './engine';
import type { Profile } from './model';
import { pickTasks } from './tasks';
import type { AreaId, Task } from './types';

/** Der Endgegner: sieben Akte in der Reihenfolge des Testtags. Fakten werden vor dem Text gelernt und danach abgefragt. */
export interface Act { area: AreaId; tasks: Task[]; secs: number }
export interface Finale { acts: Act[]; persons: { seed: number; n: number; secs: number }; n: number; need: number }
export const FINALE_PASS = .65;
/** Nach diesem Akt kommt die Einprägephase */
export const MERK_AFTER = 2;
const secs = (ts: Task[]) => Math.ceil(ts.reduce((s, t) => s + t.secs, 0) / 15) * 15;
export function buildFinale(seed: number, recent: Map<string, number>, lastTexts: string[] = []): Finale {
  const r = new Rng(seed), pseed = r.int(1, 9_000_000), n = 6, act = (area: AreaId, tasks: Task[]): Act => ({ area, tasks, secs: secs(tasks) });
  const subj = (s: string[]) => Object.keys(SUBJECT).filter(k => s.includes(SUBJECT[k])), pick = (a: AreaId, diffs: (1 | 2 | 3)[]) => pickTasks(a, { diffs, recent, r });
  const nat = r.shuffle([['Biologie'], ['Chemie'], ['Physik', 'Mathematik']]).flatMap((s, i) => pickTasks('natwi', { skills: subj(s), diffs: [([1, 2, 3] as const)[i]], recent, r }));
  const fresh = r.shuffle(TEXTS).sort((x, y) => lastTexts.indexOf(x) - lastTexts.indexOf(y)), text = textBlock(r, fresh.slice(0, 1), 1).flatMap(s => (s.t === 'task' ? [s.task] : [])), two = r.sample(text.map((_, i) => i), 2).sort((x, y) => x - y).map(i => text[i]);
  const facts = personTasks(pseed, n, 3, r).flatMap(s => (s.t === 'task' ? [s.task] : []));
  const acts = [act('natwi', nat), act('mednat', pick('mednat', [2, 2])), act('quanti', pick('quanti', [2, 2])), act('text', two), act('fakten', facts), act('diagramme', pick('diagramme', [2, 2])), act('arith', pick('arith', [1, 2]))];
  const N = acts.reduce((s, a) => s + a.tasks.length, 0);
  return { acts, persons: { seed: pseed, n, secs: 135 }, n: N, need: Math.ceil(N * FINALE_PASS - 1e-9) };
}
export const finaleMins = (f: Finale) => Math.round((f.acts.reduce((s, a) => s + a.secs, 0) + f.persons.secs) / 60);
/** Zwei falsche Antworten, die ein Verbündeter streicht */
export const cutTwo = (t: Task, r: Rng): number[] => r.sample(t.options.map((_, i) => i).filter(i => !t.options[i].ok), Math.min(2, t.options.length - 2));
/** Bosse, die nach einem Sieg mitkämpfen */
export const allies = (p: Profile): AreaId[] => EXAM_AREAS.map(a => a.id).filter(a => isPassed(p, a, 'boss'));
export type Lamp = 'an' | 'halb' | 'aus';
export const lampOf = (ok: number, n: number): Lamp => (ok >= n ? 'an' : ok > 0 ? 'halb' : 'aus');
