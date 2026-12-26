import { CONTENT } from '../content';
import { addDays, diffDays, fromKey, weekStart } from '../lib/date';
import { dayNum } from './bilder';
import { TRAPS } from './coach';
import { masteryNow, updateSkill } from './engine';
import { skillKey, type Attempt, type Day, type Profile, type SkillStat } from './model';
import type { AreaId, Trap } from './types';

/** Wochenrückblick: immer die letzte volle Woche, sonntags schon die laufende */
export const reviewWeek = (day: string): string => (fromKey(day).getDay() === 0 ? weekStart(day) : addDays(weekStart(day), -7));
export interface Week {
  from: string; to: string; n: number; ok: number; secs: number; active: number; per: { day: string; n: number }[]; prev: number;
  better: { area: AreaId; skill: string; name: string; a: number | null; b: number }[];
  stuck: { area: AreaId; skill: string; name: string; n: number; ok: number } | null; trap: { trap: Trap; n: number } | null; fixed: number;
}
const sum = (days: Map<string, Day>, from: string) => Array.from({ length: 7 }, (_, i) => days.get(addDays(from, i))?.n ?? 0).reduce((s, x) => s + x, 0);
export function buildWeek(days: Map<string, Day>, attempts: Attempt[], from: string, day: string): Week {
  const to = addDays(from, 6), per = Array.from({ length: 7 }, (_, i) => { const d = addDays(from, i); return { day: d, n: days.get(d)?.n ?? 0 }; }), all = per.map(x => days.get(x.day)).filter((d): d is Day => !!d && d.n > 0);
  // Können vor und nach der Woche: Die Antworten werden noch einmal der Reihe nach durchgerechnet
  const now = new Map<string, SkillStat>(), at = new Map<string, number | null>(), inWeek = new Map<string, { area: AreaId; skill: string; n: number; ok: number }>(), traps = new Map<Trap, number>(); let fixed = 0, cut = false;
  const end = day < to ? day : to, freeze = () => { cut = true; now.forEach((s, k) => at.set(k, masteryNow(s, from))); };
  for (const a of attempts) {
    if (a.day > to) break; if (a.area === 'konz' || !CONTENT[a.area]?.skills[a.skill]) continue; if (!cut && a.day >= from) freeze();
    const k = skillKey(a.area, a.skill); now.set(k, updateSkill(now.get(k), a)); if (a.day < from) continue;
    const w = inWeek.get(k) ?? { area: a.area, skill: a.skill, n: 0, ok: 0 }; w.n++; if (a.ok) w.ok++; inWeek.set(k, w);
    if (a.trap && a.trap !== 'raten' && TRAPS[a.trap]) traps.set(a.trap, (traps.get(a.trap) ?? 0) + 1); if (a.mode === 'review' && a.ok) fixed++;
  }
  const name = (a: AreaId, s: string) => CONTENT[a].skills[s];
  const better = [...inWeek].filter(([, w]) => w.n >= 3).map(([k, w]) => ({ area: w.area, skill: w.skill, name: name(w.area, w.skill), a: at.get(k) ?? null, b: masteryNow(now.get(k), end) })).filter(x => x.b - (x.a ?? .35) >= .04).sort((x, y) => (y.b - (y.a ?? .35)) - (x.b - (x.a ?? .35))).slice(0, 3);
  const st = [...inWeek.values()].filter(w => w.n >= 3 && w.ok / w.n < .6 && !better.some(b => b.area === w.area && b.skill === w.skill)).sort((x, y) => x.ok / x.n - y.ok / y.n || y.n - x.n)[0];
  const tr = [...traps].sort((x, y) => y[1] - x[1])[0];
  return { from, to, per, n: per.reduce((s, x) => s + x.n, 0), ok: all.reduce((s, d) => s + d.ok, 0), secs: all.reduce((s, d) => s + d.secs, 0), active: all.length, prev: sum(days, addDays(from, -7)), better, stuck: st ? { ...st, name: name(st.area, st.skill) } : null, trap: tr && tr[1] >= 2 ? { trap: tr[0], n: tr[1] } : null, fixed };
}
/** Liegt ein ungesehener Rückblick bereit? */
export const weekWaiting = (p: Profile, days: Map<string, Day>, day: string): boolean => { const w = reviewWeek(day); return p.rec['woche:gesehen'] !== dayNum(w) && diffDays(w, day) < 14 && sum(days, w) > 0; };
export const weekCount = sum;
