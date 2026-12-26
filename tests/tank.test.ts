import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import '../src/content';
import { AREAS } from '../src/core/areas';
import { newTrophies } from '../src/core/game';
import { emptyProfile, upgrade } from '../src/core/model';
import { clampAt, DEKO, dekoLock, GUEST, guests, owns, placed, posOf, slotsFree, stageOf, STAGES } from '../src/core/tank';

const D = '2026-03-01';
describe('Aquarium', () => {
  it('jedes Stück hat Bild, Tatsache und einen gültigen Platz', () => {
    const art = readFileSync('src/components/deko.tsx', 'utf8'); expect(new Set(DEKO.map(d => d.id)).size).toBe(DEKO.length);
    for (const d of DEKO) { expect(art, d.id).toMatch(new RegExp(`\\n  ${d.id}: \\(\\) =>`)); expect(d.fact.length).toBeGreaterThan(25); expect(clampAt(d.zone, ...d.at), d.id).toEqual(d.at); }
    for (const a of AREAS) expect(clampAt(GUEST[a.id].zone, ...GUEST[a.id].at), a.id).toEqual(GUEST[a.id].at);
  });
  it('wächst mit bestandenen Lektionen und schaltet alles frei', () => {
    for (let i = 1; i < STAGES.length; i++) { expect(STAGES[i].from).toBeGreaterThan(STAGES[i - 1].from); expect(STAGES[i].slots).toBeGreaterThan(STAGES[i - 1].slots); expect(stageOf(STAGES[i].from)).toBe(i); expect(stageOf(STAGES[i].from - 1)).toBe(i - 1); }
    const all = AREAS.length * 6; expect(STAGES.at(-1)!.from).toBeLessThanOrEqual(all + 20); expect(STAGES.at(-1)!.slots).toBe(DEKO.length);
    const p = emptyProfile(D); p.count.lessons = STAGES.at(-1)!.from; expect(DEKO.every(d => !dekoLock(p, d))).toBe(true);
  });
  it('beginnt mit Seegras, auch für ältere Lernstände', () => { const old = { ...emptyProfile(D), owned: ['morph:rosa', 'item:brille'], tank: undefined } as never, p = upgrade(old, D); expect(owns(p, 'gras')).toBe(true); expect(p.owned).toContain('item:brille'); expect(placed(p).map(d => d.id)).toEqual(['gras']); expect(slotsFree(p)).toBe(STAGES[0].slots - 1); });
  it('verkraftet kaputte Positionen', () => { const p = emptyProfile(D); p.tank.pos = { gras: ['x', null] as never, topf: [999, -5] }; expect(posOf(p, 'gras', 'floor', [16, 88])).toEqual([16, 88]); expect(posOf(p, 'topf', 'floor', [44, 90])).toEqual([94, 74]); });
  it('besiegte Bosse ziehen ein und lassen sich herausnehmen', () => { const p = emptyProfile(D); expect(guests(p)).toEqual([]); p.lessons['quanti/boss'] = { learn: true, practice: 1, best: .9, stars: 2, passed: true, tries: 1 } as never; expect(guests(p)).toEqual(['quanti']); p.tank.off = ['boss-quanti']; expect(guests(p)).toEqual([]); });
  it('Trophäe für die Einrichtung', () => { const p = emptyProfile(D); p.owned.push(...DEKO.slice(1, 8).map(d => `deko:${d.id}`)); expect(newTrophies(p, D).map(t => t.id)).toEqual(['deko']); });
});
