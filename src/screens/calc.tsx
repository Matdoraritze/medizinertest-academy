import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Icon, Pearl } from '../components/icons';
import { useCountdown } from '../components/memo';
import { Me, PlayBar, Quit } from '../components/player';
import { inline } from '../components/rich';
import { Bubbles, Btn, Count, Head } from '../components/ui';
import { CALC, CALCS, hits, LEVELS, makeCalc, width, type Calc, type CalcKind } from '../core/calc';
import { fmt, plural } from '../lib/format';
import { newSeed } from '../lib/rng';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { drillDone, hold, state, useStore } from '../state/store';

const hue = (h: number) => ({ '--h': h }) as Record<string, number>;
export function CalcHub() {
  const { p } = useStore(), [open, setOpen] = useState<CalcKind | null>(null);
  return <div class="page"><Head title="Kopfrechnen" sub="Im Test gibt es keinen Taschenrechner" back="/training" />
    <p class="lead">60 Sekunden, eigenes Tastenfeld. Zwei richtige Antworten in Folge heben die Stufe an, und höhere Stufen bringen mehr Punkte.</p>
    <div class="kinds">{CALCS.map(c => { const b = p.rec[`calc:${c.id}`] ?? 0, o = open === c.id; return <section key={c.id} class="card kind" style={hue(c.hue)}>
      <a href={`#/play/calc/${c.id}`}><span class="ai"><Icon n={c.icon} s={24} /></span><span><b>{c.name}</b><small>{c.sub}</small></span>{b > 0 && <span class="tag">Rekord {b}</span>}<Icon n="chev" s={18} /></a>
      {c.tricks.length > 0 && <button type="button" class="link" aria-expanded={o} onClick={() => setOpen(o ? null : c.id)}><Icon n="bulb" s={16} /> {o ? 'Tricks schließen' : `${c.tricks.length} Tricks ansehen`}</button>}
      {o && <ul class="tricks">{c.tricks.map(([t, x]) => <li key={t}><b>{t}</b><p>{inline(x)}</p></li>)}</ul>}</section>; })}</div></div>;
}

export function CalcScreen({ kind }: { kind: string }) {
  const [n, setN] = useState(0), [on, setOn] = useState(false), c = CALC[kind as CalcKind];
  if (!c) { setTimeout(() => go('/kopfrechnen', true)); return null; }
  if (!on) return <div class="intro" style={hue(c.hue)}><button type="button" class="round plain" aria-label="Zurück" onClick={() => go('/kopfrechnen')}><Icon n="x" /></button><span class="sec-ic"><Icon n={c.icon} s={56} /></span><h1>{c.name}</h1><p>60 Sekunden. Tippe das Ergebnis ein, die richtige Zahl wird sofort erkannt.</p>{(state().p.rec[`calc:${kind}`] ?? 0) > 0 && <p class="tag gold">Dein Rekord: {state().p.rec[`calc:${kind}`]}</p>}<Btn full onClick={() => setOn(true)}>Los</Btn></div>;
  return <CalcRun key={n} kind={c.id} again={() => setN(n + 1)} />;
}

interface Hit { c: Calc; ok: boolean; secs: number; lv: number }
/** Startstufe nach bisherigem Rekord, damit Geübte nicht bei null anfangen */
const startLevel = (best: number) => (best >= 45 ? 3 : best >= 20 ? 2 : 1);
export function CalcRun({ kind, again }: { kind: CalcKind; again: () => void }) {
  const C = CALC[kind], best = useRef(state().p.rec[`calc:${kind}`] ?? 0).current, seed = useMemo(newSeed, []);
  const [i, setI] = useState(0), [lv, setLv] = useState(() => startLevel(best)), [, draw] = useState(0), [pts, setPts] = useState(0), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), [quit, setQuit] = useState(false);
  const log = useRef<Hit[]>([]), row = useRef(0), t0 = useRef(Date.now()), over = useRef(false), wait = useRef(0), score = useRef(0);
  // Eingabe liegt in einem Ref: Schnelles Tippen darf keine Ziffer verlieren, bevor neu gezeichnet ist
  const st = useRef<{ v: string; show: '' | 'ok' | 'no' | 'end'; bad: boolean }>({ v: '', show: '', bad: false }), { v, show, bad } = st.current, set = (x: Partial<typeof st.current>) => { st.current = { ...st.current, ...x }; draw(n => n + 1); };
  const c = useMemo(() => { let q = makeCalc(kind, lv, seed + i * 17); for (let k = 1; k < 9 && log.current.slice(-6).some(h => h.c.q === q.q); k++) q = makeCalc(kind, lv, seed + i * 17 + k * 1009); return q; }, [i]);
  useEffect(() => { hold(true); return () => { hold(false); clearTimeout(wait.current); }; }, []);
  const finish = () => {
    if (over.current) return; over.current = true; clearTimeout(wait.current); const L = log.current, ok = L.filter(h => h.ok).length;
    const r = drillDone(`calc:${kind}`, score.current, { xp: Math.min(40, ok * 2), n: L.length, ok, secs: 60 }); hold(false); play('pass'); setEnd(r); scrollTo(0, 0);
  };
  const left = useCountdown(60, !end, finish);
  const next = () => { t0.current = Date.now(); set({ show: '', v: '', bad: false }); setI(x => x + 1); };
  const done = (ok: boolean) => {
    log.current.push({ c, ok, secs: (Date.now() - t0.current) / 1000, lv }); play(ok ? 'right' : 'wrong');
    if (ok) { score.current += lv; setPts(score.current); row.current++; if (row.current >= 2 && lv < LEVELS) { row.current = 0; setLv(lv + 1); } } else { row.current = 0; setLv(Math.max(1, lv - 1)); }
    set({ show: ok ? 'ok' : 'end' }); wait.current = window.setTimeout(next, ok ? 260 : 1900);
  };
  const enter = (s: string) => {
    const now = st.current; if (now.show || over.current) return; set({ v: s }); if (hits(s, c.a)) { done(true); return; }
    if (s.length >= width(c.a) && s !== '−') { if (now.bad) { done(false); return; } set({ bad: true, show: 'no' }); play('wrong'); wait.current = window.setTimeout(() => set({ show: '', v: '' }), 320); }
  };
  const key = (k: string) => { const { v, show } = st.current; if (show === 'end') { clearTimeout(wait.current); next(); return; } if (show) return; play('tap'); if (k === 'del') set({ v: v.slice(0, -1) }); else if (k === '±') enter(v.startsWith('−') ? v.slice(1) : `−${v}`); else if (k === ',') { if (!v.includes(',')) enter(`${v || '0'},`); } else if (v.length < 8) enter(v + k); };
  const choose = (o: number) => { const { show } = st.current; if (show === 'end') { clearTimeout(wait.current); next(); return; } if (!show) { set({ v: fmt(o) }); done(o === c.a); } };
  const keys = useRef<(e: KeyboardEvent) => void>(() => { });
  keys.current = e => { if (end || quit || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; if (c.opts) { const n = Number(k); if (n >= 1 && n <= 4) { e.preventDefault(); choose(c.opts[n - 1]); } return; } const m = /^\d$/.test(k) ? k : k === ',' || k === '.' ? ',' : k === '-' ? '±' : k === 'Backspace' ? 'del' : ''; if (m) { e.preventDefault(); key(m); } };
  useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  if (end) return <DrillEnd hue={C.hue} title={`${pts} ${pts === 1 ? 'Punkt' : 'Punkte'}`} sub={end.record ? 'So viele wie noch nie!' : best > pts ? `Dein Rekord: ${best}` : best ? 'Genau dein Rekord. Einer mehr!' : pts ? 'Ein guter Anfang. Diese Zahl gilt es zu schlagen.' : 'Sieh dir unten die Tricks an und versuch es gleich noch einmal.'} {...end} stats={[[`${log.current.filter(h => h.ok).length}/${log.current.length}`, 'richtig'], [log.current.length ? `${fmt(60 / log.current.length, 1)} s` : '–', 'je Aufgabe']]} mood={end.record ? 'wow' : 'happy'} actions={<><Btn full onClick={again}>Noch einmal</Btn><Btn full kind="ghost" to="/kopfrechnen">Andere Übung</Btn></>}><Misses log={log.current} /></DrillEnd>;
  const [a, b = ''] = c.q.includes('?') ? c.q.split('?') : [`${c.q} ${c.opts ? '≈' : '='} `, ''];
  return <div class="play calc" style={hue(C.hue)}><PlayBar h="Kopfrechnen" v={left / 60} onQuit={() => setQuit(true)}><span class="score" aria-live="polite" aria-label={`${pts} Punkte`}>{pts}</span></PlayBar>
    <main class="calc-m"><div class="lvls" aria-label={`Stufe ${lv} von ${LEVELS}`}>{Array.from({ length: LEVELS }, (_, k) => <i key={k} class={k < lv ? 'on' : ''} />)}<small>Stufe {lv}</small></div>
      <div class={`calc-q ${show}`} key={i} data-a={c.a}><p>{c.q.includes('?') ? <Blank a={a} b={b} v={v} show={show} sol={fmt(c.a)} /> : <>{inline(a)}{c.opts ? null : <Slot v={v} show={show} sol={fmt(c.a)} />}</>}</p>
        <small class="calc-t" role="status">{show === 'end' ? inline(c.trick) : bad ? 'Noch ein Versuch' : '\u00a0'}</small></div>
      {c.opts ? <div class="ests">{c.opts.map(o => <button type="button" key={o} class={show === 'ok' || show === 'end' ? (o === c.a ? 'ok' : fmt(o) === v ? 'no' : 'off') : ''} onClick={() => choose(o)}>{fmt(o)}</button>)}</div>
        : <div class="keys">{['1', '2', '3', '4', '5', '6', '7', '8', '9', c.neg ? '±' : ',', '0', 'del'].map(k => <button type="button" key={k} aria-label={k === 'del' ? 'Löschen' : k === '±' ? 'Vorzeichen' : k === ',' ? 'Komma' : k} onPointerDown={e => { e.preventDefault(); key(k); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); key(k); } }}>{k === 'del' ? <Icon n="left" s={24} /> : k === '±' ? '+/−' : k}</button>)}</div>}</main>
    {quit && <Quit onStay={() => setQuit(false)} onQuit={() => go('/kopfrechnen')} text="Die Punkte dieser Runde verfallen." />}</div>;
}
const Slot = ({ v, show, sol }: { v: string; show: string; sol: string }) => <span class={`slot ${show}`}>{show === 'end' ? sol : v || '\u2007'}</span>;
/** Lücke mitten in der Aufgabe, auch hochgestellt als Exponent */
function Blank({ a, b, v, show, sol }: { a: string; b: string; v: string; show: string; sol: string }) {
  const up = a.endsWith('^') && b.startsWith('^');
  return <>{inline(up ? a.slice(0, -1) : a)}{up ? <sup><Slot v={v} show={show} sol={sol} /></sup> : <Slot v={v} show={show} sol={sol} />}{inline(up ? b.slice(1) : b)}</>;
}
function Misses({ log }: { log: Hit[] }) {
  const w = log.filter(h => !h.ok), slow = [...log].filter(h => h.ok && h.secs > 7).sort((a, b) => b.secs - a.secs).slice(0, 3); if (!log.length) return null;
  const li = (h: Hit, k: number) => <li key={k}><b>{inline(h.c.q)}</b><span class="n">{fmt(h.c.a)}</span><p>{inline(h.c.trick)}</p></li>;
  return <>{w.length > 0 && <section class="card"><h2>So geht es schneller</h2><p class="mut sm">{plural(w.length, 'Aufgabe war', 'Aufgaben waren')} falsch.</p><ul class="ana">{w.map(li)}</ul></section>}{slow.length > 0 && <section class="card"><h2>Hier hast du am längsten gebraucht</h2><ul class="ana">{slow.map(li)}</ul></section>}{!w.length && !slow.length && <section class="card"><h2>Fehlerfrei und flott</h2><p class="mut">Beim nächsten Mal startest du auf einer höheren Stufe, sobald dein Rekord reicht.</p></section>}</>;
}

/** Ergebnis der kleinen Trainer */
export function DrillEnd({ title, sub, xp, pearls, record, stats, mood = 'happy', hue: h, actions, children }: { title: string; sub: string; xp: number; pearls: number; record: boolean; stats: [string, string][]; mood?: 'happy' | 'wow' | 'think'; hue?: number; actions: ComponentChildren; children?: ComponentChildren }) {
  return <div class="result good" style={h === undefined ? undefined : hue(h)}><div class="res-top"><Bubbles n={16} burst /><Me mood={mood} size={140} /><h1>{title}</h1><p>{sub}</p>
    <div class="res-n">{stats.map(([v, l]) => <div key={l}><b class="big">{v}</b><small>{l}</small></div>)}<div><b class="big"><Count to={xp} pre="+" /></b><small>XP</small></div>{pearls > 0 && <div><b class="big"><Pearl s={24} /> <Count to={pearls} /></b><small>Perlen</small></div>}</div>
    {record && <span class="tag gold">Neuer persönlicher Rekord</span>}</div><div class="res-body"><div class="acts">{actions}</div>{children}</div></div>;
}
