import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { confLine, feedbackLine, TRAPS } from '../core/coach';
import type { Conf, Mode } from '../core/model';
import { isMemo } from '../core/rounds';
import { stepsOf } from '../core/steps';
import { getTask, templates } from '../core/tasks';
import type { AreaId, Step, Task, Trap } from '../core/types';
import { newSeed } from '../lib/rng';
import { fly, ripple } from '../lib/fx';
import { play } from '../lib/sound';
import { useSwipe } from '../lib/swipe';
import { feierStufe, reduced, settings } from '../state/settings';
import { hold, record, recordGrid, recordMany, state } from '../state/store';
import { lotteStep } from '../core/grow';
import { Rescue } from './breath';
import { kindOf } from './coral';
import { Comeback, Delfin, Kombo, Welle, welle } from './feier';
import { Icon } from './icons';
import { Lotte } from './lotte';
import { Clock, Figures, GridBoard, Persons, useCountdown } from './memo';
import { inline } from './rich';
import { Stern } from './stern';
import { Takt, useTakt } from './takt';
import { Solution, TaskView } from './task';
import { Bar, Btn, Sheet } from './ui';
import { Zeitlupe } from './zeitlupe';

export interface Res { task?: Task; choice: number | null; ok: boolean; secs: number; budget: number; area: AreaId; skill: string; diff: number; trap?: Trap; /** war früher falsch, sitzt jetzt */ back?: boolean; points: number; of: number; conf?: Conf }
export interface Outcome { results: Res[]; share: number; xp: number; used?: number; timeout?: boolean }
const sum = (rs: Res[]) => { const of = rs.reduce((s, r) => s + r.of, 0); return of ? rs.reduce((s, r) => s + r.points, 0) / of : 0; };
export const Me = ({ mood, size = 64, fight, kurz }: { kurz?: number; mood: Parameters<typeof Lotte>[0]['mood']; size?: number; /** Im Kampf ist Lotte mindestens geschlüpft */ fight?: boolean }) => { const p = state().p, a = p.avatar; return <Lotte mood={mood} size={size} morph={a.morph} item={a.item} step={fight ? Math.max(1, lotteStep(p)) : undefined} kurz={kurz} />; };

const hued = (h?: number) => (h === undefined ? undefined : { '--h': h } as Record<string, number>);
/** Holt eine Erklärung ins Bild, wenn sie unter der Leiste am unteren Rand verschwände */
export function useZeigen(da: boolean, was = '.bild-a') {
  useEffect(() => { if (!da) return; const e = document.querySelector(was), d = document.querySelector('.dock'); if (!e || !d) return; const zu = e.getBoundingClientRect().bottom + 12 - d.getBoundingClientRect().top; if (zu > 0) scrollBy({ top: zu, behavior: reduced() ? 'auto' : 'smooth' }); }, [da]);
}
export function Quit({ onStay, onQuit, text }: { onStay: () => void; onQuit: () => void; text: string }) {
  return <Sheet label="Beenden?" onClose={onStay}><div class="center"><Me mood="sad" size={110} /><h2>Schon aufhören?</h2><p class="mut">{text}</p></div><div class="stack"><Btn full onClick={onStay}>Weitermachen</Btn><Btn full kind="ghost" onClick={onQuit}>Beenden</Btn></div></Sheet>;
}
/** h: Überschrift für Vorleseprogramme, wenn die Seite selbst keine zeigt */
export function PlayBar({ v, onQuit, children, tag, h }: { h?: string; v: number; onQuit: () => void; children?: ComponentChildren; tag?: ComponentChildren }) {
  return <div class="playbar">{h && <h1 class="sr">{h}</h1>}<button type="button" class="round plain" aria-label="Beenden" onClick={onQuit}><Icon n="x" /></button><Bar v={v} />{tag}{children}</div>;
}
/** Zeit, die wirklich auf der Seite verbracht wurde */
export function useStopwatch(key: unknown) {
  const t = useRef({ acc: 0, on: Date.now() });
  useMemo(() => { t.current = { acc: 0, on: Date.now() }; }, [key]);
  useEffect(() => { const f = () => { if (document.hidden) { t.current.acc += Date.now() - t.current.on; } else t.current.on = Date.now(); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  return () => Math.max(.3, (t.current.acc + (document.hidden ? 0 : Date.now() - t.current.on)) / 1000);
}

const SURE: [Conf, string, string][] = [[1, 'Geraten', 'dice'], [2, 'Unsicher', 'wave'], [3, 'Sicher', 'check']];
/** Übungsphase: sofortige Rückmeldung, falsche Aufgaben kommen am Ende noch einmal. */
export function Practice({ steps: init, mode, onDone, onExit, timed, hue, calm, budget = 0 }: { /** Ohne Sicherheitsfrage und ohne Wiederholung am Ende */ calm?: boolean; /** Gesamtzeit in Sekunden: Die Runde endet nach der Aufgabe, bei der sie abläuft */ budget?: number; hue?: number; steps: Step[]; mode: Mode; onDone: (o: Outcome) => void; onExit: () => void; timed?: boolean }) {
  const [steps, setSteps] = useState(init), [i, setI] = useState(0), [choice, setChoice] = useState<number | null>(null), [fb, setFb] = useState<{ ok: boolean; xp: number; trap?: Trap; line: string; sub?: string; run: number; delfin?: boolean; lupe?: boolean; /** Zeitlupe ist vorbei: keine Welle hinterher */ still?: boolean; back?: boolean } | null>(null), [tip, setTip] = useState(false), [quit, setQuit] = useState(false);
  const res = useRef<Res[]>([]), xp = useRef(0), run = useRef(0), sprung = useRef(-9), secs = useStopwatch(i), s = steps[i], sheet = useRef<HTMLDivElement>(null), ask = !calm && settings().sure && s.t === 'task' && !s.filler;
  useEffect(() => { hold(true); return () => hold(false); }, []);
  useEffect(() => { scrollTo(0, 0); }, [i]);
  const all = useCountdown(budget || 1, budget > 0, () => { }), tight = (k: number) => { const n = steps[k]; return budget > 0 && all < (n?.t === 'task' ? Math.min(25, n.task.secs * .3) : 1); }, last = i + 1 >= steps.length || tight(i + 1);
  const next = () => { setFb(null); setChoice(null); setTip(false); if (last) onDone({ results: res.current, share: sum(res.current), xp: xp.current }); else setI(i + 1); };
  const check = (feel?: Conf, late = false) => {
    if (s.t !== 'task' || fb) return; const c = choice; if (c === null && !late) return;
    const t = s.task, used = secs(), conf = feel && !late && c !== null ? (tip ? Math.min(2, feel) as Conf : feel) : undefined, frueher = !!s.again || !!state().review.get(t.id)?.wrong, r = record({ task: t, choice: c ?? -1, secs: used, mode, conf });
    run.current = r.ok ? run.current + 1 : 0; xp.current += r.xp; play(r.ok ? 'right' : 'wrong', run.current);
    if (!s.filler && !s.again) res.current.push({ task: t, choice: c, ok: r.ok, secs: used, budget: t.secs, area: t.area, skill: t.skill, diff: t.diff, trap: r.trap, back: r.ok && frueher && conf !== 1, points: r.ok ? 1 : 0, of: 1, conf });
    const f = conf && confLine(r.ok, conf, !['fakten', 'figuren'].includes(t.area));
    // Schnell und richtig: höchstens bei jeder dritten Aufgabe, und nicht zusammen mit der Welle
    const delfin = r.ok && !calm && !late && !tip && conf !== 1 && used <= Math.max(3, t.secs * .35) && !welle(run.current) && i - sprung.current >= 3; if (delfin) sprung.current = i;
    // Letzte Antwort einer Runde ganz ohne Fehler: kurz steht die Zeit still
    const lupe = r.ok && last && !calm && !late && !s.filler && !s.again && feierStufe() >= 2 && res.current.length >= 5 && res.current.every(x => x.ok);
    setFb({ ok: r.ok, xp: r.xp, trap: r.trap, run: run.current, delfin: delfin && !lupe, lupe, back: r.ok && frueher && conf !== 1, line: late ? 'Die Zeit ist um.' : f?.line ?? feedbackLine(r.ok, r.trap, run.current, used > t.secs * 1.3, t.seed), sub: f?.sub });
    if (!r.ok && !calm && !s.again && !s.filler && !['fakten', 'figuren', 'text'].includes(t.area) && (budget || steps.length < 26)) {
      const dyn = templates(t.area).find(x => x.id === t.tpl)?.dynamic;
      const re: Step = { t: 'task', task: dyn ? getTask(`${t.tpl}#${newSeed()}`) : t, again: true };
      setSteps(z => (budget ? [...z.slice(0, i + 4), re, ...z.slice(i + 4)] : [...z, re]));
    }
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (quit || s.t !== 'task') return; const f = ask && !fb && choice !== null && !e.metaKey && !e.ctrlKey && !e.altKey ? 'gus'.indexOf(e.key.toLowerCase()) : -1; if (f >= 0) { e.preventDefault(); check(f + 1 as Conf); return; } if (e.key !== 'Enter') return; const el = e.target as HTMLElement; if (el.closest('.dock,.fb,.sheet,.tipb')) return; e.preventDefault(); if (fb) next(); else check(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });
  useEffect(() => { if (!fb || fb.still) return; sheet.current?.focus({ preventScroll: true }); if (fb.ok) { ripple(document.querySelector('.opt.ok'), 'good'); fly(document.querySelector('.opt.ok .ol'), document.querySelector('.playbar .bar'), { ms: 820 }); } }, [fb]);
  const left = useCountdown(s.t === 'task' ? s.task.secs : 1, !!timed && s.t === 'task' && !fb, () => check(undefined, true), i);
  const spaet = useTakt(`${i}`, s.t === 'task' ? s.task.secs : 999, s.t === 'task' && !s.filler && !timed && !calm && !fb);
  const solve = s.t === 'task' && !timed && !s.filler ? stepsOf(s.task) : null;
  const schwer = s.t === 'task' && s.task.diff >= 3 && !calm && !timed && !budget && !s.filler && !s.again;
  const tag = s.t === 'task' && (s.again ? <span class="tag">Noch einmal</span> : s.back ? <span class="tag">Rückblick</span> : s.filler ? <span class="tag">Ablenkung</span> : null);
  return (
    <div class={`play ${fb ? 'has-fb' : ''}`} style={hued(hue)}>
      <PlayBar h="Üben" v={budget ? 1 - all / budget : (i + (fb ? 1 : 0)) / steps.length} onQuit={() => setQuit(true)}>{!calm && <Kombo n={run.current} />}{budget > 0 ? <Clock left={all} /> : timed && s.t === 'task' && !fb && <Clock left={left} />}</PlayBar>
      <main class="play-main" key={i}>
        {(tag || schwer) && <div class={`tagline ${schwer ? 'schwer' : ''}`}>{schwer && <><Me mood={fb ? (fb.ok ? 'stolz' : 'troestend') : 'nervoes'} size={58} kurz={3} /><span>Schwere Aufgabe. Nimm dir Zeit.</span></>}{tag}</div>}<Takt da={spaet && !fb} text="Im Test würdest du jetzt markieren und weitergehen." />
        {s.t === 'task' ? <><TaskView task={s.task} choice={choice} choose={setChoice} solved={!!fb} />{solve && !fb && (tip ? <div class="tipbox"><b>{solve.steps[0].label && !solve.steps[0].text.startsWith(solve.steps[0].label) ? `${solve.steps[0].label}: ` : ''}</b>{inline(solve.steps[0].text)}<small>Jetzt du: Wie geht es weiter?</small></div> : <button type="button" class="tipb" onClick={() => { play('bubble'); setTip(true); }}><Icon n="bulb" s={20} /> Ersten Schritt zeigen</button>)}</> : <Memo s={s} onDone={(r, x) => { if (r) { res.current.push(r); xp.current += x; } next(); }} mode={mode} />}
      </main>
      {s.t === 'task' && !fb && (ask ? <div class={`dock sure ${choice === null ? 'wait' : ''}`}>{choice === null ? <Btn full disabled>Antwort wählen</Btn> : <div class="surew" role="group" aria-label="Antwort prüfen: Wie sicher bist du?"><small>Wie sicher bist du?</small><div>{SURE.map(([c, l, n]) => <button type="button" key={c} class={`btn sb s${c}`} onClick={() => check(c)}><Icon n={n} s={20} w={2.4} />{l}</button>)}</div></div>}</div> : <div class="dock"><Btn full disabled={choice === null} onClick={() => check()}>Prüfen</Btn></div>)}
      {fb && s.t === 'task' && <div class={`fb ${fb.ok ? 'ok' : 'no'}`} role="status" tabIndex={-1} ref={sheet}>
        <div class="fb-in"><div class="fb-h"><span class="fb-ic"><Icon n={fb.ok ? 'check' : 'x'} s={22} w={3} /></span><h2>{fb.line}</h2>{fb.xp > 0 && <span class="xp">+{fb.xp} XP</span>}<Stern id={s.task.id} /></div>{fb.sub && <p class="fb-sub">{fb.sub}</p>}
          {fb.back && <Comeback area={s.task.area} kind={kindOf(s.task.skill)} />}
          <Solution task={s.task} choice={choice} />
          {fb.trap && <div class="trap"><Me mood="skeptisch" size={54} /><p><b>{TRAPS[fb.trap].name}.</b> {inline(TRAPS[fb.trap].fix)}</p></div>}
        </div><div class="fb-b"><Btn full kind="white" onClick={next}>{last ? 'Zum Ergebnis' : 'Weiter'}</Btn></div></div>}
      {fb?.lupe && <Zeitlupe von=".opt.ok" onEnde={() => setFb(f => f && { ...f, lupe: false, still: true })} />}{fb?.ok && !calm && !fb.lupe && !fb.still && <Welle key={`w${i}`} n={fb.run} />}{fb?.delfin && <Delfin key={`d${i}`} />}
      {quit && <Quit onStay={() => setQuit(false)} onQuit={onExit} text="Deine Antworten zählen trotzdem. Die Runde beginnt beim nächsten Mal neu." />}
    </div>
  );
}
export function Memo({ s, onDone, mode }: { s: Step; onDone: (r: Res | null, xp: number) => void; mode: Mode }) {
  if (s.t === 'persons') return <Persons seed={s.seed} n={s.n} secs={s.secs} onDone={() => onDone(null, 0)} />;
  if (s.t === 'figures') return <Figures seed={s.seed} n={s.n} secs={s.secs} onDone={() => onDone(null, 0)} />;
  if (s.t === 'grid') return <GridBoard key={s.seed} seed={s.seed} rule={s.rule} diff={s.diff} secs={s.secs} onDone={(g, used) => { const xp = recordGrid(s.rule, s.diff, g.score, used, s.secs, s.seed, mode); onDone({ choice: null, ok: g.score >= .75, secs: used, budget: s.secs, area: 'konz', skill: s.rule, diff: s.diff, points: g.score * s.points, of: s.points }, xp); }} />;
  return null;
}

/** Blättern durch zusammenhängende Aufgaben: Überspringen, Markieren, Zurückgehen */
export function Pager({ spaet, tasks, cur, setCur, ans, choose, mark, toggle, end, endLabel }: { /** Diese Aufgabe dauert schon zu lange */ spaet?: boolean; tasks: Task[]; cur: number; setCur: (i: number) => void; ans: (number | undefined)[]; choose?: (i: number) => void; mark: boolean[]; toggle: () => void; end: () => void; endLabel: string }) {
  const [grid, setGrid] = useState(false), strip = useRef<HTMLDivElement>(null), t = tasks[cur], was = useRef(cur), dir = cur > was.current ? 'fwd' : cur < was.current ? 'bwd' : '';
  const swipe = useSwipe({ left: cur < tasks.length - 1 ? () => setCur(cur + 1) : undefined, right: cur ? () => setCur(cur - 1) : undefined });
  useEffect(() => { was.current = cur; }, [cur]);
  useEffect(() => { const e = strip.current?.children[cur] as HTMLElement | undefined; if (e && strip.current) strip.current.scrollTo({ left: e.offsetLeft - strip.current.clientWidth / 2 + 20, behavior: 'smooth' }); scrollTo(0, 0); }, [cur]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (/INPUT|SELECT/.test((e.target as HTMLElement).tagName)) return; if (e.key === 'ArrowRight' && cur < tasks.length - 1) setCur(cur + 1); if (e.key === 'ArrowLeft' && cur) setCur(cur - 1); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });
  const cls = (i: number) => `${ans[i] !== undefined ? 'a' : ''} ${mark[i] ? 'm' : ''} ${i === cur ? 'c' : ''}`;
  return <>
    <div class="strip-w"><div class="strip" ref={strip}>{tasks.map((x, i) => <button type="button" key={x.id} class={cls(i)} aria-label={`Aufgabe ${i + 1}${ans[i] !== undefined ? ', beantwortet' : ''}${mark[i] ? ', markiert' : ''}`} aria-current={i === cur ? 'step' : undefined} onClick={() => setCur(i)}>{i + 1}</button>)}</div>{tasks.length > 8 && <button type="button" class="round plain" aria-label="Übersicht" onClick={() => setGrid(true)}><Icon n="grid" s={20} /></button>}</div>
    <main class={`play-main ${dir}`} key={t.id} ref={swipe}><Takt da={!!spaet} text={mark[cur] ? 'Schon markiert. Geh weiter und komm später zurück.' : 'Das dauert lange. Markieren und weiter?'} /><TaskView task={t} choice={ans[cur] ?? null} choose={choose} /></main>
    <div class="dock pager"><button type="button" class="round" aria-label="Vorige Aufgabe" disabled={!cur} onClick={() => setCur(cur - 1)}><Icon n="left" /></button><button type="button" class={`round ${mark[cur] ? 'on' : spaet ? 'ruf' : ''}`} aria-pressed={mark[cur]} aria-label="Zum späteren Ansehen markieren" onClick={toggle}><Icon n="bookmark" s={20} fill={mark[cur]} /></button>{cur < tasks.length - 1 ? <Btn full onClick={() => setCur(cur + 1)}>{ans[cur] === undefined && choose ? 'Überspringen' : 'Weiter'}</Btn> : <Btn full onClick={end}>{endLabel}</Btn>}</div>
    {grid && <Sheet label="Aufgabenübersicht" onClose={() => setGrid(false)}><h2>Übersicht</h2><div class="ov">{tasks.map((x, i) => <button type="button" key={x.id} class={cls(i)} onClick={() => { setCur(i); setGrid(false); }}>{i + 1}</button>)}</div><p class="mut ov-l"><i class="a" /> beantwortet <i class="m" /> markiert <i /> offen</p><Btn full kind="soft" onClick={() => { setGrid(false); end(); }}>{endLabel}</Btn></Sheet>}
  </>;
}

/** Abschlusstest: Zeitlimit, keine Hilfe, keine Rückmeldung bis zur Auswertung */
export function TestRun({ steps, secs, onDone, onExit, hue, mode = 'test', name = 'Abschlusstest', calm }: { mode?: Mode; name?: string; /** Knopf „Kurz durchatmen“: hält die Uhr an */ calm?: boolean; hue?: number; steps: Step[]; secs: number; onDone: (o: Outcome) => void; onExit: () => void }) {
  // Abschnitte: Merkphase oder zusammenhängender Aufgabenblock
  const parts = useMemo(() => { const out: Step[][] = []; steps.forEach(s => { const l = out[out.length - 1]; if (!isMemo(s) && l && !isMemo(l[0]) && !!(l[0].t === 'task' && l[0].filler) === !!(s.t === 'task' && s.filler)) l.push(s); else out.push([s]); }); return out; }, [steps]);
  const [part, setPart] = useState(0), [cur, setCur] = useState(0), [ans, setAns] = useState<Record<string, number>>({}), [mark, setMark] = useState<Record<string, boolean>>({}), [quit, setQuit] = useState(false), [ask, setAsk] = useState(false);
  const time = useRef<Record<string, number>>({}), grids = useRef<Res[]>([]), xp = useRef(0), left = useRef(secs), over = useRef(false), [, tick] = useState(0), [air, setAir] = useState(false);
  const p = parts[part], memo = isMemo(p[0]), tasks = memo ? [] : p.map(s => (s as Extract<Step, { t: 'task' }>).task), key = `${part}:${cur}`;
  useEffect(() => { hold(true); return () => hold(false); }, []);
  const finish = (timeout = false) => {
    if (over.current) return; over.current = true;
    const list: { task: Task; k: string; filler?: boolean }[] = parts.flatMap((q, a) => (isMemo(q[0]) ? [] : q.map((s, b) => ({ task: (s as Extract<Step, { t: 'task' }>).task, k: `${a}:${b}`, filler: (s as Extract<Step, { t: 'task' }>).filler }))));
    const done = list.filter(l => ans[l.k] !== undefined), rec = recordMany(done.map(l => ({ task: l.task, choice: ans[l.k], secs: time.current[l.k] ?? l.task.secs, mode }))), by = new Map(done.map((l, i) => [l.k, rec[i]]));
    const rs: Res[] = list.filter(l => !l.filler).map(l => { const r = by.get(l.k), t = l.task; return { task: t, choice: ans[l.k] ?? null, ok: !!r?.ok, secs: time.current[l.k] ?? 0, budget: t.secs, area: t.area, skill: t.skill, diff: t.diff, trap: r?.trap, points: r?.ok ? 1 : 0, of: 1 }; });
    const all = [...grids.current, ...rs]; onDone({ results: all, share: sum(all), xp: xp.current + rec.reduce((s, r) => s + r.xp, 0), used: secs - left.current, timeout });
  };
  useEffect(() => {
    if (memo || air) return; let last = Date.now();
    const id = setInterval(() => { const n = Date.now(), d = (n - last) / 1000; last = n; left.current -= d; time.current[key] = (time.current[key] ?? 0) + d; if (left.current <= 0) { clearInterval(id); play('fail'); finish(true); } else tick(x => x + 1); }, 250);
    return () => clearInterval(id);
  }, [key, memo, ans, air]);
  const nextPart = () => { if (part + 1 >= parts.length) finish(); else { setPart(part + 1); setCur(0); setAsk(false); scrollTo(0, 0); } };
  const open = tasks.filter((_, i) => ans[`${part}:${i}`] === undefined).length, lastPart = part + 1 >= parts.length, total = steps.length, done = Object.keys(ans).length + parts.slice(0, part).filter(q => isMemo(q[0])).length;
  return (
    <div class="play test" style={hued(hue)}>
      <PlayBar h={name} v={done / total} onQuit={() => setQuit(true)}>{!memo && settings().timer && <Clock left={left.current} />}{!memo && !settings().timer && left.current < 60 && <Clock left={left.current} />}{calm && <button type="button" class="round" aria-label="Blackout? Kurz durchatmen, die Uhr steht" onClick={() => { play('tap'); setAir(true); }}><Icon n="wind" s={22} /></button>}</PlayBar>
      {memo ? <main class="play-main"><Memo key={part} s={p[0]} mode="test" onDone={(r, x) => { if (r) { grids.current.push(r); xp.current += x; } nextPart(); }} /></main>
        : <Pager tasks={tasks} cur={cur} setCur={setCur} ans={tasks.map((_, i) => ans[`${part}:${i}`])} choose={i => setAns(a => ({ ...a, [key]: i }))} mark={tasks.map((_, i) => !!mark[`${part}:${i}`])} toggle={() => setMark(m => ({ ...m, [key]: !m[key] }))} end={() => (open ? setAsk(true) : nextPart())} endLabel={lastPart ? 'Test abgeben' : 'Weiter'} />}
      {ask && <Sheet label="Abgeben?" onClose={() => setAsk(false)}><h2>{open === 1 ? 'Eine Aufgabe ist noch offen' : `${open} Aufgaben sind noch offen`}</h2><p class="mut">Falsche Antworten kosten keine Punkte. Raten lohnt sich also immer.</p><div class="stack"><Btn full onClick={() => { setAsk(false); setCur(tasks.findIndex((_, i) => ans[`${part}:${i}`] === undefined)); }}>Zur offenen Aufgabe</Btn><Btn full kind="ghost" onClick={nextPart}>{lastPart ? 'Trotzdem abgeben' : 'Trotzdem weiter'}</Btn></div></Sheet>}
      {air && <Rescue onDone={() => setAir(false)} />}
      {quit && <Quit onStay={() => setQuit(false)} onQuit={onExit} text="Ein abgebrochener Test wird nicht gewertet." />}
    </div>
  );
}
