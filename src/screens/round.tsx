import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { useCountdown } from '../components/memo';
import { Me, PlayBar, Practice, Quit, type Outcome, type Res } from '../components/player';
import { ResultView } from '../components/result';
import { inline, Rich } from '../components/rich';
import { Kombo } from '../components/feier';
import { DayNext } from '../components/tag';
import { Btn } from '../components/ui';
import { skillName } from '../content';
import { TOPIC } from '../content/natwi/topics';
import { AREA } from '../core/areas';
import { fading, masteryNow } from '../core/engine';
import { DAILY } from '../core/game';
import { skillKey, type Mode } from '../core/model';
import { blitzTasks, dailySteps, eveningSteps, freeSteps, reefSteps, reviewSteps, skillSteps } from '../core/rounds';
import { history, topicSteps } from '../core/topics';
import { getTask, hasTask } from '../core/tasks';
import type { AreaId, Diff, Step } from '../core/types';
import { fromKey } from '../lib/date';
import { mark, ripple } from '../lib/fx';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { dueReviews, hold, record, recentTemplates, roundDone, state, today } from '../state/store';
import { BildQuizScreen } from './bilder';
import { LaborRunde } from './labor';
import { ModellQuizScreen } from './modelle';
import { CalcScreen } from './calc';
import { KurRunScreen } from './kur';
import { Gone } from './lesson';
import { BridgeQuiz, PalaceScreen, SprintScreen } from './merken';
import { FallenScreen } from './fallen';
import { AlbScreen } from './alb';
import { FinaleScreen } from './finale';
import { PlaceScreen, StressScreen, TimeScreen } from './smart';
import { TempoScreen } from './tempo';

interface Spec { steps: Step[]; mode: Mode; title: string; sub: string; timed?: boolean; back: string; again?: boolean; calm?: boolean }
function spec(kind: string, args: string[]): Spec | string {
  const p = state().p, rec = recentTemplates();
  if (kind === 'review') { const s = reviewSteps(dueReviews()); return s.length ? { steps: s, mode: 'review', title: 'Aufgefrischt!', sub: 'Richtig gelöste Aufgaben kommen erst in ein paar Tagen wieder.', back: '/', again: dueReviews().length > s.length } : 'Gerade ist nichts zur Wiederholung fällig. Schau morgen wieder vorbei.'; }
  if (kind === 'wrong') { const all = [...state().review.values()].sort((a, b) => b.wrong - a.wrong || (a.last < b.last ? 1 : -1)), s = reviewSteps(all, 20); return s.length ? { steps: s, mode: 'review', title: 'Fehler aufgearbeitet', sub: `${s.length} von ${all.length} gespeicherten Fehlern`, back: '/training' } : 'Du hast keine offenen Fehler. Stark!'; }
  if (kind === 'stern') { const ids = p.stern.filter(hasTask).slice(0, 20); return ids.length ? { steps: ids.map(id => ({ t: 'task', task: getTask(id) })), mode: 'review', title: 'Gemerktes wiederholt', sub: 'Was sitzt, darf den Stern verlieren.', back: '/merkliste' } : 'Noch hat keine Aufgabe einen Stern.'; }
  if (kind === 'skill') { const [a, s] = args as [AreaId, string]; if (!AREA[a]) return 'Dieses Thema gibt es nicht.'; const st = skillSteps(a, s, masteryNow(p.skills[skillKey(a, s)], today()), rec); return st.length ? { steps: st, mode: 'free', title: skillName(a, s), sub: AREA[a].name, back: '/', again: true } : 'Für dieses Thema gibt es keine Einzelaufgaben.'; }
  if (kind === 'riff') { const f = fading(p, today()), st = reefSteps(f, rec); return st.length ? { steps: st, mode: 'review', title: 'Das Riff leuchtet wieder', sub: 'Aufgefrischte Themen kommen erst nach einer längeren Pause zurück.', back: '/riff', again: f.length > 4 } : 'Gerade verblasst nichts. Dein Riff ist frisch.'; }
  if (kind === 'topic') { const t = TOPIC[args[0]]; return t ? { steps: topicSteps(t, history(state().attempts)), mode: 'free', title: t.title, sub: t.subject, back: '/themen', again: true } : 'Dieses Thema gibt es nicht.'; }
  if (kind === 'daily') { const d = DAILY[fromKey(today()).getDay()]; return { steps: dailySteps(today()), mode: 'daily', title: d.name, sub: p.dailyDone === today() ? 'Die Belohnung gab es heute schon.' : 'Tages-Challenge geschafft!', back: '/' }; }
  if (kind === 'abend') return { steps: eveningSteps(p, today(), dueReviews(), rec), mode: 'abend', title: 'Gut gemacht', sub: 'Mehr braucht dein Kopf heute nicht.', back: '/', calm: true };
  if (kind === 'free') { const [as, d, n, t] = args, areas = (as ?? '').split(',').filter(x => AREA[x as AreaId]) as AreaId[]; if (!areas.length) return 'Wähle zuerst einen Bereich.'; return { steps: freeSteps({ areas, diff: +d as 0 | Diff, n: +n || 10 }, rec), mode: 'free', title: 'Freies Training', sub: areas.length > 1 ? `${areas.length} Bereiche gemischt` : AREA[areas[0]].name, timed: t === '1', back: '/training', again: true }; }
  return 'Diese Runde gibt es nicht.';
}
export function RoundScreen({ kind, args }: { kind: string; args: string[] }) {
  if (kind === 'blitz') return <Blitz />;
  if (kind === 'fallen') return <FallenScreen />;
  if (kind === 'calc') return <CalcScreen kind={args[0]} />;
  if (kind === 'tempo') return <TempoScreen id={args[0]} />;
  if (kind === 'labor') return <LaborRunde id={args[0]} />;
  if (kind === 'modell') return <ModellQuizScreen id={args[0]} />;
  if (kind === 'bild') return <BildQuizScreen id={args[0]} />;
  if (kind === 'alb') return <AlbScreen id={args[0]} />;
  if (kind === 'finale') return <FinaleScreen />;
  if (kind === 'zeit') return <TimeScreen m={args[0]} />;
  if (kind === 'stress') return <StressScreen n={args[0]} />;
  if (kind === 'einstufung') return <PlaceScreen id={args[0]} />;
  if (kind === 'palast') return <PalaceScreen kind={args[0]} />;
  if (kind === 'bruecken') return <BridgeQuiz f={args[0]} />;
  if (kind === 'sprint') return <SprintScreen />;
  if (kind === 'kur') return <KurRunScreen />;
  return <Play kind={kind} args={args} />;
}
function Play({ kind, args }: { kind: string; args: string[] }) {
  const [n, setN] = useState(0), s = useMemo(() => spec(kind, args), [kind, args.join('/'), n]), [out, setOut] = useState<{ o: Outcome; xp: number; pearls: number } | null>(null);
  if (typeof s === 'string') return <Gone text={s} to={kind === 'review' ? '/' : '/training'} />;
  if (!out) return <Practice key={n} steps={s.steps} mode={s.mode} timed={s.timed} calm={s.calm} onExit={() => go(s.back)} onDone={o => { const r = roundDone(s.mode, o.results); setOut({ o, ...r }); play('pass'); scrollTo(0, 0); }} />;
  return <ResultView o={out.o} title={s.title} sub={s.sub} xp={out.o.xp + out.xp} pearls={out.pearls} actions={<><DayNext />{s.again && <Btn full kind="soft" onClick={() => { setOut(null); setN(n + 1); }}>Noch eine Runde</Btn>}{s.calm && <Btn full kind="soft" to="/atmen">Eine Minute durchatmen</Btn>}</>} />;
}

/* ── Blitzrunde: 90 Sekunden, ein Tipp pro Frage, Fehler kosten 3 Sekunden ── */
function Blitz() {
  const [n, setN] = useState(0), [go_, setGo] = useState(false), best = state().p.best.blitz;
  if (!go_) return <div class="intro blitz-i"><button type="button" class="round plain" aria-label="Zurück" onClick={() => go('/training')}><Icon n="x" /></button><Me mood="focus" size={150} /><h1>Blitzrunde</h1><p>90 Sekunden Naturwissenschaften. Ein Tipp genügt, falsche Antworten kosten 3 Sekunden.</p>{best > 0 && <p class="tag gold">Dein Rekord: {best}</p>}<Btn full onClick={() => setGo(true)}>Los</Btn></div>;
  return <BlitzRun key={n} again={() => setN(n + 1)} />;
}
function BlitzRun({ again }: { again: () => void }) {
  const ts = useMemo(() => blitzTasks(), []), [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null), [pen, setPen] = useState(0), [end, setEnd] = useState<{ xp: number; record: boolean } | null>(null), [quit, setQuit] = useState(false), res = useRef<Res[]>([]), t0 = useRef(Date.now()), xp = useRef(0), over = useRef(false);
  useEffect(() => { hold(true); return () => hold(false); }, []);
  const score = res.current.filter(r => r.ok).length, folge = res.current.length - 1 - res.current.map(r => r.ok).lastIndexOf(false);
  const finish = () => { if (over.current) return; over.current = true; const r = roundDone('blitz', res.current, res.current.filter(x => x.ok).length); hold(false); play('pass'); setEnd({ xp: r.xp, record: r.record }); scrollTo(0, 0); };
  const left = useCountdown(90, !end, finish) - pen;
  useEffect(() => { if (left <= 0) finish(); }, [left]);
  if (end) return <ResultView o={{ results: res.current, share: res.current.length ? score / res.current.length : 0, xp: xp.current }} title={`${score} ${score === 1 ? 'Punkt' : 'Punkte'}`} sub={end.record ? 'Neuer Rekord!' : `Dein Rekord: ${state().p.best.blitz}`} record={end.record} xp={xp.current + end.xp} actions={<><Btn full onClick={again}>Noch einmal</Btn><Btn full kind="ghost" to="/training">Zum Training</Btn></>} />;
  const t = ts[i]; if (!t) { setTimeout(finish); return null; }
  const choose = (c: number) => { if (pick !== null) return; const secs = (Date.now() - t0.current) / 1000, r = record({ task: t, choice: c, secs: Math.max(secs, 5), mode: 'blitz' }); xp.current += r.xp; res.current.push({ task: t, choice: c, ok: r.ok, secs, budget: 15, area: t.area, skill: t.skill, diff: t.diff, points: r.ok ? 1 : 0, of: 1 }); play(r.ok ? 'right' : 'wrong'); if (!r.ok) setPen(pen + 3); setPick(c); setTimeout(() => { t0.current = Date.now(); setPick(null); setI(x => x + 1); }, r.ok ? 380 : 1100); };
  return <div class="play blitz"><PlayBar h="Blitzrunde" v={Math.max(0, left / 90)} onQuit={() => setQuit(true)}><Kombo n={folge} /><span class="score" aria-live="polite">{score}</span></PlayBar><main class="play-main" key={i}><div class="q" data-task={t.id}><Rich text={t.stem} cls="stem" />{t.ask && <Rich text={t.ask} cls="ask" />}<div class="opts">{t.options.map((o, k) => <button type="button" key={k} class={`opt ${pick !== null ? (o.ok ? 'ok' : k === pick ? 'no' : 'off') : ''}`} disabled={pick !== null} onClick={e => { mark(e); ripple(e.currentTarget); choose(k); }}><span class="ol">{'ABCDE'[k]}</span><span class="ot">{inline(o.t)}</span></button>)}</div></div></main>{quit && <Quit onStay={() => setQuit(false)} onQuit={() => go('/training')} text="Die Punkte dieser Runde verfallen." />}</div>;
}
