import { expect, it } from 'vitest';
import '../src/content';
import { getTask, templates } from '../src/core/tasks';
import type { Mark } from '../src/core/types';

const BAD = /undefined|NaN(?!O)|Infinity|\[object/;
/** Liegt die Markierung wirklich in der Abbildung? */
function wrong(f: NonNullable<ReturnType<typeof getTask>['figure']>, m: Mark): string | null {
  if (m.m === 'cell') return f.k === 'table' && f.rows[m.r]?.[m.c] !== undefined ? null : `Zelle ${m.r}/${m.c}`;
  if (f.k !== 'line' && f.k !== 'bar' && f.k !== 'scatter') return `Markierung ${m.m} in ${f.k}`;
  const inX = (v: number) => f.k !== 'bar' && v >= (f.x.min ?? 0) - 1e-6 && v <= f.x.max! + 1e-6, inY = (v: number) => v >= (f.y.min ?? 0) - 1e-6 && v <= f.y.max! + 1e-6;
  if ('t' in m && m.t && (BAD.test(m.t) || m.t.length > 22)) return `Beschriftung „${m.t}“`;
  switch (m.m) {
    case 'pt': return f.k === 'line' && f.series[m.s] && inX(m.x) ? null : `pt ${m.s}/${m.x}`;
    case 'dy': case 'seg': case 'area': return f.k === 'line' && f.series[m.s] && inX(m.a) && inX(m.b) && m.a < m.b ? null : `${m.m} ${m.a}–${m.b}`;
    case 'xy': return inX(m.x) && inY(m.y) ? null : `xy ${m.x}/${m.y}`;
    case 'gap': return inX(m.x) && inY(m.y) && inY(m.y2) && Math.abs(m.y - m.y2) > 1e-6 ? null : `gap ${m.x}: ${m.y}–${m.y2}`;
    case 'ln': return inX(m.x) && inX(m.x2) && inY(m.y) && inY(m.y2) ? null : 'ln';
    case 'h': return inY(m.y) ? null : `h ${m.y}`;
    case 'v': return inX(m.x) && (m.x2 === undefined || inX(m.x2) && m.x2 > m.x) ? null : `v ${m.x}`;
    case 'bar': return f.k === 'bar' && f.series[m.s]?.vals[m.i] !== undefined ? null : `bar ${m.i}/${m.s}`;
    default: return f.k === 'bar' ? null : 'base';
  }
}
it('jede Aufgabe mit Diagramm oder Tabelle hat einen Lösungsweg, dessen Markierungen in der Grafik liegen', () => {
  const bad = new Set<string>(); let n = 0;
  for (const t of templates()) for (let s = 1; s <= 60; s++) {
    const q = getTask(`${t.id}#${s * 31}`); if (!q.figure || !['line', 'bar', 'scatter', 'table'].includes(q.figure.k)) { if (q.look) bad.add(`${t.id}: Lösungsweg ohne Grafik`); continue; }
    n++; if (!q.look) { bad.add(`${t.id}: kein Lösungsweg`); continue; }
    if (q.look.steps.length < 2) bad.add(`${t.id}: nur ein Schritt`);
    if (!q.look.steps.some(x => x.marks.length)) bad.add(`${t.id}: keine Markierung`);
    for (const x of q.look.steps) { if (!x.t || BAD.test(x.t)) bad.add(`${t.id}: Text „${x.t}“`); for (const m of x.marks) { const w = wrong(q.figure, m); if (w) bad.add(`${t.id}: ${w}`); } }
  }
  expect([...bad]).toEqual([]); expect(n).toBeGreaterThan(1200);
});
