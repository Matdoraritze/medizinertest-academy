import type { ComponentChildren } from 'preact';

/** Sechs Korallenarten, Feld 80 × 80, Fuß bei y = 72. Farbe über --cor. */
const L = { fill: 'none', stroke: 'var(--cor)', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
const KIND: (() => ComponentChildren)[] = [
  () => <g {...L}><path d="M40 72V40" stroke-width="9" /><path d="M40 56C28 54 24 46 24 34M40 50c12-2 16-10 16-22" stroke-width="7" /><path d="M24 42c-7-1-10-6-10-13M56 38c6-1 9-5 9-12M40 42V18" stroke-width="5.5" /><path d="M40 28c-5-1-8-5-8-10M24 36c3-3 4-7 4-12M56 32c-4-2-6-6-6-11" stroke-width="4" /></g>,
  () => <><path fill="var(--cor)" d="M10 72C8 44 20 26 40 26s32 18 30 46Z" /><path fill="none" stroke="var(--cor-d)" stroke-width="3.5" stroke-linecap="round" d="M22 66c-3-10 4-13 6-7s8 5 7-3-9-8-8-15 8-7 10-1 8 4 9-2 9-2 8 5-9 6-7 13 9 5 11 0 7 2 5 10" /></>,
  () => <g {...L}><path d="M40 72V56" stroke-width="8" /><path d="M40 60C26 54 14 42 12 26M40 58C32 46 26 34 25 16M40 58V12M40 58c8-12 14-24 15-42M40 60c14-6 26-18 28-34" stroke-width="4.5" /><path d="M17 40c10-7 14-7 21-5M63 40c-10-7-14-7-21-5M22 27c7-5 12-5 17-3M58 27c-7-5-12-5-17-3" stroke-width="3" /></g>,
  () => <>{[[12, 42, 12], [26, 24, 13], [41, 34, 12], [55, 18, 13]].map(([x, y, w], i) => <g key={i}><path fill="var(--cor)" d={`M${x} 72V${y}h${w}v${72 - y}Z`} /><ellipse cx={x + w / 2} cy={y} rx={w / 2 + 1.5} ry="4.5" fill="var(--cor)" /><ellipse cx={x + w / 2} cy={y} rx={w / 2 - 2} ry="2.3" fill="var(--cor-d)" /></g>)}</>,
  () => <><g {...L} stroke-width="6.5"><path d="M28 54C22 44 14 42 12 30M33 52c-4-12-8-18-7-32M40 50c0-14-2-20 1-36M47 52c4-12 8-18 7-32M52 54c6-10 14-12 16-24" /></g><path fill="var(--cor-d)" d="M20 72c0-16 8-24 20-24s20 8 20 24Z" />{[[12, 29], [26, 19], [41, 13], [54, 19], [68, 29]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" fill="var(--cor-d)" />)}</>,
  () => <><path fill="var(--cor-d)" d="M34 72c2-12 0-18-6-26h24c-6 8-8 14-6 26Z" /><path fill="var(--cor)" d="M6 40c0-8 14-12 34-12s34 4 34 12-14 10-34 10S6 48 6 40Z" /><g fill="var(--cor)">{[14, 25, 36, 47, 58, 67].map((x, i) => <circle key={x} cx={x} cy={31 - (i % 2) * 5} r="5.5" />)}</g></>,
];
export const kindOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % KIND.length;
/** m: Größe (Beherrschung 0–1), v: Farbkraft (0 gebleicht, 1 frisch) */
export function CoralArt({ kind, m, v, neu }: { kind: number; m: number; v: number; neu?: boolean }) {
  const k = .5 + .5 * Math.min(1, m / .85);
  return <svg viewBox="0 0 80 80" class={`coral ${neu ? 'neu' : ''} ${v >= 1 ? 'live' : ''}`} style={{ '--v': `${Math.round(v * 100)}%` } as Record<string, string>} aria-hidden="true"><ellipse cx="40" cy="74" rx="32" ry="6" class="rockb" />{neu ? <g class="bud"><path d="M33 72c0-9 2-14 7-14s7 5 7 14Z" /><path d="M36 58c-3-4-3-7-6-9M40 57v-10M44 58c3-4 3-7 6-9" fill="none" stroke-width="3" stroke-linecap="round" /></g> : <g transform={`translate(${40 * (1 - k)} ${72 * (1 - k)}) scale(${k.toFixed(3)})`}><g class="cswing">{KIND[kind]()}</g></g>}</svg>;
}
