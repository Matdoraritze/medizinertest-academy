import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Figure } from '../components/figure';
import { Icon } from '../components/icons';
import { Me, PlayBar, Quit, useStopwatch, type Outcome, type Res } from '../components/player';
import { ResultView } from '../components/result';
import { inline, Rich } from '../components/rich';
import { DayNext } from '../components/tag';
import { Solution, TaskView } from '../components/task';
import { Btn } from '../components/ui';
import { topTraps, TRAPS } from '../core/coach';
import { fallRound, type Fall } from '../core/fallen';
import type { Mode } from '../core/model';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { hold, record, recentTemplates, roundDone, state } from '../state/store';

/** Erst den Grund finden, dann die richtige Antwort. Jeder der beiden Schritte zählt einen Punkt. */
export function FallRun({ falls, mode, onDone, onExit }: { falls: Fall[]; mode: Mode; onDone: (o: Outcome & { seen: number }) => void; onExit: () => void }) {
  const [i, setI] = useState(0), [part, setPart] = useState<'grund' | 'loesung'>('grund'), [pick, set] = useState<number | null>(null), [done, setDone] = useState(false), [trap, setTrap] = useState(false), [quit, setQuit] = useState(false);
  const f = falls[i], t = f.task, L = t.options[f.lotte], secs = useStopwatch(i), res = useRef<Res[]>([]), xp = useRef(0), seen = useRef(0), run = useRef(0), hit = useRef(false), sheet = useRef<HTMLDivElement>(null), last = i + 1 >= falls.length;
  useEffect(() => { hold(true); return () => hold(false); }, []);
  useEffect(() => { scrollTo(0, 0); }, [i]);
  useEffect(() => { if (done) sheet.current?.focus({ preventScroll: true }); }, [done]);
  const next = () => {
    if (part === 'grund') { setPart('loesung'); set(null); setDone(false); return; }
    if (last) { onDone({ results: res.current, share: res.current.reduce((s, r) => s + r.points, 0) / (res.current.length * 2), xp: xp.current, seen: seen.current }); return; }
    setPart('grund'); set(null); setDone(false); setI(i + 1);
  };
  const check = () => {
    if (pick === null || done) return;
    if (part === 'grund') { hit.current = f.dx[pick].ok; run.current = hit.current ? run.current + 1 : 0; if (hit.current) seen.current++; play(hit.current ? 'right' : 'wrong', run.current); setTrap(hit.current); }
    else { const r = record({ task: t, choice: pick, secs: secs(), mode }); run.current = r.ok ? run.current + 1 : 0; xp.current += r.xp; play(r.ok ? 'right' : 'wrong', run.current); res.current.push({ task: t, choice: pick, ok: r.ok, secs: secs(), budget: t.secs * 1.5, area: t.area, skill: t.skill, diff: t.diff, trap: r.trap, points: Number(hit.current) + Number(r.ok), of: 2 }); setTrap(r.ok); }
    setDone(true);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (quit || e.metaKey || e.ctrlKey || e.altKey) return; const n = /^[1-4]$/.test(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase()); if (part === 'grund' && !done && e.key.length === 1 && n >= 0 && n < f.dx.length) { play('tap'); set(n); return; } if (e.key === 'Enter' && !(e.target as HTMLElement).closest('.dock,.fb,.sheet')) { e.preventDefault(); if (done) next(); else check(); } };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });
  const T = L.trap && TRAPS[L.trap];
  return <div class={`play fallen ${done ? 'has-fb' : ''}`}><PlayBar h="Fallen-Trainer" v={(i + (part === 'loesung' ? .5 : 0) + (done ? .5 : 0)) / falls.length} onQuit={() => setQuit(true)} />
    <main class="play-main" key={`${i}${part}`}>
      {part === 'grund' ? <div class="q" data-task={t.id} data-l={f.lotte}>{t.figure && <Figure f={t.figure} />}{t.stem && <Rich text={t.stem} cls="stem" />}{t.ask && <Rich text={t.ask} cls="ask" />}
        <div class="lsays"><Me mood="think" size={84} fight /><p><small>Lotte antwortet</small><b>{inline(L.t)}</b></p></div>
        <h2 class="fq">Was stimmt daran nicht?</h2>
        <div class="opts" role="radiogroup" aria-label="Gründe">{f.dx.map((d, k) => <button type="button" key={k} role="radio" aria-checked={pick === k} class={`opt ${done ? (d.ok ? 'ok' : k === pick ? 'no' : 'off') : pick === k ? 'sel' : ''}`} disabled={done} onClick={() => { play('tap'); set(k); }}><span class="ol">{done && d.ok ? <Icon n="check" s={18} w={3} /> : done && k === pick ? <Icon n="x" s={18} w={3} /> : 'ABCD'[k]}</span><span class="ot">{inline(d.t)}</span></button>)}</div></div>
        : <><p class="fq2">Und was ist richtig?</p><TaskView task={t} choice={pick} choose={set} solved={done} cut={[f.lotte]} /></>}
    </main>
    {!done ? <div class="dock"><Btn full disabled={pick === null} onClick={check}>Prüfen</Btn></div>
      : <div class={`fb ${trap ? 'ok' : 'no'}`} role="status" tabIndex={-1} ref={sheet}><div class="fb-in"><div class="fb-h"><span class="fb-ic"><Icon n={trap ? 'check' : 'x'} s={22} w={3} /></span><h2>{part === 'grund' ? (trap ? 'Falle erkannt' : 'Der Grund war ein anderer') : trap ? 'Genau so' : 'Noch nicht ganz'}</h2></div>
        {part === 'grund' ? <div class="sol">{!trap && <div class="why r"><b>Der Grund</b><Rich text={L.why!} /></div>}{T && <p><b>{T.name}.</b> {inline(T.fix)}</p>}</div> : <Solution task={t} choice={pick} />}</div>
        <div class="fb-b"><Btn full kind="white" onClick={next}>{part === 'grund' ? 'Zur richtigen Antwort' : last ? 'Zum Ergebnis' : 'Weiter'}</Btn></div></div>}
    {quit && <Quit onStay={() => setQuit(false)} onQuit={onExit} text="Deine Antworten zählen trotzdem. Die Runde beginnt beim nächsten Mal neu." />}</div>;
}
export function FallenScreen() {
  const [n, again] = useState(0), [on, start] = useState(false), [out, setOut] = useState<{ o: Outcome & { seen: number }; xp: number; pearls: number; record: boolean } | null>(null), falls = useMemo(() => fallRound({ want: topTraps(state().p, Date.now()).slice(0, 3).map(t => t.trap), recent: recentTemplates() }), [n]), best = state().p.rec['fallen:best'] ?? 0;
  if (out) return <ResultView o={out.o} title={`${out.o.seen} von ${falls.length} Fallen erkannt`} sub={out.o.seen === falls.length ? 'Keine einzige ist dir durchgerutscht.' : 'Wer die Falle benennen kann, tappt im Test seltener hinein.'} record={out.record} xp={out.o.xp + out.xp} pearls={out.pearls} actions={<><DayNext /><Btn full kind="soft" onClick={() => { setOut(null); again(n + 1); }}>Noch eine Runde</Btn></>} />;
  if (!on) return <div class="intro"><button type="button" class="round plain" aria-label="Zurück" onClick={() => go('/training')}><Icon n="x" /></button><Me mood="skeptisch" size={150} fight /><h1>Lotte hat sich vertan</h1><p>Acht Aufgaben, acht falsche Antworten. Finde heraus, was schiefging, und dann die richtige Lösung.</p>{best > 0 && <p class="tag gold">Dein Bestwert: {best} von 8</p>}<Btn full onClick={() => start(true)}>Los</Btn></div>;
  return <FallRun key={n} falls={falls} mode="fallen" onExit={() => go('/training')} onDone={o => { const r = roundDone('fallen', o.results, o.seen); setOut({ o, ...r }); play('pass'); scrollTo(0, 0); }} />;
}
