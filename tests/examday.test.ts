import { describe, expect, it } from 'vitest';
import '../src/content';
import { BREAK, breakStep, CHECK_N, CHECKS, DATES, dayPlan, focusOf, hm, stateOf } from '../src/core/examday';
import { buildExam, PAPER, sheetEnds, sheetSections, type Exam } from '../src/core/exam';
import { examFolder } from '../src/core/sheet';
import { diffDays, weekday } from '../src/lib/date';
import { Page, pdf, textWidth } from '../src/lib/pdf';

describe('Prüfungstag', () => {
  it('Zeitplan deckt sich mit der vollen Simulation', () => {
    const plan = dayPlan(525, 45), e = buildExam({ kind: 'full' }, '2027-01-01', 1, 7, new Map());
    const mine = plan.filter(s => s.kind !== 'weg').map(s => (s.to - s.at) * 60); expect(mine).toEqual(e.sections.map(s => s.secs));
    for (let i = 1; i < plan.length; i++) expect(plan[i].at).toBe(plan[i - 1].to);
    expect(hm(plan[0].at)).toBe('6:30'); expect(hm(plan.at(-1)!.to)).toBe('15:58'); expect(plan.filter(s => s.kind === 'test').reduce((n, s) => n + s.to - s.at, 0)).toBe(298);
  });
  it('Termine stimmen', () => { expect(weekday(DATES.days[0])).toMatch(/^Sa/); expect(weekday(DATES.days[1])).toMatch(/^So/); expect(weekday(DATES.from)).toMatch(/^Di/); expect(weekday(DATES.to)).toMatch(/^Di/); expect(weekday(DATES.result)).toMatch(/^Mi/); expect(diffDays(...DATES.days as unknown as [string, string])).toBe(1); expect([stateOf('2027-02-01', DATES.from, DATES.to), stateOf('2027-03-02', DATES.from, DATES.to), stateOf('2027-03-03', DATES.from, DATES.to)]).toEqual(['kommt', 'läuft', 'vorbei']); });
  it('Pause läuft lückenlos durch', () => { expect(BREAK[0][0]).toBe(0); expect(BREAK.at(-1)![1]).toBe(60); for (let i = 1; i < BREAK.length; i++) expect(BREAK[i][0]).toBe(BREAK[i - 1][1]); expect([3600, 3000, 1801, 1800, 10, 0].map(l => breakStep(l))).toEqual([0, 1, 1, 2, 4, 4]); });
  it('Checkliste hat eindeutige Einträge und Hinweise für jede Phase', () => { const ids = CHECKS.flatMap(g => g.items.map(i => i.id)); expect(new Set(ids).size).toBe(CHECK_N); const h = [null, -3, 0, 1, 5, 20, 50, 200].map(l => focusOf(l).h); expect(h[0]).toBe(h[1]); expect(new Set(h).size).toBe(7); });
  it('Bogen wird vor der Pause und am Ende übertragen', () => {
    const e = buildExam({ kind: 'full' }, '2027-01-01', 1, 7, new Map()) as Exam, at = e.sections.flatMap((_, i) => { e.cur = i; return e.sections[i].kind !== 'break' && sheetEnds(e) ? [[i, sheetSections(e)]] : []; });
    expect(at).toEqual([[2, [0, 1, 2]], [8, [5, 6, 7, 8]]]); expect(PAPER).toContain('full');
  });
});
describe('PDF', () => {
  const s = examFolder(dayPlan(570, 120), 'Samstag, 8. Mai 2027');
  it('ist gültig aufgebaut', () => {
    expect(/^[\x09\x0a\x20-\x7e]*$/.test(s)).toBe(true); expect(s.startsWith('%PDF-1.4')).toBe(true); expect(s.trimEnd().endsWith('%%EOF')).toBe(true);
    const x = +s.match(/startxref\n(\d+)/)![1]; expect(s.slice(x, x + 4)).toBe('xref'); const at = [...s.slice(x).matchAll(/^(\d{10}) 00000 n $/gm)].map(m => +m[1]); at.forEach((a, i) => expect(s.slice(a, a + 10)).toContain(`${i + 1} 0 obj`)); expect(+s.match(/\/Size (\d+)/)![1]).toBe(at.length + 1);
    for (const m of s.matchAll(/\/Length (\d+) >>\nstream\n/g)) { const b = m.index + m[0].length; expect(s.slice(b + +m[1], b + +m[1] + 10)).toBe('\nendstream'); } expect(s.match(/\/Type \/Page /g)).toHaveLength(3);
  });
  it('enthält für alle 156 zählbaren und 20 Erprobungsaufgaben fünf Felder', () => { const pages = s.split('stream\n').filter((_, i) => i % 2 === 1), letters = pages.slice(0, 2).map(p => ['A', 'B', 'C', 'D', 'E'].map(l => p.split(`(${l}) Tj`).length - 1)); expect(letters).toEqual([[80, 80, 80, 80, 80], [76, 76, 76, 76, 76]]); });
  it('bleibt innerhalb des Blatts und kennt alle Zeichen', () => { expect(s).not.toMatch(/\([^)]*\?[^)]*\) Tj/); for (const m of s.matchAll(/([\d.-]+) ([\d.-]+) Td \(((?:\\.|[^)])*)\)/g)) { expect(+m[1]).toBeGreaterThan(20); expect(+m[2]).toBeGreaterThan(20); expect(+m[2]).toBeLessThan(822); } for (const m of s.matchAll(/\/F(\d) ([\d.]+) Tf ([\d.-]+) [\d.-]+ Td \(((?:\\\d{3}|\\.|[^)\\])*)\)/g)) expect(+m[3] + textWidth(m[4].replace(/\\\d{3}/g, 'a'), +m[2], m[1] === '2'), m[4]).toBeLessThan(575); });
  it('maskiert Klammern', () => { expect(pdf([new Page().text(10, 10, 'a(b)\\c')], 'x')).toContain('(a\\(b\\)\\\\c) Tj'); });
});
