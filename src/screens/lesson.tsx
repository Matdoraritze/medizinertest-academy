import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { BossArt } from '../components/bosses';
import { BossRun } from '../components/bossfight';
import { Figure } from '../components/figure';
import { Icon, Pearl } from '../components/icons';
import { Me, PlayBar, Practice, Quit, TestRun, type Outcome } from '../components/player';
import { ResultView } from '../components/result';
import { inline, Rich } from '../components/rich';
import { Btn } from '../components/ui';
import { WIDGETS } from '../components/widgets';
import { Scene } from '../components/world';
import { lessonsOf } from '../content';
import { AREA } from '../core/areas';
import { BOSSES } from '../core/boss';
import { lessonState } from '../core/engine';
import { lessonKey } from '../core/model';
import { passOf, practiceSteps, repairSteps, testSecs, testSteps } from '../core/rounds';
import type { AreaId, LearnCard, Lesson, Step, Task } from '../core/types';
import { duration, pct } from '../lib/format';
import { Rng } from '../lib/rng';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { useSwipe } from '../lib/swipe';
import { hold, learnDone, practiceDone, recentTemplates, state, testDone, today, type TestResult } from '../state/store';

type Phase = 'learn' | 'practice' | 'practiced' | 'intro' | 'test' | 'fight' | 'result' | 'repair' | 'repaired';
export function LessonScreen({ area, id, phase: want }: { area: AreaId; id: string; phase?: string }) {
  const ls = lessonsOf(area), i = ls.findIndex(l => l.id === id), l = ls[i], home = `/lernen/${area}`;
  if (!l) return <Gone text="Diese Lektion gibt es nicht." to="/lernen" />;
  if (lessonState(state().p, area, i) === 'locked') return <Gone text={`Bestehe zuerst „${ls[i - 1].title}“, dann öffnet sich diese Lektion.`} to={home} />;
  return <Run key={`${area}${id}${want}`} area={area} l={l} i={i} want={want} home={home} next={ls[i + 1]} />;
}
export const Gone = ({ text, to }: { text: string; to: string }) => <div class="gone"><Me mood="think" size={140} /><h1>Hier geht es nicht weiter</h1><p>{text}</p><Btn to={to}>Zurück</Btn></div>;

function Run({ area, l, i, want, home, next }: { area: AreaId; l: Lesson; i: number; want?: string; home: string; next?: Lesson }) {
  const a = AREA[area], boss = l.id === 'boss', st = state().p.lessons[lessonKey(area, l.id)];
  const first: Phase = boss ? 'intro' : want === 'learn' ? 'learn' : want === 'practice' ? 'practice' : want === 'test' ? 'intro' : !st?.learn ? 'learn' : !st.practice ? 'practice' : 'intro';
  const [phase, setPhase] = useState<Phase>(first), [round, setRound] = useState(0), [out, setOut] = useState<Outcome | null>(null), [res, setRes] = useState<TestResult | null>(null), [fought, setFought] = useState(false), B = BOSSES[area];
  const seen = useRef(new Set<string>()), wrong = useRef<Task[]>([]), pass = passOf(l), exit = () => go(home);
  const steps = useMemo<Step[]>(() => {
    const rec = recentTemplates();
    if (phase === 'practice') return practiceSteps(state().p, today(), area, l, rec);
    if (phase === 'repair') return repairSteps(area, wrong.current, l, rec);
    if (phase === 'intro') return testSteps(area, l, rec, seen.current);
    return [];
  }, [phase === 'test' ? 'intro' : phase, round]);
  const keep = useRef<Step[]>([]); if (phase === 'intro') keep.current = steps;
  const to = (p: Phase) => { setRound(r => r + 1); setPhase(p); scrollTo(0, 0); };
  const note = (o: Outcome) => { o.results.forEach(r => r.task && seen.current.add(r.task.tpl)); wrong.current = o.results.filter(r => r.task && !r.ok).map(r => r.task!); };
  if (phase === 'learn') return <Learn cards={l.learn} l={l} area={area} onExit={exit} onDone={() => { learnDone(area, l); to('practice'); }} />;
  if (phase === 'practice' || phase === 'repair') return <Practice hue={a.hue} key={round} steps={steps} mode="lesson" onExit={exit} onDone={o => { note(o); setOut(o); practiceDone(area, l, o.share, o.results); setPhase(phase === 'repair' ? 'repaired' : 'practiced'); scrollTo(0, 0); }} />;
  if (phase === 'practiced' || phase === 'repaired') { const ok = out!.share >= .5; return <ResultView hue={a.hue} w={area} o={out!} title={ok ? 'Übung geschafft' : 'Das braucht noch etwas'} sub={l.title} xp={out!.xp} actions={<>{ok ? <><Btn full hue={a.hue} onClick={() => to('intro')}>Zum Abschlusstest</Btn><Btn full kind="ghost" onClick={() => to('practice')}>Noch eine Übungsrunde</Btn></> : <><Btn full hue={a.hue} onClick={() => to('repair')}>Fehler gezielt nacharbeiten</Btn><Btn full kind="ghost" onClick={() => to('intro')}>Trotzdem zum Test</Btn></>}</>} />; }
  if (phase === 'fight') return <BossRun key={round} area={area} h={a.hue} steps={keep.current} secs={testSecs(keep.current, l)} pass={pass} onExit={exit} onDone={(o, bonus) => { note(o); const r = testDone(area, l, o.share, pass, o.results, bonus); setOut(o); setRes(r); setFought(true); setPhase('result'); scrollTo(0, 0); }} />;
  if (phase === 'test') return <TestRun hue={a.hue} steps={keep.current} secs={testSecs(keep.current, l)} onExit={exit} onDone={o => { note(o); const r = testDone(area, l, o.share, pass, o.results); setFought(false); setOut(o); setRes(r); play(r.passed ? 'pass' : 'fail'); setPhase('result'); scrollTo(0, 0); }} />;
  if (phase === 'result') return <ResultView hue={a.hue} w={area} o={out!} passed={res!.passed} stars={res!.stars} need={pass} xp={out!.xp + res!.xp} pearls={res!.pearls}
    art={boss && fought ? <BossArt area={area} mood={res!.passed ? 'beaten' : 'calm'} t={area === 'quanti' ? 0 : res!.passed ? 1 : .2} size={210} name={B.name} patches={Array(10).fill(res!.passed)} /> : undefined}
    title={boss && fought ? (res!.passed ? `${B.name} ist besiegt!` : `${B.name} war stärker`) : res!.passed ? (boss ? 'Pfad gemeistert!' : out!.share >= .999 ? 'Fehlerfrei!' : 'Bestanden!') : 'Noch nicht ganz'} sub={boss && fought && res!.passed ? (res!.first ? `Pfad gemeistert. ${B.name} zieht in dein Aquarium.` : l.title) : res!.passed ? (res!.first && next ? `„${next.title}“ ist jetzt offen.` : l.title) : `Zum Bestehen brauchst du ${pct(pass)}. Bis dahin bleibt die nächste Lektion geschlossen.`}
    actions={res!.passed ? <>{next ? <Btn full hue={a.hue} to={`/lesson/${area}/${next.id}`}>{next.id === 'boss' ? 'Zum großen Abschlusstest' : 'Nächste Lektion'}</Btn> : boss ? <Btn full hue={a.hue} to="/aquarium">Zum Aquarium</Btn> : <Btn full hue={a.hue} to="/">Zur Startseite</Btn>}<Btn full kind="ghost" to={home}>Zum Pfad</Btn></> : <><Btn full hue={a.hue} onClick={() => to('repair')}>Fehler gezielt nacharbeiten</Btn><Btn full kind="soft" onClick={() => to('intro')}>{boss && fought ? 'Revanche' : 'Test wiederholen'}</Btn>{l.learn.length > 0 && <Btn full kind="ghost" onClick={() => to('learn')}>Erklärungen noch einmal ansehen</Btn>}</>} />;
  // Testbeschreibung
  const n = steps.filter(s => s.t === 'task' && !s.filler).length, secs = testSecs(steps, l), grids = steps.filter(s => s.t === 'grid'), memo = steps.find(s => s.t === 'persons' || s.t === 'figures') as { n: number; secs: number; t: string } | undefined;
  if (boss) return <div class="intro bossi" style={{ '--h': a.hue } as Record<string, number>}><button type="button" class="round plain" aria-label="Zurück" onClick={exit}><Icon n="x" /></button>
    <div class="b-hero" data-w={area}><Scene w={area} cls="lair" /><BossArt area={area} size={330} name={B.name} t={.12} /><h1>{B.name}</h1><b class="b-kind">{B.kind}</b></div><p>{B.story}</p>
    <ul class="facts">{B.rules.map(([ic, x]) => <li key={x}>{ic === 'pearl' ? <Pearl s={24} /> : <Icon n={ic} />}<span>{x}</span></li>)}{memo && <li><Icon n="eye" /><span><b>{memo.n} {memo.t === 'persons' ? 'Personen' : 'Figuren'}</b> in {duration(memo.secs)} einprägen, dann beginnt der Kampf.</span></li>}<li><Icon n="heart" /><span>{grids.length ? <>Besiegt ab <b>{pct(pass)}</b> der möglichen Punkte.</> : <><b>{Math.ceil(n * pass - 1e-9)} Treffer</b> besiegen {B.name}. Beim <b>{n - Math.ceil(n * pass - 1e-9) + 1}. Fehler</b> ist der Kampf vorbei.</>}</span></li></ul>
    <Btn full hue={a.hue} onClick={() => setPhase('fight')}>Kampf beginnen</Btn><Btn full kind="ghost" onClick={() => setPhase('test')}>Lieber als normaler Test</Btn></div>;
  return <div class="intro" style={{ '--h': a.hue } as Record<string, number>}><button type="button" class="round plain" aria-label="Zurück" onClick={exit}><Icon n="x" /></button>
    <Me mood="focus" size={150} /><span class="tag">Lektion {i + 1}</span><h1>Abschlusstest: {l.title}</h1>
    <ul class="facts">{memo && <li><Icon n="eye" /><span><b>{memo.n} {memo.t === 'persons' ? 'Personen' : 'Figuren'}</b> in {duration(memo.secs)} einprägen</span></li>}{grids.length ? <li><Icon n="target" /><span><b>{grids.length} {grids.length === 1 ? 'Raster' : 'Raster'}</b>, je mit eigener Uhr</span></li> : <li><Icon n="clipboard" /><span><b>{n} Aufgaben</b> in {duration(secs)}</span></li>}<li><Icon n="flag" /><span>Bestanden ab <b>{grids.length ? pct(pass) : `${Math.ceil(n * pass - 1e-9)} von ${n}`}</b>{grids.length ? ' der möglichen Punkte' : ' richtigen'}</span></li><li><Icon n="lock" /><span>Keine Hilfe. Auswertung und Erklärungen kommen danach.</span></li></ul>
    <Btn full hue={a.hue} onClick={() => setPhase('test')}>Test starten</Btn></div>;
}

/* ── Phase A: Lernen ── */
function Learn({ cards, l, area, onDone, onExit }: { cards: LearnCard[]; l: Lesson; area: AreaId; onDone: () => void; onExit: () => void }) {
  const [i, set] = useState(0), [quit, setQuit] = useState(false), [ok, setOk] = useState(false), c = cards[i], hue = AREA[area].hue, was = useRef(0), dir = i > was.current ? 'fwd' : i < was.current ? 'bwd' : '';
  useEffect(() => { was.current = i; }, [i]);
  useEffect(() => { hold(true); return () => hold(false); }, []);
  useEffect(() => { setOk(c.k !== 'check' && c.k !== 'example'); scrollTo(0, 0); }, [i]);
  const next = () => { play('tap'); if (i + 1 < cards.length) set(i + 1); else onDone(); };
  const swipe = useSwipe({ left: ok ? next : undefined, right: i ? () => set(i - 1) : undefined });
  useEffect(() => { const k = (e: KeyboardEvent) => { if (quit || (e.target as HTMLElement).closest('input,.dock,.sheet')) return; if ((e.key === 'Enter' || e.key === 'ArrowRight') && ok) { if ((e.target as HTMLElement).closest('button') && e.key === 'Enter') return; next(); } if (e.key === 'ArrowLeft' && i) set(i - 1); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });
  return <div class="play learn" style={{ '--h': hue } as Record<string, number>}><PlayBar v={(i + (ok ? 1 : .4)) / cards.length} onQuit={() => (i ? setQuit(true) : onExit())} />
    <main class={`play-main ${dir}`} key={i} ref={swipe}><p class="crumb">{l.title}</p><Card c={c} ok={() => setOk(true)} seed={i + l.id.length * 7} /></main>
    <div class="dock two-b">{i > 0 && <button type="button" class="round" aria-label="Vorige Karte" onClick={() => set(i - 1)}><Icon n="left" /></button>}<Btn full hue={hue} disabled={!ok} onClick={next}>{i + 1 < cards.length ? 'Weiter' : 'Jetzt üben'}</Btn></div>
    {quit && <Quit onStay={() => setQuit(false)} onQuit={onExit} text="Du kannst die Erklärungen jederzeit von vorn beginnen." />}</div>;
}
function Card({ c, ok, seed }: { c: LearnCard; ok: () => void; seed: number }) {
  if (c.k === 'text') return <article class="lc"><h1>{inline(c.title)}</h1>{c.fig && <Figure f={c.fig} solved />}<Rich text={c.body} /></article>;
  if (c.k === 'steps') return <article class="lc"><h1>{inline(c.title)}</h1>{c.body && <Rich text={c.body} />}<ol class="lsteps">{c.steps.map(([t, d], i) => <li key={i} style={{ animationDelay: `${i * .09}s` }}><b>{inline(t)}</b><span>{inline(d)}</span></li>)}</ol></article>;
  if (c.k === 'example') return <Example c={c} ok={ok} />;
  if (c.k === 'widget') { const W = WIDGETS[c.w]; return <article class="lc"><h1>{inline(c.title)}</h1><Rich text={c.body} /><div class="widget"><W /></div></article>; }
  return <Check c={c} ok={ok} seed={seed} />;
}
/** Beispiel wird Schritt für Schritt aufgedeckt – erst selbst denken */
function Example({ c, ok }: { c: Extract<LearnCard, { k: 'example' }>; ok: () => void }) {
  const [n, set] = useState(0), all = n > c.steps.length;
  return <article class="lc"><span class="tag">Beispiel</span><h1>{inline(c.title)}</h1><div class="exq"><Rich text={c.q} />{c.fig && <Figure f={c.fig} solved={all} />}</div>
    <ol class="exs">{c.steps.slice(0, n).map((s, i) => <li key={i}><Rich text={s} /></li>)}</ol>{all ? <div class="exr"><Icon n="check" w={3} /><Rich text={c.result} /></div> : <Btn full kind="soft" onClick={() => { play('bubble'); set(n + 1); if (n >= c.steps.length) ok(); }}>{n === 0 ? 'Ersten Schritt zeigen' : n < c.steps.length ? 'Nächster Schritt' : 'Ergebnis zeigen'}</Btn>}</article>;
}
function Check({ c, ok, seed }: { c: Extract<LearnCard, { k: 'check' }>; ok: () => void; seed: number }) {
  const o = useMemo(() => new Rng(seed * 131 + 5).shuffle(c.opts.map((t, i) => ({ t, ok: i === c.a }))), [c]), [no, setNo] = useState<number[]>([]), [yes, setYes] = useState(false);
  return <article class="lc"><span class="tag">Kurz geprüft</span>{c.fig && <Figure f={c.fig} />}<Rich text={c.q} cls="ckq" /><div class="opts">{o.map((x, i) => <button type="button" key={i} class={`opt ${yes && x.ok ? 'ok' : no.includes(i) ? 'no' : yes ? 'off' : ''}`} disabled={yes || no.includes(i)} onClick={() => { if (x.ok) { play('right'); setYes(true); ok(); } else { play('wrong'); setNo([...no, i]); } }}><span class="ol">{yes && x.ok ? <Icon n="check" s={18} w={3} /> : no.includes(i) ? <Icon n="x" s={18} w={3} /> : 'ABCDE'[i]}</span><span class="ot">{inline(x.t)}</span></button>)}</div>
    {yes ? <div class="exr"><Icon n="check" w={3} /><Rich text={c.ex} /></div> : no.length > 0 && <p class="mut">{no.length > 1 ? 'Geh in Ruhe zurück zur Erklärung und versuche es dann noch einmal.' : 'Noch nicht. Überleg noch einmal, was die letzte Karte gesagt hat.'}</p>}</article>;
}
