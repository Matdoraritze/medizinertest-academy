import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { AREA } from '../core/areas';
import { BOSSES } from '../core/boss';
import { cutTwo, lampOf, MERK_AFTER, type Finale, type Lamp } from '../core/finale';
import type { AreaId } from '../core/types';
import { useStage } from '../lib/ambient';
import { clock, plural } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { hold, record } from '../state/store';
import { Impact } from './arena';
import { BlackoutArt, BlackoutTiny, type BlackMood } from './blackout';
import { DAUER } from '../core/regie';
import { bossDa, useBoss } from './boss3d';
import { BossArt } from './bosses';
import { kann3d } from './buehne';
import { AreaIcon, Icon } from './icons';
import { Kino } from './kino';
import { Clock } from './memo';
import { Me, Memo, Quit, type Outcome, type Res } from './player';
import { TaskView } from './task';
import { Btn, Bubbles } from './ui';
import { Rays, Waterline } from './world';

type Ph = 'in' | 'act' | 'dusk' | 'merk' | 'task' | 'fx' | 'beam' | 'last' | 'won' | 'lost';
interface Ans { choice: number | null; ok: boolean; secs: number }
/** Die sieben Laternen: brennt, flackert, dunkel oder gerade an der Reihe */
export function Lamps({ acts, st, now, big, off }: { acts: AreaId[]; st: (Lamp | undefined)[]; now?: number; big?: boolean; off?: boolean }) {
  const n = st.filter(x => x === 'an' || x === 'halb').length;
  return <div class={`lamps ${big ? 'big' : ''} ${off ? 'off' : ''}`} role="img" aria-label={`${n} von ${acts.length} Lichtern brennen`}>{acts.map((a, i) => <span key={a} class={`${st[i] ?? ''} ${i === now ? 'now' : ''}`} style={{ '--i': i } as Record<string, number>}><AreaIcon a={a} s={big ? 24 : 16} /></span>)}</div>;
}
/** Kampf gegen Blackout: sieben Akte in der Reihenfolge des Testtags, jeder mit eigener Uhr. Gewertet wird erst ganz am Ende. */
export function FinaleRun({ F, help, onDone, onExit }: { F: Finale; help: AreaId[]; onDone: (o: Outcome, won: boolean, lamps: Lamp[]) => void; onExit: () => void }) {
  const quick = reduced(), names = F.acts.map(a => a.area), [phase, setPhase] = useState<Ph>(quick ? 'act' : 'in'), [ai, setAi] = useState(0), [ti, setTi] = useState(0), [choice, setChoice] = useState<number | null>(null), [cut, setCut] = useState<number[]>([]), [quit, setQuit] = useState(false), [, tick] = useState(0), [ray, setRay] = useState(0);
  const ans = useRef<(Ans | undefined)[][]>(F.acts.map(() => [])), left = useRef(F.acts[0].secs), spent = useRef(0), gone = useRef(0), used = useRef(new Set<number>()), xp = useRef(0), wait = useRef(0), fx = useRef({ ok: false, h: '', note: '', lamp: undefined as Lamp | undefined }), r = useMemo(() => new Rng(newSeed()), []);
  const act = F.acts[ai], task = act.tasks[ti], ally = help.includes(act.area) && !used.current.has(ai), hits = ans.current.flat().filter(a => a?.ok).length, won = hits >= F.need;
  const lamps = F.acts.map((a, i): Lamp | undefined => (i < ai || (i === ai && fx.current.lamp) ? lampOf(ans.current[i].filter(x => x?.ok).length, a.tasks.length) : undefined));
  useBoss('blackout'); const film = useMemo(() => !quick && kann3d() && bossDa('blackout'), [phase]), szene = useRef(0), merk = useRef<Ph | null>(null); if (merk.current !== phase) { merk.current = phase; szene.current++; }
  useStage(phase === 'won' ? null : 'aus');
  useEffect(() => { hold(true); return () => { hold(false); clearTimeout(wait.current); }; }, []);
  useLayoutEffect(() => { scrollTo(0, 0); }, [phase, ai, ti]);
  // Auftritt: Die Lichter gehen aus, ein fremdes Licht pendelt heran, dann sieht man, wem es gehört
  useEffect(() => { if (phase !== 'in') return; const T = [[500, 'lights'], [3300, 'dark'], [film ? 5050 : 4700, film ? 'kroar' : 'roar']].map(([ms, s]) => setTimeout(() => play(s as 'dark'), ms as number)), e = setTimeout(() => setPhase('act'), 8600); return () => { T.forEach(clearTimeout); clearTimeout(e); }; }, [phase]);
  const begin = (i: number) => { fx.current.lamp = undefined; setAi(i); setTi(0); setChoice(null); setCut([]); left.current = F.acts[i].secs; spent.current = 0; setPhase('act'); if (help.includes(F.acts[i].area)) setTimeout(() => play('ally'), quick ? 0 : 350); };
  const next = () => {
    clearTimeout(wait.current); setChoice(null); setCut([]); spent.current = 0;
    if (!fx.current.lamp) { setTi(ti + 1); setPhase('task'); return; }
    if (ai === MERK_AFTER) { play('dark'); setPhase('dusk'); } else if (ai + 1 < F.acts.length) begin(ai + 1); else setPhase('beam');
  };
  const serie = useRef(0), show = (ok: boolean, h: string, note: string, last: boolean) => {
    serie.current = ok ? serie.current + 1 : 0; const l = last ? lampOf(ans.current[ai].filter(x => x?.ok).length, act.tasks.length) : undefined, nm = AREA[act.area].short;
    fx.current = { ok, h, note: l ? (l === 'an' ? `Das Licht „${nm}“ brennt wieder.` : l === 'halb' ? `Das Licht „${nm}“ flackert, aber es brennt.` : `Das Licht „${nm}“ bleibt dunkel.`) : note, lamp: l };
    play(quick ? (ok ? 'right' : 'wrong') : film ? (ok ? (serie.current > 3 ? 'kgross' : 'kstrike') : 'kslam') : ok ? 'strike' : 'slam'); if (l && l !== 'aus') setTimeout(() => play('lamp'), quick ? 250 : film ? 1250 : 800); setPhase('fx'); wait.current = window.setTimeout(() => step.current(), quick ? 2400 : last ? 3400 : film ? DAUER[ok ? 'hit' : 'atk'] * 1000 : 2200);
  };
  const step = useRef(next); step.current = next;
  const answer = () => {
    if (choice === null || phase !== 'task') return; const ok = !!task.options[choice].ok, s = Math.max(1, spent.current); ans.current[ai][ti] = { choice, ok, secs: s }; xp.current += record({ task, choice, secs: s, mode: 'finale' }).xp;
    show(ok, ok ? ['Treffer!', 'Sauber!', 'Stark!', 'Volltreffer!'][hits % 4] : 'Daneben!', ok ? 'Es wird ein bisschen heller.' : 'Blackout lacht. Weiter, die nächste zählt genauso viel.', ti + 1 >= act.tasks.length);
  };
  useEffect(() => { if (phase !== 'task') return; let last = Date.now(); const id = setInterval(() => { const n = Date.now(), d = (n - last) / 1000; last = n; left.current -= d; gone.current += d; spent.current += d; if (left.current <= 0) { clearInterval(id); left.current = 0; show(false, 'Zeit um!', '', true); } else tick(x => x + 1); }, 250); return () => clearInterval(id); }, [phase, ai, ti]);
  // Finale: Jeder Treffer ist ein Lichtstrahl
  useEffect(() => { if (phase !== 'beam') return; let k = 0; const T: number[] = [], end = () => { if (won && film) { play('kfinal'); setPhase('last'); return; } play(won ? 'final' : 'fail'); T.push(window.setTimeout(() => { if (won) play('dawn'); setPhase(won ? 'won' : 'lost'); }, quick ? 300 : won ? 1350 : 1100)); };
    if (quick) { setRay(hits); T.push(window.setTimeout(end, 900)); return () => T.forEach(clearTimeout); }
    const go = () => { if (k >= hits) { T.push(window.setTimeout(end, 700)); return; } k++; setRay(k); play('pearl', k); T.push(window.setTimeout(go, k > hits - 3 ? 420 : 230)); }; T.push(window.setTimeout(go, 1300)); return () => T.forEach(clearTimeout); }, [phase]);
  // Der letzte Treffer: Standbild, Scherben, dann geht das Licht an
  const hell = () => { play('dawn'); setPhase('won'); }; useEffect(() => { if (phase !== 'last') return; const id = setTimeout(hell, DAUER.last * 1000); return () => clearTimeout(id); }, [phase]);
  useEffect(() => { const f = (e: KeyboardEvent) => { if (quit || e.key !== 'Enter' || (e.target as HTMLElement).closest('button,a,.sheet')) return; if (phase === 'fx') { e.preventDefault(); next(); } else if (phase === 'last') { e.preventDefault(); hell(); } else if (phase === 'in') { e.preventDefault(); setPhase('act'); } else if (phase === 'act') { e.preventDefault(); setPhase('task'); } else if (phase === 'task' && choice !== null) { e.preventDefault(); answer(); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  const finish = () => { const rs: Res[] = F.acts.flatMap((a, i) => a.tasks.map((t, j): Res => { const x = ans.current[i][j]; return { task: t, choice: x?.choice ?? null, ok: !!x?.ok, secs: x?.secs ?? 0, budget: t.secs, area: t.area, skill: t.skill, diff: t.diff, points: x?.ok ? 1 : 0, of: 1 }; })); onDone({ results: rs, share: hits / F.n, xp: xp.current, used: gone.current }, won, F.acts.map((a, i) => lampOf(ans.current[i].filter(x => x?.ok).length, a.tasks.length))); };

  const lit = .12 + .5 * (hits / F.n), dark = phase !== 'task' && phase !== 'merk', closing = phase === 'in' || phase === 'beam' || phase === 'last' || phase === 'won' || phase === 'lost';
  const wrap = (c: ComponentChildren) => <div class={`play finrun ${film && dark && phase !== 'won' ? 'bfilm' : ''} ${dark ? (phase === 'won' ? 'findawn' : 'arena') : ''} ph-${phase}`} data-w={dark ? 'see' : act.area} style={dark ? undefined : { '--h': AREA[act.area].hue } as Record<string, number>}>
    {film && dark && phase !== 'won' && <Kino wer="blackout" name="Blackout" akt={phase === 'in' ? 'in' : phase === 'last' ? 'last' : phase === 'lost' ? 'lost' : phase === 'dusk' ? 'atk' : phase === 'fx' ? (fx.current.ok ? 'hit' : 'atk') : 'still'} nr={`${szene.current}-${ai}-${ti}`} druck={hits / F.n} stufe={serie.current} wut={hits >= F.need / 2} lit={phase === 'beam' ? .1 + .5 * ray / F.n : phase === 'in' ? .1 : lit} wahl={phase === 'act' ? 1 : 0} verz={phase === 'in' ? 2.4 : 0} />}
    {dark && phase !== 'won' && !film && <div class="fin-bg" aria-hidden="true"><Rays /><i style={{ opacity: hits / F.n } as Record<string, number>} /></div>}
    {!closing && <div class="playbar"><button type="button" class="round plain" aria-label="Beenden" onClick={() => setQuit(true)}><Icon n="x" /></button><Lamps acts={names} st={lamps} now={ai} />{phase === 'task' && <Clock left={left.current} />}</div>}
    {c}{quit && <Quit onStay={() => setQuit(false)} onQuit={onExit} text="Der Kampf wird dann nicht gewertet. Deine Antworten bleiben in der Statistik." />}</div>;

  if (phase === 'in') return wrap(<main class="play-main scene-m fin-in" onClick={() => setPhase('act')}><Lamps acts={names} st={names.map(() => 'an')} big off /><Theatre film={film} mood="attack" lit={.1} act="in" /><div class="b-name"><h1>Blackout</h1><p>Im Dunkeln wird er riesig</p></div><div class="b-acts"><Btn full kind="soft" onClick={() => { }}>Überspringen</Btn></div></main>);
  if (phase === 'act') { const has = help.includes(act.area), B = BOSSES[act.area]; return wrap(<main class="play-main scene-m fin-act" key={ai}><Theatre film={film} mood="idle" lit={lit} /><div class="fin-card"><p>Akt {ai + 1} von {F.acts.length}</p><h1>{AREA[act.area].name}</h1><p>{plural(act.tasks.length, 'Aufgabe', 'Aufgaben')} in {clock(act.secs)} Minuten</p></div>
    {has ? <div class="fin-ally"><BossArt area={act.area} size={112} mood="calm" name={B.name} /><p><b>{B.name} kämpft mit.</b> Einmal in diesem Akt streicht dir {B.name} zwei falsche Antworten.</p></div> : <p class="fin-solo">Besiegst du {B.name} im Lernpfad, bekommst du hier Hilfe.</p>}
    <div class="b-acts"><Btn full onClick={() => { play('tap'); setPhase('task'); }}>Akt {ai + 1} beginnen</Btn></div></main>); }
  if (phase === 'dusk') return wrap(<main class="play-main scene-m"><Theatre film={film} mood="attack" lit={.06} act="atk" /><div class="fin-card"><p>Mittagspause fällt aus</p><h1>Er schluckt das Licht</h1><p>Präg dir {F.persons.n} Personen ein, bevor es ganz dunkel wird. Abgefragt werden sie erst nach dem nächsten Akt.</p></div><div class="b-acts"><Btn full onClick={() => { play('tap'); setPhase('merk'); }}>Einprägen</Btn></div></main>);
  if (phase === 'merk') return wrap(<main class="play-main"><Memo s={{ t: 'persons', ...F.persons }} mode="finale" onDone={() => begin(ai + 1)} /></main>);
  if (phase === 'fx') { const e = fx.current; return wrap(<main class="play-main scene-m" onClick={next}><Theatre film={film} key={`${ai}-${ti}`} mood={e.ok ? 'hit' : 'attack'} lit={lit} act={e.ok ? 'hit' : 'atk'} /><div class={`b-fx ${e.ok ? 'ok' : 'no'}`} role="status"><h1>{e.h}</h1><p>{e.note}</p></div><div class="b-acts"><Btn full kind="soft" onClick={() => { }}>Weiter</Btn></div></main>); }
  if (phase === 'beam') return wrap(<main class="play-main scene-m fin-beam"><Lamps acts={names} st={F.acts.map((a, i) => lampOf(ans.current[i].filter(x => x?.ok).length, a.tasks.length))} big /><Theatre film={film} mood="idle" lit={.1 + .5 * ray / F.n} /><div class={`f-sun ${ray >= hits && won ? 'burst' : ''} ${ray >= hits && !won ? 'fail' : ''}`} style={{ '--p': Math.min(1, ray / F.need) } as Record<string, number>}><i /><b>{ray}</b></div><h1 class="f-need"><span role="status">{ray >= F.need ? 'Das reicht!' : `Alle Lichter auf einen Punkt. ${F.need} Treffer brauchst du.`}</span></h1></main>);
  if (phase === 'last') return wrap(<main class="play-main scene-m" onClick={hell}><div class="stagek" /><div class="b-fx ok last" role="status"><h1>Alles Licht auf einmal!</h1></div><div class="b-acts"><Btn full kind="soft" onClick={() => { }}>Weiter</Btn></div></main>);
  if (phase === 'won') return wrap(<main class="play-main scene-m fin-won"><div class="dawn-bg" aria-hidden="true"><span class="sun" /><Waterline /><Rays /></div><Bubbles n={18} burst /><div class="fin-crowd">{help.map((a, i) => <span key={a} class={`g${i}`}><BossArt area={a} size={118} mood="calm" name={BOSSES[a].name} /></span>)}<span class="me"><Me fight mood="joy" size={168} /></span><span class="tiny"><BlackoutTiny size={92} /></span></div><div class="fin-tx"><h1>Das Licht ist an</h1><p>Und Blackout? Bei Licht ein ziemlich kleiner Fisch. {hits} von {F.n} Aufgaben hast du richtig.</p></div><div class="b-acts"><Btn full onClick={finish}>Zur Auswertung</Btn></div></main>);
  const miss = F.need - hits, weak = F.acts.map((a, i) => ({ a, n: a.tasks.length - ans.current[i].filter(x => x?.ok).length })).filter(x => x.n).sort((x, y) => y.n - x.n).slice(0, 2);
  if (phase === 'lost') return wrap(<main class="play-main scene-m"><Theatre film={film} mood="idle" lit={.2} act="loom" /><div class="b-end"><h1>Noch zu dunkel</h1><p>{miss === 1 ? 'Ein einziger Treffer hat gefehlt.' : `Es fehlen ${miss} Treffer.`} Am meisten Licht holst du mit {weak.map(x => AREA[x.a.area].short).join(' und ')}.</p></div><div class="b-acts"><Btn full onClick={finish}>Zur Auswertung</Btn></div></main>);
  return wrap(<><main class="play-main" key={task.id}><TaskView task={task} choice={choice} choose={setChoice} cut={cut} start={ti > 0 && act.area === 'text' ? 'frage' : 'text'} /></main>
    <div class={`dock ${ally ? 'two' : ''}`}>{ally && <Btn full kind="soft" onClick={() => { used.current.add(ai); const c = cutTwo(task, r); setCut(c); if (choice !== null && c.includes(choice)) setChoice(null); play('ally'); }}>{BOSSES[act.area].name} hilft</Btn>}<Btn full disabled={choice === null} onClick={answer}>{choice === null && !ally ? 'Antwort wählen' : 'Angreifen'}</Btn></div></>);
}
/** Bühne: Blackout füllt den Bildschirm, Lotte steht klein davor. Im Film steht beides schon dahinter. */
const Theatre = (p: { film?: boolean; mood: BlackMood; lit: number; act?: 'in' | 'hit' | 'atk' | 'loom' }) => p.film ? <div class="stagek" /> : <Gezeichnet {...p} />;
function Gezeichnet({ mood, lit, act }: { mood: BlackMood; lit: number; act?: 'in' | 'hit' | 'atk' | 'loom' }) {
  const quick = reduced(), [raum] = useState(() => kann3d() && bossDa('blackout')), [on, setOn] = useState(quick || act !== 'hit'); useEffect(() => { if (on) return; const id = setTimeout(() => setOn(true), 420); return () => clearTimeout(id); }, []);
  return <div class={`stageb ${mood} ${act ? `act-${act}` : ''}`}><div class="cam"><div class="bossbox"><BlackoutArt mood={on ? mood : 'idle'} lit={lit} akt={act} flach={!raum} verz={act === 'in' ? 3.8 : 0} />{!quick && act === 'hit' && <><span class="shot" aria-hidden="true"><b /></span><Impact /></>}<div class="b-lotte"><Me mood={act === 'hit' ? (on ? 'staunend' : 'kaempferisch') : act === 'atk' || act === 'loom' ? 'erschrocken' : 'kaempferisch'} size={96} fight /></div></div></div>{!quick && act === 'atk' && <svg class="f-iris" viewBox="-200 -400 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle r="900" fill="none" stroke="#010307" stroke-width="1500" /></svg>}</div>;
}
