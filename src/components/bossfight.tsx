import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ABWEHR, ALB, angriff, HIEB, schleierOffen } from '../core/alb';
import { armNeed, armOf, ARM_NAMES, blow, BOSSES, reserve, rope, ROW, startFight, verdict, type Fight } from '../core/boss';
import { isMemo } from '../core/rounds';
import { pickTasks } from '../core/tasks';
import type { AreaId, Step, Task } from '../core/types';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { hold, recordMany } from '../state/store';
import { Arena, Attack, Impact, Lines, Peep } from './arena';
import { ANGRIFFE, DAUER, type Szenenakt } from '../core/regie';
import { bossDa, useBoss } from './boss3d';
import { BossArt, type BMood } from './bosses';
import { kann3d } from './buehne';
import { Icon, Pearl } from './icons';
import { Kino } from './kino';
import { Clock } from './memo';
import { Me, Memo, Quit, type Outcome, type Res } from './player';
import { TaskView } from './task';
import { Btn, Bubbles } from './ui';

type TaskStep = Extract<Step, { t: 'task' }>;
interface Done { choice: number; ok: boolean; secs: number; sure?: boolean }
interface Fx { ok: boolean; note: string; dmg: string; time: number; pearls: number; last?: boolean; run?: number; /** eigener Text statt des Namens des Angriffs */ eigen?: boolean }
type Ph = 'in' | 'pre' | 'pick' | 'task' | 'fx' | 'rage' | 'won' | 'lost';
/** Angriffe, bei denen das Glas reißt */
const GLAS = new Set<AreaId>(['mednat', 'quanti', 'diagramme', 'arith', 'figuren']);
const hue = (h: number) => ({ '--h': h }) as Record<string, number>;

/** Kampf gegen den Boss eines Bereichs. Liefert dasselbe Ergebnis wie ein normaler Abschlusstest. */
export function BossRun({ area, h, steps, secs, pass, alb, onDone, onExit }: { /** Albtraum: neue Angriffe, dunklere Gestalt */ alb?: boolean; area: AreaId; h: number; steps: Step[]; secs: number; pass: number; onDone: (o: Outcome, bonus: number) => void; onExit: () => void }) {
  const B = BOSSES[area], grids = steps.every(s => s.t === 'grid'), pre = useMemo(() => (grids ? [] : steps.slice(0, Math.max(0, steps.findIndex(s => s.t === 'task' && !s.filler)))), []);
  const [tasks, setTasks] = useState<Task[]>(() => steps.filter((s): s is TaskStep => s.t === 'task' && !s.filler).map(s => s.task)), N = grids ? steps.length : tasks.length;
  const gridOf = useMemo(() => steps.reduce((s, x) => s + (x.t === 'grid' ? x.points : 0), 0), []), chooser = area === 'natwi' || (area === 'schlauch' && !alb) || area === 'fakten' || area === 'figuren';
  const first: Ph = pre.length || grids ? 'pre' : chooser ? 'pick' : 'task', quick = reduced();
  const [p, setP] = useState(0), [phase, setPhase] = useState<Ph>(quick ? first : 'in'), [mad, setMad] = useState(false), [q, setQ] = useState(0), [choice, setChoice] = useState<number | null>(null), [quit, setQuit] = useState(false), [, tick] = useState(0);
  const f = useRef<Fight>(startFight(N, pass)), done = useRef<(Done | undefined)[]>([]), fx = useRef<Fx | null>(null), wait = useRef(0), over = useRef(false), since = useRef(0), extra = useRef(false), xp = useRef(0), grid = useRef<{ pts: number; rs: Res[] }>({ pts: 0, rs: [] });
  const R = reserve(secs, Math.max(1, N)), left = useRef(area === 'quanti' ? R.start : secs), spent = useRef<number[]>([]), gone = useRef(0);
  // Im Raum läuft der Kampf als Film über den ganzen Schirm, sonst auf der gezeichneten Bühne. Gewechselt wird nur zwischen zwei Szenen.
  useBoss(area); const film = useMemo(() => !quick && kann3d() && bossDa(area), [phase]), szene = useRef(0), merk = useRef<Ph | null>(null); if (merk.current !== phase) { merk.current = phase; szene.current++; }
  const gold = useMemo(() => new Set(new Rng(newSeed()).sample(Array.from({ length: N }, (_, i) => i), 3)), []);
  useEffect(() => { hold(true); return () => { hold(false); clearTimeout(wait.current); }; }, []);
  // Auftritt: erst die Augen im Dunkeln, dann das Brüllen
  useEffect(() => { if (phase !== 'in') return; play('dark'); const a = setTimeout(() => play(film ? 'kroar' : 'roar'), 1150), b = setTimeout(() => setPhase(first), film ? DAUER.in * 1000 : 4600); return () => { clearTimeout(a); clearTimeout(b); }; }, [phase]);
  useLayoutEffect(() => { scrollTo(0, 0); since.current = Date.now(); }, [phase, q, p]);

  const finish = (timeout = false) => {
    if (over.current) return; over.current = true; clearTimeout(wait.current);
    if (grids) { const share = grid.current.pts / gridOf; onDone({ results: grid.current.rs, share, xp: xp.current }, 0); return; }
    const list = tasks.map((t, i) => ({ t, i, d: done.current[i] })), hit = list.filter(x => x.d), rec = recordMany(hit.map(x => ({ task: x.t, choice: x.d!.choice, secs: Math.max(1, x.d!.secs), mode: (alb ? 'alb' : 'test') as 'test', ...(area === 'mednat' ? { conf: x.d!.sure ? 3 as const : 2 as const } : {}) }))), by = new Map(hit.map((x, k) => [x.i, rec[k]]));
    const rs: Res[] = list.map(({ t, i, d }) => ({ task: t, choice: d?.choice ?? null, ok: !!d?.ok, secs: d?.secs ?? 0, budget: t.secs, area: t.area, skill: t.skill, diff: t.diff, trap: by.get(i)?.trap, points: d?.ok ? 1 : 0, of: 1, conf: area === 'mednat' && d ? (d.sure ? 3 : 2) : undefined }));
    onDone({ results: rs, share: rs.filter(r => r.ok).length / rs.length, xp: rec.reduce((s, r) => s + r.xp, 0), used: gone.current, timeout }, f.current.pearls);
  };
  const running = phase === 'pick' || phase === 'task', pid = (x?: Task) => (x?.figure?.k === 'passage' ? x.figure.id : ''), known = !!pid(tasks[q]) && tasks.some((x, i) => i !== q && !!done.current[i] && pid(x) === pid(tasks[q]));
  // Angriff des Albtraums: steht mit der Aufgabe fest. auf = Zeitpunkt des Aufdeckens, zu = Treffer kassiert
  const offen = useRef(false), atk = useMemo(() => { const a = alb && phase === 'task' && !extra.current && tasks[q] ? angriff(done.current.filter(Boolean).length, mad, tasks[q], !!pid(tasks[q]) && !known, offen.current) : null; return a && { ...a, auf: a.art === 'rush' ? 0 : null as number | null, zu: false }; }, [phase === 'task', tasks[q]?.id]), [flash, setFlash] = useState(0);
  const rest = atk && atk.auf !== null ? Math.max(0, atk.secs - ((spent.current[q] ?? 0) - atk.auf)) : null, veiled = atk?.auf === null;
  const uncover = () => { if (!atk) return; atk.auf = spent.current[q] ?? 0; play('bubble'); tick(x => x + 1); };
  useEffect(() => { if (!flash) return; const id = setTimeout(() => setFlash(0), 1300); return () => clearTimeout(id); }, [flash]);
  useEffect(() => {
    if (!running) return; let last = Date.now();
    const id = setInterval(() => { const n = Date.now(), d = (n - last) / 1000; last = n; left.current -= d; gone.current += d; if (phase === 'task') spent.current[q] = (spent.current[q] ?? 0) + d; if (phase === 'task' && atk && atk.auf !== null && !atk.zu && spent.current[q] - atk.auf >= atk.secs) { atk.zu = true; left.current -= HIEB; play('slam'); if (!quick) setFlash(n); } if (left.current <= 0) { clearInterval(id); left.current = 0; play('fail'); setPhase(verdict(f.current) === 'won' ? 'won' : 'lost'); } else tick(x => x + 1); }, 250);
    return () => clearInterval(id);
  }, [running, phase, q, atk]);

  const open = tasks.map((_, i) => i).filter(i => !done.current[i]);
  const advance = () => { clearTimeout(wait.current); const wasHit = fx.current?.ok; fx.current = null; const v = verdict(f.current), rest = tasks.map((_, i) => i).filter(i => !done.current[i]); if (!extra.current && v !== 'open') { play(v === 'won' ? (quick || film ? 'level' : 'sink') : 'fail'); setPhase(v); return; }
    if (wasHit && !mad && !extra.current && f.current.hits / f.current.need >= .5) { setMad(true); if (!quick) { play(film ? 'kroar' : 'roar'); setPhase('rage'); wait.current = window.setTimeout(advance, film ? DAUER.rage * 1000 : 2300); return; } } if (!rest.length) { finish(); return; } setChoice(null); if (chooser) setPhase('pick'); else { setQ(rest[0]); setPhase('task'); } };
  const strike = (sure?: boolean) => {
    if (choice === null || phase !== 'task') return; const t = tasks[q], ok = !!t.options[choice].ok, s = spent.current[q] ?? 1; offen.current = schleierOffen(done.current.filter(Boolean).length, mad, atk?.art, offen.current); done.current[q] = { choice, ok, secs: s, sure };
    const arm = armOf(t), mine = tasks.map((x, i) => ({ x, i })).filter(z => armOf(z.x) === arm), armHits = mine.filter(z => done.current[z.i]?.ok).length, row = Math.floor(q / ROW), cells = Array.from({ length: ROW }, (_, k) => row * ROW + k).filter(i => i < N);
    const was = f.current.pearls, r = blow(area, f.current, { ok, secs: s, budget: t.secs, diff: t.diff, sure, arm: area === 'natwi' && ok && armHits === armNeed(mine.length), row: area === 'fakten' && cells.every(i => done.current[i]?.ok), gold: area === 'figuren' && gold.has(q), rival: gone.current / secs });
    const parry = !!atk && ok && !atk.zu && atk.auf !== null; f.current = r.f; const time = r.time + (parry ? ABWEHR : 0); left.current = Math.max(1, left.current + time + (area === 'quanti' ? R.step : 0)); fx.current = { ok, note: parry ? (r.time ? `Abgewehrt! ${r.note}` : 'Abgewehrt! Du warst schneller als der Angriff.') : r.note, dmg: ok ? (extra.current ? 'Zugabe!' : r.f.hits === r.f.need ? 'Letzter Schlag!' : parry ? 'Konter!' : ['Treffer!', 'Sauber!', 'Volltreffer!', 'Stark!'][r.f.hits % 4]) : 'Daneben!', time, pearls: r.f.pearls - was, last: ok && !extra.current && r.f.hits === r.f.need, run: r.f.run, eigen: extra.current || parry };
    const last = fx.current.last; play(quick ? (ok ? 'right' : 'wrong') : film ? (last ? 'kfinal' : ok ? (r.f.run > 3 ? 'kgross' : 'kstrike') : GLAS.has(area) ? 'kriss' : 'kslam') : last ? 'final' : ok ? 'strike' : 'slam'); setPhase('fx'); wait.current = window.setTimeout(advance, quick ? (ok ? 1900 : 2300) : film ? DAUER[last ? 'last' : ok ? 'hit' : 'atk'] * 1000 : last ? 3100 : ok ? 2200 : 2600);
  };
  const swap = () => { const t = tasks[q], n = pickTasks(area, { diffs: [t.diff], avoid: new Set(tasks.map(x => x.tpl)) })[0]; if (!n || !f.current.swaps) return; f.current = { ...f.current, swaps: f.current.swaps - 1 }; setTasks(z => z.map((x, i) => (i === q ? n : x))); spent.current[q] = 0; setChoice(null); play('bubble'); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (quit || e.key !== 'Enter' || (e.target as HTMLElement).closest('.dock,.sheet')) return; if (phase === 'fx' || phase === 'rage') { e.preventDefault(); advance(); } else if (phase === 'in') { e.preventDefault(); setPhase(first); } else if (phase === 'task' && veiled) { e.preventDefault(); uncover(); } else if (phase === 'task' && choice !== null && area !== 'mednat') { e.preventDefault(); strike(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });

  const F = f.current, hp = grids ? Math.max(0, 1 - grid.current.pts / (gridOf * pass)) : Math.max(0, 1 - F.hits / F.need), lives = Math.max(0, F.lives - F.miss), press = area === 'quanti' ? Math.max(0, Math.min(1, 1 - left.current / (R.start * 1.15))) : 1 - hp;
  const rage = mad && !extra.current && phase !== 'won', S = { film, alb, area, f: F, tasks, done: done.current, gold, hp, press, rage, rival: Math.min(1, gone.current / secs) }, dark = phase !== 'pre' && phase !== 'task', top = <div class="playbar bossbar">{(phase === 'pick' || phase === 'task' || phase === 'pre') && <h1 class="sr">Kampf gegen {B.name}</h1>}<button type="button" class="round plain" aria-label="Beenden" onClick={() => setQuit(true)}><Icon n="x" /></button><div class="hp" role="progressbar" aria-label={`Kraft von ${B.name}`} aria-valuenow={Math.round(hp * 100)} aria-valuemin={0} aria-valuemax={100}><b>{B.name}</b><i><u style={{ width: `${hp * 100}%` }} /><em style={{ width: `${hp * 100}%` }} /></i></div>{extra.current ? <span class="tag">Zugabe</span> : !grids && <span class="lives" aria-label={`Noch ${lives} Fehler bis zur Niederlage`}><span key={lives} class="lvb"><Icon n="heart" s={19} fill /></span>{lives}</span>}{running && <Clock left={left.current} />}</div>;
  const e0 = fx.current, akt: Szenenakt = phase === 'fx' && e0 ? (e0.last ? 'last' : e0.ok ? 'hit' : 'atk') : phase === 'in' || phase === 'rage' || phase === 'won' || phase === 'lost' ? phase : 'still', pn = Math.round((1 - hp) * 10), frei = area === 'natwi' ? arms(tasks, done.current) : null;
  const wrap = (c: ComponentChildren, cls = '') => <><div class={`play test bossrun ${film && dark ? 'bfilm' : ''} ${dark ? 'arena' : ''} ph-${phase} ${rage ? 'rg' : ''} ${alb ? 'alb' : ''} ${cls}`} data-w={area} style={hue(h)}>{dark && (film ? <Kino wer={area} name={B.name} akt={akt} nr={szene.current} druck={area === 'quanti' ? (phase === 'won' ? 0 : press) : 1 - hp} stufe={e0?.run} wut={rage} alb={alb} arme={frei?.map(x => !x.free)} flecken={Array.from({ length: 10 }, (_, i) => i < pn)} wahl={phase !== 'pick' ? 0 : area === 'schlauch' ? .4 : 1} /> : <Arena area={area} rage={rage} light={phase === 'won'} alb={alb} />)}{top}{c}</div>{quit && <Quit onStay={() => setQuit(false)} onQuit={onExit} text="Ein abgebrochener Kampf wird nicht gewertet." />}</>;

  if (phase === 'in') return wrap(<main class="play-main scene-m entry" onClick={() => setPhase(first)}><Stage {...S} hp={1} mood="idle" act="in" /><div class="b-name"><h1>{alb ? 'Albtraum' : B.name}</h1><p>{alb ? ALB[area].kind : B.kind}</p></div><div class="b-acts"><Btn full kind="soft" onClick={() => { }}>Überspringen</Btn></div></main>);
  if (phase === 'rage') return wrap(<main class="play-main scene-m" onClick={advance}><Stage {...S} mood="attack" act="rage" /><div class="b-fx no" role="status"><h1>{alb ? 'Noch dunkler' : `${B.name} wird wütend!`}</h1><p>{alb ? (grids ? 'Das letzte Raster hat die kürzeste Uhr.' : 'Ab jetzt kommt bei jeder Aufgabe ein Angriff.') : B.rage}</p><div class="b-tags" /></div><div class="b-acts"><Btn full kind="soft" onClick={() => { }}>Weiter</Btn></div></main>);
  if (phase === 'pre') {
    const s = grids ? steps[p] : pre[p], after = () => { if (p + 1 < pre.length) setP(p + 1); else setPhase(chooser ? 'pick' : 'task'); };
    if (grids) return wrap(<main class="play-main"><Memo key={p} s={s} mode={alb ? 'alb' : 'test'} onDone={(r, x) => { if (!r) return; grid.current.pts += r.points; grid.current.rs.push(r); xp.current += x; const won = grid.current.pts >= gridOf * pass - 1e-9, last = p + 1 >= steps.length; fx.current = { ok: r.points >= r.of * pass, note: blow('konz', F, { ok: r.points >= r.of * pass, secs: 0, budget: 1, diff: 3 }).note, dmg: `${Math.round(r.points / r.of * 100)} %`, time: 0, pearls: 0 }; if (!won && grid.current.pts / (gridOf * pass) >= .5) setMad(true); if (!last) play(quick ? (fx.current.ok ? 'right' : 'wrong') : fx.current.ok ? 'strike' : 'slam'); if (last) { play(won ? 'level' : 'fail'); setPhase(won ? 'won' : 'lost'); } else setPhase('fx'); }} /></main>);
    if (isMemo(s)) return wrap(<main class="play-main"><Memo key={p} s={s} mode={alb ? 'alb' : 'test'} onDone={after} /></main>);
    const t = (s as TaskStep).task; return wrap(<><main class="play-main" key={p}><div class="tagline"><span class="tag">{B.name} lenkt dich ab</span></div><TaskView task={t} choice={choice} choose={setChoice} /></main><div class="dock"><Btn full disabled={choice === null} onClick={() => { setChoice(null); after(); }}>Weiter</Btn></div></>);
  }
  if (phase === 'won' || phase === 'lost') {
    const won = phase === 'won', more = won && !grids && open.length > 0 && left.current > 1 && !extra.current;
    return wrap(<main class="play-main scene-m"><Stage {...S} mood={won ? 'beaten' : 'idle'} end={won ? 'won' : 'lost'} /><div class="b-end"><h1>{won ? (alb ? 'Der Albtraum ist vorbei' : `${B.name} gibt auf!`) : alb ? 'Noch nicht aufgewacht' : `${B.name} gewinnt`}</h1><p>{won ? (alb ? `${B.name} wacht auf und erkennt dich wieder.` : B.win) : left.current <= 0 ? `Die Zeit ist um. ${B.lose}` : B.lose}</p></div><div class="b-acts">{more && <Btn full onClick={() => { extra.current = true; if (chooser) setPhase('pick'); else { setQ(open[0]); setChoice(null); setPhase('task'); } }}>{open.length === 1 ? 'Letzte Aufgabe' : `Restliche ${open.length}`} für mehr Sterne</Btn>}<Btn full kind={more ? 'ghost' : 'main'} onClick={() => finish(!won && left.current <= 0)}>Zur Auswertung</Btn></div></main>, 'end');
  }
  if (phase === 'fx') { const e = fx.current!; return wrap(<main class="play-main scene-m" onClick={() => (grids ? (setP(p + 1), setPhase('pre')) : advance())}><Stage {...S} mood={e.ok ? 'hit' : 'attack'} act={e.last ? 'last' : e.ok ? 'hit' : 'atk'} shots={e.run} /><div class={`b-fx ${e.ok ? 'ok' : 'no'} ${e.last ? 'last' : ''}`} role="status"><h1>{film && e.ok && !e.last && !e.eigen && !grids && (e.run ?? 0) > 1 ? `${ANGRIFFE[Math.min(6, e.run!) - 1]}!` : e.dmg}</h1><p>{e.note}</p><div class="b-tags">{e.time !== 0 && <span class="tag">{e.time > 0 ? '+' : '−'}{Math.abs(e.time)} s</span>}{e.pearls > 0 && <span class="tag"><Pearl s={14} /> +{e.pearls}</span>}{(e.run ?? 0) > 2 && area !== 'text' && <span class="tag">{e.run} in Folge</span>}</div></div><div class="b-acts"><Btn full kind="soft" onClick={() => { }}>Weiter</Btn></div></main>); }
  if (phase === 'pick') return wrap(<main class="play-main scene-m pickm"><Stage {...S} mood="idle" /><Pick {...S} open={open} onPick={i => { /* Schutz vor dem zweiten Tipp eines Doppeltipps */ if (Date.now() - since.current < 260) return; play('bubble'); setQ(i); setChoice(null); setPhase('task'); }} /></main>);
  const t = tasks[q]; if (!t) return null; const A = ALB[area];
  return wrap(<><main class="play-main" key={`${q}${t.id}`}><div class="b-mini">{atk && <Drohung text={atk.zu ? `Getroffen: ${HIEB} Sekunden weg` : veiled ? A.veil : atk.art === 'veil' ? 'Aufgedeckt, jetzt schnell' : A.rush} rest={atk.zu ? null : rest} of={atk.secs} hit={atk.zu} />}<Mech {...S} mini />{area === 'diagramme' && F.swaps > 0 && <button type="button" class="link" onClick={swap}><Icon n="loop" s={17} /> Aufgabe tauschen ({F.swaps})</button>}</div><TaskView task={t} choice={choice} choose={setChoice} start={known ? 'frage' : 'text'} zu={veiled ? <div class="huelle"><p><b>{A.cover}</b> Such erst selbst nach dem Ergebnis. Nach dem Aufdecken hast du {atk!.secs} Sekunden.</p></div> : undefined} /></main>{flash > 0 && <Attack key={flash} area={area} />}
    <div class={`dock ${area === 'mednat' && choice !== null ? 'two' : ''}`}>{veiled ? <Btn full onClick={uncover}>Antworten aufdecken</Btn> : area === 'mednat' && choice !== null ? <><Btn full kind="soft" onClick={() => strike(false)}>Unsicher</Btn><Btn full onClick={() => strike(true)}>Sicher</Btn></> : <Btn full disabled={choice === null} onClick={() => strike()}>{choice === null ? 'Antwort wählen' : 'Angreifen'}</Btn>}</div></>);
}

/** Leiste über der Aufgabe: was der Albtraum gerade vorhat und wie lange du noch hast */
function Drohung({ text, rest, of, hit }: { text: string; rest: number | null; of: number; hit: boolean }) {
  return <div class={`droh ${hit ? 'hit' : ''}`}><p role="status">{text}</p>{rest !== null && <b aria-label={`Noch ${Math.ceil(rest)} Sekunden`}>{Math.ceil(rest)} s</b>}<i><em style={{ width: `${(rest ?? (hit ? 0 : of)) / of * 100}%` }} /></i></div>;
}
interface SP { /** Boss und Lotte stehen im Film dahinter, hier bleibt nur die Anzeige */ film?: boolean; alb?: boolean; area: AreaId; f: Fight; tasks: Task[]; done: (Done | undefined)[]; gold: Set<number>; hp: number; press: number; rival: number; rage: boolean }
const arms = (tasks: Task[], done: (Done | undefined)[]) => ARM_NAMES.map((name, a) => { const mine = tasks.map((t, i) => ({ t, i })).filter(z => armOf(z.t) === a), hits = mine.filter(z => done[z.i]?.ok).length, need = armNeed(mine.length); return { name, a, n: mine.length, hits, need, open: mine.filter(z => !done[z.i]).map(z => z.i), free: mine.length > 0 && hits >= need }; });
type Act = 'in' | 'hit' | 'last' | 'atk' | 'rage';
/** Bühne: Boss, Lotte und die Mechanik des Bereichs. act steuert die Choreografie, das Gesicht des Bosses reagiert erst beim Einschlag. */
export const Stage = (p: SP & { mood: BMood; end?: 'won' | 'lost'; act?: Act; shots?: number }) => p.film ? <div class={`stagek ${p.act ? `act-${p.act}` : ''}`}>{!p.end && p.act !== 'in' && p.act !== 'last' && !(p.area === 'natwi' && (p.act === 'atk' || p.act === 'rage')) && <Mech {...p} />}</div> : <Buehne {...p} />;
function Buehne({ mood, end, act, shots = 1, ...s }: SP & { mood: BMood; end?: 'won' | 'lost'; act?: Act; shots?: number }) {
  const A = arms(s.tasks, s.done), pn = Math.round((1 - s.hp) * 10), quick = reduced(), [raum] = useState(() => kann3d() && bossDa(s.area)), akt = end ?? act, [on, setOn] = useState(quick || !(act === 'hit' || act === 'last' || act === 'in'));
  useEffect(() => { const ms = quick ? 0 : act === 'in' ? 2300 : act === 'last' ? 880 : act === 'hit' ? 420 : 0; if (!ms) { setOn(true); return; } const id = setTimeout(() => setOn(true), ms); return () => clearTimeout(id); }, [act]);
  const face: BMood = act === 'in' ? (on ? 'idle' : 'attack') : on ? mood : 'idle', me = end === 'won' ? 'begeistert' : end === 'lost' ? 'troestend' : act === 'in' ? 'mutig' : mood === 'hit' ? (on ? 'staunend' : 'kaempferisch') : mood === 'attack' ? 'erschrocken' : 'kaempferisch';
  return <div class={`stageb ${mood} ${act ? `act-${act}` : ''} ${end ?? ''}`}><div class="cam"><div class="bossbox" data-b={s.area}>{raum && !quick && act === 'in' && <span class="veil" />}{end === 'won' && <Bubbles n={16} burst />}{s.alb && end !== 'won' && <span class="alb-s" aria-hidden="true"><BossArt area={s.area} name="" still size={360} alb="schatten" t={.1} /></span>}<BossArt area={s.area} alb={s.alb && end !== 'won' ? 'gestalt' : undefined} mood={s.alb && end === 'won' ? 'calm' : face} name={BOSSES[s.area].name} akt={akt} flach={!raum} size={360} rage={s.rage} t={s.area === 'quanti' ? (end === 'won' ? 0 : s.press) : 1 - s.hp} arms={s.area === 'natwi' ? A.map(x => !x.free) : undefined} patches={Array.from({ length: 10 }, (_, i) => i < pn)} />
    {!raum && !quick && act === 'in' && <><span class="veil" /><Peep area={s.area} /></>}{!quick && (act === 'in' || act === 'rage') && <span class="rings" aria-hidden="true"><i /><i /><i /></span>}
    {!quick && act === 'hit' && <>{Array.from({ length: Math.min(3, Math.max(1, shots)) }, (_, i) => <span key={i} class={`shot n${i}`} aria-hidden="true"><b /></span>)}<Impact /></>}{!quick && act === 'last' && <><span class="shot last" aria-hidden="true"><b /></span><Impact big /></>}
    <div class="b-lotte"><Me fight mood={me} size={104} /></div></div></div>{!quick && act === 'last' && <Lines />}{!quick && act === 'atk' && <Attack area={s.area} />}{!end && act !== 'in' && <Mech {...s} />}</div>;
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
