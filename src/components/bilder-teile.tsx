import type { ComponentChildren } from 'preact';

/** Zeichnungen der Merkbilder, Feld 360 × 340. back: Kulisse, on: ein Gegenstand je Ort (id aus content/bilder*.ts) */
export interface BildArt { back: () => ComponentChildren; on: Record<string, () => ComponentChildren> }
export const G = ({ x, y, s = 1, children }: { x: number; y: number; s?: number; children: ComponentChildren }) => <g transform={`translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}`}>{children}</g>;
/** Elektron */
export const B = ({ x, y, r = 5 }: { x: number; y: number; r?: number }) => <g><circle cx={x} cy={y} r={r} class="ka" /><path d={`M${x - r * .5} ${y}h${r}`} class="kws" stroke-width={r * .36} stroke-linecap="round" /></g>;
/** Linien mit runden Enden */
export const ln = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
/** Tropfen, Spitze oben, Mitte bei x, y */
export const Drop = ({ x, y, s = 1, c = 'kw' }: { x: number; y: number; s?: number; c?: string }) => <path class={c} transform={`translate(${x} ${y}) scale(${s})`} d="M0-7c4 5 5.5 7.5 5.5 10a5.5 5.5 0 0 1-11 0C-5.5.5-4-2 0-7Z" />;
/** Wölkchen */
export const Puff = ({ x, y, s = 1, c = 'kw' }: { x: number; y: number; s?: number; c?: string }) => <g class={c} transform={`translate(${x} ${y}) scale(${s})`}><circle cx="-8" cy="2" r="7" /><circle cx="1" cy="-4" r="9" /><circle cx="10" cy="2" r="7" /><rect x="-8" y="1" width="18" height="8" rx="4" /></g>;
/** Kugel mit kleinem Zeichen: + oder − */
export const Ion = ({ x, y, r = 7, c = 'ka', plus = true }: { x: number; y: number; r?: number; c?: string; plus?: boolean }) => <g><circle cx={x} cy={y} r={r} class={c} /><path class={c === 'kw' || c === 'kl' || c === 'kb' ? 'k4s' : 'kws'} fill="none" stroke-width={r * .3} stroke-linecap="round" d={`M${x - r * .48} ${y}h${r * .96}${plus ? `M${x} ${y - r * .48}v${r * .96}` : ''}`} /></g>;
