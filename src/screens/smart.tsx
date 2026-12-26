import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Breath } from '../components/breath';
import { AreaIcon, Icon } from '../components/icons';
import { Me, PlayBar, Practice, Quit, TestRun, useStopwatch, type Outcome } from '../components/player';
import { ResultView } from '../components/result';
import { useSettings } from '../components/soundpick';
import { DayNext } from '../components/tag';
import { TaskView } from '../components/task';
import { Btn, Head, Seg, Switch } from '../components/ui';
import { CONTENT } from '../content';
import { AREA } from '../core/areas';
import { skillKey } from '../core/model';
import { BLOCKS, blockDone, calmShare, levelFrom, probe, skippable, STRESS, STRESS_PASS, stressSteps, timePlan, type Block, type Level, type Part } from '../core/smart';
import type { Task } from '../core/types';
import { useStage } from '../lib/ambient';
import { pct, plural } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { setSettings } from '../state/settings';
import { dueReviews, hold, orient, patch, record, recentTemplates, roundDone, state, today, useStore } from '../state/store';
import { Gone } from './lesson';

/* ═════════ „Ich habe 10 Minuten“ ═════════ */
export const MINS = [5, 10, 20, 30, 45];
const PI: Record<Part['k'], string> = { fehler: 'loop', riff: 'reef', schwach: 'target', neu: 'spark', text: 'text' };
export function TimeScreen({ m }: { m: string }) {
  const [mins, setM] = useState(MINS.includes(+m) ? +m : 10), [n, again] = useState(0), [on, start] = useState(false), [out, setOut] = useState<{ o: Outcome; xp: number; pearls: number } | null>(null), due = dueReviews().length;
  const plan = useMemo(() => timePlan(state().p, today(), mins, dueReviews(), state().attempts, recentTemplates()), [mins, n]);
  if (out) { const fixed = out.o.results.filter(r => r.ok && r.task && plan.steps.slice(0, plan.parts[0]?.k === 'fehler' ? 99 : 0).some(s => s.t === 'task' && s.task.id === r.task!.id) && due).length; return <ResultView o={out.o} title={`${mins} Minuten gut genutzt`} sub={`${plural(out.o.results.length, 'Aufgabe', 'Aufgaben')} aus deinen wichtigsten Themen${plan.parts.some(x => x.k === 'fehler') && fixed ? ', alte Fehler inklusive' : ''}.`} xp={out.o.xp + out.xp} pearls={out.pearls} actions={<><DayNext /><Btn full kind="ghost" onClick={() => { setOut(null); start(false); again(n + 1); }}>Noch eine Runde</Btn></>} />; }
  if (on) return <Practice key={n} steps={plan.steps} budget={plan.secs} mode="zeit" onExit={() => go('/')} onDone={o => { const r = roundDone('zeit', o.results); setOut({ o, ...r }); play('pass'); scrollTo(0, 0); }} />;
  return <div class="intro timep"><button type="button" class="round plain" aria-label="Zurück" onClick={() => go('/')}><Icon n="x" /></button><h1>Wie viel Zeit hast du?</h1>
    <Seg label="Minuten" opts={MINS.map(x => [x, `${x} min`])} v={mins} set={setM} /><p class="mut">Ich nehme das, was dir gerade am meisten bringt.</p>
    <ol class="tplan">{plan.parts.map(x => <li key={x.k}><Icon n={PI[x.k]} s={26} /><span><b>{x.title}</b><small>{x.why}</small></span></li>)}</ol>
    <Btn full onClick={() => { play('tap'); start(true); }}>{mins} Minuten starten</Btn></div>;
}

/* ═════════ Stresstraining ═════════ */
export function StressScreen({ n }: { n: string }) {
  const { p } = useStore(), open = STRESS.filter(s => s.n === 1 || (p.rec[`stress:${s.n - 1}`] ?? 0) >= STRESS_PASS * 100).length, [lv, setLv] = useState(Math.min(open, Math.max(1, +n || open))), [run, setRun] = useState(0), [out, setOut] = useState<{ o: Outcome; xp: number; pearls: number; calm: number | null } | null>(null), set = useSettings(), L = STRESS[lv - 1], [noise, setNoise] = useState(true);
  const steps = useMemo(() => (run ? stressSteps(state().p, today(), recentTemplates()) : []), [run]), secs = Math.ceil(steps.reduce((s, x) => s + (x.t === 'task' ? x.task.secs : 0), 0) * L.pace / 15) * 15, live = run > 0 && !out;
  useStage(live ? (noise && set.sound ? 'saal' : 'aus') : null, L.vol);
  if (live) return <TestRun key={run} steps={steps} secs={secs} mode="stress" name="Stresstraining" calm onExit={() => go('/training')} onDone={o => {
    const calm = calmShare(state().attempts), r = roundDone('stress', o.results), k = `stress:${lv}`, now = Math.round(o.share * 100), P = state().p; if (now > (P.rec[k] ?? 0)) patch({ rec: { ...P.rec, [k]: now } });
    play(o.share >= STRESS_PASS ? 'pass' : 'fail'); setOut({ o, ...r, calm }); scrollTo(0, 0); }} />;
  if (out) { const ok = out.o.share >= STRESS_PASS, d = out.calm === null ? null : Math.round((out.o.share - out.calm) * 100), more = ok && lv < STRESS.length;
    return <ResultView o={out.o} passed={ok} need={STRESS_PASS} title={ok ? 'Ruhig geblieben' : 'Das war viel auf einmal'} sub={d === null ? `Stufe ${lv}: ${L.name}` : d >= -5 ? `Ohne Druck liegst du bei ${pct(out.calm!)}. Der Lärm hat dir nichts ausgemacht.` : `Ohne Druck liegst du bei ${pct(out.calm!)}. Der Druck hat dich ${-d} Prozentpunkte gekostet.`} xp={out.o.xp + out.xp} pearls={out.pearls} actions={<>{more ? <Btn full onClick={() => { setLv(lv + 1); setOut(null); setRun(0); }}>Stufe {lv + 1} ansehen</Btn> : <Btn full to="/training">Fertig</Btn>}<Btn full kind="ghost" onClick={() => { setOut(null); setRun(run + 1); }}>Noch einmal</Btn></>}>
      {d !== null && d < -5 && <section class="card"><h2>Was gegen den Druck hilft</h2><p>Wissen fehlt dir hier nicht. Übe den Ablauf: Hängst du länger als die halbe Aufgabenzeit, markieren und weiter. Dreimal lang ausatmen dauert 30 Sekunden und kostet dich höchstens eine Aufgabe.</p><Btn full kind="soft" to="/atmen">Atemübung öffnen</Btn></section>}</ResultView>; }
  return <div class="intro stressp"><button type="button" class="round plain" aria-label="Zurück" onClick={() => go('/training')}><Icon n="x" /></button><h1>Stresstraining</h1><p>Zwölf Aufgaben, knappe Zeit und ein Saal, der nicht stillhält. So überrascht dich am Testtag nichts mehr.</p>
    <div class="lvls" role="radiogroup" aria-label="Stufe">{STRESS.map(s => { const lock = s.n > open, best = p.rec[`stress:${s.n}`] ?? 0; return <button type="button" key={s.n} role="radio" aria-checked={lv === s.n} disabled={lock} class={lv === s.n ? 'on' : ''} onClick={() => { play('tap'); setLv(s.n); }}><b>{s.n}. {s.name}</b><small>{lock ? `Offen ab ${pct(STRESS_PASS)} in Stufe ${s.n - 1}` : s.text}</small>{best > 0 && <span class="tag">{best} %</span>}{lock && <Icon n="lock" s={18} />}</button>; })}</div>
    <div class="row set"><span><b>Saalgeräusche</b><small>{noise && set.sound ? 'Am besten mit Kopfhörern' : 'Aus'}</small></span><Switch label="Saalgeräusche" on={noise && set.sound} set={v => { setNoise(v); if (v && !set.sound) setSettings({ sound: true }); }} /></div>
    <p class="note"><Icon n="wind" s={22} /><span>Kopf leer? Der Knopf mit dem Wind hält die Uhr an und führt dich durch drei Atemzüge. <a class="link" href="#/atmen">Vorher ausprobieren</a></span></p>
    <Btn full onClick={() => { play('tap'); setRun(run + 1); }}>Türen schließen, Test beginnt</Btn></div>;
}
export function Breathe() {
  const [r, setR] = useState(6), [on, set] = useState(0), [done, end] = useState(false);
  return <div class="page breathp"><Head title="Durchatmen" back="/training" sub="4 Sekunden ein, 6 Sekunden aus" />
    {on ? <section class="card br-c"><Breath key={on} rounds={r} onDone={() => { end(true); set(0); }} /><Btn kind="ghost" onClick={() => set(0)}>Beenden</Btn></section>
      : <section class="card br-c"><Me mood={done ? 'joy' : 'happy'} size={150} /><h2>{done ? 'Gut gemacht' : 'Bereit?'}</h2><p>{done ? 'Merk dir das Gefühl. Am Testtag reichen drei Atemzüge, um es wiederzufinden.' : 'Setz dich aufrecht hin und lass die Schultern sinken. Das lange Ausatmen bremst den Puls.'}</p><Seg label="Dauer" opts={[[6, '1 min'], [18, '3 min'], [30, '5 min']]} v={r} set={setR} /><Btn full onClick={() => { end(false); set(Date.now()); }}>{done ? 'Noch einmal' : 'Beginnen'}</Btn></section>}
    <section class="card"><h2>Wenn der Kopf leer ist</h2><ol class="lsteps"><li><b>Stift weglegen</b><span>Wer weiterrät, verkrampft nur mehr.</span></li><li><b>Dreimal lang ausatmen</b><span>Das dauert 30 Sekunden.</span></li><li><b>Zur leichtesten Aufgabe</b><span>Der erste Treffer bringt den Kopf zurück. Die schwere kommt später noch einmal dran.</span></li></ol><Btn full kind="soft" to="/play/stress">Unter Druck üben</Btn></section></div>;
}

/* ═════════ Einstufungstest ═════════ */
const LV: Record<Level, [string, string]> = { sitzt: ['sitzt', 'check'], wackelt: ['wackelt noch', 'wave'], luecke: ['Lücke', 'target'] };
export function PlaceScreen({ id }: { id?: string }) {
  const { p } = useStore(), b = BLOCKS.find(x => x.id === id);
  if (id && !b) return <Gone text="Diesen Teil gibt es nicht." to="/play/einstufung" />;
  if (b) return <PlaceRun key={b.id} b={b} />;
  const left = BLOCKS.filter(x => !blockDone(p, x.id));
  return <div class="intro placep"><button type="button" class="round plain" aria-label="Zurück" onClick={() => go('/lernen')}><Icon n="x" /></button><h1>Was kannst du schon?</h1><p>Zu jedem Thema kommt eine Aufgabe, bei einem Treffer eine schwerere. Was sicher sitzt, darfst du überspringen. Deine Lücken kommen im Lernplan zuerst.</p>
    <ul class="plb">{BLOCKS.map(x => { const d = blockDone(p, x.id); return <li key={x.id}><a class="alt" href={`#/play/einstufung/${x.id}`} data-w="see"><Icon n={d ? 'check' : x.icon} s={26} /><span><b>{x.title}</b><small>{d ? 'Erledigt. Du kannst ihn wiederholen.' : `${x.sub}, ${plural(x.skills.length, 'Thema', 'Themen')}`}</small></span><Icon n="chev" s={18} /></a></li>; })}</ul>
    {left.length > 0 ? <Btn full to={`/play/einstufung/${left[0].id}`}>{left.length === BLOCKS.length ? `Mit ${left[0].title} beginnen` : `Weiter mit ${left[0].title}`}</Btn> : <Btn full to="/plan">Zum Lernplan</Btn>}<p class="mut ctr">Du kannst nach jedem Teil aufhören.</p></div>;
}
function PlaceRun({ b }: { b: Block }) {
  const r = useMemo(() => new Rng(newSeed()), []), used = useRef(new Set<string>()), lv = useRef(new Map<string, Level>()), pick = (k: number, hard: boolean) => { const [a, s] = b.skills[k], t = probe(a, s, hard, used.current, r); used.current.add(t.tpl); return t; };
  const [k, setK] = useState(0), [hard, setHard] = useState(false), [t, setT] = useState<Task>(() => pick(0, false)), [c, setC] = useState<number | null>(null), [quit, setQuit] = useState(false), [end, setEnd] = useState(false), [skip, setSkip] = useState<Record<string, boolean>>({}), secs = useStopwatch(t.id), n = useRef(0);
  useEffect(() => { hold(true); return () => hold(false); }, []); useEffect(() => scrollTo(0, 0), [t.id, end]);
  const answer = (choice: number | null) => {
    const ok = choice !== null && t.options[choice].ok; record({ task: t, choice, secs: Math.max(1, secs()), mode: 'ort' }); n.current++; play('tap'); setC(null);
    const key = skillKey(...b.skills[k]);
    if (ok && !hard) { setHard(true); setT(pick(k, true)); return; }
    lv.current.set(key, hard ? levelFrom(true, ok) : 'luecke');
    if (k + 1 < b.skills.length) { setK(k + 1); setHard(false); setT(pick(k + 1, false)); return; }
    hold(false); setSkip(Object.fromEntries(skippable(state().p, lv.current).map(x => [`${x.area}/${x.l.id}`, true]))); play('pass'); setEnd(true);
  };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (end || quit || e.key !== 'Enter' || c === null || (e.target as HTMLElement).closest('.dock,.sheet')) return; e.preventDefault(); answer(c); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  if (end) {
    const by = (l: Level) => b.skills.filter(s => lv.current.get(skillKey(...s)) === l), sk = skippable(state().p, lv.current), next = BLOCKS.find(x => x.id !== b.id && !blockDone(state().p, x.id));
    const save = (to: string) => { orient(b.id, lv.current, sk.filter(x => skip[`${x.area}/${x.l.id}`])); go(to); };
    return <div class="intro placep done"><h1>{b.title}: dein Stand</h1><p>{by('sitzt').length === b.skills.length ? 'Alles sitzt. Hier musst du nur noch frisch halten.' : by('luecke').length === 0 ? 'Keine echte Lücke. An ein paar Stellen fehlt noch Übung.' : by('luecke').length === 1 ? 'Eine Lücke gefunden. Sie kommt in deinem Plan nach vorn.' : `${by('luecke').length} Lücken gefunden. Sie kommen in deinem Plan nach vorn.`}</p>
      <ul class="plv">{(['luecke', 'wackelt', 'sitzt'] as Level[]).flatMap(l => by(l).map(([a, s]) => <li key={`${a}${s}`} class={l}><Icon n={LV[l][1]} s={20} w={2.4} /><b>{CONTENT[a].skills[s]}</b><span>{LV[l][0]}</span></li>))}</ul>
      {sk.length > 0 && <section class="card"><h2>{sk.length === 1 ? 'Diese Lektion kannst du überspringen' : `Diese ${sk.length} Lektionen kannst du überspringen`}</h2>{sk.map(x => { const q = `${x.area}/${x.l.id}`; return <div class="row set" key={q} style={{ '--h': AREA[x.area].hue } as Record<string, number>}><AreaIcon a={x.area} s={24} /><span><b>{x.l.title}</b><small>{skip[q] ? 'wird übersprungen' : 'bleibt im Pfad'}</small></span><Switch label={`${x.l.title} überspringen`} on={!!skip[q]} set={v => setSkip({ ...skip, [q]: v })} /></div>; })}</section>}
      <Btn full onClick={() => save(next ? '/play/einstufung' : '/plan')}>Übernehmen</Btn></div>;
  }
  const done = b.skills.slice(0, k).length;
  return <div class="play place"><PlayBar h={`Einstufung ${b.title}`} v={(done + (hard ? .5 : 0)) / b.skills.length} onQuit={() => setQuit(true)}><span class="tag">{k + 1}/{b.skills.length}</span></PlayBar>
    <main class="play-main fwd" key={t.id}>{hard && <div class="tagline"><span class="tag">Gegenprobe, etwas schwerer</span></div>}<TaskView task={t} choice={c} choose={setC} /></main>
    <div class="dock two"><Btn full kind="soft" onClick={() => answer(null)}>Weiß ich nicht</Btn><Btn full disabled={c === null} onClick={() => answer(c)}>Weiter</Btn></div>
    {quit && <Quit onStay={() => setQuit(false)} onQuit={() => go('/play/einstufung')} text={`Dieser Teil beginnt dann von vorn. Es fehlen noch ${plural(b.skills.length - k, 'Thema', 'Themen')}.`} />}</div>;
}
