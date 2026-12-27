import type { AreaId, Diff, Trap } from './types';

export interface SkillStat { n: number; ok: number; m: number; secs: number; last: string; box: number; due: string }
export interface LessonStat { learn: boolean; practice: number; best: number; stars: number; passed: boolean; tries: number; at?: string }
export interface Profile {
  v: 1; created: string; name: string; exam: string; goal: number; onboarded: boolean;
  xp: number; pearls: number; earned: number;
  streak: { cur: number; best: number; last: string; defis: number; saved: string[] };
  lessons: Record<string, LessonStat>;
  skills: Record<string, SkillStat>;
  traps: Record<string, { n: number; last: string; recent: number[] }>;
  trophies: Record<string, string>;
  owned: string[]; avatar: { morph: string; item: string }; theme: string;
  count: { answers: number; correct: number; lessons: number; tests: number; perfect: number; reviews: number; exams: number; hard: number; early: number; late: number; chests: number; blitz: number; daily: number; run: number; bestRun: number; repaired: number };
  best: { blitz: number; exam: number; day: number; fakten: number; konz: number };
  dailyDone: string; backupAt: string; tips: string[];
  /** Selbsteinschätzung: je [Antworten, davon richtig] für geraten, unsicher, sicher */
  conf: [number, number][];
  /** Bestwerte der kleinen Trainer (Kopfrechnen, Tempo, Merken, Bosse) */
  rec: Record<string, number>;
  /** Lottes Aquarium: Plätze der Dinge (Prozent), Weggeräumtes, letzte Fütterung */
  tank: { pos: Record<string, [number, number]>; off: string[]; fed: string; meals: number };
  /** Merktechniken: eigene Route und eigene Eselsbrücken */
  memo: { route: string[]; notes: { id: string; t: string; b: string }[] };
  /** abgehakte Punkte der Prüfungstag-Checkliste */
  check: string[];
  /** Tagesplan mit höchstens drei Schritten; abends ein eigener, kurzer */
  plan: DayPlan | null; abend: DayPlan | null;
  /** Aufgaben mit Stern, die neueste zuerst */
  stern: string[];
  /** Wahr oder falsch: je Aussage, wie oft sie zuletzt in Folge saß, und wann das war */
  aus: Record<string, [number, string]>;
  /** laufende Fehlerkur und abgeschlossene */
  kur: Kur | null; kuren: KurEnd[];
}
export type StepKind = 'resume' | 'review' | 'riff' | 'repair' | 'lesson' | 'bild' | 'kur' | 'fallen' | 'daily' | 'exam' | 'finale' | 'abend' | 'atmen' | 'frage';
export interface DayStep { k: StepKind; to: string; title: string; sub: string; why: string; mins: number; area?: AreaId }
/** done: Adressen der erledigten Schritte */
export interface DayPlan { day: string; steps: DayStep[]; done: string[] }
/** Ein Kurtag: n Aufgaben, ok richtig, fell in die Falle der Kur getappt */
export interface KurDay { d: string; n: number; ok: number; fell: number }
export interface Kur { trap: Trap; start: string; days: KurDay[] }
export interface KurEnd { trap: Trap; from: string; to: string; before: number; after: number }
/** 1 = geraten, 2 = unsicher, 3 = sicher */
export type Conf = 1 | 2 | 3;
export interface Attempt { id?: number; at: number; day: string; task: string; area: AreaId; skill: string; diff: Diff; ok: boolean; secs: number; budget: number; trap?: Trap; mode: Mode; conf?: Conf; /** gewählte Antwort */ c?: number }
export type Mode = 'lesson' | 'test' | 'review' | 'free' | 'blitz' | 'daily' | 'exam' | 'check' | 'tempo' | 'zeit' | 'stress' | 'ort' | 'finale' | 'kur' | 'fallen' | 'abend' | 'alb';
export interface ReviewItem { id: string; area: AreaId; skill: string; box: number; due: string; wrong: number; last: string; /** richtig, aber geraten */ guess?: boolean; /** falsch, obwohl sicher */ sure?: boolean }
export interface Day { day: string; xp: number; n: number; ok: number; secs: number; lessons: number }

export const emptyProfile = (day: string): Profile => ({
  v: 1, created: day, name: '', exam: '', goal: 60, onboarded: false, xp: 0, pearls: 0, earned: 0,
  streak: { cur: 0, best: 0, last: '', defis: 1, saved: [] }, lessons: {}, skills: {}, traps: {}, trophies: {},
  owned: ['morph:rosa', 'item:ohne', 'theme:standard', 'deko:gras'], avatar: { morph: 'rosa', item: 'ohne' }, theme: 'standard',
  count: { answers: 0, correct: 0, lessons: 0, tests: 0, perfect: 0, reviews: 0, exams: 0, hard: 0, early: 0, late: 0, chests: 0, blitz: 0, daily: 0, run: 0, bestRun: 0, repaired: 0 },
  best: { blitz: 0, exam: 0, day: 0, fakten: 0, konz: 0 }, dailyDone: '', backupAt: '', tips: [],
  conf: [[0, 0], [0, 0], [0, 0]], rec: { album: 1 }, tank: { pos: {}, off: [], fed: '', meals: 0 }, memo: { route: [], notes: [] }, check: [], stern: [], aus: {}, plan: null, abend: null, kur: null, kuren: [],
});
/** Ergänzt fehlende Felder – so bleiben ältere Sicherungen lesbar. */
const isPlan = (x: unknown): x is DayPlan => { const d = x as DayPlan | null; return !!d && typeof d.day === 'string' && Array.isArray(d.done) && Array.isArray(d.steps) && d.steps.every(s => s && typeof s.to === 'string' && typeof s.title === 'string'); };
const isKur = (x: unknown): x is Kur => { const k = x as Kur | null; return !!k && typeof k.trap === 'string' && typeof k.start === 'string' && Array.isArray(k.days); };
export function upgrade(p: Partial<Profile>, day: string): Profile {
  const e = emptyProfile(day);
  const conf = Array.isArray(p.conf) && p.conf.length === 3 && p.conf.every(c => Array.isArray(c) && c.length === 2 && c.every(Number.isFinite)) ? p.conf : e.conf;
  return { ...e, ...p, conf, rec: { ...p.rec }, tank: { ...e.tank, ...p.tank }, memo: { ...e.memo, ...p.memo }, check: Array.isArray(p.check) ? p.check : [], aus: p.aus && typeof p.aus === 'object' && !Array.isArray(p.aus) ? Object.fromEntries(Object.entries(p.aus).filter(([, v]) => Array.isArray(v) && Number.isFinite(v[0]) && typeof v[1] === 'string')) : {}, stern: Array.isArray(p.stern) ? p.stern.filter(x => typeof x === 'string').slice(0, 300) : [], plan: isPlan(p.plan) ? p.plan : null, abend: isPlan(p.abend) ? p.abend : null, kur: isKur(p.kur) ? p.kur : null, kuren: Array.isArray(p.kuren) ? p.kuren : [], streak: { ...e.streak, ...p.streak }, count: { ...e.count, ...p.count }, best: { ...e.best, ...p.best }, avatar: { ...e.avatar, ...p.avatar }, owned: [...new Set([...e.owned, ...(p.owned ?? [])])], v: 1 };
}
export const lessonKey = (a: AreaId, id: string) => `${a}/${id}`;
export const skillKey = (a: AreaId, s: string) => `${a}/${s}`;
/** Merker in `rec`: Die Übersicht zu Version 5 wurde gesehen. */
export const NEWS = 'neu:9';
