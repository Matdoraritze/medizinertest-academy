import type { Topic } from '../content/natwi/topics';
import { newSeed, Rng } from '../lib/rng';
import type { Attempt } from './model';
import { getTask } from './tasks';
import type { Step } from './types';

export type Know = 'neu' | 'offen' | 'geht' | 'sitzt';
export const KNOW: Record<Know, string> = { neu: 'Noch nicht geübt', offen: 'Lücke', geht: 'In Arbeit', sitzt: 'Sitzt' };

/** Je Vorlage die letzten vier Antworten; geratene Treffer zählen halb. */
export function history(attempts: Attempt[]): Map<string, number[]> {
  const m = new Map<string, number[]>();
  for (let i = attempts.length - 1; i >= 0; i--) { const a = attempts[i], k = a.task.split('#')[0], l = m.get(k) ?? []; if (l.length < 4) m.set(k, [...l, a.ok ? (a.conf === 1 ? .5 : 1) : 0]); }
  return m;
}
/** „Sitzt“ erst, wenn mindestens drei aktuelle Antworten aus zwei Vorlagen fast alle stimmen. */
export function knows(ids: string[], h: Map<string, number[]>): Know {
  const l = ids.map(i => h.get(i) ?? []).filter(x => x.length), v = l.flat();
  if (!v.length) return 'neu';
  const s = v.reduce((a, b) => a + b, 0) / v.length;
  return s < .5 ? 'offen' : s >= .8 && v.length >= 3 && l.length >= Math.min(2, ids.length) ? 'sitzt' : 'geht';
}
const W: Record<Know, number> = { neu: 0, offen: .15, geht: .5, sitzt: 1 };
export const share = (t: Topic, h: Map<string, number[]>) => t.points.reduce((s, p) => s + W[knows(p.ids, h)], 0) / t.points.length;

/** Gezielte Runde: Lücken und neue Punkte zuerst, jede Vorlage möglichst nur einmal. */
export function topicSteps(t: Topic, h: Map<string, number[]>, n = 8, seed = newSeed()): Step[] {
  const r = new Rng(seed), rank: Record<Know, number> = { offen: 0, neu: 1, geht: 2, sitzt: 3 };
  const queues = r.shuffle(t.points).sort((a, b) => rank[knows(a.ids, h)] - rank[knows(b.ids, h)])
    .map(p => r.shuffle(p.ids).sort((a, b) => avg(h.get(a)) - avg(h.get(b))));
  const out: string[] = [], seen = new Set<string>();
  for (let i = 0; out.length < n && i < 40; i++) for (const q of queues) { const id = q[i]; if (id && !seen.has(id) && out.length < n) { seen.add(id); out.push(id); } }
  return out.map(id => getTask(`${id}#${r.int(1, 1e8)}`)).sort((a, b) => a.diff - b.diff).map(task => ({ t: 'task', task }));
}
const avg = (l?: number[]) => (l?.length ? l.reduce((a, b) => a + b, 0) / l.length : .4);
