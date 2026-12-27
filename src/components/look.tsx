import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Figure, Task, TubeView } from '../core/types';
import { play } from '../lib/sound';
import { drawTubes, makeTubes, type V3 } from '../lib/tube';
import { reduced } from '../state/settings';
import { Canvas, Draw, TUBE } from './figure';
import { Icon } from './icons';
import { inline, Rich } from './rich';
import { Scheinwerfer } from './scheinwerfer';
import { useWidth } from './ui';

/** Die Aussage, bei der die gewählte Kombination zuerst danebenlag */
const missed = (t: Task, choice: number | null) => { const m = choice === null || t.options[choice].ok ? null : /^Aussage (I{1,3}|IV) ist/.exec(t.options[choice].why ?? ''); return m ? t.look!.steps.findIndex(s => s.head === m[1]) : -1; };
/** Lösungsweg in der Grafik: Schritt für Schritt leuchtet auf, was wo abzulesen war. Läuft einmal von selbst, danach auf Tipp. */
export function LookWay({ t, choice }: { t: Task; choice: number | null }) {
  const L = t.look!, n = L.steps.length, miss = missed(t, choice), auto = !reduced(), [i, set] = useState(auto ? 0 : Math.max(0, miss)), [run, go] = useState(auto), st = L.steps[i], box = useRef<HTMLDivElement>(null);
  // Breite Tabellen rollen zur markierten Zelle
  useEffect(() => { const s = box.current?.querySelector('.tbl-s'), h = s ? [...s.querySelectorAll<HTMLElement>('.hit')] : []; if (!s || !h.length || s.scrollWidth <= s.clientWidth) return; const r = Math.max(...h.map(c => c.offsetLeft + c.offsetWidth)); s.scrollTo({ left: Math.max(0, r - s.clientWidth + 8), behavior: reduced() ? 'auto' : 'smooth' }); }, [i]);
  useEffect(() => {
    if (!run) return;
    const id = setTimeout(() => { if (i < n - 1) set(i + 1); else { go(false); if (miss >= 0) set(miss); } }, 2800);
    return () => clearTimeout(id);
  }, [i, run]);
  return <section class="look" aria-label="Lösungsweg in der Grafik">
    <div class="look-h"><div class="chips" role="group" aria-label="Schritte">{L.steps.map((s, k) => <button type="button" key={k} class={k === i ? 'on' : ''} aria-pressed={k === i} onClick={() => { play('tap'); go(false); set(k); }}>{s.head}</button>)}</div><button type="button" class="round" aria-label={run ? 'Anhalten' : 'Lösungsweg abspielen'} onClick={() => { if (run) go(false); else { set(i >= n - 1 ? 0 : i); go(true); } }}><Icon n={run ? 'pause' : 'play'} s={20} fill={!run} /></button></div>
    <div class="look-t">{L.steps.map((s, k) => <p key={k} class={k === i ? 'on' : ''} aria-hidden={k !== i}>{s.ok !== undefined && <b class={s.ok ? 'ja' : 'nein'}>{s.ok ? 'Richtig. ' : 'Falsch. '}</b>}{inline(s.t)}{k === miss && <em> Hier lag der Fehler.</em>}</p>)}</div>
    <div class="look-f" ref={box}><Draw f={t.figure!} look={st} lk={i} /><Scheinwerfer box={box} i={i} an={run} />{!st.marks.length && <p class="look-n">Dafür gibt es in der Grafik nichts abzulesen.</p>}</div>
    {L.note && <Rich text={L.note} />}
  </section>;
}

const TURN: Record<TubeView, [number, number]> = { vorne: [0, 0], rechts: [-90, 0], links: [90, 0], oben: [0, 90], unten: [0, -90], hinten: [180, 0] };
export const spinMap = (a: number, b: number) => ([x, y, z]: V3): V3 => { const p = a * Math.PI / 180, q = b * Math.PI / 180, x1 = x * Math.cos(p) + z * Math.sin(p), z1 = -x * Math.sin(p) + z * Math.cos(p); return [x1, y * Math.cos(q) - z1 * Math.sin(q), y * Math.sin(q) + z1 * Math.cos(q)]; };
/** Schlauchfiguren: Der Würfel dreht sich aus der Vorderansicht in das rechte Bild. Der Regler dreht mit. */
export function TubeWay({ f }: { f: Extract<Figure, { k: 'tube' }> }) {
  const [ref, W] = useWidth(300), t = useMemo(() => makeTubes(f.seed, f.level), [f.seed, f.level]), auto = !reduced(), [v, set] = useState(auto ? 0 : 1), stop = useRef(false), to = TURN[f.view], size = Math.min(230, W);
  const spin = () => { stop.current = false; const t0 = performance.now(), step = (n: number) => { if (stop.current) return; const k = Math.max(0, Math.min(1, (n - t0 - 500) / 2600)); set(k * k * (3 - 2 * k)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  useEffect(() => { if (auto) spin(); return () => { stop.current = true; }; }, []);
  return <section class="look" aria-label="Würfel in die gesuchte Ansicht drehen" ref={ref}><div class="look-f cubew"><Canvas size={size} draw={(c, s) => drawTubes(c, s, t, spinMap(to[0] * v, to[1] * v), TUBE, .29)} deps={[v, t, f.view]} label={`Würfel, ${Math.round(v * 100)} Prozent aus der Vorderansicht gedreht`} />
    <label class="slider"><span><b>von vorne</b><output>{`von ${f.view}`}</output></span><input type="range" min={0} max={100} value={Math.round(v * 100)} aria-label={`Drehung von vorne nach ${f.view}`} style={{ '--p': `${v * 100}%` } as Record<string, string>} onInput={e => { stop.current = true; set(+e.currentTarget.value / 100); }} /></label></div></section>;
}
