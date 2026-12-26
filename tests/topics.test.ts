import { describe, expect, it } from 'vitest';
import { CONTENT } from '../src/content';
import { TOPICS } from '../src/content/natwi/topics';
import { history, knows, topicSteps } from '../src/core/topics';
import { hasTask, templates } from '../src/core/tasks';
import type { Attempt } from '../src/core/model';

describe('Themenkarte', () => {
  it('jeder Punkt hat mindestens zwei echte Vorlagen, jede Lektion existiert', () => {
    const lessons = new Set(CONTENT.natwi.lessons.map(l => l.id)), bad: string[] = [];
    for (const t of TOPICS) { for (const p of t.points) { if (new Set(p.ids).size < 2) bad.push(`${t.id}/${p.name}: zu wenige`); p.ids.forEach(i => { if (!hasTask(i)) bad.push(`${t.id}: ${i} fehlt`); }); } t.lessons.forEach(l => { if (!lessons.has(l)) bad.push(`${t.id}: Lektion ${l}`); }); }
    expect(bad).toEqual([]);
  });
  it('jede naturwissenschaftliche Vorlage gehört zu einem Punkt', () => {
    const all = new Set(TOPICS.flatMap(t => t.points.flatMap(p => p.ids)));
    expect(templates('natwi').map(t => t.id).filter(i => !all.has(i))).toEqual([]);
  });
  it('jede Lektion kommt auf der Karte vor', () => {
    const l = new Set(TOPICS.flatMap(t => t.lessons));
    expect(CONTENT.natwi.lessons.map(x => x.id).filter(i => !l.has(i))).toEqual([]);
  });
  it('stuft Wissen vorsichtig ein und übt Lücken zuerst', () => {
    const a = (task: string, ok: boolean, conf?: 1 | 2 | 3) => ({ task: `natwi/${task}#5`, ok, conf }) as Attempt, t = TOPICS.find(x => x.id === 'strom')!, id = (s: string) => `natwi/${s}`;
    const h = history([a('e-ohm', true), a('e-ohm', true), a('e-leist', true), a('e-reihe', false), a('e-coulomb', true, 1), a('e-coulomb', true, 1)]);
    expect(knows([id('e-ohm'), id('e-leist')], h)).toBe('sitzt');
    expect(knows([id('e-ohm'), id('e-parallel')], h)).toBe('geht');
    expect(knows([id('e-reihe'), id('e-parallel')], h)).toBe('offen');
    expect(knows([id('e-coulomb'), id('e-kondensator')], h)).toBe('geht');
    expect(knows([id('w-db')], h)).toBe('neu');
    const s = topicSteps(t, h, 3, 9).map(x => (x.t === 'task' ? x.task.tpl : ''));
    expect(s.some(x => ['natwi/e-reihe', 'natwi/e-parallel'].includes(x))).toBe(true);
    for (const x of TOPICS) { const n = topicSteps(x, new Map(), 8, 3).map(y => (y.t === 'task' ? y.task.tpl : '')); expect(new Set(n).size).toBe(n.length); expect(n.length).toBeGreaterThanOrEqual(4); }
  });
});
