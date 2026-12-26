import { newSeed, Rng } from '../lib/rng';
import { AREA } from './areas';
import type { Attempt } from './model';
import { pickTasks } from './tasks';
import type { AreaId, Diff, Task } from './types';

/** Tempotraining: mehr Aufgaben, als Zeit da ist. Wer die Zeitfresser überspringt, holt mehr Punkte. */
export interface TempoSet { id: string; name: string; sub: string; hue: number; plan: [AreaId, Diff[]][] }
export const TEMPO: TempoSet[] = [
  { id: 'natwi', name: 'Naturwissenschaften', sub: '9 Aufgaben, Zeit für 6', hue: 165, plan: [['natwi', [1, 3, 2, 1, 3, 2, 2, 1, 1]]] },
  { id: 'quanti', name: 'Quanti', sub: '6 Aufgaben, Zeit für 4', hue: 262, plan: [['quanti', [2, 3, 1, 3, 1, 2]]] },
  { id: 'diagramme', name: 'Diagramme', sub: '6 Aufgaben, Zeit für 4', hue: 75, plan: [['diagramme', [2, 3, 1, 3, 1, 2]]] },
  { id: 'arith', name: 'Arithmetik', sub: '9 Aufgaben, Zeit für 6', hue: 305, plan: [['arith', [1, 3, 2, 1, 3, 2, 2, 1, 1]]] },
  { id: 'mix', name: 'Gemischt', sub: '9 Aufgaben aus drei Bereichen', hue: 350, plan: [['natwi', [1, 3, 2, 1, 2]], ['quanti', [3, 1]], ['diagramme', [3, 1]]] },
];
export const TEMPO_OF = Object.fromEntries(TEMPO.map(t => [t.id, t]));
export interface TempoRound { tasks: Task[]; secs: number }
export function tempoRound(set: TempoSet, recent?: Map<string, number>, seed = newSeed()): TempoRound {
  const r = new Rng(seed), parts = set.plan.map(([a, diffs]) => pickTasks(a, { diffs, r, recent })), out: Task[] = [];
  // Bereiche ineinanderschieben, damit schwere und leichte Aufgaben verteilt liegen
  if (parts.length === 1) out.push(...parts[0]); else { const q = parts.map(p => p.slice()), order = [0, 1, 0, 2, 0, 1, 0, 2, 0]; for (const k of order) { const t = q[k].shift(); if (t) out.push(t); } q.forEach(p => out.push(...p)); }
  return { tasks: out, secs: Math.round(out.reduce((s, t) => s + t.secs, 0) * .66 / 30) * 30 };
}

export interface Spent { secs: number; budget: number; ok: boolean; answered: boolean; seen: boolean; diff: Diff }
export interface TempoReport { points: number; thieves: number[]; lost: number; unseen: number[]; easy: number; more: number; text: string; mood: 'wow' | 'happy' | 'think' | 'focus' }
/** Wohin ging die Zeit, und was wäre damit möglich gewesen? */
export function tempoReport(rs: Spent[], total: number): TempoReport {
  const points = rs.filter(r => r.ok).length, thieves = rs.map((_, i) => i).filter(i => rs[i].seen && rs[i].secs > rs[i].budget * 1.25).sort((a, b) => rs[b].secs - rs[b].budget - (rs[a].secs - rs[a].budget));
  const wasted = rs.filter(r => r.seen && !r.ok && r.secs > r.budget * .5), lost = wasted.reduce((s, r) => s + r.secs, 0), open = rs.map((_, i) => i).filter(i => !rs[i].answered), easy = open.filter(i => rs[i].diff < 3).length;
  const right = rs.filter(r => r.ok), per = right.length ? right.reduce((s, r) => s + r.secs, 0) / right.length : total / Math.max(1, rs.length) * 1.2, spare = lost + thieves.filter(i => rs[i].ok).reduce((s, i) => s + rs[i].secs - rs[i].budget, 0), more = Math.min(easy, Math.floor(spare / Math.max(20, per)));
  const unseen = rs.map((_, i) => i).filter(i => !rs[i].seen), hard = thieves.find(i => !rs[i].ok);
  let text: string, mood: TempoReport['mood'];
  if (more > 0) { mood = 'think'; text = `In der Zeit für deine Zeitfresser wären **${more} weitere ${more === 1 ? 'Aufgabe' : 'Aufgaben'}** drin gewesen. Überspringe früher und komm am Ende zurück.`; }
  else if (!open.length && points >= rs.length * .8) { mood = 'wow'; text = 'Alle Aufgaben bearbeitet und fast alles richtig, obwohl die Zeit nicht reichen sollte. Stark.'; }
  else if (unseen.length) { mood = 'focus'; text = `**${unseen.length} ${unseen.length === 1 ? 'Aufgabe hast' : 'Aufgaben hast'} du nie gesehen.** Verschaffe dir erst einen Überblick: Jede Aufgabe kurz ansehen, leichte sofort lösen, schwere später.`; }
  else if (hard !== undefined) { mood = 'think'; text = 'Du hast eine Aufgabe zu Ende gekämpft und trotzdem verloren. Setze dir eine feste Grenze: Nach der vorgesehenen Zeit raten, markieren, weiter.'; }
  else if (open.length) { mood = 'happy'; text = 'Offene Aufgaben kosten Punkte, falsche nicht. Setze am Ende überall ein Kreuz, auch wenn du raten musst.'; }
  else { mood = 'happy'; text = 'Gut eingeteilt: Kein Zeitfresser hat dir Punkte gekostet. Jetzt lohnt sich mehr Genauigkeit.'; }
  return { points, thieves, lost, unseen, easy, more, text, mood };
}

export interface TimeRow { area: AreaId; n: number; right: number | null; wrong: number | null; over: number }
/** Zeitverbrauch je Bereich aus den Antworten der letzten Wochen, als Anteil an der vorgesehenen Zeit */
export function timeUse(att: Attempt[], since: number): TimeRow[] {
  const by = new Map<AreaId, Attempt[]>();
  for (const a of att) if (a.at >= since && a.budget > 0 && a.mode !== 'blitz' && AREA[a.area]?.exam && a.area !== 'fakten') (by.get(a.area) ?? by.set(a.area, []).get(a.area)!).push(a);
  const avg = (xs: Attempt[]) => (xs.length >= 3 ? xs.reduce((s, x) => s + Math.min(3, x.secs / x.budget), 0) / xs.length : null);
  return [...by].filter(([, v]) => v.length >= 5).map(([area, v]) => ({ area, n: v.length, right: avg(v.filter(x => x.ok)), wrong: avg(v.filter(x => !x.ok)), over: v.filter(x => x.secs > x.budget * 1.25).length / v.length })).sort((a, b) => b.over - a.over);
}
