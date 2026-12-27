import { CONTENT, lessonsOf } from '../content';
import { addDays, diffDays } from '../lib/date';
import { AREA, AREAS, CLASSIC_AREAS, EXAM_AREAS, EXAM_TOTAL } from './areas';
import { lessonKey, skillKey, type Attempt, type Day, type Profile, type ReviewItem, type SkillStat } from './model';
import type { AreaId, Lesson, Trap } from './types';

/* ── Level ── */
export const need = (lvl: number) => 80 + 40 * (lvl - 1);
/** XP, ab denen eine Stufe erreicht ist */
export const xpFor = (lvl: number) => Array.from({ length: lvl - 1 }, (_, i) => need(i + 1)).reduce((a, b) => a + b, 0);
export function levelOf(xp: number): { level: number; into: number; need: number } {
  let l = 1, x = xp; while (x >= need(l)) { x -= need(l); l++; }
  return { level: l, into: x, need: need(l) };
}
const TITLES: [number, string][] = [[1, 'Neugier'], [3, 'Pflegepraktikum'], [6, 'Erstsemester'], [10, 'Vorklinik'], [14, 'Physikum'], [19, 'Famulatur'], [24, 'Praktisches Jahr'], [30, 'Approbation'], [37, 'Assistenzzeit'], [45, 'Facharztprüfung'], [54, 'Oberarztstelle'], [65, 'Chefetage']];
export const titleOf = (level: number) => TITLES.filter(t => t[0] <= level).pop()![1];
export const nextTitle = (level: number) => TITLES.find(t => t[0] > level);

/* ── Lernstand ── */
export const INTERVALS = [1, 3, 7, 16, 35];
/** Beherrschung: gleitender Mittelwert, schwere Aufgaben zählen mehr, zu langsam zählt etwas weniger. Ein Glückstreffer zählt wie Halbwissen. */
export function updateSkill(s: SkillStat | undefined, a: Pick<Attempt, 'ok' | 'diff' | 'secs' | 'budget' | 'day' | 'conf'>): SkillStat {
  const o: SkillStat = s ?? { n: 0, ok: 0, m: .35, secs: 0, last: a.day, box: 0, due: a.day };
  const v = a.ok ? (a.conf === 1 ? .5 : a.conf === 2 ? .85 : 1) * (a.secs > a.budget * 1.4 ? .8 : 1) : 0, k = Math.max(.08, .3 / Math.sqrt(1 + o.n / 6)) * (a.ok ? .7 + a.diff * .2 : 1.35 - a.diff * .2);
  return { ...o, n: o.n + 1, ok: o.ok + (a.ok ? 1 : 0), m: Math.min(.99, Math.max(0, o.m + (v - o.m) * Math.min(.5, k))), secs: o.n ? o.secs * .85 + a.secs / a.budget * .15 : a.secs / a.budget, last: a.day };
}
/** Nach einer Runde: gut gelaufen → später wiederholen, schlecht → morgen */
export function scheduleSkill(s: SkillStat, share: number, day: string): SkillStat {
  const box = share >= .75 ? Math.min(INTERVALS.length, s.box + 1) : share >= .5 ? Math.max(1, s.box) : 1;
  return { ...s, box, due: addDays(day, INTERVALS[box - 1]) };
}
/** Vergessen: Ohne Übung sinkt die Einschätzung langsam ab. */
export function masteryNow(s: SkillStat | undefined, day: string): number {
  if (!s || !s.n) return 0;
  const idle = Math.max(0, diffDays(s.last, day)), hold = INTERVALS[Math.max(0, s.box - 1)] ?? 1;
  return s.m * Math.min(1, .6 + .4 * Math.exp(-Math.max(0, idle - hold) / (hold * 4 + 6)));
}
/** Gedächtnisriff: Wie frisch ist ein Thema? v = Farbkraft 0–1. „blass“ heißt fällig, „bleich“ heißt lange überfällig. */
export type Fresh = 'neu' | 'frisch' | 'blass' | 'bleich';
export function freshness(s: SkillStat | undefined, day: string): { f: Fresh; v: number } {
  if (!s || !s.n) return { f: 'neu', v: 0 };
  const late = diffDays(s.due, day); if (late < 0) return { f: 'frisch', v: 1 };
  const hold = INTERVALS[Math.max(0, s.box - 1)] ?? 1, left = Math.max(0, 1 - (late + 1) / (hold * 1.5 + 4));
  return { f: left > .4 ? 'blass' : 'bleich', v: left * .62 };
}
export interface Coral { area: AreaId; skill: string; name: string; m: number; n: number; f: Fresh; v: number; last?: string; due?: string }
export const corals = (p: Profile, a: AreaId, day: string): Coral[] => Object.entries(CONTENT[a].skills).map(([k, name]) => { const s = p.skills[skillKey(a, k)]; return { area: a, skill: k, name, m: masteryNow(s, day), n: s?.n ?? 0, ...freshness(s, day), last: s?.last, due: s?.due }; });
/** Was gerade verblasst, das Dringendste zuerst. Schwere Bereiche der Prüfung gehen vor. */
export const fading = (p: Profile, day: string): Coral[] => EXAM_AREAS.flatMap(a => corals(p, a.id, day)).filter(c => c.f === 'blass' || c.f === 'bleich').sort((x, y) => x.v - y.v || AREA[y.area].n - AREA[x.area].n);
export function areaMastery(p: Profile, a: AreaId, day: string): number | null {
  const ks = Object.keys(CONTENT[a].skills), seen = ks.map(k => p.skills[skillKey(a, k)]).filter(s => s?.n);
  if (!seen.length) return null;
  return seen.reduce((x, s) => x + masteryNow(s, day), 0) / seen.length;
}
export const isPassed = (p: Profile, a: AreaId, l: string) => !!p.lessons[lessonKey(a, l)]?.passed;
export type LessonState = 'locked' | 'open' | 'passed';
/** Lücke aus dem Einstufungstest: Diese Lektion ist sofort offen und kommt zuerst dran. */
export const isGap = (p: Profile, a: AreaId, l: Lesson) => !isPassed(p, a, l.id) && l.skills.length > 0 && l.skills.length <= 2 && l.skills.some(k => p.rec[`luecke:${skillKey(a, k)}`]);
export function lessonState(p: Profile, a: AreaId, i: number): LessonState {
  const ls = lessonsOf(a);
  if (isPassed(p, a, ls[i].id)) return 'passed';
  return i === 0 || isGap(p, a, ls[i]) || isPassed(p, a, ls[i - 1].id) ? 'open' : 'locked';
}
export const nextLesson = (p: Profile, a: AreaId): { lesson: Lesson; i: number } | null => { const ls = lessonsOf(a), i = ls.findIndex(l => !isPassed(p, a, l.id)); return i < 0 ? null : { lesson: ls[i], i }; };
/** Nächste sinnvolle Lektion: erst Lücken, dann der Reihe nach */
export const bestLesson = (p: Profile, a: AreaId): { lesson: Lesson; i: number } | null => { const ls = lessonsOf(a), i = ls.findIndex(l => isGap(p, a, l)); return i < 0 ? nextLesson(p, a) : { lesson: ls[i], i }; };
export const areaProgress = (p: Profile, a: AreaId) => { const ls = lessonsOf(a); return ls.filter(l => isPassed(p, a, l.id)).length / ls.length; };
/** Fortschritt über alle Prüfungsbereiche, gewichtet nach Aufgabenzahl im TMSnat */
export const totalProgress = (p: Profile) => EXAM_AREAS.reduce((s, a) => s + areaProgress(p, a.id) * a.n, 0) / EXAM_TOTAL;
/** Geschätzte Bereitschaft 0–1: Wissen zählt mehr als Fortschritt auf dem Pfad */
export function readiness(p: Profile, day: string): number {
  return EXAM_AREAS.reduce((s, a) => s + a.n * ((areaMastery(p, a.id, day) ?? 0) * .65 * Math.min(1, .35 + areaProgress(p, a.id)) + areaProgress(p, a.id) * .35), 0) / EXAM_TOTAL;
}

export interface SkillView { area: AreaId; skill: string; m: number; n: number; due: boolean; slow: boolean }
export function skillViews(p: Profile, day: string): SkillView[] {
  return AREAS.flatMap(a => Object.keys(CONTENT[a.id].skills).flatMap(k => { const s = p.skills[skillKey(a.id, k)]; return s?.n ? [{ area: a.id, skill: k, m: masteryNow(s, day), n: s.n, due: s.due <= day, slow: s.secs > 1.15 && s.n >= 5 }] : []; }));
}
export const strengths = (v: SkillView[]) => v.filter(s => s.n >= 5 && s.m >= .72).sort((a, b) => b.m - a.m);
export const weaknesses = (v: SkillView[]) => v.filter(s => s.n >= 4 && s.m < .62).sort((a, b) => a.m * (AREA[a.area].exam ? 1 : 1.6) - b.m * (AREA[b.area].exam ? 1 : 1.6));

/* ── Nächste sinnvolle Aktivität ── */
export interface Activity { kind: 'exam-resume' | 'finale' | 'riff' | 'review' | 'repair' | 'lesson' | 'exam' | 'daily'; to: string; title: string; sub: string; why: string; area?: AreaId; mins: number }
export interface PlanInput { p: Profile; day: string; due: ReviewItem[]; openExam?: { id: string; title: string; mins?: number }; lastExam?: string; today?: Day; recent?: AreaId[] }

export const lessonMins = (a: AreaId, l: Lesson) => {
  if (l.id === 'boss') return Math.round((a === 'fakten' ? 20 : a === 'konz' ? 5 : (l.test?.length ?? 10) * AREA[a].secs / 60));
  const n = (l.practice?.length ?? 7) + (l.test?.length ?? 6);
  return Math.max(5, Math.min(35, Math.round(l.learn.length * .7 + (l.build ? (a === 'text' ? 22 : a === 'konz' ? 5 : 11) : n * AREA[a].secs * .75 / 60))));
};

export function nextActivities(i: PlanInput): Activity[] {
  const { p, day } = i, out: Activity[] = [];
  if (i.openExam) out.push({ kind: 'exam-resume', to: `/exam/run/${i.openExam.id}`, title: 'Simulation fortsetzen', sub: i.openExam.title, why: 'Deine Prüfung läuft noch. Du kannst genau dort weitermachen.', mins: i.openExam.mins ?? 30 });
  if (i.due.length >= 6) out.push({ kind: 'review', to: '/play/review', title: 'Fehler auffrischen', sub: `${Math.min(12, i.due.length)} Aufgaben, die du schon einmal falsch hattest`, why: 'Genau jetzt ist der beste Zeitpunkt: kurz bevor du sie wieder vergisst.', mins: Math.max(4, Math.min(12, i.due.length)) });
  const weak = weaknesses(skillViews(p, day)).filter(s => AREA[s.area].exam && CONTENT[s.area].templates.length && !['fakten', 'figuren'].includes(s.area))[0];
  if (weak && weak.m < .5 && weak.n >= 6) out.push({ kind: 'repair', area: weak.area, to: `/play/skill/${weak.area}/${weak.skill}`, title: `${CONTENT[weak.area].skills[weak.skill]} festigen`, sub: AREA[weak.area].name, why: `Hier liegst du erst bei ${Math.round(weak.m * 100)} %. Eine kurze Runde bringt gerade am meisten.`, mins: 6 });
  const fade = fading(p, day).filter(c => !['fakten', 'text'].includes(c.area));
  if (fade.length >= 3) out.push({ kind: 'riff', to: '/play/riff', title: 'Verblasstes auffrischen', sub: fade.slice(0, 3).map(c => c.name).join(', '), why: `${fade.length} Themen in deinem Riff verlieren gerade Farbe. Ein paar Aufgaben holen sie zurück.`, mins: Math.min(4, fade.length) * 3 });
  const prog = totalProgress(p), since = i.lastExam ? diffDays(i.lastExam, day) : 99, left = p.exam ? diffDays(day, p.exam) : 200;
  if (prog >= .35 && since > (left < 45 ? 6 : 14)) out.push({ kind: 'exam', to: '/exam', title: 'Zeit für eine Simulation', sub: i.lastExam ? `Letzte vor ${since} Tagen` : 'Deine erste Standort­bestimmung', why: 'Unter echten Bedingungen zeigt sich, was wirklich sitzt.', mins: 75 });
  // Lektionen: Gewicht im Test × was noch fehlt, aber abwechselnd
  const rec = i.recent ?? [];
  const cand = EXAM_AREAS.map(a => ({ a, n: bestLesson(p, a.id) })).filter(c => c.n).map(c => {
    const pr = areaProgress(p, c.a.id), begun = !!p.lessons[lessonKey(c.a.id, c.n!.lesson.id)]?.learn;
    const at = rec.indexOf(c.a.id);
    return { ...c, s: (c.a.n / 40 + .45) * (1.05 - pr) * (at < 0 ? 1 : at === 0 ? .55 : at === 1 ? .8 : .95) + (begun ? .35 : 0) + (isGap(p, c.a.id, c.n!.lesson) ? .2 : 0) + (1 - (areaMastery(p, c.a.id, day) ?? .5)) * .2 };
  }).sort((x, y) => y.s - x.s);
  for (const c of cand.slice(0, 3)) {
    const { lesson, i: ix } = c.n!, st = p.lessons[lessonKey(c.a.id, lesson.id)], boss = lesson.id === 'boss';
    out.push({ kind: 'lesson', area: c.a.id, to: `/lesson/${c.a.id}/${lesson.id}`, title: lesson.title, sub: `${c.a.short} · ${boss ? 'Finale' : `Lektion ${ix + 1}`}`, mins: lessonMins(c.a.id, lesson),
      why: st && !st.passed && st.tries ? 'Du warst knapp dran. Mit den Fehlern vom letzten Mal im Kopf klappt es.' : st?.learn ? 'Du hast hier schon angefangen.' : isGap(p, c.a.id, lesson) ? 'Hier hat dein Einstufungstest eine Lücke gefunden.' : ix === 0 ? `${c.a.name} macht ${c.a.n} der ${EXAM_TOTAL} Aufgaben aus – ein guter Start.` : boss ? 'Alle Lektionen geschafft – jetzt kommt der Abschlusstest.' : 'Der nächste Schritt auf deinem Pfad.' });
  }
  if (EXAM_AREAS.every(a => isPassed(p, a.id, 'boss')) && !p.rec['finale:won']) out.push({ kind: 'finale', to: '/play/finale', title: 'Der Endgegner', sub: 'Blackout wartet', why: 'Du hast alle sieben Bosse besiegt. Jetzt kämpfen sie auf deiner Seite.', mins: 30 });
  if (!cand.length) {
    const cl = CLASSIC_AREAS.map(a => ({ a, n: nextLesson(p, a.id) })).find(c => c.n);
    out.push({ kind: 'exam', to: '/exam', title: 'Volle Simulation', sub: 'Alle Pfade geschafft', why: 'Du hast alles gelernt. Halte es mit Simulationen und Wiederholungen frisch.', mins: 75 });
    if (cl) out.push({ kind: 'lesson', area: cl.a.id, to: `/lesson/${cl.a.id}/${cl.n!.lesson.id}`, title: cl.n!.lesson.title, sub: cl.a.short, why: 'Zusatztraining aus dem früheren TMS.', mins: 10 });
  }
  if (i.due.length && i.due.length < 6) out.push({ kind: 'review', to: '/play/review', title: 'Fehler auffrischen', sub: `${i.due.length} fällig`, why: 'Kurz und wirksam.', mins: 3 });
  if (p.dailyDone !== day) out.push({ kind: 'daily', to: '/play/daily', title: 'Tages-Challenge', sub: '5 gemischte Aufgaben', why: 'Jeden Tag eine neue Mischung mit Extra-Perlen.', mins: 6 });
  return out;
}

/* ── Prüfungsplan ── */
export interface PlanWeek { from: string; to: string; phase: 'Aufbau' | 'Vertiefung' | 'Prüfungsmodus' | 'Endspurt'; lessons: { area: AreaId; id: string; title: string }[]; exams: number; reviewDays: number }
export function studyPlan(p: Profile, day: string): PlanWeek[] {
  const end = p.exam && p.exam > day ? p.exam : addDays(day, 84), weeks = Math.max(1, Math.ceil(diffDays(day, end) / 7));
  // Lektionen reihum aus allen Bereichen, nach Gewicht im Test. Lücken aus der Einstufung rücken im Bereich nach vorn.
  const queue = EXAM_AREAS.map(a => ({ a, left: lessonsOf(a.id).filter(l => !isPassed(p, a.id, l.id)).sort((x, y) => +isGap(p, a.id, y) - +isGap(p, a.id, x)), done: 0, all: lessonsOf(a.id).length }));
  const list: PlanWeek['lessons'] = [];
  for (;;) {
    const c = queue.filter(q => q.left.length).sort((x, y) => (x.done + 1) / x.all - (y.done + 1) / y.all || y.a.n - x.a.n)[0];
    if (!c) break; const l = c.left.shift()!; c.done++; list.push({ area: c.a.id, id: l.id, title: l.title });
  }
  const learnWeeks = Math.max(1, Math.round(weeks * .7)), per = Math.ceil(list.length / learnWeeks);
  return Array.from({ length: weeks }, (_, w) => {
    const share = (w + 1) / weeks, from = addDays(day, w * 7), to = w === weeks - 1 ? end : addDays(day, w * 7 + 6);
    const phase = w === weeks - 1 && weeks > 2 ? 'Endspurt' : share > .7 ? 'Prüfungsmodus' : share > .4 ? 'Vertiefung' : 'Aufbau';
    return { from, to, phase, lessons: list.slice(w * per, (w + 1) * per), exams: phase === 'Prüfungsmodus' ? 1 : phase === 'Vertiefung' && w % 2 ? 1 : phase === 'Endspurt' ? 0 : w > 0 && w % 3 === 0 ? 1 : 0, reviewDays: phase === 'Aufbau' ? 3 : 5 };
  });
}

/* ── Denkfehler ── */
export function detectTrap(opt: { trap?: Trap; ok: boolean } | undefined, secs: number, budget: number): Trap | undefined {
  if (opt?.ok) return undefined;
  if (secs < Math.min(4, budget * .08)) return 'raten';
  return opt?.trap;
}
