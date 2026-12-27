import { albKey, albSterne, ALB_PASS } from '../core/alb';
import { useEffect, useState } from 'preact/hooks';
import { lessonsOf } from '../content';
import { gaeste, neueKarten } from '../core/album';
import { besitz, geoeffnet, inhalt, truhen } from '../core/hoehle';
import { AREA } from '../core/areas';
import { heutige } from '../core/aussagen';
import { getTask, hasTask } from '../core/tasks';
import { areaProgress, detectTrap, INTERVALS, levelOf, scheduleSkill, updateSkill } from '../core/engine';
import { DEKO_BY, dekoLock, guests, MEAL_PEARLS, owns, placed, slotsFree } from '../core/tank';
import { buildDay, buildEvening, stepAt, viewOf, withOpen, type DayInput, type PlanView } from '../core/day';
import { answerXp, BONUS, itemLock, itemOf, MAX_DEFIS, newTrophies, PEARLS, rollFind, type Find, type Trophy } from '../core/game';
import { dayNum } from '../core/bilder';
import { growStep, lotteStep } from '../core/grow';
import { passOf } from '../core/rounds';
import type { Level } from '../core/smart';
import { kurDay, kurEnd, kurOpen } from '../core/kur';
import { emptyProfile, lessonKey, skillKey, upgrade, type Attempt, type Conf, type Day, type DayPlan, type KurEnd, type Mode, type Profile, type ReviewItem } from '../core/model';
import { buildExam, restSecs, scoreExam, type Exam, type ExamKind } from '../core/exam';
import type { AreaId, Diff, Lesson, Task, Trap } from '../core/types';
import { addDays, dayKey, diffDays, weekStart } from '../lib/date';
import * as db from '../lib/db';
import { newSeed } from '../lib/rng';
import { path } from '../lib/router';
import { applySettings } from './settings';

export type Celebration = { k: 'level'; level: number } | { k: 'trophy'; t: Trophy } | { k: 'streak'; n: number } | { k: 'goal' } | { k: 'find'; find: Find } | { k: 'grow'; step: number } | { k: 'welt'; area: AreaId } | { k: 'figur'; area: AreaId } | { k: 'karte'; id: string } | { k: 'moebel'; id: string };
interface State { ready: boolean; error?: string; p: Profile; days: Map<string, Day>; review: Map<string, ReviewItem>; exams: Exam[]; attempts: Attempt[]; party: Celebration[]; hold: boolean }
const S: State = { ready: false, p: emptyProfile(dayKey()), days: new Map(), review: new Map(), exams: [], attempts: [], party: [], hold: false };
const subs = new Set<() => void>();
let ver = 0;
const emit = () => { ver++; subs.forEach(f => f()); };
export const state = () => S;
/** Bindet eine Komponente an den Lernstand. */
export function useStore(): State { const [, set] = useState(ver); useEffect(() => { const f = () => set(ver); subs.add(f); f(); return () => { subs.delete(f); }; }, []); return S; }
export const today = () => dayKey();
export const dayOf = (k: string): Day => S.days.get(k) ?? { day: k, xp: 0, n: 0, ok: 0, secs: 0, lessons: 0 };

/** Schreibvorgänge gehen sofort an die Datenbank; sie hält die Reihenfolge ein. So geht auch beim Schließen direkt danach nichts verloren. */
let chain: Promise<unknown> = Promise.resolve();
const tabs = typeof document !== 'undefined' && 'BroadcastChannel' in window ? new BroadcastChannel('mta') : null;
const save = (ops: db.Write[]) => { const w = db.write(ops).then(() => tabs?.postMessage(1)).catch(e => { S.error = `Speichern fehlgeschlagen: ${(e as Error)?.message ?? e}`; emit(); }); const before = chain; return (chain = before.then(() => w)); };
export const flushed = () => chain;
const pOp = (): db.Write => ({ s: 'kv', k: 'profile', v: S.p });
const dOp = (d: string): db.Write => ({ s: 'days', v: dayOf(d) });

export async function load() {
  try {
    const [p, days, review, exams, attempts] = await Promise.all([db.get<Profile>('kv', 'profile'), db.all<Day>('days'), db.all<ReviewItem>('review'), db.all<Exam>('exams'), db.all<Attempt>('attempts')]);
    S.p = p ? upgrade(p, today()) : emptyProfile(today());
    S.days = new Map(days.map(d => [d.day, d])); S.review = new Map(review.filter(r => hasTask(r.id)).map(r => [r.id, r]));
    S.exams = exams.filter(e => e.finished || e.sections.every(s => s.kind !== 'tasks' || s.ids.every(hasTask))).sort((a, b) => a.started - b.started); S.attempts = attempts.filter(a => AREA[a.area]);
  } catch (e) { S.error = `Dein Lernstand konnte nicht geladen werden: ${(e as Error)?.message ?? e}`; }
  // Wer schon mit einer früheren Fassung gelernt hat, sieht Lotte gleich in ihrer richtigen Größe
  if (S.p.rec.lotte === undefined) S.p = { ...S.p, rec: { ...S.p.rec, lotte: growStep(S.p, today()) } };
  // Schon Verdientes liegt beim ersten Start still im Album
  if (!S.p.rec.album) { const rec: Record<string, number> = { ...S.p.rec, album: 1 }; for (const k of neueKarten(S.p)) rec[`karte:${k.id}`] = Date.now(); S.p = { ...S.p, rec };
    for (const key of [...placed(S.p).map(d => d.id), ...guests(S.p).map(a => `boss-${a}`), ...gaeste(S.p).map(k => `karte-${k.id}`)]) rec[`aq:${key}`] = 1; S.p = { ...S.p, rec }; }
  zuhause();
  checkStreak(); S.ready = true; applySettings(S.p.theme); emit();
}

/** Andere Tabs und Tageswechsel: beim Zurückkehren auf den neuesten Stand bringen */
if (tabs) {
  let stale = 0, day = today();
  const sync = () => { if (S.hold || !S.ready) return; if (stale) { stale = 0; void load(); } else if (day !== today()) { checkStreak(); emit(); } day = today(); };
  tabs.onmessage = () => { stale = 1; setTimeout(sync, 250); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
}

/* ── Puls (Serie) ── */
export const PULSE_MIN = 5;
/** Verpasste Tage: Defis retten bis zu drei Tage, sonst beginnt die Serie neu. */
export function checkStreak() {
  const s = S.p.streak, t = today();
  if (!s.last || !s.cur) return;
  const gap = diffDays(s.last, t) - 1;
  if (gap <= 0) return;
  if (gap <= s.defis) { const saved = Array.from({ length: gap }, (_, i) => addDays(s.last, i + 1)); S.p = { ...S.p, streak: { ...s, defis: s.defis - gap, saved: [...s.saved, ...saved].slice(-60), last: addDays(t, -1) } }; }
  else S.p = { ...S.p, streak: { ...s, cur: 0 } };
  save([pOp()]);
}

/** Heute genug gelernt: Die Serie schlägt weiter (höchstens einmal am Tag). */
function beat() {
  const s = S.p.streak, d = today(); if (s.last === d) return;
  const cur = s.last === addDays(d, -1) ? s.cur + 1 : 1; S.p = { ...S.p, streak: { ...s, cur, best: Math.max(s.best, cur), last: d } }; S.party.push({ k: 'streak', n: cur });
}

/* ── Belohnungen ── */
function gain(xp: number, pearls = 0) {
  const a = levelOf(S.p.xp).level, d = today(), before = dayOf(d), goal = S.p.goal;
  S.p = { ...S.p, xp: S.p.xp + xp, pearls: S.p.pearls + pearls, earned: S.p.earned + pearls };
  S.days.set(d, { ...before, xp: before.xp + xp });
  const b = levelOf(S.p.xp).level;
  if (b > a) { S.p = { ...S.p, pearls: S.p.pearls + PEARLS.level * (b - a) }; S.party.push({ k: 'level', level: b }); }
  if (before.xp < goal && before.xp + xp >= goal) { S.p = { ...S.p, pearls: S.p.pearls + PEARLS.goal }; S.party.push({ k: 'goal' }); }
  if (before.xp + xp > S.p.best.day) S.p = { ...S.p, best: { ...S.p.best, day: before.xp + xp } };
}
function trophies() {
  const g = growStep(S.p, today()); if (g > lotteStep(S.p)) { S.p = { ...S.p, rec: { ...S.p.rec, lotte: g } }; S.party.push({ k: 'grow', step: g }); }
  for (const k of neueKarten(S.p)) { S.p = { ...S.p, rec: { ...S.p.rec, [`karte:${k.id}`]: Date.now() } }; S.party.push({ k: 'karte', id: k.id }); }
  for (const s of besitz(S.p)) if (!S.p.rec[`hs:${s.id}`]) { S.p = { ...S.p, rec: { ...S.p.rec, [`hs:${s.id}`]: 1 } }; S.party.push({ k: 'moebel', id: s.id }); }
  for (const t of newTrophies(S.p, today())) { S.p = { ...S.p, trophies: { ...S.p.trophies, [t.id]: today() }, pearls: S.p.pearls + PEARLS.trophy * t.tier }; S.party.push({ k: 'trophy', t }); }
}
const BIG = new Set(['level', 'streak', 'find', 'grow', 'welt', 'figur']);
/** Öffnet die älteste wartende Schatztruhe. Liefert den Inhalt oder null, wenn keine wartet. */
export function oeffneTruhe() {
  const m = truhen(S.p, S.days, today())[0]; if (!m) return null; const i = inhalt(S.p);
  S.p = { ...S.p, pearls: S.p.pearls + i.perlen, earned: S.p.earned + i.perlen, rec: { ...S.p.rec, 'truhe:n': geoeffnet(S.p) + 1, [`truhe:${dayNum(m)}`]: 1, ...(i.stueck ? { [`hs:${i.stueck.id}`]: 1 } : {}) } }; trophies(); save([pOp()]); emit(); return i;
}
/** Große Feiern zuerst – sie gehören zum Ergebnis. Hinweise am Rand folgen danach. */
export const nextParty = (): Celebration | undefined => S.party.find(c => BIG.has(c.k)) ?? S.party[0];
/** Neue Karten, die eine offene Muschel selbst zeigt */
export function takeCards(): string[] { const ids = S.party.flatMap(c => (c.k === 'karte' ? [c.id] : [])); if (ids.length) { S.party = S.party.filter(c => c.k !== 'karte'); emit(); } return ids; }
export function dropParty() { const c = nextParty(); S.party = S.party.filter(x => x !== c); emit(); }

/* ── Antworten ── */
const MEMO: AreaId[] = ['fakten', 'figuren'];
export interface Answer { task: Task; choice: number | null; secs: number; mode: Mode; at?: number; conf?: Conf }
export interface Recorded { ok: boolean; trap?: Trap; xp: number }
function recordOne(a: Answer, ops: db.Write[], quiet = false): Recorded {
  const { task: t, mode } = a, d = today(), now = a.at ?? Date.now();
  const opt = a.choice === null ? undefined : t.options[a.choice], ok = !!opt?.ok, trap = ok ? undefined : detectTrap(opt, a.secs, t.secs);
  const test = mode === 'test' || mode === 'exam' || mode === 'check' || mode === 'tempo' || mode === 'stress' || mode === 'finale' || mode === 'alb', xp = a.choice === null ? 0 : answerXp(ok, t.diff, test);
  const att: Attempt = { at: now, day: d, task: t.id, area: t.area, skill: t.skill, diff: t.diff, ok, secs: Math.round(a.secs * 10) / 10, budget: t.secs, ...(trap ? { trap } : {}), mode, ...(a.conf ? { conf: a.conf } : {}), ...(a.choice !== null && a.choice >= 0 ? { c: a.choice } : {}) };
  S.attempts.push(att); ops.push({ s: 'attempts', v: att });
  const k = skillKey(t.area, t.skill), c = S.p.count, h = new Date(now).getHours(), run = ok ? c.run + 1 : 0;
  const tr = trap ? { ...S.p.traps, [trap]: { n: (S.p.traps[trap]?.n ?? 0) + 1, last: d, recent: [...(S.p.traps[trap]?.recent ?? []), now].slice(-40) } } : S.p.traps;
  // Fehler kommen in die Wiederholung (Leitner-Kästen); Merkaufgaben ergeben ohne ihre Liste keinen Sinn
  let repaired = 0;
  // Beim Einstufen ist Nichtwissen kein Fehler, den man auffrischen könnte
  if (!MEMO.includes(t.area) && mode !== 'ort') {
    const r = S.review.get(t.id);
    // Glückstreffer sind kein Wissen: Sie kommen genauso wieder wie ein Fehler
    if (!ok || a.conf === 1) { const n: ReviewItem = { id: t.id, area: t.area, skill: t.skill, box: 0, due: addDays(d, 1), wrong: (r?.wrong ?? 0) + (ok ? 0 : 1), last: d, ...(ok ? { guess: true } : a.conf === 3 ? { sure: true } : {}) }; S.review.set(t.id, n); ops.push({ s: 'review', v: n }); }
    else if (r && r.last < d) { // erst am nächsten Tag zählt eine richtige Antwort als behalten
      repaired = 1;
      if (r.box >= 2) { S.review.delete(t.id); ops.push({ s: 'review', del: t.id }); }
      else { const n: ReviewItem = { id: r.id, area: r.area, skill: r.skill, wrong: r.wrong, box: r.box + 1, due: addDays(d, INTERVALS[r.box + 1]), last: d }; S.review.set(t.id, n); ops.push({ s: 'review', v: n }); }
    }
  }
  if (a.conf) { const cf = S.p.conf.map(x => [...x]) as Profile['conf'], x = cf[a.conf - 1]; x[0]++; if (ok) x[1]++; S.p = { ...S.p, conf: cf }; }
  S.p = { ...S.p, traps: tr, skills: { ...S.p.skills, [k]: updateSkill(S.p.skills[k], att) }, count: { ...c, answers: c.answers + 1, correct: c.correct + (ok ? 1 : 0), hard: c.hard + (ok && t.diff === 3 ? 1 : 0), run, bestRun: Math.max(c.bestRun, run), early: c.early + (h >= 4 && h < 7 ? 1 : 0), late: c.late + (h >= 23 || h < 3 ? 1 : 0), repaired: c.repaired + repaired } };
  const day = dayOf(d); S.days.set(d, { ...day, n: day.n + 1, ok: day.ok + (ok ? 1 : 0), secs: day.secs + a.secs });
  if (day.n + 1 >= PULSE_MIN) beat();
  if (xp && !quiet) gain(xp);
  return { ok, trap, xp };
}
export function record(a: Answer): Recorded { const ops: db.Write[] = [], r = recordOne(a, ops); trophies(); save([...ops, pOp(), dOp(today())]); emit(); return r; }

/** Mehrere Antworten auf einmal (Tests) – eine Transaktion */
export function recordMany(list: Answer[]): Recorded[] { const ops: db.Write[] = [], out = list.map(a => recordOne(a, ops)); trophies(); save([...ops, pOp(), dOp(today())]); emit(); return out; }
/** Während einer Runde warten Feiern, bis das Ergebnis da ist. */
export function hold(on: boolean) { if (S.hold !== on) { S.hold = on; emit(); } }

/** Konzentrations-Raster zählt wie mehrere Aufgaben */
export function recordGrid(rule: string, diff: Diff, share: number, secs: number, budget: number, seed: number, mode: Mode): number {
  const d = today(), ok = share >= .75, k = skillKey('konz', rule), att: Attempt = { at: Date.now(), day: d, task: `konz/${rule}#${seed}`, area: 'konz', skill: rule, diff, ok, secs: Math.round(secs), budget, mode };
  S.attempts.push(att); const day = dayOf(d); S.days.set(d, { ...day, n: day.n + 5, ok: day.ok + Math.round(share * 5), secs: day.secs + secs });
  let st = S.p.skills[k]; st = updateSkill(st, att); st = { ...st, m: st.m * .4 + share * .6 };
  S.p = { ...S.p, skills: { ...S.p.skills, [k]: st }, count: { ...S.p.count, answers: S.p.count.answers + 1, correct: S.p.count.correct + (ok ? 1 : 0) }, best: { ...S.p.best, konz: Math.max(S.p.best.konz, share) } };
  beat();
  const xp = Math.round(share * 24 * (mode === 'test' ? 1.5 : 1)); gain(xp); trophies(); save([{ s: 'attempts', v: att }, pOp(), dOp(d)]); emit(); return xp;
}

/** Wiederholungstermine der geübten Themen nach einer Runde neu setzen */
function reschedule(rs: { area: AreaId; skill: string; ok: boolean }[]) {
  const m = new Map<string, [number, number]>(); rs.forEach(r => { const k = skillKey(r.area, r.skill), v = m.get(k) ?? [0, 0]; m.set(k, [v[0] + (r.ok ? 1 : 0), v[1] + 1]); });
  const skills = { ...S.p.skills }; m.forEach(([ok, n], k) => { if (skills[k] && n >= 2) skills[k] = scheduleSkill(skills[k], ok / n, today()); }); S.p = { ...S.p, skills };
}
type Res = { area: AreaId; skill: string; ok: boolean };

/* ── Tagesplan ── */
export function dayInput(): DayInput {
  const oe = openExam(), de = doneExams().filter(e => e.kind !== 'single' && e.kind !== 'check');
  return { p: S.p, day: today(), now: Date.now(), due: dueReviews(), openExam: oe && { id: oe.id, title: oe.title, mins: Math.max(1, Math.round(restSecs(oe) / 60)) }, lastExam: de[de.length - 1]?.day, recent: recentAreas(), heute: heutige(S.p, S.attempts, today()) };
}
/** Der Plan von heute. Er entsteht beim ersten Blick und bleibt dann bis Mitternacht gleich. */
export function planOf(eve: boolean): DayPlan {
  const k = eve ? 'abend' : 'plan', old = S.p[k], d = today(); if (old?.day === d) return old;
  const pl: DayPlan = { day: d, steps: (eve ? buildEvening : buildDay)(dayInput()), done: [] }; S.p = { ...S.p, [k]: pl }; if (S.p.onboarded) save([pOp()]); return pl;
}
export function planView(eve: boolean): PlanView { const pl = planOf(eve), i = dayInput(); return viewOf(eve ? pl : withOpen(pl, i), i); }
/** Etwas wurde fertig: Gehört die offene Seite zu einem Schritt, ist er geschafft. */
function tick() {
  if (typeof location === 'undefined') return; const at = path();
  for (const k of ['plan', 'abend'] as const) { const pl = S.p[k], s = pl?.day === today() ? stepAt(pl, at) : undefined; if (pl && s && !pl.done.includes(s.to)) S.p = { ...S.p, [k]: { ...pl, done: [...pl.done, s.to] } }; }
}

/* ── Lektionen ── */
const lStat = (k: string) => S.p.lessons[k] ?? { learn: false, practice: 0, best: 0, stars: 0, passed: false, tries: 0 };
const setLesson = (k: string, c: Partial<Profile['lessons'][string]>) => { S.p = { ...S.p, lessons: { ...S.p.lessons, [k]: { ...lStat(k), ...c } } }; };
export function learnDone(a: AreaId, l: Lesson) { const k = lessonKey(a, l.id); if (lStat(k).learn) return; setLesson(k, { learn: true }); gain(BONUS.learn); save([pOp(), dOp(today())]); emit(); }
export function practiceDone(a: AreaId, l: Lesson, share: number, rs: Res[]) { setLesson(lessonKey(a, l.id), { practice: Math.max(.01, share) }); reschedule(rs); if (lStat(lessonKey(a, l.id)).tries) tick(); save([pOp()]); emit(); }
export interface TestResult { passed: boolean; first: boolean; stars: number; xp: number; pearls: number; best: boolean }
export const starsFor = (share: number, pass: number) => share >= .999 ? 3 : share >= pass + (1 - pass) * .5 ? 2 : share >= pass - 1e-9 ? 1 : 0;
export function testDone(a: AreaId, l: Lesson, share: number, pass: number, rs: Res[], bonus = 0): TestResult {
  const k = lessonKey(a, l.id), o = lStat(k), passed = share >= pass - 1e-9, first = passed && !o.passed, stars = starsFor(share, pass), boss = l.id === 'boss';
  const better = share > o.best; let xp = 0, pearls = 0;
  if (first) { xp += boss ? BONUS.boss : BONUS.firstPass; pearls += boss ? PEARLS.boss : PEARLS.pass; }
  if (passed && share >= .999) xp += BONUS.perfect;
  pearls += Math.max(0, stars - o.stars) * PEARLS.star + (passed ? bonus : 0);
  setLesson(k, { best: Math.max(o.best, share), stars: Math.max(o.stars, stars), passed: o.passed || passed, tries: o.tries + 1, at: today(), learn: o.learn || passed });
  const c = S.p.count; S.p = { ...S.p, count: { ...c, lessons: c.lessons + (first ? 1 : 0), tests: c.tests + (passed ? 1 : 0), perfect: c.perfect + (passed && share >= .999 ? 1 : 0) } };
  if (a === 'fakten' && (l.id === 'voll' || l.id === 'experte' || boss)) S.p = { ...S.p, best: { ...S.p.best, fakten: Math.max(S.p.best.fakten, share) } };
  if (first) { const d = dayOf(today()); S.days.set(today(), { ...d, lessons: d.lessons + 1 }); }
  gain(xp, pearls); reschedule(rs); if (passed) tick();
  if (first) {
    // Die neue Perle wird beim nächsten Blick auf den Pfad aufgefädelt
    S.p = { ...S.p, rec: { ...S.p.rec, [`perle:${a}`]: lessonsOf(a).findIndex(x => x.id === l.id) + 1 } };
    if (boss) S.party.push({ k: 'figur', area: a });
    if (areaProgress(S.p, a) === 1) S.party.push({ k: 'welt', area: a });
  }
  // Überraschung nach etwa jeder vierten bestandenen Lektion
  if (first && !boss && (c.lessons % 4 === 2 || Math.random() < .08)) { const f = rollFind(S.p, Math.random); applyFind(f); S.party.push({ k: 'find', find: f }); }
  trophies(); save([pOp(), dOp(today())]); emit();
  return { passed, first, stars, xp, pearls, best: better };
}
/** Ausgang eines Albtraum-Kampfs: Sterne bleiben, der erste Sieg zählt wie ein Boss */
export function albDone(a: AreaId, share: number, rs: Res[], bonus = 0): TestResult {
  const old = albSterne(S.p, a), stars = starsFor(share, ALB_PASS), passed = stars > 0, first = passed && !old, xp = (first ? BONUS.boss : 0) + (share >= .999 ? BONUS.perfect : 0), pearls = (first ? PEARLS.boss : 0) + Math.max(0, stars - old) * PEARLS.star + (passed ? bonus : 0);
  if (stars > old) S.p = { ...S.p, rec: { ...S.p.rec, [albKey(a)]: stars } };
  gain(xp, pearls); reschedule(rs); if (passed) tick(); trophies(); save([pOp(), dOp(today())]); emit(); return { passed, first, stars, xp, pearls, best: stars > old };
}
/** Ergebnis eines Einstufungsteils: Lücken merken, übersprungene Lektionen als geschafft führen (ein Stern, ohne Belohnung) */
export function orient(block: string, lv: Map<string, Level>, skip: { area: AreaId; l: Lesson }[]) {
  const rec = { ...S.p.rec, [`ort:${block}`]: dayNum(today()) }; lv.forEach((v, k) => { if (v === 'luecke') rec[`luecke:${k}`] = 1; else delete rec[`luecke:${k}`]; });
  S.p = { ...S.p, rec }; skip.forEach(({ area, l }) => setLesson(lessonKey(area, l.id), { learn: true, passed: true, stars: Math.max(1, lStat(lessonKey(area, l.id)).stars), best: Math.max(passOf(l), lStat(lessonKey(area, l.id)).best), at: today() }));
  // Der Plan darf die neuen Lücken gleich berücksichtigen, solange heute noch nichts davon erledigt ist
  if (!S.p.plan?.done.length) S.p = { ...S.p, plan: null };
  trophies(); save([pOp(), dOp(today())]); emit();
}
function applyFind(f: Find) {
  S.p = { ...S.p, count: { ...S.p.count, chests: S.p.count.chests + 1 }, ...(f.kind === 'pearls' ? { pearls: S.p.pearls + f.n, earned: S.p.earned + f.n } : f.kind === 'defi' ? { streak: { ...S.p.streak, defis: Math.min(MAX_DEFIS, S.p.streak.defis + 1) } } : { owned: [...S.p.owned, f.item.id] }) };
}

/* ── Andere Runden ── */
export function roundDone(mode: Mode, rs: Res[], score = 0): { xp: number; pearls: number; record: boolean } {
  let xp = 0, pearls = 0, rec = false; const c = { ...S.p.count }, b = { ...S.p.best };
  if (mode === 'review') { xp = BONUS.review; c.reviews++; }
  if (mode === 'daily' && S.p.dailyDone !== today()) { xp = BONUS.daily; pearls = PEARLS.daily; c.daily++; S.p = { ...S.p, dailyDone: today() }; }
  // Endgegner: score 1 heißt besiegt; die große Belohnung gibt es einmal
  if (mode === 'finale' && score) { xp = BONUS.boss; pearls = S.p.rec['finale:won'] ? 20 : 100; rec = !S.p.rec['finale:won']; S.p = { ...S.p, rec: { ...S.p.rec, 'finale:won': 1 } }; }
  if (mode === 'fallen') { xp = score * 3; const old = S.p.rec['fallen:best'] ?? 0; rec = old > 0 && score > old; if (rec) pearls = 5; S.p = { ...S.p, rec: { ...S.p.rec, 'fallen:best': Math.max(old, score) } }; }
  if (mode === 'abend') xp = BONUS.review;
  if (mode === 'blitz') { c.blitz++; if (score > b.blitz) { rec = b.blitz > 0; b.blitz = score; pearls = 5; } }
  S.p = { ...S.p, count: c, best: b }; gain(xp, pearls); reschedule(rs); tick(); trophies(); save([pOp(), dOp(today())]); emit(); return { xp, pearls, record: rec };
}
/** Kleine Trainer ohne gespeicherte Aufgaben (Kopfrechnen, Merken): zählen für Tagesziel, Serie und Bestwert. */
export function drillDone(key: string, score: number, o: { xp: number; n: number; ok: number; secs: number }): { xp: number; pearls: number; record: boolean } {
  const d = today(), day = dayOf(d), old = S.p.rec[key] ?? 0, better = score > old, record = better && old > 0, pearls = record ? 5 : 0;
  S.days.set(d, { ...day, n: day.n + o.n, ok: day.ok + o.ok, secs: day.secs + o.secs });
  if (better) S.p = { ...S.p, rec: { ...S.p.rec, [key]: score } };
  if (day.n + o.n >= PULSE_MIN && o.n) beat();
  gain(o.xp, pearls); tick(); trophies(); save([pOp(), dOp(d)]); emit(); return { xp: o.xp, pearls, record };
}
/** Ein Tag der Fehlerkur ist geschafft. Nach dem fünften Tag wandert der Vergleich in die Liste. */
export function kurDone(rs: Res[], o: { n: number; ok: number; fell: number }): { xp: number; pearls: number; end: KurEnd | null } {
  const k = S.p.kur; if (!k || !kurOpen(k, today())) return { xp: 0, pearls: 0, end: null };
  const now = kurDay(k, { d: today(), ...o }), end = kurEnd(now), pearls = end ? 40 : 5, xp = 20;
  S.p = { ...S.p, kur: end ? null : now, kuren: end ? [...S.p.kuren, end].slice(-20) : S.p.kuren };
  gain(xp, pearls); reschedule(rs); tick(); trophies(); save([pOp(), dOp(today())]); emit(); return { xp, pearls, end };
}
export const dueReviews = () => [...S.review.values()].filter(r => r.due <= today()).sort((a, b) => Number(!!b.sure) - Number(!!a.sure) || (a.due < b.due ? -1 : a.due > b.due ? 1 : b.wrong - a.wrong));
/** Wie oft Vorlagen zuletzt vorkamen – für Abwechslung */
export function recentTemplates(n = 160): Map<string, number> { const m = new Map<string, number>(); S.attempts.slice(-n).forEach(a => { const t = a.task.split('#')[0]; m.set(t, (m.get(t) ?? 0) + 1); }); return m; }
export function recentTexts(): string[] { const out: string[] = []; for (const a of S.attempts) if (a.area === 'text') { const g = a.task.split('/')[1].replace(/-\d+#.*/, ''); const i = out.indexOf(g); if (i >= 0) out.splice(i, 1); out.push(g); } return out; }
export function recentAreas(): AreaId[] { const out: AreaId[] = []; for (let i = S.attempts.length - 1; i >= 0 && out.length < 4; i--) { const a = S.attempts[i]; if (a.mode !== 'exam' && !out.includes(a.area)) out.push(a.area); } return out; }

/* ── Simulationen ── */
export function startExam(kind: ExamKind, area?: AreaId, paper = false): Exam {
  const e: Exam = { ...buildExam({ kind, area }, today(), Date.now(), newSeed(), recentTemplates(400), recentTexts()), ...(paper ? { paper } : {}) };
  S.exams.push(e); save([{ s: 'exams', v: e }]); emit(); return e;
}
export const examOf = (id: string) => S.exams.find(e => e.id === id);
export const openExam = () => [...S.exams].reverse().find(e => !e.finished);
export const doneExams = () => S.exams.filter(e => e.finished);
export function saveExam(e: Exam) { const i = S.exams.findIndex(x => x.id === e.id); if (i >= 0) S.exams[i] = e; save([{ s: 'exams', v: e }]); }
export function deleteExam(id: string) { S.exams = S.exams.filter(e => e.id !== id); save([{ s: 'exams', del: id }]); emit(); }
export function finishExam(e: Exam): Exam {
  if (e.finished) return e;
  const done: Exam = { ...e, finished: Date.now(), score: scoreExam(e) }, ops: db.Write[] = [], rs: Res[] = []; let xp = 0;
  done.sections.forEach((s, i) => { if (s.kind === 'tasks') s.ids.forEach((id, j) => { const c = done.ans[`${i}:${j}`]; if (c === undefined) return; const t = getTask(id), r = recordOne({ task: t, choice: c, secs: done.time[`${i}:${j}`] ?? t.secs, mode: 'exam' }, ops, true); xp += r.xp; rs.push({ area: t.area, skill: t.skill, ok: r.ok }); }); });
  const real = done.kind !== 'check' && done.kind !== 'single', enough = rs.length >= done.score!.n * .5;
  xp += enough ? { full: 300, vormittag: 140, nachmittag: 140, kompakt: 80, check: 30, single: 40 }[done.kind] : 0;
  S.p = { ...S.p, count: { ...S.p.count, exams: S.p.count.exams + (real && enough ? 1 : 0) }, best: { ...S.p.best, exam: real && enough ? Math.max(S.p.best.exam, done.score!.share) : S.p.best.exam } };
  gain(xp, enough ? { full: 60, vormittag: 30, nachmittag: 30, kompakt: 20, check: 10, single: 10 }[done.kind] : 0); reschedule(rs); tick(); trophies();
  const i = S.exams.findIndex(x => x.id === e.id); if (i >= 0) S.exams[i] = done; else S.exams.push(done);
  save([...ops, { s: 'exams', v: done }, pOp(), dOp(today())]); emit(); return done;
}

/* ── Profil ── */
/** Merkt sich, dass du ein Gefühl an Lotte gesehen hast */
export function gefuehlGesehen(id: string) { if (!S.p.onboarded || S.p.rec[`gef:${id}`]) return; S.p = { ...S.p, rec: { ...S.p.rec, [`gef:${id}`]: 1 } }; save([pOp()]); }
export function patch(c: Partial<Profile>) { S.p = { ...S.p, ...c }; trophies(); save([pOp()]); emit(); }
/** Stern setzen oder entfernen */
/** Aussagen aus „Wahr oder falsch“, Auffrischen und Abendfrage: gewusst zählt hoch, nicht gewusst beginnt von vorn */
export function ausMerken(l: [string, boolean][]) { const aus = { ...S.p.aus }, d = today(); for (const [id, ok] of l) aus[id] = [ok ? Math.min(5, (aus[id]?.[0] ?? 0) + 1) : 0, d]; S.p = { ...S.p, aus }; }
export function merke(id: string) { const s = S.p.stern; patch({ stern: s.includes(id) ? s.filter(x => x !== id) : [id, ...s].slice(0, 300) }); }
export function buy(id: string): boolean {
  const i = itemOf(id), p = S.p;
  if (itemLock(p, i) || p.pearls < i.cost || (i.kind === 'defi' ? p.streak.defis >= MAX_DEFIS : p.owned.includes(id))) return false;
  S.p = i.kind === 'defi' ? { ...p, pearls: p.pearls - i.cost, streak: { ...p.streak, defis: p.streak.defis + 1 } } : { ...p, pearls: p.pearls - i.cost, owned: [...p.owned, id] };
  save([pOp()]); emit(); return true;
}
/** Einrichtung fürs Aquarium kaufen. Ist kein Platz mehr frei, wandert sie ins Lager. */
export function buyDeko(id: string): 'in' | 'lager' | false {
  const d = DEKO_BY.get(id), p = S.p; if (!d || owns(p, id) || dekoLock(p, d) || p.pearls < d.cost) return false;
  const room = slotsFree(p) > 0;
  S.p = { ...p, pearls: p.pearls - d.cost, owned: [...p.owned, `deko:${id}`], tank: { ...p.tank, off: room ? p.tank.off.filter(x => x !== id) : [...new Set([...p.tank.off, id])] } };
  trophies(); save([pOp()]); emit(); return room ? 'in' : 'lager';
}
/** Ein Stück oder einen Gast ins Becken setzen oder herausnehmen */
export function toggleDeko(id: string): boolean {
  const t = S.p.tank, out = t.off.includes(id); if (out && !id.startsWith('boss-') && slotsFree(S.p) <= 0) return false;
  patch({ tank: { ...t, off: out ? t.off.filter(x => x !== id) : [...t.off, id] } }); return true;
}
export function moveDeko(id: string, at: [number, number]) { patch({ tank: { ...S.p.tank, pos: { ...S.p.tank.pos, [id]: at } } }); }
/** Futter gibt es einmal am Tag, sobald der Tagespuls geschafft ist */
export const canFeed = () => S.p.tank.fed !== today() && dayOf(today()).n >= PULSE_MIN;
export function feed(): boolean {
  if (!canFeed()) return false;
  S.p = { ...S.p, tank: { ...S.p.tank, fed: today(), meals: S.p.tank.meals + 1 } }; gain(0, MEAL_PEARLS); trophies(); save([pOp(), dOp(today())]); emit(); return true;
}
export function wear(id: string) { const [k, v] = id.split(':'); if (k === 'theme') { patch({ theme: v }); applySettings(v); } else patch({ avatar: { ...S.p.avatar, [k]: v } }); }
/** Lottes Zuhause: Was schon erlernt ist, steht beim ersten Besuch bereit. Truhen zählen ab der letzten Woche. */
function zuhause() { if (S.p.rec['truhe:ab']) return; const rec: Record<string, number> = { ...S.p.rec, 'truhe:ab': dayNum(addDays(weekStart(today()), -7)) }; for (const s of besitz(S.p)) rec[`hs:${s.id}`] = 1; S.p = { ...S.p, rec }; }
export async function reset() { await chain; await db.clearAll(); S.p = emptyProfile(today()); zuhause(); S.days = new Map(); S.review = new Map(); S.exams = []; S.attempts = []; S.party = []; applySettings('standard'); await db.write([pOp()]); emit(); }
