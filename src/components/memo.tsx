import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { makePersons } from '../content/fakten';
import { figSeed } from '../content/figuren';
import type { Diff } from '../core/types';
import { blobFill } from '../lib/blob';
import { clock } from '../lib/format';
import { COLS, makeGrid, RULE, scoreGrid, type GridScore } from '../lib/grid';
import { play } from '../lib/sound';
import { BlobFig } from './figure';
import { Icon } from './icons';
import { inline } from './rich';
import { Btn, useWidth } from './ui';

/** Rückwärtslaufende Uhr auf Basis der echten Zeit – läuft auch richtig weiter, wenn der Bildschirm kurz aus ist. */
export function useCountdown(secs: number, run: boolean, end: () => void, key: unknown = 0): number {
  const [left, set] = useState(secs), cb = useRef(end); cb.current = end;
  useEffect(() => {
    set(secs); if (!run) return;
    const t0 = Date.now(); let fired = false;
    const f = () => { const l = secs - (Date.now() - t0) / 1000; set(Math.max(0, l)); if (l <= 0 && !fired) { fired = true; clearInterval(id); cb.current(); } }, id = setInterval(f, 200);
    return () => clearInterval(id);
  }, [secs, run, key]);
  return left;
}
export const Clock = ({ left, total }: { left: number; total?: number }) => <span class={`clock ${left <= 30 ? 'hot' : left <= 60 ? 'warm' : ''}`} role="timer" aria-label={`Restzeit ${clock(left)}`} style={total ? { '--v': Math.min(1, left / total) } as Record<string, number> : undefined}><Icon n="clock" s={18} />{clock(left)}</span>;

export function Persons({ seed, n, secs, onDone, exam, left: given }: { seed: number; n: number; secs: number; onDone: () => void; exam?: boolean; left?: number }) {
  const P = useMemo(() => makePersons(seed, n), [seed, n]), own = useCountdown(secs, given === undefined, onDone, seed), left = given ?? own;
  const groups = useMemo(() => Array.from({ length: Math.ceil(n / 3) }, (_, i) => P.slice(i * 3, i * 3 + 3)), [P]);
  return <div class="memo"><div class="memo-top"><div><h2>{n} Personen einprägen</h2><p>Danach verschwindet die Liste.</p></div><Clock left={left} /></div>
    <div class="persons">{groups.map((g, i) => <ul key={i}>{g.map(p => <li key={p.name}><b>{p.sex === 'm' ? 'Herr' : 'Frau'} {p.name}</b><span>ca. {p.age} Jahre, {p.job}, {p.trait}, {p.diag}</span></li>)}</ul>)}</div>
    {!exam && <div class="dock"><Btn kind="soft" full onClick={onDone}>Ich hab sie – weiter</Btn></div>}</div>;
}
export function Figures({ seed, n, secs, onDone }: { seed: number; n: number; secs: number; onDone: () => void }) {
  const left = useCountdown(secs, true, onDone, seed);
  return <div class="memo"><div class="memo-top"><div><h2>{n} Figuren einprägen</h2><p>Merke dir jeweils die dunkle Fläche.</p></div><Clock left={left} /></div>
    <div class="figs-grid">{Array.from({ length: n }, (_, i) => <BlobFig key={i} seed={figSeed(seed, i)} fill={blobFill(figSeed(seed, i))} size={130} />)}</div>
    <div class="dock"><Btn kind="soft" full onClick={onDone}>Ich hab sie – weiter</Btn></div></div>;
}
export function GridBoard({ seed, rule, diff, secs, onDone }: { seed: number; rule: string; diff: Diff; secs: number; onDone: (s: GridScore, used: number) => void }) {
  const R = RULE[rule], g = useMemo(() => makeGrid(seed, rule, diff), [seed, rule, diff]), [marks, setMarks] = useState<Set<number>>(new Set()), [go, setGo] = useState(false), [done, setDone] = useState<{ s: GridScore; used: number } | null>(null), t0 = useRef(0), [ref, W] = useWidth(340);
  const finish = () => { if (done) return; const s = scoreGrid(g, marks); setDone({ s, used: Math.min(secs, (Date.now() - t0.current) / 1000) }); play(s.score >= .6 ? 'pass' : 'fail'); };
  const left = useCountdown(secs, go && !done, finish, seed), cell = Math.min(46, Math.floor(W / COLS));
  if (!go) return <div class="memo intro-grid"><div class="rule-card"><span class="tag">Regel</span><p class="rule">{inline(R.text)}</p><p class="hint">{R.hint}</p></div><p class="mut">{g.rows.length} Zeilen, {secs} Sekunden. Arbeite Zeile für Zeile. Übersehene Treffer bis zu deiner letzten Markierung zählen als Fehler.</p><Btn full onClick={() => { t0.current = Date.now(); setGo(true); }}>Los</Btn></div>;
  return <div class="memo"><div class="memo-top grid-top"><p class="rule">{inline(R.text)}</p><Clock left={left} /></div>
    <div class="board" data-grid={`${seed}|${rule}|${diff}`} ref={ref} style={{ '--cell': `${cell}px` } as Record<string, string>}>{g.rows.map((z, y) => <div class="brow" key={y}>{z.map((c, x) => { const i = y * COLS + x, m = marks.has(i), h = g.hits[y][x], st = done && i <= done.s.last ? (h && m ? 'ok' : m ? 'no' : h ? 'miss' : '') : m ? 'on' : ''; return <button type="button" key={x} class={st} disabled={!!done} aria-pressed={m} aria-label={`Zeile ${y + 1}, ${c}`} onPointerDown={e => { if (done) return; e.preventDefault(); const n = new Set(marks); if (m) n.delete(i); else n.add(i); setMarks(n); }} onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); const n = new Set(marks); if (m) n.delete(i); else n.add(i); setMarks(n); } }}>{c}</button>; })}</div>)}</div>
    <div class="dock">{done ? <div class="grid-res"><p><b class="g">{done.s.hit}</b> richtig <b class="b">{done.s.wrong}</b> falsch <b class="b">{done.s.missed}</b> übersehen · {done.s.total} möglich</p><Btn full onClick={() => onDone(done.s, done.used)}>Weiter</Btn></div> : <Btn full onClick={finish}>Fertig</Btn>}</div></div>;
}
