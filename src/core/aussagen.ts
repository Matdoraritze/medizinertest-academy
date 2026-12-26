import { AUSSAGEN, ZU, type Aussage } from '../content/aussagen';
import { lessonOf, lessonsOf } from '../content';
import { Rng } from '../lib/rng';
import { AREAS } from './areas';
import type { Attempt, Profile } from './model';
import type { AreaId, Lesson } from './types';

/** Eine Runde „Wahr oder falsch“ */
export const RUNDE = 12;
export const lektOf = (a: Aussage): { area: AreaId; l: Lesson } => { const [area, id] = a.lekt.split('/') as [AreaId, string]; return { area, l: lessonOf(area, id)! }; };
/** Zuerst, was zuletzt falsch war, dann Neues aus gelernten Lektionen, dann das am längsten nicht Gesehene */
export function ziehe(p: Pick<Profile, 'aus' | 'lessons'>, day: string, seed: number, n = RUNDE): Aussage[] {
  const r = new Rng(seed), da = (k: string) => { const s = p.lessons[k]; return !!s && (s.learn || s.passed); }, gelernt = AUSSAGEN.filter(a => da(a.lekt));
  // Wer noch nichts gelernt hat, bekommt den Anfang jedes Bereichs
  const pool = gelernt.length >= n ? gelernt : [...gelernt, ...AREAS.flatMap(a => lessonsOf(a.id).slice(0, 2).flatMap(l => ZU.get(`${a.id}/${l.id}`) ?? [])).filter(a => !da(a.lekt))];
  const luecke = r.shuffle(pool.filter(a => p.aus[a.id]?.[0] === 0 && p.aus[a.id][1] < day)), heute = pool.filter(a => p.aus[a.id]?.[0] === 0 && p.aus[a.id][1] >= day), neu = r.shuffle(pool.filter(a => !p.aus[a.id])), alt = r.shuffle(pool.filter(a => (p.aus[a.id]?.[0] ?? 0) > 0)).sort((a, b) => (p.aus[a.id][1] < p.aus[b.id][1] ? -1 : p.aus[a.id][1] > p.aus[b.id][1] ? 1 : p.aus[a.id][0] - p.aus[b.id][0]));
  return r.shuffle([...luecke.slice(0, Math.ceil(n / 2)), ...neu, ...alt, ...heute, ...luecke.slice(Math.ceil(n / 2))].slice(0, n));
}
/** Auffrischen: alle Aussagen einer Lektion, zuletzt Falsches zuerst */
export const frisch = (p: Pick<Profile, 'aus'>, lekt: string, seed: number): Aussage[] => { const l = new Rng(seed).shuffle([...(ZU.get(lekt) ?? [])]); return [...l.filter(a => p.aus[a.id]?.[0] === 0), ...l.filter(a => p.aus[a.id]?.[0] !== 0)]; };
export const kannFrisch = (lekt: string) => ZU.has(lekt);
/** Lektionen von heute, zu denen es Merksätze gibt, die meistgeübte zuerst */
export function heutige(p: Pick<Profile, 'lessons'>, at: Attempt[], day: string, max = 3): string[] {
  const n = new Map<string, number>(); for (const [k, s] of Object.entries(p.lessons)) if (s.at === day && ZU.has(k)) n.set(k, 50);
  for (let i = at.length - 1; i >= 0 && at[i].day === day; i--) { const a = at[i], l = lessonsOf(a.area).find(x => x.id !== 'boss' && x.skills.includes(a.skill)); if (!l) continue; const k = `${a.area}/${l.id}`; if (ZU.has(k)) n.set(k, (n.get(k) ?? 0) + 1); }
  return [...n].filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, max).map(x => x[0]);
}
/** Drei Merksätze je Thema: zuerst, was noch wackelt, dann noch nie Gesehenes */
export const merksaetze = (p: Pick<Profile, 'aus'>, lekt: string, seed: number, n = 3): Aussage[] => new Rng(seed).shuffle([...(ZU.get(lekt) ?? [])]).sort((a, b) => (p.aus[a.id]?.[0] ?? .5) - (p.aus[b.id]?.[0] ?? .5)).slice(0, n);
