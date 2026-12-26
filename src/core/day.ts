import { lessonsOf } from '../content';
import { BILDER } from '../content/bilder';
import { diffDays, fromKey } from '../lib/date';
import { bilderDue, bildState } from './bilder';
import { TRAPS, topTraps } from './coach';
import { DAILY } from './game';
import { fading, isPassed, nextActivities, type Activity, type PlanInput } from './engine';
import { KUR_DAYS, kurOpen, kurTask } from './kur';
import type { DayPlan, DayStep, StepKind } from './model';

/** Der Tag hat höchstens drei Schritte: aufwärmen, Neues lernen, festigen. */
export const MAX_STEPS = 3;
const KIND: Partial<Record<Activity['kind'], StepKind>> = { 'exam-resume': 'resume' };
const from = (a: Activity): DayStep => ({ k: KIND[a.kind] ?? a.kind as StepKind, to: a.to, title: a.title, sub: a.sub.replace(/(Lektion) (\d)/, '$1\u00a0$2'), why: a.why, mins: a.mins, ...(a.area ? { area: a.area } : {}) });
const bild = (id: string, due: boolean): DayStep => { const b = BILDER.find(x => x.id === id)!; return { k: 'bild', to: due ? `/play/bild/${id}` : `/bilder/${id}`, title: b.title, sub: 'Merkbild', why: due ? 'Heute fällig, bevor das Bild verblasst.' : b.sub, mins: due ? 5 : 7 }; };
export const FALLEN: DayStep = { k: 'fallen', to: '/play/fallen', title: 'Fallen-Trainer', sub: 'Acht falsche Antworten, achtmal der Grund', why: 'Wer die Falle benennen kann, tappt nicht mehr hinein.', mins: 7 };

export const FRAGE: DayStep = { k: 'frage', to: '/abendfrage', title: 'Abendfrage', sub: 'Was weißt du von heute noch?', why: 'Aus dem Kopf holen festigt mehr als noch einmal lesen.', mins: 2 };
export interface DayInput extends PlanInput { now: number; /** Heute gelernte Themen, zu denen die Abendfrage fragen kann */ heute?: string[] }
/** Tagesplan aus dem Lernstand. Am selben Tag und mit demselben Stand kommt immer dasselbe heraus. */
export function buildDay(i: DayInput): DayStep[] {
  const { p, day } = i, acts = nextActivities(i), get = (k: Activity['kind']) => { const a = acts.find(x => x.kind === k); return a && from(a); };
  const n = Math.max(0, diffDays(p.created, day)), wd = fromKey(day).getDay(), weekend = wd === 0 || wd === 6, out: DayStep[] = [];
  if (!p.count.answers) return [get('lesson') ?? get('exam')!, bild('zellstadt', false)].filter(Boolean);
  // 1. Aufwärmen: was sonst verloren geht
  const resume = get('exam-resume'), due = i.due.length, warm = resume ?? (due >= 3 ? { ...(get('review') ?? { k: 'review' as const, to: '/play/review', title: 'Fehler auffrischen', sub: '', why: '', mins: 3 }), sub: `${Math.min(12, due)} Aufgaben, die du schon einmal falsch hattest` } : get('riff'));
  // 2. Neues: eine Lektion. Eine Simulation kommt am Wochenende oder wenn die letzte lange her ist.
  const since = i.lastExam ? diffDays(i.lastExam, day) : 99, sim = !resume && (weekend || since >= 21 || !get('lesson')) ? get('exam') : undefined, core = sim ?? get('finale') ?? get('lesson') ?? get('exam');
  // 3. Festigen: laufende Kur, fälliges Merkbild, dann abwechselnd
  const pics = bilderDue(p, day), neu = BILDER.find(b => !bildState(p, b.id).best), top = topTraps(p, i.now)[0], last = p.kuren[p.kuren.length - 1];
  const kur = p.kur && kurOpen(p.kur, day) ? { k: 'kur' as const, to: '/kur', title: `Fehlerkur, Tag ${p.kur.days.length + 1} von ${KUR_DAYS}`, sub: TRAPS[p.kur.trap].name, why: kurTask(p.kur.days.length), mins: 8 }
    : !p.kur && top && top.n >= 5 && (!last || diffDays(last.to, day) >= 7 || last.trap !== top.trap) && n % 2 === 0 ? { k: 'kur' as const, to: '/kur', title: 'Fehlerkur beginnen', sub: TRAPS[top.trap].name, why: `Dein häufigster Stolperstein: ${top.n}-mal in drei Wochen. Fünf Tage lang gehen wir ihn an.`, mins: 8 } : undefined;
  const dy = get('daily'), daily = dy && { ...dy, title: DAILY[wd].name, sub: 'Tages-Challenge', why: DAILY[wd].text };
  const turn = [FALLEN, get('repair'), daily, neu && bild(neu.id, false)], end = kur ?? (pics[0] && bild(pics[0].id, true)) ?? [0, 1, 2, 3].map(k => turn[(n + k) % 4]).find(Boolean);
  if (warm) out.push(warm); if (core) out.push(core);
  // Wer sich wenig vorgenommen hat oder heute eine Simulation schreibt, bekommt zwei Schritte
  if (end && !(sim && warm) && (p.goal > 30 || out.length < 2)) out.push(end);
  return out.filter((s, k) => out.findIndex(x => x.to === s.to) === k).slice(0, MAX_STEPS);
}
/** Abends nur Leichtes: eine Runde aus Bekanntem und, wenn eines fällig ist, ein Merkbild */
export function buildEvening(i: DayInput): DayStep[] {
  const pics = bilderDue(i.p, i.day);
  const frage: DayStep[] = i.heute?.length ? [FRAGE] : [];
  return [...frage, { k: 'abend', to: '/play/abend', title: 'Leise Runde', sub: 'Acht leichte Aufgaben ohne Uhr', why: 'Bekanntes noch einmal ansehen, dann ist Schluss für heute.', mins: 6 }, ...(pics[0] ? [bild(pics[0].id, true)] : [])];
}

/** Ein Schritt, den man auf anderem Weg schon erledigt hat, gilt als geschafft. */
export function stepGone(s: DayStep, i: DayInput): boolean {
  if (s.k === 'review') return !i.due.length;
  if (s.k === 'riff') return !fading(i.p, i.day).length;
  if (s.k === 'resume') return i.openExam ? s.to !== `/exam/run/${i.openExam.id}` : true;
  if (s.k === 'kur') return !!i.p.kur && !kurOpen(i.p.kur, i.day);
  if (s.k === 'bild') { const st = bildState(i.p, s.to.split('/').pop()!); return s.to.startsWith('/play') ? st.due !== null && st.due > i.day : st.best > 0; }
  const m = /^\/lesson\/(\w+)\/([\w-]+)$/.exec(s.to); return !!m && (isPassed(i.p, m[1] as never, m[2]) || !lessonsOf(m[1] as never).some(l => l.id === m[2]));
}
export interface PlanView { steps: DayStep[]; ok: boolean[]; /** Nummer des nächsten Schritts, -1 wenn alles geschafft ist */ cur: number; left: number }
export function viewOf(pl: DayPlan, i: DayInput): PlanView {
  const ok = pl.steps.map(s => pl.done.includes(s.to) || stepGone(s, i)), cur = ok.indexOf(false);
  return { steps: pl.steps, ok, cur, left: pl.steps.reduce((m, s, k) => m + (ok[k] ? 0 : s.mins), 0) };
}
/** Eine laufende Simulation geht vor: Sie steht auch dann als Nächstes an, wenn sie erst nach dem Tagesplan begonnen wurde. */
export function withOpen(pl: DayPlan, i: DayInput): DayPlan {
  const a = i.openExam && nextActivities(i).find(x => x.kind === 'exam-resume'); if (!a) return pl; if (pl.steps.some(s => s.to === a.to)) return { ...pl, steps: pl.steps.map(s => (s.to === a.to ? from(a) : s)) };
  const gone = (s: DayStep) => pl.done.includes(s.to) || stepGone(s, i), ok = pl.steps.filter(gone), open = pl.steps.filter(s => !gone(s) && s.k !== 'exam').slice(0, MAX_STEPS - 1);
  return { ...pl, steps: [...ok.slice(0, MAX_STEPS - 1 - open.length), from(a), ...open] };
}
/** Gehört die Seite, auf der gerade etwas fertig wurde, zu einem Schritt? Die Kur läuft auf einer eigenen Seite, Merkbilder zählen auch dann, wenn man vom Ansehen zur Abfrage wechselt. */
export const stepAt = (pl: DayPlan, path: string) => pl.steps.find(s => path === s.to || path.startsWith(`${s.to}/`) || (s.k === 'kur' && path === '/play/kur') || (s.k === 'bild' && path === `/play/bild/${s.to.split('/').pop()}`));
/** Abend heißt: ab 21 Uhr bis 4 Uhr morgens */
export const EVE = 21;
export const isEve = (h: number) => h >= EVE || h < 4;
