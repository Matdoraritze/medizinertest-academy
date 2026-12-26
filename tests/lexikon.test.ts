import { describe, expect, it } from 'vitest';
import '../src/content';
import { ENTRY, LEX, lexFor, lexSearch } from '../src/content/lexikon';
import { getTask, templates } from '../src/core/tasks';

describe('Nachschlagewerk', () => {
  it('Einträge sind vollständig, Verweise zeigen auf echte Einträge', () => {
    const bad: string[] = [];
    if (ENTRY.size !== LEX.length) bad.push('doppelte Kennung');
    for (const e of LEX) {
      if (!e.title || e.body.length < 30) bad.push(`${e.id}: leer`);
      if (e.kind === 'f' && !e.formula) bad.push(`${e.id}: Formel fehlt`);
      if (/undefined|\\|\|/.test(e.body + e.formula)) bad.push(`${e.id}: Zeichenrest`);
      for (const m of ['\\*\\*', '~', '\\^']) if (((e.body + e.formula + e.title).match(new RegExp(m, 'g')) ?? []).length % 2) bad.push(`${e.id}: offene Auszeichnung ${m}`);
      for (const s of e.see) if (!ENTRY.has(s) || s === e.id) bad.push(`${e.id}: Verweis ${s}`);
      if (/\d\.\d(?!\d\d)/.test(e.body.replace(/\d\. /g, ''))) bad.push(`${e.id}: Dezimalpunkt`);
    }
    expect(bad).toEqual([]);
  });
  it('Suche findet Naheliegendes zuerst', () => {
    const top = (q: string) => lexSearch(q, '', '')[0]?.id;
    expect(top('Median')).toBe('median'); expect(top('osmose')).toBe('osmose'); expect(top('ph-w')).toBe('ph'); expect(top('Hebel')).toBe('hebel'); expect(top('mitochondri')).toBe('mito'); expect(top('pks')).toBe('pks');
    expect(lexSearch('qwertz', '', '')).toEqual([]); expect(lexSearch('', 'e', 'Physik').every(e => e.kind === 'e' && e.field === 'Physik')).toBe(true);
  });
  it('schlägt zu den meisten naturwissenschaftlichen Aufgaben etwas Passendes vor', () => {
    const none: string[] = [];
    for (const t of templates('natwi')) { const k = getTask(`${t.id}#7`); if (!lexFor(`${k.explain} ${k.options[k.answer].t} ${k.stem}`).length) none.push(t.id); }
    expect(none.length, none.join(' ')).toBeLessThan(templates('natwi').length * .08);
  });
});
