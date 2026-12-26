import { BILDER, type Bild } from '../content/bilder';
import { addDays, dayKey, fromKey } from '../lib/date';
import type { Rng } from '../lib/rng';
import { INTERVALS } from './engine';
import type { Profile } from './model';

/** Wiederholung der Merkbilder. Alles steht als Zahl in rec: bild:<id> bester Anteil, bildbox:<id> Stufe, bildtag:<id> fällig (JJJJMMTT) */
export const dayNum = (k: string) => +k.replace(/-/g, '');
export const numDay = (n: number) => { const s = String(n); return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`; };
export interface BildState { best: number; box: number; due: string | null }
export const bildState = (p: Profile, id: string): BildState => ({ best: p.rec[`bild:${id}`] ?? 0, box: p.rec[`bildbox:${id}`] ?? 0, due: p.rec[`bildtag:${id}`] ? numDay(p.rec[`bildtag:${id}`]) : null });
export const bilderDue = (p: Profile, day: string): Bild[] => BILDER.filter(b => { const s = bildState(p, b.id); return s.due !== null && s.due <= day; });
/** Neuer Stand nach einer Abfrage. Zu früh wiederholt zählt nicht als Beweis fürs Langzeitgedächtnis. */
export function bildAfter(s: BildState, share: number, day: string): { box: number; due: string } {
  if (share < .8) return { box: 1, due: addDays(day, 1) };
  const early = s.due !== null && s.due > day, box = early ? Math.max(1, s.box) : Math.min(INTERVALS.length, s.box + 1);
  return { box, due: early ? s.due! : addDays(day, INTERVALS[box - 1]) };
}
export const dueText = (due: string, day: string) => { const n = Math.round((fromKey(due).getTime() - fromKey(day).getTime()) / 864e5); return n <= 0 ? 'heute fällig' : n === 1 ? 'morgen wieder' : `in ${n} Tagen wieder`; };
export { dayKey };

export type Ask = { k: 'zeig'; at: number } | { k: 'was'; at: number; opts: number[] } | { k: 'frei'; at: number; opts: number[] };
/** Erst mit Bild in beide Richtungen, dann dieselben Fakten ohne Bild */
export function bildQuiz(b: Bild, r: Rng): Ask[] {
  const n = b.spots.length, ids = Array.from({ length: n }, (_, i) => i), opts = (at: number, hard: boolean) => r.shuffle([at, ...r.shuffle(ids.filter(i => i !== at && !(hard && b.spots[at].not?.includes(b.spots[i].id)))).slice(0, 3)]);
  const first = r.shuffle(ids).map<Ask>((at, i) => (i % 2 ? { k: 'was', at, opts: opts(at, false) } : { k: 'zeig', at }));
  return [...first, ...r.shuffle(ids).map<Ask>(at => ({ k: 'frei', at, opts: opts(at, true) }))];
}
