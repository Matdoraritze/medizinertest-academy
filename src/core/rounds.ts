import { lessonsOf } from '../content';
import { newSeed, Rng } from '../lib/rng';
import { AREA } from './areas';
import { isPassed, masteryNow } from './engine';
import { DAILY } from './game';
import { skillKey, type Profile, type ReviewItem } from './model';
import { getTask, hasTask, pickTasks, templates } from './tasks';
import { figureTasks } from '../content/figuren';
import { personTasks } from '../content/fakten';
import { textBlock, TEXTS } from '../content/text';
import type { AreaId, Diff, Lesson, Step, Task } from './types';

export const PRACTICE: Diff[] = [1, 1, 1, 2, 2, 2, 3];
export const TEST: Diff[] = [1, 1, 2, 2, 2, 3];
const wrap = (ts: Task[]): Step[] => ts.map(task => ({ t: 'task', task }));
/** Bereiche, deren Aufgaben ohne vorherige Einprägephase keinen Sinn ergeben */
export const NEEDS_MEMO: AreaId[] = ['fakten', 'figuren'];
export const practisable = (a: AreaId) => !NEEDS_MEMO.includes(a) && templates(a).length > 0;

/** Übungsphase: leicht nach schwer, dazu eine Rückblick-Aufgabe aus dem schwächsten früheren Thema. */
export function practiceSteps(p: Profile, day: string, a: AreaId, l: Lesson, recent: Map<string, number>, seed = newSeed()): Step[] {
  const r = new Rng(seed);
  if (l.build) return l.build('practice', r);
  const steps = wrap(pickTasks(a, { skills: l.skills, diffs: l.practice ?? PRACTICE, recent, r }));
  const ls = lessonsOf(a), at = ls.findIndex(x => x.id === l.id);
  const old = [...new Set(ls.slice(0, at).filter(x => isPassed(p, a, x.id)).flatMap(x => x.skills))].filter(s => !l.skills.includes(s));
  if (old.length) {
    const s = old.map(k => ({ k, m: masteryNow(p.skills[skillKey(a, k)], day) + r.next() * .25 })).sort((x, y) => x.m - y.m)[0].k;
    steps.splice(Math.min(3, steps.length), 0, ...wrap(pickTasks(a, { skills: [s], diffs: [2], recent, r })).map(x => ({ ...x, back: true })));
  }
  return steps;
}
/** Abschlusstest: andere Vorlagen als gerade geübt, wo immer der Vorrat es erlaubt. */
export function testSteps(a: AreaId, l: Lesson, recent: Map<string, number>, avoid: Set<string>, seed = newSeed()): Step[] {
  const r = new Rng(seed);
  return l.build ? l.build('test', r) : wrap(pickTasks(a, { skills: l.skills, diffs: l.test ?? TEST, avoid, recent, r }));
}
export const passOf = (l: Lesson) => l.pass ?? .7;
export const isMemo = (s: Step) => s.t === 'persons' || s.t === 'figures' || s.t === 'grid' || s.t === 'break';
/** Zeit für die Aufgaben eines Tests; Merk- und Rasterphasen haben ihre eigene Uhr. */
export const testSecs = (steps: Step[], l: Lesson) => Math.ceil(steps.reduce((s, x) => s + (x.t === 'task' ? x.task.secs : 0), 0) * (l.pace ?? 1) / 15) * 15;
export const pointsOf = (steps: Step[]) => steps.reduce((s, x) => s + (x.t === 'task' ? (x.filler ? 0 : 1) : x.t === 'grid' ? x.points : 0), 0);

export function reviewSteps(due: ReviewItem[], n = 12): Step[] {
  const ts = due.filter(d => hasTask(d.id)).slice(0, n).map(d => getTask(d.id));
  // Gleiche Bereiche nicht hintereinander: Abwechslung hilft beim Behalten
  const out: Task[] = [], rest = ts.slice();
  while (rest.length) { const last = out[out.length - 1]?.area, i = Math.max(0, rest.findIndex(t => t.area !== last)); out.push(...rest.splice(i, 1)); }
  return wrap(out);
}
export function skillSteps(a: AreaId, skill: string, m: number, recent: Map<string, number>): Step[] {
  const diffs: Diff[] = m < .4 ? [1, 1, 2, 2, 2] : m < .7 ? [1, 2, 2, 2, 3] : [2, 2, 3, 3, 3];
  if (a === 'text') return textBlock(new Rng(newSeed()), TEXTS.filter(t => templates('text').some(x => x.group === t && x.skill === skill)));
  return wrap(pickTasks(a, { skills: [skill], diffs, recent }));
}
/** Nacharbeiten nach einem verpatzten Test: gleiche Themen wie die Fehler, neue Zahlen */
export function repairSteps(a: AreaId, wrong: Task[], l: Lesson, recent: Map<string, number>): Step[] {
  if (l.build) return l.build('practice', new Rng(newSeed()));
  const skills = [...new Set(wrong.map(t => t.skill))], r = new Rng(newSeed());
  const again = wrong.slice(0, 5).map(t => { const dyn = templates(a).find(x => x.id === t.tpl)?.dynamic; return dyn ? getTask(`${t.tpl}#${r.int(1, 999_999_999)}`) : t; });
  const more = pickTasks(a, { skills: skills.length ? skills : l.skills, diffs: Array<Diff>(Math.max(2, 5 - again.length)).fill(1), avoid: new Set(wrong.map(t => t.tpl)), recent, r });
  return wrap([...more.slice(0, 1), ...again, ...more.slice(1)]);
}
/** Riff-Runde: je drei Aufgaben zu den am stärksten verblassten Themen, gemischt */
export function reefSteps(list: { area: AreaId; skill: string; m: number }[], recent: Map<string, number>): Step[] {
  const r = new Rng(newSeed()), use = list.filter(c => practisable(c.area) && c.area !== 'text').slice(0, 4), per = use.map(c => pickTasks(c.area, { skills: [c.skill], diffs: c.m < .45 ? [1, 2, 2] : [2, 2, 3], recent, r }));
  return wrap([0, 1, 2].flatMap(i => per.flatMap(ts => ts.slice(i, i + 1))));
}
/** Leise Runde am Abend: zuerst fällige leichte Fehler, dann Bekanntes aus Themen, die schon sitzen. Nichts Schweres, nichts Neues. */
export function eveningSteps(p: Profile, day: string, due: ReviewItem[], recent: Map<string, number>, n = 8): Step[] {
  const r = new Rng(newSeed()), old = reviewSteps(due.filter(d => hasTask(d.id) && getTask(d.id).diff < 3), 5), out = old.flatMap(s => (s.t === 'task' ? [s.task] : [])), used = new Set(out.map(t => t.tpl));
  const known = Object.entries(p.skills).map(([k, s]) => ({ area: k.split('/')[0] as AreaId, skill: k.slice(k.indexOf('/') + 1), m: masteryNow(s, day) })).filter(x => practisable(x.area) && x.area !== 'text').sort((a, b) => b.m - a.m).slice(0, 12), pool = r.shuffle(known);
  for (let i = 0; out.length < n && i < 40; i++) { const k = pool[i % Math.max(1, pool.length)], t = pickTasks(k?.area ?? 'natwi', { ...(k ? { skills: [k.skill] } : {}), diffs: [1], avoid: used, recent, r })[0]; if (t && t.diff < 3 && !used.has(t.tpl)) { out.push(t); used.add(t.tpl); } }
  // Reicht der Zufall nicht, füllt der Rest der bekannten Themen auf, danach leichte Naturwissenschaften. So sind es immer genau n
  if (out.length < n) for (const v of [...known.map(k => templates(k.area).filter(t => t.skill === k.skill)), templates('natwi')].flatMap(l => r.shuffle(l))) { if (out.length >= n) break; if (v.diff > 2 || used.has(v.id)) continue; const t = getTask(`${v.id}#${r.int(1, 999_999_999)}`); if (t.diff < 3) { out.push(t); used.add(t.tpl); } }
  return wrap(out);
}
export interface FreeOpts { areas: AreaId[]; diff: 0 | Diff; n: number }
export function freeSteps(o: FreeOpts, recent: Map<string, number>): Step[] {
  const r = new Rng(newSeed()), mix: Diff[] = [1, 2, 2, 3];
  if (o.areas.length === 1 && NEEDS_MEMO.includes(o.areas[0])) {
    const seed = r.int(1, 9_000_000), k = o.diff || 2;
    if (o.areas[0] === 'fakten') { const n = [6, 9, 15][k - 1]; return [{ t: 'persons', seed, n, secs: n * 24 }, ...personTasks(seed, n, Math.min(o.n, n * 2, 20), r)]; }
    const n = [8, 12, 20][k - 1]; return [{ t: 'figures', seed, n, secs: n * 12 }, ...figureTasks(seed, n, n, r)];
  }
  if (o.areas.length === 1 && o.areas[0] === 'konz') return lessonsOf('konz')[(o.diff || 2) + 2].build!('practice', r);
  const as = o.areas.filter(practisable), per = new Map<AreaId, number>();
  Array.from({ length: o.n }, (_, i) => as[i % as.length]).forEach(a => per.set(a, (per.get(a) ?? 0) + 1));
  const out: Task[][] = [...per].map(([a, n]) => {
    if (a === 'text') return textBlock(r, TEXTS, Math.max(1, Math.round(n / 5))).flatMap(s => (s.t === 'task' ? [s.task] : []));
    return pickTasks(a, { diffs: Array.from({ length: n }, (_, i) => (o.diff || mix[i % 4]) as Diff), recent, r });
  });
  const text = out.filter(l => l[0]?.area === 'text').flat(), rest = r.shuffle(out.filter(l => l[0]?.area !== 'text').flat());
  return wrap([...rest, ...text]);
}
export function dailySteps(day: string): Step[] {
  const [y, m, d] = day.split('-').map(Number), D = DAILY[new Date(y, m - 1, d).getDay()], r = new Rng(y * 372 + m * 31 + d), out: Task[] = [];
  D.areas.forEach((a, i) => out.push(...pickTasks(a, { diffs: [D.diffs[i]], avoid: new Set(out.map(t => t.tpl)), r })));
  return wrap(out);
}
/** Blitzrunde: nur kurze Wissens- und Kopfrechenaufgaben ohne Abbildung */
export function blitzTasks(n = 40): Task[] {
  const r = new Rng(newSeed()), ok = (t: Task) => !t.figure && !t.statements && (t.stem + (t.ask ?? '')).length < 130 && Math.max(...t.options.map(o => o.t.length)) < 60;
  const ids = r.shuffle(templates('natwi').filter(t => t.diff < 3)); const out: Task[] = [];
  for (const t of ids) { const q = getTask(`${t.id}#${r.int(1, 999_999_999)}`); if (ok(q)) out.push(q); if (out.length >= n) break; }
  return out;
}
export const areaLabel = (a: AreaId) => AREA[a].short;
