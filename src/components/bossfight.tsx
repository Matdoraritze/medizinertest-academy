import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { armNeed, armOf, ARM_NAMES, blow, BOSSES, reserve, rope, ROW, startFight, verdict, type Fight } from '../core/boss';
import { isMemo } from '../core/rounds';
import { pickTasks } from '../core/tasks';
import type { AreaId, Step, Task } from '../core/types';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { hold, recordMany } from '../state/store';
import { BossArt, type BMood } from './bosses';
import { Icon, Pearl } from './icons';
import { Clock } from './memo';
import { Me, Memo, Quit, type Outcome, type Res } from './player';
import { TaskView } from './task';
import { Btn } from './ui';

type TaskStep = Extract<Step, { t: 'task' }>;
interface Done { choice: number; ok: boolean; secs: number; sure?: boolean }
interface Fx { ok: boolean; note: string; dmg: string; time: number; pearls: number }
const hue = (h: number) => ({ '--h': h }) as Record<string, number>;

/** Kampf gegen den Boss eines Bereichs. Liefert dasselbe Ergebnis wie ein normaler Abschlusstest. */
export function BossRun({ area, h, steps, secs, pass, onDone, onExit }: { area: AreaId; h: number; steps: Step[]; secs: number; pass: number; onDone: (o: Outcome, bonus: number) => void; onExit: () => void }) {
  const B = BOSSES[area], grids = steps.every(s => s.t === 'grid'), pre = useMemo(() => (grids ? [] : steps.slice(0, Math.max(0, steps.findIndex(s => s.t === 'task' && !s.filler)))), []);
  const [tasks, setTasks] = useState<Task[]>(() => steps.filter((s): s is TaskStep => s.t === 'task' && !s.filler).map(s => s.task)), N = grids ? steps.length : tasks.length;
  const gridOf = useMemo(() => steps.reduce((s, x) => s + (x.t === 'grid' ? x.points : 0), 0), []), chooser = area === 'natwi' || area === 'schlauch' || area === 'fakten' || area === 'figuren';
  const [p, setP] = useState(0), [phase, setPhase] = useState<'pre' | 'pick' | 'task' | 'fx' | 'won' | 'lost'>(pre.length || grids ? 'pre' : chooser ? 'pick' : 'task'), [q, setQ] = useState(0), [choice, setChoice] = useState<number | null>(null), [quit, setQuit] = useState(false), [, tick] = useState(0);
  const f = useRef<Fight>(startFight(N, pass)), done = useRef<(Done | undefined)[]>([]), fx = useRef<Fx | null>(null), wait = useRef(0), over = useRef(false), since = useRef(0), extra = useRef(false), xp = useRef(0), grid = useRef<{ pts: number; rs: Res[] }>({ pts: 0, rs: [] });
  const R = reserve(secs, Math.max(1, N)), left = useRef(area === 'quanti' ? R.start : secs), spent = useRef<number[]>([]), gone = useRef(0);
  const gold = useMemo(() => new Set(new Rng(newSeed()).sample(Array.from({ length: N }, (_, i) => i), 3)), []);
  useEffect(() => { hold(true); return () => { hold(false); clearTimeout(wait.current); }; }, []);
  useLayoutEffect(() => { scrollTo(0, 0); since.current = Date.now(); }, [phase, q, p]);

  const finish = (timeout = false) => {
    if (over.current) return; over.current = true; clearTimeout(wait.current);
    if (grids) { const share = grid.current.pts / gridOf; onDone({ results: grid.current.rs, share, xp: xp.current }, 0); return; }
    const list = tasks.map((t, i) => ({ t, i, d: done.current[i] })), hit = list.filter(x => x.d), rec = recordMany(hit.map(x => ({ task: x.t, choice: x.d!.choice, secs: Math.max(1, x.d!.secs), mode: 'test' as const, ...(area === 'mednat' ? { conf: x.d!.sure ? 3 as const : 2 as const } : {}) }))), by = new Map(hit.map((x, k) => [x.i, rec[k]]));
    const rs: Res[] = list.map(({ t, i, d }) => ({ task: t, choice: d?.choice ?? null, ok: !!d?.ok, secs: d?.secs ?? 0, budget: t.secs, area: t.area, skill: t.skill, diff: t.diff, trap: by.get(i)?.trap, points: d?.ok ? 1 : 0, of: 1, conf: area === 'mednat' && d ? (d.sure ? 3 : 2) : undefined }));
    onDone({ results: rs, share: rs.filter(r => r.ok).length / rs.length, xp: rec.reduce((s, r) => s + r.xp, 0), used: gone.current, timeout }, f.current.pearls);
  };
  const running = phase === 'pick' || phase === 'task';
  useEffect(() => {
    if (!running) return; let last = Date.now();
    const id = setInterval(() => { const n = Date.now(), d = (n - last) / 1000; last = n; left.current -= d; gone.current += d; if (phase === 'task') spent.current[q] = (spent.current[q] ?? 0) + d; if (left.current <= 0) { clearInterval(id); left.current = 0; play('fail'); setPhase(verdict(f.current) === 'won' ? 'won' : 'lost'); } else tick(x => x + 1); }, 250);
    return () => clearInterval(id);
  }, [running, phase, q]);

  const open = tasks.map((_, i) => i).filter(i => !done.current[i]);
  const advance = () => { clearTimeout(wait.current); fx.current = null; const v = verdict(f.current), rest = tasks.map((_, i) => i).filter(i => !done.current[i]); if (!extra.current && v !== 'open') { play(v === 'won' ? 'level' : 'fail'); setPhase(v); return; } if (!rest.length) { finish(); return; } setChoice(null); if (chooser) setPhase('pick'); else { setQ(rest[0]); setPhase('task'); } };
  const strike = (sure?: boolean) => {
    if (choice === null || phase !== 'task') return; const t = tasks[q], ok = !!t.options[choice].ok, s = spent.current[q] ?? 1; done.current[q] = { choice, ok, secs: s, sure };
    const arm = armOf(t), mine = tasks.map((x, i) => ({ x, i })).filter(z => armOf(z.x) === arm), armHits = mine.filter(z => done.current[z.i]?.ok).length, row = Math.floor(q / ROW), cells = Array.from({ length: ROW }, (_, k) => row * ROW + k).filter(i => i < N);
    const was = f.current.pearls, r = blow(area, f.current, { ok, secs: s, budget: t.secs, diff: t.diff, sure, arm: area === 'natwi' && ok && armHits === armNeed(mine.length), row: area === 'fakten' && cells.every(i => done.current[i]?.ok), gold: area === 'figuren' && gold.has(q), rival: gone.current / secs });
    f.current = r.f; const time = r.time; left.current = Math.max(1, left.current + time + (area === 'quanti' ? R.step : 0)); fx.current = { ok, note: r.note, dmg: ok ? (extra.current ? 'Zugabe!' : ['Treffer!', 'Sauber!', 'Volltreffer!', 'Stark!'][r.f.hits % 4]) : 'Daneben!', time, pearls: r.f.pearls - was };
    play(ok ? 'right' : 'wrong'); setPhase('fx'); wait.current = window.setTimeout(advance, ok ? 1900 : 2300);
  };
  const swap = () => { const t = tasks[q], n = pickTasks(area, { diffs: [t.diff], avoid: new Set(tasks.map(x => x.tpl)) })[0]; if (!n || !f.current.swaps) return; f.current = { ...f.current, swaps: f.current.swaps - 1 }; setTasks(z => z.map((x, i) => (i === q ? n : x))); spent.current[q] = 0; setChoice(null); play('bubble'); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (quit || e.key !== 'Enter' || (e.target as HTMLElement).closest('.dock,.sheet')) return; if (phase === 'fx') { e.preventDefault(); advance(); } else if (phase === 'task' && choice !== null && area !== 'mednat') { e.preventDefault(); strike(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });

  const F = f.current, hp = grids ? Math.max(0, 1 - grid.current.pts / (gridOf * pass)) : Math.max(0, 1 - F.hits / F.need), lives = Math.max(0, F.lives - F.miss), press = area === 'quanti' ? Math.max(0, Math.min(1, 1 - left.current / (R.start * 1.15))) : 1 - hp;
  const S = { area, f: F, tasks, done: done.current, gold, hp, press, rival: Math.min(1, gone.current / secs) }, top = <div class="playbar bossbar"><button type="button" class="round plain" aria-label="Beenden" onClick={() => setQuit(true)}><Icon n="x" /></button><div class="hp" role="progressbar" aria-label={`Kraft von ${B.name}`} aria-valuenow={Math.round(hp * 100)} aria-valuemin={0} aria-valuemax={100}><b>{B.name}</b><i><em style={{ width: `${hp * 100}%` }} /></i></div>{extra.current ? <span class="tag">Zugabe</span> : !grids && <span class="lives" aria-label={`Noch ${lives} Fehler bis zur Niederlage`}><Icon n="heart" s={19} fill />{lives}</span>}{running && <Clock left={left.current} />}</div>;
  const wrap = (c: ComponentChildren, cls = '') => <div class={`play test bossrun ${cls}`} style={hue(h)}>{top}{c}{quit && <Quit onStay={() => setQuit(false)} onQuit={onExit} text="Ein abgebrochener Kampf wird nicht gewertet." />}</div>;

  if (phase === 'pre') {
    const s = grids ? steps[p] : pre[p], after = () => { if (p + 1 < pre.length) setP(p + 1); else setPhase(chooser ? 'pick' : 'task'); };
    if (grids) return wrap(<main class="play-main"><Memo key={p} s={s} mode="test" onDone={(r, x) => { if (!r) return; grid.current.pts += r.points; grid.current.rs.push(r); xp.current += x; const won = grid.current.pts >= gridOf * pass - 1e-9, last = p + 1 >= steps.length; fx.current = { ok: r.points >= r.of * pass, note: blow('konz', F, { ok: r.points >= r.of * pass, secs: 0, budget: 1, diff: 3 }).note, dmg: `${Math.round(r.points / r.of * 100)} %`, time: 0, pearls: 0 }; play(fx.current.ok ? 'right' : 'wrong'); if (last) { play(won ? 'level' : 'fail'); setPhase(won ? 'won' : 'lost'); } else setPhase('fx'); }} /></main>);
    if (isMemo(s)) return wrap(<main class="play-main"><Memo key={p} s={s} mode="test" onDone={after} /></main>);
    const t = (s as TaskStep).task; return wrap(<><main class="play-main" key={p}><div class="tagline"><span class="tag">{B.name} lenkt dich ab</span></div><TaskView task={t} choice={choice} choose={setChoice} /></main><div class="dock"><Btn full disabled={choice === null} onClick={() => { setChoice(null); after(); }}>Weiter</Btn></div></>);
  }
  if (phase === 'won' || phase === 'lost') {
    const won = phase === 'won', more = won && !grids && open.length > 0 && left.current > 1 && !extra.current;
    return wrap(<main class="play-main scene-m"><Stage {...S} mood={won ? 'beaten' : 'calm'} end={won ? 'won' : 'lost'} /><div class="b-end"><h1>{won ? `${B.name} gibt auf!` : `${B.name} gewinnt`}</h1><p>{won ? B.win : left.current <= 0 ? `Die Zeit ist um. ${B.lose}` : B.lose}</p></div><div class="b-acts">{more && <Btn full onClick={() => { extra.current = true; if (chooser) setPhase('pick'); else { setQ(open[0]); setChoice(null); setPhase('task'); } }}>{open.length === 1 ? 'Letzte Aufgabe' : `Restliche ${open.length} Aufgaben`} für mehr Sterne</Btn>}<Btn full kind={more ? 'ghost' : 'main'} onClick={() => finish(!won && left.current <= 0)}>Zur Auswertung</Btn></div></main>, 'end');
  }
  if (phase === 'fx') { const e = fx.current!; return wrap(<main class="play-main scene-m" onClick={() => (grids ? (setP(p + 1), setPhase('pre')) : advance())}><Stage {...S} mood={e.ok ? 'hit' : 'attack'} /><div class={`b-fx ${e.ok ? 'ok' : 'no'}`} role="status"><h1>{e.dmg}</h1><p>{e.note}</p><div class="b-tags">{e.time !== 0 && <span class="tag">{e.time > 0 ? '+' : '−'}{Math.abs(e.time)} s</span>}{e.pearls > 0 && <span class="tag"><Pearl s={14} /> +{e.pearls}</span>}</div></div><div class="b-acts"><Btn full kind="soft" onClick={() => { }}>Weiter</Btn></div></main>); }
  if (phase === 'pick') return wrap(<main class="play-main scene-m"><Stage {...S} mood="idle" /><Pick {...S} open={open} onPick={i => { /* Schutz vor dem zweiten Tipp eines Doppeltipps */ if (Date.now() - since.current < 260) return; play('bubble'); setQ(i); setChoice(null); setPhase('task'); }} /></main>);
  const t = tasks[q]; if (!t) return null; const pid = (x: Task) => (x.figure?.k === 'passage' ? x.figure.id : ''), known = !!pid(t) && tasks.some((x, i) => i !== q && !!done.current[i] && pid(x) === pid(t));
  return wrap(<><main class="play-main" key={`${q}${t.id}`}><div class="b-mini"><Mech {...S} mini />{area === 'diagramme' && F.swaps > 0 && <button type="button" class="link" onClick={swap}><Icon n="loop" s={17} /> Aufgabe tauschen ({F.swaps})</button>}</div><TaskView task={t} choice={choice} choose={setChoice} start={known ? 'frage' : 'text'} /></main>
    <div class={`dock ${area === 'mednat' && choice !== null ? 'two' : ''}`}>{area === 'mednat' && choice !== null ? <><Btn full kind="soft" onClick={() => strike(false)}>Unsicher</Btn><Btn full onClick={() => strike(true)}>Sicher</Btn></> : <Btn full disabled={choice === null} onClick={() => strike()}>{choice === null ? 'Antwort wählen' : 'Angreifen'}</Btn>}</div></>);
}

interface SP { area: AreaId; f: Fight; tasks: Task[]; done: (Done | undefined)[]; gold: Set<number>; hp: number; press: number; rival: number }
const arms = (tasks: Task[], done: (Done | undefined)[]) => ARM_NAMES.map((name, a) => { const mine = tasks.map((t, i) => ({ t, i })).filter(z => armOf(z.t) === a), hits = mine.filter(z => done[z.i]?.ok).length, need = armNeed(mine.length); return { name, a, n: mine.length, hits, need, open: mine.filter(z => !done[z.i]).map(z => z.i), free: mine.length > 0 && hits >= need }; });
/** Bühne: Boss, Lotte und die Mechanik des Bereichs */
function Stage({ mood, end, ...s }: SP & { mood: BMood; end?: 'won' | 'lost' }) {
  const A = arms(s.tasks, s.done), pn = Math.round((1 - s.hp) * 10);
  return <div class={`stageb ${mood} ${end ?? ''}`}><BossArt area={s.area} mood={mood} name={BOSSES[s.area].name} size={250} t={s.area === 'quanti' ? (end === 'won' ? 0 : s.press) : 1 - s.hp} arms={s.area === 'natwi' ? A.map(x => !x.free) : undefined} patches={Array.from({ length: 10 }, (_, i) => i < pn)} /><div class="b-lotte"><Me mood={end === 'won' || mood === 'hit' ? 'wow' : mood === 'attack' || end === 'lost' ? 'sad' : 'focus'} size={84} /></div>{!end && <Mech {...s} />}</div>;
}
/** Anzeige der Mechanik, klein über der Aufgabe oder groß auf der Bühne */
function Mech({ mini, ...s }: SP & { mini?: boolean }) {
  const { area, f, rival } = s, c = `mech m-${area} ${mini ? 'mm' : ''}`;
  if (area === 'natwi') return mini ? null : <div class={c}>{arms(s.tasks, s.done).filter(x => x.n).map(x => <span key={x.a} class={x.free ? 'free' : ''}>{x.name.slice(0, 6) === 'Mathem' ? 'Mathe' : x.name}<small>{x.free ? 'frei' : `${x.hits}/${x.need}`}</small></span>)}</div>;
  if (area === 'quanti') return <div class={c} role="img" aria-label={`Druck ${Math.round(s.press * 100)} Prozent`}><span>Druck</span><i><em class={s.press > .8 ? 'hot' : s.press > .55 ? 'warm' : ''} style={{ width: `${s.press * 100}%` }} /></i></div>;
  if (area === 'text') return <div class={c} role="img" aria-label={`Kette mit ${f.run} Gliedern`}><span>Kette</span>{Array.from({ length: Math.max(3, f.run + 1) }, (_, i) => <i key={i} class={i < f.run ? 'on' : ''}>{i === 2 && i >= f.run && <Pearl s={13} />}</i>)}</div>;
  if (area === 'diagramme') return <div class={c} role="img" aria-label="Tauziehen"><span>Zacke</span><i><em style={{ left: `${rope(f) * 100}%` }} /></i><span>Du</span></div>;
  if (area === 'arith') return <div class={c} role="img" aria-label={`Du ${f.hits} von ${f.need}, Turbo ${Math.round(rival * 100)} Prozent`}><div><span>Du</span><i><em style={{ width: `${Math.min(1, f.hits / f.need) * 100}%` }} /></i></div><div><span>Turbo</span><i><em class="r" style={{ width: `${rival * 100}%` }} /></i></div></div>;
  if (area === 'muster') return <div class={c} role="img" aria-label={`${f.run % 3} von 3 Treffern in Folge`}><span>In Folge</span>{[0, 1, 2].map(i => <i key={i} class={i < f.run % 3 || (f.run > 0 && f.run % 3 === 0) ? 'on' : ''} />)}</div>;
  return null;
}
/** Auswahl der nächsten Aufgabe */
function Pick({ open, onPick, ...s }: SP & { open: number[]; onPick: (i: number) => void }) {
  if (s.area === 'natwi') return <div class="b-pick"><p>Welchen Arm greifst du an?</p><div class="arms4">{arms(s.tasks, s.done).filter(x => x.n).map(x => <button type="button" key={x.a} disabled={!x.open.length} class={x.free ? 'free' : ''} onClick={() => onPick(x.open[0])}><b>{x.name}</b><small>{!x.open.length ? 'leer' : x.free ? `frei, noch ${x.open.length}` : `${x.open.length} ${x.open.length === 1 ? 'Aufgabe' : 'Aufgaben'}`}</small></button>)}</div></div>;
  if (s.area === 'schlauch') return <div class="b-pick"><p>Welchen Knoten löst du?</p><div class="arms3">{([1, 2, 3] as const).map(d => { const o = open.filter(i => s.tasks[i].diff === d); return <button type="button" key={d} disabled={!o.length} onClick={() => onPick(o[0])}><b>{['Locker', 'Mittel', 'Fest'][d - 1]}</b><small>{o.length ? `noch ${o.length}` : 'gelöst'}</small></button>; })}</div></div>;
  const fog = s.area === 'fakten';
  return <div class="b-pick"><p>{fog ? 'Welches Feld räumst du frei?' : 'Welche Muschel öffnest du?'}</p><div class={`cells ${fog ? 'fog' : 'shells'}`}>{s.tasks.map((_, i) => { const d = s.done[i]; return <button type="button" key={i} disabled={!!d} class={d ? (d.ok ? (s.gold.has(i) && !fog ? 'ok gold' : 'ok') : 'no') : ''} aria-label={`Feld ${i + 1}${d ? (d.ok ? ', richtig' : ', falsch') : ''}`} onClick={() => onPick(i)}>{d ? <Icon n={d.ok ? 'check' : 'x'} s={20} w={3} /> : i + 1}</button>; })}</div></div>;
}
