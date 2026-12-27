import { CONTENT } from '../content';
import { AREA } from './areas';
import { addDays } from '../lib/date';
import { corals, freshness, masteryNow, scheduleSkill, updateSkill } from './engine';
import { skillKey, type Attempt, type Day, type Profile, type SkillStat } from './model';
import type { AreaId } from './types';

/** Riff im Zeitraffer: Die Antworten der letzten vier Wochen werden Tag für Tag noch einmal durchgerechnet */
export const SPANNE = 28;
export const PLAETZE = 21;
export interface RafferBild { day: string; /** Aufgaben an diesem Tag */ n: number; /** Themen, die bis dahin geübt waren */ themen: number; /** je Koralle: Können 0 bis 1, −1 = noch nicht da */ m: number[]; /** Farbkraft */ v: number[]; /** heute geübt */ neu: boolean[] }
export interface Raffer { k: { area: AreaId; skill: string; name: string }[]; bilder: RafferBild[]; themen: [vorher: number, jetzt: number]; n: number; aktiv: number }
export function raffer(p: Profile, days: Map<string, Day>, attempts: Attempt[], day: string): Raffer | null {
  const from = addDays(day, -SPANNE), jetzt = (Object.keys(CONTENT) as AreaId[]).filter(a => AREA[a]).flatMap(a => corals(p, a, day)).filter(c => c.n > 0); if (!jetzt.length) return null;
  const tag = Array.from({ length: SPANNE + 1 }, (_, i) => addDays(from, i)), aktiv = tag.slice(1).filter(d => (days.get(d)?.n ?? 0) > 0).length; if (aktiv < 2) return null;
  const S = new Map<string, SkillStat>(), oft = new Map<string, number>(), bild = new Map<string, Map<string, [number, number]>>(), neu = new Map<string, Set<string>>(), zahl = new Map<string, number>(); let i = 0;
  const l = attempts.filter(a => CONTENT[a.area]?.skills[a.skill]).sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));
  const bis = (d: string) => { while (i < l.length && l[i].day <= d) { const t = l[i].day, heut = new Map<string, [number, number]>(); for (; i < l.length && l[i].day === t; i++) { const a = l[i], k = skillKey(a.area, a.skill), q = heut.get(k) ?? [0, 0]; S.set(k, updateSkill(S.get(k), a)); heut.set(k, [q[0] + +a.ok, q[1] + 1]); if (t > from) oft.set(k, (oft.get(k) ?? 0) + 1); } heut.forEach(([ok, n], k) => { if (n >= 2) S.set(k, scheduleSkill(S.get(k)!, ok / n, t)); }); neu.set(t, new Set(heut.keys())); } };
  for (const d of tag) { bis(d); const m = new Map<string, [number, number]>(); S.forEach((s, k) => m.set(k, [masteryNow(s, d), freshness(s, d).v])); bild.set(d, m); zahl.set(d, m.size); }
  // Das letzte Bild ist genau das Riff von heute, auch wenn alte Antworten fehlen
  bild.set(day, new Map(jetzt.map(c => [skillKey(c.area, c.skill), [c.m, c.v] as [number, number]]))); zahl.set(day, jetzt.length);
  const k = jetzt.map(c => ({ c, key: skillKey(c.area, c.skill) })).sort((a, b) => (oft.get(b.key) ?? 0) - (oft.get(a.key) ?? 0) || b.c.m - a.c.m || (a.key < b.key ? -1 : 1)).slice(0, PLAETZE);
  const bilder = tag.map(d => { const b = bild.get(d)!; return { day: d, n: days.get(d)?.n ?? 0, themen: zahl.get(d)!, m: k.map(x => b.get(x.key)?.[0] ?? -1), v: k.map(x => b.get(x.key)?.[1] ?? 0), neu: k.map(x => !!neu.get(d)?.has(x.key)) }; });
  return { k: k.map(({ c }) => ({ area: c.area, skill: c.skill, name: c.name })), bilder, themen: [bilder[0].themen, jetzt.length], n: bilder.slice(1).reduce((s, b) => s + b.n, 0), aktiv };
}
