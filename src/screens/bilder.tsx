import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { BART } from '../components/bilder-art';
import { Icon } from '../components/icons';
import { PlayBar, Quit, useZeigen } from '../components/player';
import { FachZeile } from '../components/fachtext';
import { inline } from '../components/rich';
import { DayNext } from '../components/tag';
import { Btn, Head } from '../components/ui';
import { BILD, BILD_GROUPS, BILDER, type Bild, type Spot } from '../content/bilder';
import { bildAfter, bilderDue, bildQuiz, bildState, dayNum, dueText, type Ask } from '../core/bilder';
import { pct } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { useZeichnen } from '../lib/zeichnen';
import { drillDone, hold, patch, state, today, useStore } from '../state/store';
import { DrillEnd } from './calc';
import { Gone } from './lesson';

const W = 360, H = 340;
/** Bild mit antippbaren Orten. lit: hervorgehoben, seen: schon besucht, mark: Farbe je Ort nach einer Antwort */
function Picture({ b, lit, seen, tap, mark, nums, label }: { b: Bild; lit?: number | null; seen?: Set<number>; tap?: (i: number) => void; mark?: Record<number, 'ok' | 'no'>; nums?: boolean; label?: (i: number) => string }) {
  const A = BART[b.id], ref = useZeichnen<HTMLDivElement>(b.id, !!nums, 2600);
  return <div ref={ref} class={`bild ${lit !== null && lit !== undefined ? 'dim' : ''}`} data-w={b.w}><svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><g class="bl-back">{A.back()}</g>{b.spots.map((s, i) => <g key={s.id} class={`bl-o ${lit === i ? 'lit' : ''} ${mark?.[i] ?? ''}`}>{A.on[s.id]()}</g>)}</svg>
    {b.spots.map((s, i) => { const [x, y, w, h] = s.at, st = { left: `${x / W * 100}%`, top: `${y / H * 100}%`, width: `${w / W * 100}%`, height: `${h / H * 100}%` }, inner = nums ? <span class={`bl-n ${seen?.has(i) ? 'on' : ''}`}>{seen?.has(i) ? <Icon n="check" s={14} w={3} /> : i + 1}</span> : mark?.[i] ? <span class={`bl-n ${mark[i]}`}><Icon n={mark[i] === 'ok' ? 'check' : 'x'} s={14} w={3} /></span> : null;
      return tap ? <button type="button" key={s.id} class="bl-b" style={st} aria-label={label?.(i) ?? s.n} aria-pressed={nums ? lit === i : undefined} onClick={() => tap(i)}>{inner}</button> : inner && <span key={s.id} class="bl-b" style={st}>{inner}</span>; })}</div>;
}
export function BildList({ list }: { list: Bild[] }) {
  const { p } = useStore(), day = today();
  return <div class="bilds">{list.map(b => { const s = bildState(p, b.id); return <a key={b.id} class="bildl" href={`#/bilder/${b.id}`} onClick={() => play('tap')}><span class="bl-th" data-w={b.w} aria-hidden="true"><svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">{BART[b.id].back()}{b.spots.map(x => <g key={x.id}>{BART[b.id].on[x.id]()}</g>)}</svg></span><b>{b.title}</b><small>{b.sub}</small>{s.due && <span class={`bl-s ${s.due <= day ? 'due' : ''}`}>{dueText(s.due, day)}</span>}</a>; })}</div>;
}
export function Bilder() {
  const { p } = useStore(), due = bilderDue(p, today());
  return <div class="page bilderp"><Head title="Merkbilder" back="/bibliothek" sub="Szenen, in denen jeder Gegenstand für einen Fakt steht" />
    <p class="mut secp">Sieh dir eine Szene in Ruhe an und lass dich danach abfragen. Das Bild kommt wieder, bevor es verblasst: nach 1, 3, 7, 16 und 35 Tagen.</p>
    {due.length > 0 && <section><h2 class="sec">Heute fällig</h2><BildList list={due} /></section>}
    {BILD_GROUPS.map(([g, t]) => <section key={g}><h2 class="sec">{t}</h2><BildList list={BILDER.filter(b => b.g === g && !due.includes(b))} /></section>)}</div>;
}
const cap = (s: Spot) => s.nom ?? s.n.replace(/^(den|das|die) /, m => ({ 'den ': 'Der ', 'das ': 'Das ', 'die ': 'Die ' })[m]!);
export function BildScreen({ id }: { id: string }) {
  const b = BILD[id], { p } = useStore(), [at, set] = useState<number | null>(null), [seen, see] = useState<Set<number>>(new Set());
  if (!b) return <Gone text="Dieses Merkbild gibt es nicht." to="/bilder" />;
  const n = b.spots.length, open = (i: number) => { play('bubble'); set(i); see(new Set([...seen, i])); }, s = at === null ? null : b.spots[at], st = bildState(p, id), all = seen.size === n;
  return <div class="page bildp" data-w={b.w}><Head title={b.title} back="/bilder" sub={b.sub} />
    <div class="bild-g"><Picture b={b} lit={at} seen={seen} tap={open} nums />
      <div class="bild-t" aria-live="polite">{s ? <div key={at}><small>{cap(s)}</small><h2>{inline(s.f)}</h2><p><FachZeile t={s.t} titel={s.f} /></p></div> : <div><h2>So geht es</h2><p>{b.tale}</p><p class="mut">Tippe der Reihe nach auf die Zahlen.</p></div>}
        <div class="bild-b"><button type="button" class="round" aria-label="Voriger Gegenstand" disabled={!at} onClick={() => open(at! - 1)}><Icon n="left" s={22} /></button><span>{at === null ? `${n} Gegenstände` : `${at + 1} von ${n}`}</span><button type="button" class="round" aria-label="Nächster Gegenstand" disabled={at === n - 1} onClick={() => open(at === null ? 0 : at + 1)}><Icon n="right" s={22} /></button></div></div></div>
    <Btn full kind={all || st.box ? undefined : 'soft'} to={`/play/bild/${id}`}>{all || st.box ? 'Jetzt abfragen' : 'Direkt abfragen'}</Btn>{st.due && <p class="mut ctr">Bestes Ergebnis {pct(st.best / 100)}, {dueText(st.due, today())}</p>}</div>;
}
export function BildQuizScreen({ id }: { id: string }) {
  const [n, set] = useState(0), b = BILD[id];
  if (!b) return <Gone text="Dieses Merkbild gibt es nicht." to="/bilder" />;
  return <QuizRun key={n} b={b} again={() => set(n + 1)} />;
}
function QuizRun({ b, again }: { b: Bild; again: () => void }) {
  const [list, setList] = useState<(Ask & { again?: boolean })[]>(() => bildQuiz(b, new Rng(newSeed()))), [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null), [quit, setQuit] = useState(false), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), first = useRef<Record<string, boolean>>({}), t0 = useRef(Date.now()), base = useMemo(() => list.length, []);
  useEffect(() => { hold(true); return () => hold(false); }, []); useEffect(() => scrollTo(0, 0), [i]);
  const q = list[i], s = b.spots[q.at], ok = pick === q.at, good = Object.values(first.current).filter(Boolean).length, bad = b.spots.filter((_, k) => first.current[`frei${k}`] === false || first.current[`b${k}`] === false);
  const key = q.k === 'frei' ? `frei${q.at}` : `b${q.at}`;
  const choose = (k: number) => { if (pick !== null) return; const right = k === q.at; play(right ? 'right' : 'wrong'); if (!(key in first.current)) first.current[key] = right; if (!right) setList(l => [...l, { ...q, again: true }]); setPick(k); };
  const next = () => {
    if (i + 1 < list.length) { setPick(null); setI(i + 1); return; }
    const share = good / base, day = today(), after = bildAfter(bildState(state().p, b.id), share, day), r = drillDone(`bild:${b.id}`, Math.round(share * 100), { xp: good * 2, n: base, ok: good, secs: Math.min(900, (Date.now() - t0.current) / 1000) }), p = state().p;
    patch({ rec: { ...p.rec, [`bildbox:${b.id}`]: after.box, [`bildtag:${b.id}`]: dayNum(after.due) } }); hold(false); play(share >= .8 ? 'pass' : 'pearl'); setEnd(r);
  };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (quit || pick === null || e.key !== 'Enter' || (e.target as HTMLElement).closest('button')) return; next(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  useZeigen(pick !== null);
  if (end) { const st = bildState(state().p, b.id), share = good / base; return <DrillEnd hue={205} title={`${good} von ${base}`} sub={share >= .8 ? 'Das Bild sitzt. Bis zum nächsten Mal bleibt es liegen.' : 'Schau dir die Szene noch einmal an. Morgen frage ich wieder.'} {...end} mood={share >= .8 ? 'wow' : 'happy'} stats={[]} actions={<><DayNext /><Btn full kind="ghost" onClick={again}>Noch einmal</Btn></>}>
    {bad.length > 0 && <section class="card"><h2>Hier lohnt ein zweiter Blick</h2><ul class="ana">{bad.map(x => <li key={x.id}><b>{inline(x.f)}</b><span class="n">{cap(x)}</span><p>{inline(x.t)}</p></li>)}</ul></section>}
    <section class="card"><h2>Nächste Abfrage</h2><p>{st.due ? `Dieses Bild ist ${dueText(st.due, today()).replace('wieder', '').trim()} dran. ` : ''}Der Abstand wächst mit jedem Mal, das klappt.</p></section></DrillEnd>; }
  const mark = pick === null || q.k === 'frei' ? undefined : ok ? { [q.at]: 'ok' as const } : { [q.at]: 'ok' as const, ...(q.k === 'zeig' ? { [pick]: 'no' as const } : {}) }, free = i >= base / 2 && q.k === 'frei';
  return <div class="play bildq" data-w={b.w}><PlayBar h={`Merkbild ${b.title}`} v={Math.min(1, (i + (pick === null ? 0 : 1)) / list.length)} onQuit={() => (i ? setQuit(true) : go(`/bilder/${b.id}`))}><span class="tag">{q.again ? 'Noch einmal' : free ? 'Ohne Bild' : 'Mit Bild'}</span></PlayBar>
    <main class="play-main fwd" key={i}><h2 class="bq">{q.k === 'zeig' ? <>Tippe auf: {inline(s.f)}</> : q.k === 'was' ? 'Wofür steht dieser Gegenstand?' : inline(s.q)}</h2>
      {q.k !== 'frei' && <Picture b={b} lit={q.k === 'was' || pick !== null ? q.at : null} tap={q.k === 'zeig' && pick === null ? choose : undefined} mark={mark} label={k => cap(b.spots[k])} />}
      {q.k !== 'zeig' && <div class="opts">{q.opts.map((o, k) => (pick === null || o === q.at || o === pick) && <button type="button" key={o} disabled={pick !== null} class={`opt ${pick === null ? '' : o === q.at ? 'ok' : o === pick ? 'no' : 'off'}`} onClick={() => choose(o)}><span class="ol">{pick !== null && o === q.at ? <Icon n="check" s={18} w={3} /> : pick === o ? <Icon n="x" s={18} w={3} /> : 'ABCD'[k]}</span><span class="ot">{inline(b.spots[o].f)}</span></button>)}</div>}
      {pick !== null && <div class={`bild-a ${ok ? 'ok' : 'no'}`} role="status"><b>{ok ? 'Richtig' : <>{cap(s)} steht für {inline(s.f)}</>}</b><p>{inline(s.t)}</p></div>}</main>
    <div class="dock">{pick === null ? <p class="mut ctr">{q.k === 'zeig' ? 'Tippe ins Bild' : 'Wähle eine Antwort'}</p> : <Btn full onClick={next}>{i + 1 < list.length ? 'Weiter' : 'Auswerten'}</Btn>}</div>
    {quit && <Quit onStay={() => setQuit(false)} onQuit={() => go(`/bilder/${b.id}`)} text="Diese Abfrage zählt dann nicht." />}</div>;
}
