import type { Diff } from '../core/types';
import { Rng } from './rng';

export const COLS = 12;
export interface Rule { id: string; name: string; text: string; hint: string; glyphs: string[]; hit: (row: string[], i: number) => boolean; bait: string[][] }
/** Zeichenketten, die selten zufällig entstehen, werden als „Köder“ gezielt eingestreut. */
export const RULES: Rule[] = [
  { id: 'bq', name: 'Buchstabenpaar', text: 'Markiere jedes **b**, auf das direkt ein **q** folgt.', hint: 'Such nach q – und schau dann nach links.', glyphs: ['b', 'q', 'd', 'p'], hit: (z, i) => z[i] === 'b' && z[i + 1] === 'q', bait: [['b', 'q'], ['b', 'q'], ['b', 'p'], ['d', 'q'], ['q', 'b']] },
  { id: 'zehn', name: 'Zehnersumme', text: 'Markiere jede Zahl, die mit ihrer **rechten Nachbarin** zusammen **10** ergibt.', hint: 'Lies in Paaren: 3|7, 7|2, 2|8 …', glyphs: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], hit: (z, i) => i + 1 < z.length && +z[i] + +z[i + 1] === 10, bait: [['3', '7'], ['6', '4'], ['8', '2'], ['1', '9'], ['5', '5'], ['3', '6'], ['7', '4'], ['8', '1']] },
  { id: 'pfeil', name: 'Pfeilwechsel', text: 'Markiere jeden Pfeil nach **oben ↑**, vor dem direkt ein Pfeil nach **links ←** steht.', hint: 'Such nach ← und prüfe das nächste Zeichen.', glyphs: ['↑', '↓', '←', '→'], hit: (z, i) => z[i] === '↑' && z[i - 1] === '←', bait: [['←', '↑'], ['←', '↑'], ['→', '↑'], ['←', '↓'], ['↑', '←']] },
  { id: 'rahmen', name: 'Eingerahmt', text: 'Markiere jedes **o**, das **links und rechts gleiche** Nachbarn hat (z. B. n o n).', hint: 'Nur die Zeichen neben dem o vergleichen.', glyphs: ['o', 'n', 'u', 'm', 'c'], hit: (z, i) => z[i] === 'o' && i > 0 && i + 1 < z.length && z[i - 1] === z[i + 1], bait: [['n', 'o', 'n'], ['u', 'o', 'u'], ['m', 'o', 'n'], ['n', 'o', 'u'], ['c', 'o', 'c'], ['c', 'o', 'e']] },
];
export const RULE = Object.fromEntries(RULES.map(r => [r.id, r])) as Record<string, Rule>;

export interface Grid { rows: string[][]; hits: boolean[][]; total: number }
export function makeGrid(seed: number, rule: string, diff: Diff, rowsN?: number): Grid {
  const r = new Rng(seed * 19 + 7), R = RULE[rule], n = rowsN ?? (diff === 1 ? 10 : diff === 2 ? 16 : 24);
  const rows = Array.from({ length: n }, () => {
    const z = Array.from({ length: COLS }, () => r.pick(R.glyphs)), k = r.int(1, 3);
    for (let j = 0; j < k; j++) { const b = r.pick(R.bait), at = r.int(0, COLS - b.length); b.forEach((c, q) => { z[at + q] = R.glyphs.includes(c) ? c : r.pick(R.glyphs); }); }
    return z;
  });
  const hits = rows.map(z => z.map((_, i) => R.hit(z, i)));
  return { rows, hits, total: hits.flat().filter(Boolean).length };
}
export interface GridScore { hit: number; wrong: number; missed: number; total: number; score: number; last: number }
/** Wie im früheren TMS: Es zählt alles bis zur letzten Markierung – Treffer minus Fehler. */
export function scoreGrid(g: Grid, marks: Set<number>): GridScore {
  let hit = 0, wrong = 0, missed = 0; const last = marks.size ? Math.max(...marks) : -1;
  g.hits.flat().forEach((h, i) => { const m = marks.has(i); if (h && m) hit++; else if (m) wrong++; else if (h && i <= last) missed++; });
  return { hit, wrong, missed, total: g.total, last, score: Math.max(0, (hit - wrong - missed) / Math.max(1, g.total)) };
}
