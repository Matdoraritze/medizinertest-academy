import { useState } from 'preact/hooks';
import type { Axis, Figure, LookStep, Mark as LMark } from '../core/types';
import { fmt } from '../lib/format';
import { inline, plain, SvgT } from './rich';
import { useSeen, useWidth } from './ui';

export const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', 'var(--c7)', 'var(--c8)'];
const DASH = ['', '7 5', '2 5', '11 4 2 4', '4 3', '14 5'];
export function niceTicks(a: number, b: number, n = 5): number[] {
  const raw = (b - a) / n || 1, m = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].map(x => x * m).find(x => x >= raw)!, out: number[] = [];
  for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) out.push(+v.toFixed(10)); return out;
}
const tickF = (a: Axis) => a.fmt ?? ((n: number) => fmt(n, 3));
function domain(a: Axis, vals: number[]): { lo: number; hi: number; ticks: number[] } {
  const lo = a.min ?? (a.log ? 10 ** Math.floor(Math.log10(Math.min(...vals))) : Math.min(0, ...vals)), hi = a.max ?? (a.log ? 10 ** Math.ceil(Math.log10(Math.max(...vals))) : Math.max(...vals) * 1.08);
  let ticks = a.ticks;
  if (!ticks) { if (a.log) { ticks = []; for (let v = 10 ** Math.ceil(Math.log10(lo) - 1e-9); v <= hi * 1.0001; v *= 10) ticks.push(v); } else ticks = niceTicks(lo, hi); }
  return { lo, hi, ticks: ticks.filter(t => t >= lo - 1e-9 && t <= hi * 1.000001 + 1e-9) };
}
const scale = (a: Axis, lo: number, hi: number, p0: number, p1: number) => a.log ? (v: number) => p0 + (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * (p1 - p0) : (v: number) => p0 + (v - lo) / (hi - lo) * (p1 - p0);
const wid = (s: string) => plain(s).length * 6.700;

const Legend = ({ names, kind }: { names: string[]; kind: 'line' | 'bar' | 'dot' }) => names.length < 2 ? null : <div class="legend">{names.map((n, i) => <span key={n}><svg width="26" height="12" aria-hidden="true">{kind === 'line' ? <line x1="1" x2="25" y1="6" y2="6" stroke={COLORS[i]} stroke-width="2.500" stroke-dasharray={DASH[i]} /> : kind === 'bar' ? <rect x="6" y="0" width="12" height="12" rx="3" fill={COLORS[i]} /> : <Mark x={13} y={6} i={i} />}</svg><Txt s={n} /></span>)}</div>;
const Txt = ({ s }: { s: string }) => <span>{inline(s)}</span>;
function Mark({ x, y, i }: { x: number; y: number; i: number }) {
  const c = COLORS[i], st = { fill: c, stroke: 'var(--card)', 'stroke-width': 1.500 };
  return i % 3 === 0 ? <circle cx={x} cy={y} r="5" {...st} /> : i % 3 === 1 ? <rect x={x - 4.500} y={y - 4.500} width="9" height="9" rx="1.500" {...st} /> : <path d={`M${x} ${y - 6}l5.500 10h-11z`} {...st} />;
}

/** Wert einer Kurve an einer Stelle; Stufenkurven behalten ihren letzten Wert */
export function readAt(s: { pts: [number, number][]; step?: boolean }, x: number): number {
  const p = s.pts; if (x <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (x <= p[i][0] + 1e-9) { const a = p[i - 1], b = p[i]; if (Math.abs(x - b[0]) < 1e-9) return b[1]; return s.step ? a[1] : a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); }
  return p[p.length - 1][1];
}
export function Chart({ f, h = 250, hover, look, lk }: { f: Extract<Figure, { k: 'line' | 'bar' | 'scatter' }>; h?: number; hover?: boolean; look?: LookStep; lk?: number }) {
  const [ref, W] = useWidth(), [hi, setHi] = useState<number | null>(null), [vis, shown] = useSeen();
  const bar = f.k === 'bar', yv = bar ? (f.stacked ? f.cats.map((_, i) => f.series.reduce((s, q) => s + q.vals[i], 0)) : f.series.flatMap(s => s.vals)) : f.series.flatMap(s => s.pts.map(p => p[1]));
  const Y = domain(f.y, yv), yt = tickF(f.y), L = Math.max(30, ...Y.ticks.map(t => wid(yt(t)))) + 10, labels = !bar && f.k === 'line' && f.series.length > 1 && f.series.length <= 4;
  // Direktbeschriftung nur, wenn die Enden weit genug auseinanderliegen
  const T = 12, B = 44, R = 16, H = h, y = scale(f.y, Y.lo, Y.hi, H - B, T);
  const ends = labels ? f.series.map(s => y(s.pts[s.pts.length - 1][1])) : [], apart = labels && W > 520 && ends.every((a, i) => ends.every((b, j) => i === j || Math.abs(a - b) > 17)) && f.series.every(s => s.pts[s.pts.length - 1][0] === f.series[0].pts[f.series[0].pts.length - 1][0]);
  const RR = apart ? R + Math.max(...f.series.map(s => wid(s.name))) + 6 : R;
  const xs = bar ? [] : f.series.flatMap(s => s.pts.map(p => p[0])), X = bar ? { lo: 0, hi: f.cats.length, ticks: [] } : domain(f.x, xs), xt = bar ? String : tickF(f.x), x = scale(bar ? { label: '' } : f.x, X.lo, X.hi, L, W - RR);
  const bw = bar ? (W - L - RR) / f.cats.length : 0, inner = bar ? Math.min(f.stacked ? 26 : 24, (bw * .72 - (f.stacked ? 0 : 2 * (f.series.length - 1))) / (f.stacked ? 1 : f.series.length)) : 0;
  const skip = bar ? Math.ceil(Math.max(...f.cats.map(wid)) * .92 / bw) : Math.max(1, Math.ceil(X.ticks.length * Math.max(...X.ticks.map(t => wid(xt(t)) + 8)) / (W - L - RR)));
  const zero = Math.max(Y.lo, 0), y0 = f.y.log ? H - B : y(Math.min(Y.hi, zero));
  const topRound = (px: number, py: number, w: number, hh: number) => { const r = Math.min(4, hh, w / 2); return `M${px} ${py + hh}V${py + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${py + hh}Z`; };
  const words = bar && Math.max(...f.cats.map(wid)) > bw * .95 && f.cats.some(c => /[\s-]/.test(c));
  const desc = `${f.title ? `${f.title}. ` : ''}${bar ? 'Säulendiagramm' : f.k === 'line' ? 'Liniendiagramm' : 'Punktdiagramm'}: ${plain(f.y.label)}${bar ? '' : ` in Abhängigkeit von ${plain(f.x.label)}`}. ${f.series.map(s => plain(s.name)).join(', ')}`;
  const idx = hover && hi !== null ? hi : null;
  /* Lösungsweg: Was nicht gemeint ist, tritt zurück */
  const marks: LMark[] = look?.marks ?? [], on = new Set(marks.flatMap(m => ('s' in m ? [m.s] : []))), bars = new Set(marks.flatMap(m => (m.m === 'bar' ? [`${m.i}/${m.s}`] : [])));
  const fade = (k: number) => (!bar && on.size && !on.has(k) ? .28 : 1), fadeB = (i: number, k: number) => (bars.size && !bars.has(`${i}/${k}`) ? .3 : 1);
  const barBox = (i: number, k: number) => { if (!bar) return null; const cx = L + bw * (i + .5); if (f.stacked) { const lo = f.series.slice(0, k).reduce((q, s) => q + s.vals[i], 0), a = y(lo), b = y(lo + f.series[k].vals[i]); return { x: cx - inner / 2, y: b, w: inner, h: a - b }; } const top = Math.min(y(f.series[k].vals[i]), y0); return { x: cx - (inner * f.series.length + 2 * (f.series.length - 1)) / 2 + k * (inner + 2), y: top, w: inner, h: Math.abs(y(f.series[k].vals[i]) - y0) }; };
  return (
    <figure ref={vis} class={`chart ${hover ? (shown ? 'live' : 'wait') : ''}`}>
      {f.title && <figcaption>{inline(f.title)}</figcaption>}
      <div class="ylab"><svg width="100%" height="20" aria-hidden="true"><text x="0" y="14"><SvgT t={f.y.label} /></text></svg></div>
      <div ref={ref} class="plot">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc} onPointerMove={hover ? e => { const r = (e.currentTarget as SVGElement).getBoundingClientRect(), mx = e.clientX - r.left; if (bar) setHi(Math.max(0, Math.min(f.cats.length - 1, Math.floor((mx - L) / bw)))); else { const ps = f.series[0].pts; let b = 0; ps.forEach((p, i) => { if (Math.abs(x(p[0]) - mx) < Math.abs(x(ps[b][0]) - mx)) b = i; }); setHi(b); } } : undefined} onPointerLeave={hover ? () => setHi(null) : undefined}>
          {Y.ticks.map(t => <g key={t}><line class={t === 0 && Y.lo < 0 ? 'axis' : 'gridl'} x1={L} x2={W - RR} y1={y(t)} y2={y(t)} /><text class="tk" x={L - 8} y={y(t) + 4} text-anchor="end"><SvgT t={yt(t)} /></text></g>)}
          {!bar && X.ticks.map((t, i) => i % skip ? null : <g key={t}><line class="gridl v" x1={x(t)} x2={x(t)} y1={T} y2={H - B} /><text class="tk" x={x(t)} y={H - B + 18} text-anchor={i === 0 && x(t) < 12 ? 'start' : 'middle'}><SvgT t={xt(t)} /></text></g>)}
          <line class="axis" x1={L} x2={W - RR} y1={H - B} y2={H - B} />
          {!bar && <text class="xl" x={W - RR} y={H - 6} text-anchor="end"><SvgT t={f.x.label} /></text>}
          {idx !== null && !bar && <line class="cross" x1={x(f.series[0].pts[idx][0])} x2={x(f.series[0].pts[idx][0])} y1={T} y2={H - B} />}
          {bar && f.cats.map((c, i) => {
            const cx = L + bw * (i + .5); let acc = 0;
            return <g key={c} opacity={idx !== null && idx !== i ? .45 : 1}>
              {f.stacked ? f.series.map((s, k) => { const a = y(acc), b = y(acc + s.vals[i]); acc += s.vals[i]; const hh = Math.max(0, a - b - (k < f.series.length - 1 ? 2 : 0)); return hh <= 0 ? null : k === f.series.length - 1 ? <path key={k} class="mk" style={{ '--i': i }} opacity={fadeB(i, k)} d={topRound(cx - inner / 2, b, inner, hh)} fill={COLORS[k]} /> : <rect key={k} opacity={fadeB(i, k)} x={cx - inner / 2} y={b + 2} width={inner} height={hh} fill={COLORS[k]} />; })
                : f.series.map((s, k) => { const v = s.vals[i], px = cx - (inner * f.series.length + 2 * (f.series.length - 1)) / 2 + k * (inner + 2), top = Math.min(y(v), y0), hh = Math.abs(y(v) - y0); return hh < .5 ? <rect key={k} opacity={fadeB(i, k)} x={px} y={y0 - 1.500} width={inner} height="1.500" fill={COLORS[k]} /> : v >= 0 ? <path key={k} class="mk" style={{ '--i': i }} opacity={fadeB(i, k)} d={topRound(px, top, inner, hh)} fill={COLORS[k]} /> : <rect key={k} opacity={fadeB(i, k)} x={px} y={top} width={inner} height={hh} rx="3" fill={COLORS[k]} />; })}
              {!(i % (words ? 1 : skip)) && (words ? wrapWords(c).map((w, j) => <text class="tk" x={cx} y={H - B + 16 + j * 13} text-anchor="middle" key={j}><SvgT t={w} /></text>) : <text class="tk" x={cx} y={H - B + 18} text-anchor="middle"><SvgT t={c} /></text>)}
            </g>;
          })}
          {f.k === 'line' && f.series.map((s, k) => { const d = s.pts.map((p, i) => `${i ? s.step ? `H${x(p[0])}V` : 'L' : 'M'}${i && s.step ? y(p[1]) : `${x(p[0])} ${y(p[1])}`}`).join(''); return <g key={k} opacity={fade(k)}><path d={d} class={hover && !DASH[k] ? 'ln' : undefined} pathLength={hover && !DASH[k] ? 1 : undefined} fill="none" stroke={COLORS[k]} stroke-width="2.250" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray={DASH[k]} />{s.dots && s.pts.map((p, i) => <circle key={i} style={{ '--i': i }} cx={x(p[0])} cy={y(p[1])} r={idx === i ? 6 : 4} fill={COLORS[k]} stroke="var(--card)" stroke-width="2" />)}{apart && <text class="dl" x={W - RR + 7} y={ends[k] + 4}><SvgT t={s.name} /></text>}</g>; })}
          {f.k === 'scatter' && f.series.map((s, k) => s.pts.map((p, i) => <Mark key={`${k}${i}`} x={x(p[0])} y={y(p[1])} i={k} />))}
          {look ? <Overlay key={lk} f={f} marks={marks} trap={!!look.trap || look.ok === false} g={{ x, y, x0: L, x1: W - RR, y0: H - B, y1: T, barBox }} fy={f.y.log ? undefined : (n: number) => fmt(n, n % 1 ? 1 : 0)} /> : null}
        </svg>
        {idx !== null && <div class="tip" style={{ left: `${Math.min(W - 130, Math.max(0, (bar ? L + bw * (idx + .5) : x((f.series[0] as { pts: [number, number][] }).pts[idx][0])) - 60))}px` }}><b>{bar ? plain(f.cats[idx]) : xt((f.series[0] as { pts: [number, number][] }).pts[idx][0])}</b>{f.series.map((s, k) => <span key={k}>{f.series.length > 1 && <i style={{ background: COLORS[k] }} />}{f.series.length > 1 ? `${s.name}: ` : ''}{yt('vals' in s ? s.vals[idx] : s.pts[idx]?.[1] ?? 0)}</span>)}</div>}
      </div>
      <Legend names={f.series.map(s => s.name)} kind={f.k === 'scatter' ? 'dot' : f.k as 'line'} />
      {f.note && <p class="note"><Txt s={f.note} /></p>}
    </figure>
  );
}
interface Geo { x: (v: number) => number; y: (v: number) => number; x0: number; x1: number; y0: number; y1: number; barBox: (i: number, k: number) => { x: number; y: number; w: number; h: number } | null }
/** Zeichnet die Markierungen eines Lösungsschritts mit den Maßen des Diagramms. */
function Overlay({ f, marks, trap, g, fy }: { f: Extract<Figure, { k: 'line' | 'bar' | 'scatter' }>; marks: LMark[]; trap: boolean; g: Geo; fy?: (n: number) => string }) {
  const { x, y, x0, x1, y0, y1 } = g, S = f.k === 'line' ? f.series : [], lab: { x: number; y: number; t: string; w: number }[] = [], cl = (v: number) => Math.max(y1, Math.min(y0, v));
  /** Beschriftung: bleibt in der Zeichenfläche und weicht früheren aus */
  const say = (px: number, py: number, t: string | undefined, side: 'mid' | 'right' | 'left' = 'mid') => {
    if (!t) return; const w = wid(t) * 1.08 + 6, cx = Math.max(x0 + w / 2 + 2, Math.min(x1 - w / 2, side === 'mid' ? px : side === 'right' ? px + 8 + w / 2 : px - 8 - w / 2)); let cy = Math.max(y1 + 8, Math.min(y0 - 8, py));
    const hit = (v: number) => lab.some(l => Math.abs(l.x - cx) < (l.w + w) / 2 && Math.abs(l.y - v) < 17); for (let k = 1; hit(cy) && k < 9; k++) { const v = Math.max(y1 + 8, Math.min(y0 - 8, py)) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 17; if (v > y1 + 4 && v < y0 - 4 && !hit(v)) cy = v; }
    lab.push({ x: cx, y: cy, t, w });
  };
  const piece = (s: { pts: [number, number][]; step?: boolean }, a: number, b: number) => { const p: [number, number][] = [[a, readAt(s, a)], ...s.pts.filter(q => q[0] > a + 1e-9 && q[0] < b - 1e-9), [b, readAt(s, b)]]; return p.map((q, i) => `${i ? s.step ? `H${x(q[0])}V` : 'L' : 'M'}${i && s.step ? cl(y(q[1])) : `${x(q[0])} ${cl(y(q[1]))}`}`).join(''); };
  const draw = marks.map((m, i) => {
    switch (m.m) {
      case 'pt': case 'xy': { const v = m.m === 'pt' ? readAt(S[m.s], m.x) : m.y, px = x(m.x), py = cl(y(v)), far = px > (x0 + x1) / 2; say(px, py - (py - y1 < 26 ? -16 : 15), m.t ?? fy?.(v), far ? 'left' : 'right'); return <g key={i}><path class="lk-g" d={`M${px} ${y0}V${py}H${x0}`} /><circle class="lk-p" cx={px} cy={py} r="6" /></g>; }
      case 'dy': { const a = readAt(S[m.s], m.a), b = readAt(S[m.s], m.b), ax = x(m.a), bx = x(m.b), ay = cl(y(a)), by = cl(y(b)); say(bx, (ay + by) / 2, m.t, bx + wid(m.t ?? '') + 22 > x1 ? 'left' : 'right'); return <g key={i}><path class="lk-f" d={`M${ax} ${ay}H${bx}V${by}Z`} /><path class="lk-l" pathLength={1} d={`M${ax} ${ay}H${bx}V${by}`} /><circle class="lk-p" cx={ax} cy={ay} r="4.500" /><circle class="lk-p" cx={bx} cy={by} r="4.500" /></g>; }
      case 'seg': { const q = (m.a + m.b) / 2, d = piece(S[m.s], m.a, m.b); say((x(m.a) + x(m.b)) / 2, cl(y(readAt(S[m.s], q))) - 16, m.t); return <path key={i} class="lk-c" pathLength={1} d={d} />; }
      case 'area': { const q = (m.a + m.b) / 2; say((x(m.a) + x(m.b)) / 2, (y0 + cl(y(readAt(S[m.s], q)))) / 2 + 6, m.t); return <path key={i} class="lk-f big" d={`${piece(S[m.s], m.a, m.b)}V${y0}H${x(m.a)}Z`} />; }
      case 'gap': { const px = Math.max(x0 + 5, Math.min(x1 - 5, x(m.x))), a = cl(y(m.y)), b = cl(y(m.y2)); say(px, (a + b) / 2, m.t, px > (x0 + x1) / 2 ? 'left' : 'right'); return <path key={i} class="lk-l" pathLength={1} d={`M${px - 5} ${a}h10M${px} ${a}V${b}M${px - 5} ${b}h10`} />; }
      case 'ln': say((x(m.x) + x(m.x2)) / 2, (y(m.y) + y(m.y2)) / 2 - 14, m.t); return <path key={i} class="lk-l" pathLength={1} d={`M${x(m.x)} ${cl(y(m.y))}L${x(m.x2)} ${cl(y(m.y2))}`} />;
      case 'h': say(x1, y(m.y) - 9, m.t, 'left'); return <path key={i} class="lk-l" pathLength={1} d={`M${x0} ${y(m.y)}H${x1}`} />;
      case 'v': { const a = x(m.x); if (m.x2 === undefined) { say(a, y1 + 8, m.t, 'right'); return <path key={i} class="lk-l" pathLength={1} d={`M${a} ${y0}V${y1}`} />; } const b = x(m.x2); say((a + b) / 2, y0 - 12, m.t); return <g key={i}><rect class="lk-f" x={a} y={y1} width={b - a} height={y0 - y1} /><path class="lk-l" pathLength={1} d={`M${a} ${y0 - 1.500}H${b}`} /></g>; }
      case 'bar': { const r = g.barBox(m.i, m.s); if (!r) return null; say(r.x + r.w / 2, m.s && f.k === 'bar' && f.stacked ? r.y + r.h / 2 : r.y - 11, m.t); return <rect key={i} class="lk-b" x={r.x - 1.500} y={r.y - 1.500} width={r.w + 3} height={r.h + 3} rx="5" />; }
      case 'base': say(x0, y0 - 14, m.t, 'right'); return <g key={i}><path class="lk-l" pathLength={1} d={`M${x0} ${y0}H${x1}`} /><circle class="lk-r" cx={x0 - 19} cy={y0} r="15" /></g>;
      default: return null;
    }
  });
  return <g class={`lk ${trap ? 'tr' : ''}`} aria-hidden="true">{draw}{lab.map((l, i) => <text key={i} x={l.x} y={l.y + 4.500} text-anchor="middle"><SvgT t={l.t} /></text>)}</g>;
}
function wrapWords(c: string): string[] { const w = c.match(/[^\s-]*[\s-]|[^\s-]+$/g) ?? [c], out = ['']; w.forEach(p => { if ((out[out.length - 1] + p).length > 10 && out[out.length - 1] && out.length < 2) out.push(p); else out[out.length - 1] += p; }); return out.map(s => s.trim()); }
