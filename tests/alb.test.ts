import { describe, expect, it } from 'vitest';
import '../src/content';
import { SUBJECT } from '../src/content/natwi';
import { ALB, albOffen, albSecs, albSteps, albSterne, ALB_PASS, angriff, AUF, schleierOffen, verdeckbar } from '../src/core/alb';
import { AREAS } from '../src/core/areas';
import { ARM_NAMES, blow, startFight, verdict } from '../src/core/boss';
import { newTrophies, SHOP, TROPHIES } from '../src/core/game';
import { templates } from '../src/core/tasks';
import { emptyProfile } from '../src/core/model';
import { nachtFarbe } from '../src/components/bosses';
import { Rng } from '../src/lib/rng';
import type { Step, Task } from '../src/core/types';

const tasks = (s: Step[]) => s.flatMap(x => (x.t === 'task' && !x.filler ? [x.task] : []));
describe('Albtraum-Bosse', () => {
  it('stellt nur schwere Aufgaben und nie zweimal dieselbe', () => {
    for (const a of AREAS) for (let s = 1; s <= 12; s++) {
      const st = albSteps(a.id, new Map(), s * 977), ts = tasks(st);
      if (a.id === 'konz') { expect(st).toHaveLength(3); expect(st.every(x => x.t === 'grid' && x.diff === 3)).toBe(true); expect(new Set(st.map(x => (x.t === 'grid' ? x.rule : ''))).size).toBe(3); continue; }
      expect(ts.length, a.id).toBeGreaterThanOrEqual(8); // Beim Personenmerken macht die volle Liste den Kampf schwer, nicht die einzelne Frage
      if (a.id === 'fakten') expect(ts.every(t => t.tpl === 'fakten/p15')).toBe(true); else expect(ts.filter(t => t.diff < 3).map(t => t.id), a.id).toEqual([]); expect(new Set(ts.map(t => t.stem + (t.ask ?? '') + JSON.stringify(t.figure ?? '') + t.options.map(o => o.t).join())).size, a.id).toBe(ts.length);
      const min = albSecs(st) / 60; expect(Number.isInteger(min)).toBe(true); expect(min).toBeGreaterThanOrEqual(3); expect(min).toBeLessThanOrEqual(25);
      if (a.id === 'natwi') for (const f of ['Biologie', 'Chemie', 'Physik', 'Mathematik']) expect(ts.filter(t => SUBJECT[t.skill] === f), f).toHaveLength(3);
    }
  });
  it('bleibt schwer, auch wenn alles gerade erst dran war', () => {
    for (const a of ['arith', 'muster', 'mednat', 'natwi', 'quanti'] as const) expect(tasks(albSteps(a, new Map(templates(a).filter(t => t.diff === 3).map(t => [t.id, 9])), 3)).every(t => t.diff === 3), a).toBe(true);
  });
  it('greift erst jede zweite, dann jede Aufgabe an und lässt neue Texte in Ruhe', () => {
    const t = tasks(albSteps('arith', new Map(), 5)).find(verdeckbar)!, art = (w: boolean) => [0, 1, 2, 3, 4, 5].map(k => angriff(k, w, t)?.art ?? '-');
    expect(art(false)).toEqual(['-', 'veil', '-', 'rush', '-', 'veil']); expect(art(true)).toEqual(['veil', 'rush', 'veil', 'rush', 'veil', 'rush']); expect(angriff(1, true, t, true)).toBeNull(); expect(angriff(1, false, t)!.secs).toBe(AUF);
    for (const a of AREAS) for (const x of tasks(albSteps(a.id, new Map(), 31))) { const r = angriff(3, false, x)!; expect(r.art).toBe('rush'); expect(r.secs).toBeGreaterThanOrEqual(15); expect(r.secs).toBeLessThan(Math.max(16, x.secs)); }
  });
  it('zeigt den angekündigten Schleier in jedem gewonnenen Kampf, egal in welcher Reihenfolge', () => {
    for (const { id: a } of AREAS) if (a !== 'konz' && a !== 'muster') for (let s = 1; s <= 200; s++) {
      let ts = tasks(albSteps(a, new Map(), s)), offen = false, n = 0; if (a === 'natwi') ts = new Rng(s).shuffle([...ARM_NAMES]).flatMap(f => ts.filter(t => SUBJECT[t.skill] === f)); const need = Math.ceil(ts.length * ALB_PASS - 1e-9), text = new Set<string>();
      ts.slice(0, need).forEach((t, k) => { const id = t.figure?.k === 'passage' ? t.figure.id : '', w = k >= need / 2, g = angriff(k, w, t, !!id && !text.has(id), offen); text.add(id); offen = schleierOffen(k, w, g?.art, offen); if (g?.art === 'veil') { expect(verdeckbar(t)).toBe(true); n++; } }); expect(n, `${a} ${s}`).toBeGreaterThan(0);
    }
  });
  it('verdeckt nur Antworten, die man selbst herausfinden kann', () => {
    const o = (l: string[]) => l.map((t, i) => ({ t, ok: !i })), mk = (stem: string, l: string[], x: Partial<Task> = {}) => ({ stem, options: o(l), ...x }) as Task;
    expect(verdeckbar(mk('Wie groß ist x?', ['1', '2', '3']))).toBe(true); expect(verdeckbar(mk('Welche der folgenden Zellen hat keinen Kern?', ['A', 'B']))).toBe(false); expect(verdeckbar(mk('Welche Aussage trifft zu?', ['Eine ziemlich lange Aussage über alles', 'B']))).toBe(false); expect(verdeckbar(mk('Welche Aussagen stimmen?', ['I und II', 'nur III'], { statements: ['a', 'b', 'c'] }))).toBe(true);
    const n = Object.fromEntries(AREAS.map(a => [a.id, [1, 2, 3, 4].flatMap(s => tasks(albSteps(a.id, new Map(), s))).filter(verdeckbar).length])); for (const a of ['natwi', 'mednat', 'quanti', 'arith', 'schlauch', 'fakten', 'figuren'] as const) expect(n[a], a).toBeGreaterThan(3); expect(n.muster).toBe(0);
  });
  it('öffnet sich erst nach dem Sieg und belohnt ihn', () => {
    const p = emptyProfile('2026-12-01'); expect(albOffen(p, 'natwi')).toBe(false); p.lessons['natwi/boss'] = { learn: true, practice: 1, best: .8, stars: 2, passed: true, tries: 1 } as never; expect(albOffen(p, 'natwi')).toBe(true); expect(albSterne(p, 'natwi')).toBe(0);
    p.rec['alb:natwi'] = 2; expect(albSterne(p, 'natwi')).toBe(2); expect(newTrophies(p, '2026-12-01').map(t => t.id)).toContain('alb1'); for (const s of SHOP.filter(x => x.trophy)) expect(TROPHIES.some(t => t.id === s.trophy), s.id).toBe(true);
    let f = startFight(12, ALB_PASS); expect([f.need, f.lives]).toEqual([9, 4]); for (let i = 0; i < 9; i++) f = blow('natwi', f, { ok: true, secs: 9, budget: 60, diff: 3 }).f; expect(verdict(f)).toBe('won');
  });
  it('färbt jede Gestalt um, ohne Hell und Dunkel zu vertauschen', () => {
    const l = (h: string) => [1, 3, 5].reduce((s, i, k) => s + parseInt(h.slice(i, i + 2), 16) * [.3, .59, .11][k], 0); expect(nachtFarbe('#fff')).toMatch(/^#[0-9a-f]{6}$/);
    const g = ['#000000', '#222222', '#555555', '#888888', '#bbbbbb', '#ffffff'].map(c => l(nachtFarbe(c))); expect([...g].sort((a, b) => a - b)).toEqual(g); expect(g[5]).toBeGreaterThan(190); for (const a of AREAS) { expect(ALB[a.id].story.length).toBeGreaterThan(40); expect(JSON.stringify(ALB[a.id])).not.toMatch(/[—–]/); }
  });
});
