import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Figure as Fig, LookStep } from '../core/types';
import { blobFill, makeBlob, polyPath } from '../lib/blob';
import { useZeichnen } from '../lib/zeichnen';
import { alter, CROP, drawScene, makeScene } from '../lib/pattern';
import { drawTubes, makeTubes, project, type TubeColors, type V3 } from '../lib/tube';
import { Chart } from './chart';
import { Icon } from './icons';
import { inline, Rich, T } from './rich';
import { px, Seg, useWidth } from './ui';

export const TUBE: TubeColors = { body: ['#E8587C', '#3E8FD0'], edge: '#2B1B33', shine: 'rgba(255,255,255,.42)', frame: '#7F8CA3', frameBack: '#B7C1D1' };
const dpr = () => Math.min(3, window.devicePixelRatio || 1);
/** Leinwand in Gerätepixeln */
export function Canvas({ size, draw, deps, cls, label }: { size: number; draw: (c: CanvasRenderingContext2D, size: number) => void; deps: unknown[]; cls?: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current; if (!c || size < 4) return; const d = dpr(); c.width = c.height = Math.round(size * d); const x = c.getContext('2d')!; x.setTransform(d, 0, 0, d, 0, 0); draw(x, size); }, [size, ...deps]);
  return <canvas ref={ref} class={cls} style={{ width: px(size), height: px(size) }} role="img" aria-label={label} />;
}
function Tube({ f, big }: { f: Extract<Fig, { k: 'tube' }>; big?: boolean }) {
  const [ref, W] = useWidth(320), t = useMemo(() => makeTubes(f.seed, f.level), [f.seed, f.level]), s = Math.min(big ? 620 : 280, (W - 12) / 2);
  const one = (v: typeof f.view, cap: string) => <figure class="tube"><Canvas size={s} draw={(c, z) => drawTubes(c, z, t, project[v] as (p: V3) => V3, TUBE)} deps={[f.seed, v]} label={`Schlauch im Würfel, ${cap}`} /><figcaption>{cap}</figcaption></figure>;
  return <div class="tubes" ref={ref}>{one('vorne', 'Von vorne')}{f.pair !== false && one(f.view, 'Von wo?')}</div>;
}
function Pattern({ f, solved, spots, big }: { f: Extract<Fig, { k: 'pattern' }>; solved?: boolean; spots?: { x: number; y: number }[]; big?: boolean }) {
  const [ref, W] = useWidth(320), base = useMemo(() => makeScene(f.seed, f.kind, f.level), [f.seed, f.kind, f.level]), size = f.crop ? W : Math.min(W, big ? 1000 : 420);
  const alt = useMemo(() => (f.crop && f.err !== undefined ? alter(base, f.crop, f.err, f.level) : null), [base, f.err]);
  const view = f.crop ? { ...f.crop, w: CROP } : { x: 0, y: 0, w: 100 };
  return <div class={`pat ${f.crop ? 'crop' : ''}`} ref={ref}><div class="pat-in" style={{ width: px(size), height: px(size) }}><Canvas size={size} draw={(c, z) => drawScene(c, z, alt?.scene ?? base, view)} deps={[alt, base]} label={f.crop ? 'Musterausschnitt' : 'Muster'} />
    {solved && alt && f.crop && <i class="mark-c" style={{ left: `${(alt.change.x - f.crop.x) / CROP * 100}%`, top: `${(alt.change.y - f.crop.y) / CROP * 100}%` }} />}
    {solved && !f.crop && spots?.map((s, i) => <i key={i} class="mark-r" style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${CROP}%`, height: `${CROP}%` }} />)}</div></div>;
}
export function BlobFig({ seed, fill, letters, size = 180 }: { seed: number; fill?: number; letters?: boolean; size?: number }) {
  const b = useMemo(() => makeBlob(seed), [seed]);
  return <svg class="blob" width={size} height={size} viewBox="-56 -56 112 112" role="img" aria-label="Figur aus fünf Flächen">{b.cells.map((c, i) => <path key={i} d={polyPath(c)} class={i === fill ? 'f' : ''} />)}<path d={polyPath(b.outline)} class="o" />{letters && b.labels.map((l, i) => <g key={i}><circle cx={l[0]} cy={l[1]} r="5.500" class="lb" /><text x={l[0]} y={l[1] + 3} text-anchor="middle">{'ABCDE'[i]}</text></g>)}</svg>;
}
/** Zwei parallele Widerstände, s > 0: dritter Widerstand in Reihe */
function Circuit({ a, b, s }: { a: number; b: number; s: number }) {
  const R = (x: number, y: number, t: string) => <g><rect x={x - 26} y={y - 10} width="52" height="20" rx="4" class="el" /><text x={x} y={y - 17} text-anchor="middle">{t}</text></g>, l = 60, r = s ? 190 : 260, m = (l + r) / 2;
  return <svg class="draw" viewBox="0 0 320 180" role="img" aria-label={`Schaltkreis: ${a} Ohm und ${b} Ohm parallel${s ? `, dahinter ${s} Ohm in Reihe` : ''}`}>
    <path class="w" d={`M150 155H28V70H${l}V36H${r}V70H292V155H170M${l} 70V104H${r}V70`} />{[l, r].map(x => <circle key={x} cx={x} cy="70" r="3.500" class="dot" />)}
    {R(m, 36, `${a} Ω`)}{R(m, 104, `${b} Ω`)}{s ? R(242, 70, `${s} Ω`) : null}
    <g transform="translate(160 155)"><path class="w" d="M-10-7V7" stroke-width="5" /><path class="w" d="M10-15V15" /><text x="18" y={-10}>+</text><text x="-26" y={-10}>−</text></g>
  </svg>;
}
/** Bildkonstruktion an der Sammellinse; b < 0 bedeutet virtuelles Bild */
export function LensFig({ g, f, b, hide }: { g: number; f: number; b: number; hide?: boolean }) {
  const inf = !Number.isFinite(b), span = Math.max(g, inf ? g : Math.abs(b), f * 2) * 1.12, k = 185 / span, cx = 200, cy = 100, X = (v: number) => cx + v * k, G = 34, B = inf ? 0 : Math.max(-85, Math.min(85, G * b / g)), rk = inf ? 0 : B / (G * b / g || 1);
  const far = 400, m1 = G / (f * k), m2 = G / (g * k);
  return <svg class="draw" viewBox="0 0 400 200" role="img" aria-label={`Sammellinse mit Brennweite ${f}, Gegenstandsweite ${g}`}>
    <path class="ax" d="M4 100H396" /><path class="lens" d="M200 26q15 74 0 148q-15-74 0-148Z" />
    {[-1, 1].map(s => <g key={s}><circle cx={X(s * f)} cy={cy} r="3.500" class="dot" /><text x={X(s * f)} y={cy + 19} text-anchor="middle">F</text></g>)}
    {hide ? <path class="dim" d={`M${X(-g)} 168H${cx}M${X(-g)} 163v10M${cx} 163v10`} /> : <><path class="ray" d={`M${X(-g)} ${cy - G}H${cx}L${far} ${cy - G + m1 * (far - cx)}`} /><path class="ray" d={`M${X(-g)} ${cy - G}L${far} ${cy + m2 * (far - cx)}`} /></>}
    {hide && <text x={(X(-g) + cx) / 2} y="186" text-anchor="middle">g = {g} cm</text>}
    {!hide && !inf && b < 0 && <path class="ray v" d={`M${cx} ${cy - G}L${X(b)} ${cy + B}M${X(-g)} ${cy - G}L${X(b)} ${cy + B}`} />}
    <path class="obj" d={`M${X(-g)} ${cy}V${cy - G + 3}m-5 5 5-7 5 7`} /><text x={X(-g)} y={cy + 19} text-anchor="middle">G</text>
    {!hide && !inf && rk > .98 && <><path class={`img ${b < 0 ? 'v' : ''}`} d={b > 0 ? `M${X(b)} ${cy}V${cy + B - 3}m-5-5 5 7 5-7` : `M${X(b)} ${cy}V${cy + B + 3}m-5 5 5-7 5 7`} /><text x={X(b)} y={b > 0 ? cy - 8 : cy + 19} text-anchor="middle">B</text></>}
  </svg>;
}
function Pedigree() {
  const M = (x: number, y: number, f: boolean, n: string) => <g key={n}><rect x={x - 13} y={y - 13} width="26" height="26" rx="3" class={f ? 'pf' : 'pe'} /><text x={x} y={y + 29} text-anchor="middle">{n}</text></g>, W = (x: number, y: number, f: boolean, n: string) => <g key={n}><circle cx={x} cy={y} r="14" class={f ? 'pf' : 'pe'} /><text x={x} y={y + 30} text-anchor="middle">{n}</text></g>;
  return <figure class="ped"><svg class="draw" viewBox="0 0 320 180" role="img" aria-label="Stammbaum: Beide Eltern gesund, eine Tochter betroffen, zwei weitere Kinder gesund"><path class="w" d="M123 40H197M160 40V88M70 88H250M70 88V113M160 88V113M250 88V113" />{M(110, 40, false, '1')}{W(210, 40, false, '2')}{M(70, 126, false, '3')}{W(160, 127, true, '4')}{W(250, 127, false, '5')}</svg><figcaption>□ Mann · ○ Frau · gefüllt = betroffen</figcaption></figure>;
}
export function Passage({ f }: { f: Extract<Fig, { k: 'passage' }> }) { return <article class="passage"><h2>{f.title}</h2><Rich text={f.body} /></article>; }
type FigP = { f: Fig; solved?: boolean; spots?: { x: number; y: number }[]; small?: boolean; big?: number; look?: LookStep; lk?: number };
const ZOOM = new Set(['line', 'bar', 'scatter', 'table', 'draw', 'tube', 'pattern']);
/** Abbildung mit Lupe: Auf dem Telefon lassen sich Diagramme, Tabellen und Zeichnungen bildschirmfüllend ansehen. */
export function Figure(p: FigP) {
  const [open, set] = useState(false), malt = !p.small && !p.look && ['line', 'bar', 'scatter', 'draw'].includes(p.f.k), ref = useZeichnen<HTMLDivElement>(p.f.k === 'draw' ? !!p.solved : 0, malt);
  if (p.small || !ZOOM.has(p.f.k)) return <Draw {...p} />;
  return <div class="figw" ref={ref}><Draw {...p} /><button type="button" class="zoomb" onClick={() => set(true)}><Icon n="zoom" s={18} /> Vergrößern</button>{open && <Zoom p={p} close={() => set(false)} />}</div>;
}
function Zoom({ p, close }: { p: FigP; close: () => void }) {
  const [z, set] = useState(p.f.k === 'pattern' || p.f.k === 'tube' ? 1.5 : 2), box = useRef<HTMLDivElement>(null);
  useEffect(() => { const old = document.activeElement as HTMLElement | null; box.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }; addEventListener('keydown', k, true); document.body.classList.add('locked'); return () => { removeEventListener('keydown', k, true); document.body.classList.remove('locked'); old?.focus?.(); }; }, []);
  return <div class="zoom" role="dialog" aria-modal="true" aria-label="Vergrößerte Abbildung" tabIndex={-1} ref={box}><div class="zoom-h"><Seg label="Größe" opts={[[1, 'Normal'], [1.5, 'Groß'], [2, 'Sehr groß']]} v={z} set={set} /><button type="button" class="round" aria-label="Schließen" onClick={close}><Icon n="x" /></button></div><div class="zoom-b"><div style={{ width: `${z * 100}%` }}><Draw key={z} {...p} big={z} /></div></div></div>;
}
export function Draw({ f, solved, spots, small, big, look, lk }: FigP) {
  switch (f.k) {
    case 'line': case 'bar': case 'scatter': return <Chart f={f} look={look} lk={lk} h={small ? 200 : look ? 232 : big ? Math.max(260, Math.min(innerHeight - 220, 230 * big)) : 260} />;
    case 'table': return <figure class={`tbl ${look ? `lkt ${look.trap || look.ok === false ? 'tr' : ''}` : ''}`}>{f.title && <figcaption>{inline(f.title)}</figcaption>}<div class="tbl-s" tabIndex={0} role="region" aria-label={f.title ?? 'Tabelle'}><table><thead><tr>{f.head.map((h, i) => <th key={i} scope="col">{inline(h)}</th>)}</tr></thead><tbody>{f.rows.map((r, i) => <tr key={i}>{r.map((c, j) => { const hit = look?.marks.some(m => m.m === 'cell' && m.r === i && m.c === j) ? 'hit' : undefined; return j ? <td key={j} class={hit}>{inline(c)}</td> : <th key={j} scope="row" class={hit}>{inline(c)}</th>; })}</tr>)}</tbody></table></div>{f.note && <p class="note"><T t={f.note} /></p>}</figure>;
    case 'passage': return <Passage f={f} />;
    case 'pattern': return <Pattern f={f} solved={solved} spots={spots} big={!!big} />;
    case 'tube': return <Tube f={f} big={!!big} />;
    case 'blob': return <div class="blob-w"><BlobFig seed={f.seed} fill={solved && f.letters ? blobFill(f.seed) : f.fill} letters={f.letters} size={small ? 150 : 210} /></div>;
    case 'draw': return f.name === 'circuit' ? <Circuit {...(f.p as unknown as { a: number; b: number; s: number })} /> : f.name === 'lens' ? <LensFig {...(f.p as unknown as { g: number; f: number; b: number })} hide={!solved} /> : <Pedigree />;
  }
}
