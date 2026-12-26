import type { ComponentChildren } from 'preact';
import type { AreaId } from '../core/types';
import { Licht } from './licht';
import { px } from './ui';

/** Elf Unterwasserwelten, eine je Lernbereich, dazu der offene See. Farben kommen aus styles/worlds.css (data-w). */
export type WorldId = AreaId | 'see' | 'tief';
export const WORLD: Record<WorldId, string> = { natwi: 'Algenwald', mednat: 'Korallengarten', quanti: 'Basaltsäulen', fakten: 'Schiffswrack', text: 'Versunkene Bibliothek', diagramme: 'Sonnenbucht', arith: 'Kristallgrotte', muster: 'Seerosenteich', schlauch: 'Röhrenfeld', figuren: 'Scherbenhügel', konz: 'Schwarmriff', see: 'Freiwasser', tief: 'Tiefsee' };

const r1 = (n: number) => Math.round(n * 10) / 10;
/** Alge: Stiel mit wechselnden Blättern */
function Kelp({ x, y = 300, h, c, k = 1, n = 7 }: { x: number; y?: number; h: number; c: string; k?: number; n?: number }) {
  const at = (t: number) => [x + Math.sin(t * 4.2) * 10 * k, y - h * t] as const, leaves: string[] = [];
  for (let i = 1; i <= n; i++) { const t = i / (n + .4), [a, b] = at(t), s = i % 2 ? 1 : -1, l = 30 * k * (1.15 - t * .55); leaves.push(`M${r1(a)} ${r1(b)}q${r1(s * l * .45)} ${r1(-l * .55)} ${r1(s * l)} ${r1(-l * .5)}q${r1(-s * l * .3)} ${r1(l * .62)} ${r1(-s * l)} ${r1(l * .5)}Z`); }
  const pts = Array.from({ length: 9 }, (_, i) => at(i / 8)).map(p => p.map(r1).join(' '));
  return <g class={`${c} sway2`} style={{ transformOrigin: `${x}px ${y}px` }}><path d={`M${pts.join('L')}`} fill="none" class={`${c}s`} stroke-width={5.500 * k} stroke-linecap="round" stroke-linejoin="round" /><path d={leaves.join('')} /></g>;
}
/** Verzweigte Koralle */
function Coral({ x, y, h, c, a = 0, w = 13 }: { x: number; y: number; h: number; c: string; a?: number; w?: number }) {
  const seg: [string, number][] = [];
  const grow = (x0: number, y0: number, l: number, ang: number, d: number) => { const x1 = x0 + Math.sin(ang) * l, y1 = y0 - Math.cos(ang) * l; seg.push([`M${r1(x0)} ${r1(y0)}Q${r1(x0 + Math.sin(ang * .4) * l * .6)} ${r1(y0 - l * .6)} ${r1(x1)} ${r1(y1)}`, d]); if (d < 3) { grow(x1, y1, l * .7, ang - .52, d + 1); grow(x1, y1, l * .74, ang + .44, d + 1); } };
  grow(x, y, h * .42, a, 0);
  return <g fill="none" class={`${c}s`} stroke-linecap="round">{seg.map(([d, i]) => <path d={d} stroke-width={r1(w * .74 ** i)} />)}</g>;
}
const Rock = ({ d, c }: { d: string; c: string }) => <path class={`${c} fels`} d={d} />;
/** Kleiner Fisch, schaut nach links */
export const Fish = ({ x, y, s = 1, c, flip }: { x: number; y: number; s?: number; c: string; flip?: boolean }) => <g class="fl"><g class={c} transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M-17 0C-11-9 4-10 13-1.500L23-9c1.600 5 1.600 13 0 18L13 1.500C4 10-11 9-17 0Z" /><circle cx="-9" cy="-1.800" r="1.900" class="kw" /></g></g>;

const ART: Record<WorldId, () => ComponentChildren> = {
  tief: () => <>
    <path class="k1" d="M0 300V208c44-34 92-20 128-32s54-44 92-30 62 44 100 30 60-18 80-6v130Z" /><Rock c="k2" d="M0 300v-54c50-26 96-8 150-14s96-22 150-6 70 10 100-2v76Z" />
    <path class="kegel" d="M168 164 44 300h176l-26-128Z" /><path class="kegel" d="M232 164 356 300H200l8-128Z" />
    <path class="k4s" d="M200-20v96" stroke-width="5" fill="none" /><path class="k4" d="M182 70h36l8 18h-52Z" />
    <path class="ka" d="M200 82c37 0 62 25 62 58 0 27-14 45-34 53h-56c-20-8-34-26-34-53 0-33 25-58 62-58Z" /><path class="kw" opacity=".32" d="M160 108c10-14 26-20 42-19-20 5-34 18-40 38-6-4-6-12-2-19Z" /><path class="k4" opacity=".22" d="M262 140c0 27-14 45-34 53h-56c-8-3-15-8-20-14 40 14 88 4 106-54 3 5 4 10 4 15Z" />
    <circle class="k4" cx="200" cy="136" r="33" /><circle class="kl" cx="200" cy="136" r="26" /><path class="kw" opacity=".75" d="M184 128a20 20 0 0 1 17-12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" />
    <path class="k4" d="M150 192h100l6 14H144Z" /><circle class="kl" cx="166" cy="172" r="9" /><circle class="kl" cx="234" cy="172" r="9" />
    <Rock c="k3" d="M0 300v-22c66-20 130-6 200-6s132-18 200-2v30Z" /></>,
  natwi: () => <>
    <Kelp x={62} h={250} c="k1" k={1.1} n={8} /><Kelp x={150} h={205} c="k1" k={.9} /><Kelp x={258} h={262} c="k1" k={1.1} n={8} /><Kelp x={344} h={220} c="k1" />
    <Rock c="k2" d="M0 300V252c40-22 88-18 128-4s78 14 120-4 100-14 152 6v50Z" /><Kelp x={96} h={190} c="k2" k={1.15} /><Kelp x={312} h={206} c="k2" k={1.2} n={8} />
    <g transform="translate(196 176) rotate(-9)"><path class="kg" d="M-13-62h26v34L43 34c7 14-2 28-17 28h-52c-15 0-24-14-17-28L-13-28Z" /><path class="ka" d="M-28 12h56L43 34c7 14-2 28-17 28h-52c-15 0-24-14-17-28Z" /><path class="kws" d="M-18-62h36" stroke-width="8" stroke-linecap="round" /><circle class="kw" cx="-9" cy="40" r="6" /><circle class="kw" cx="10" cy="28" r="4" /><circle class="kw" cx="3" cy="-4" r="4.500" /><path class="kws" d="M-14-24-31 12" stroke-width="4" stroke-linecap="round" opacity=".7" /></g>
    <Rock c="k3" d="M0 300v-24c50-16 104-12 158 0s138 10 242-8v32Z" /><Kelp x={24} h={128} c="k3" k={1.1} n={5} /><Kelp x={372} h={150} c="k3" k={1.1} n={6} /></>,
  mednat: () => <>
    <Coral x={70} y={270} h={210} c="k1" w={17} /><Coral x={330} y={270} h={230} c="k1" a={-.1} w={18} /><Rock c="k1" d="M0 300v-60c60-18 120-10 200-2s150-14 200 4v58Z" />
    <Coral x={262} y={268} h={176} c="k2" a={.16} w={16} /><Rock c="k2" d="M0 300v-36c46-22 90-20 140-8s170 4 260-10v54Z" />
    <Coral x={172} y={272} h={214} c="ka" a={-.06} w={19} />
    <g><path class="kb" d="M232 280c0-30 24-50 56-50s56 20 56 50Z" /><path class="kas" d="M252 270c-4-14 10-22 14-12s14-10 22-2 6 14 16 6 22 0 18 10" stroke-width="5" fill="none" stroke-linecap="round" /></g>
    <Rock c="k3" d="M0 300v-20c60-20 120-6 190-4s140-14 210-2v26Z" /><Coral x={42} y={292} h={104} c="k3" a={.1} w={13} /><Coral x={374} y={292} h={118} c="k3" a={-.14} w={13} /><Fish x={300} y={92} c="kw" s={.9} /></>,
  quanti: () => { const col = (x: number, w: number, t: number, c: string, l: string, i: number) => <g key={i}><path class={c} d={`M${x} 300V${t + 9}l${w * .25}-9h${w * .5}l${w * .25} 9V300Z`} /><path class={l} d={`M${x} ${t + 9}l${w * .25}-9h${w * .5}l${w * .25} 9-${w * .25} 9h-${w * .5}Z`} /><path class={l} opacity=".5" d={`M${x + w * .25} ${t + 18}h${w * .5}V300h-${w * .5}Z`} /></g>; return <>
    {[[4, 40, 150], [46, 40, 112], [88, 40, 134], [232, 40, 84], [274, 40, 118], [316, 40, 70], [358, 44, 128]].map((a, i) => col(a[0], a[1], a[2], 'k1', 'k0', i))}
    {[[22, 46, 214], [70, 46, 178], [118, 46, 146], [166, 46, 112], [214, 46, 164], [262, 46, 196], [310, 46, 172], [358, 46, 220]].map((a, i) => col(a[0], a[1], a[2], 'k2', i === 3 ? 'ka' : 'k1', i))}
    {[[-10, 50, 262], [42, 50, 240], [94, 50, 256], [286, 50, 252], [338, 50, 236], [390, 50, 262]].map((a, i) => col(a[0], a[1], a[2], 'k3', 'k2', i))}<path class="k3" d="M140 300v-22c40-8 100-8 150 0v22Z" /><circle class="ka" cx="189" cy="84" r="15" /><circle class="kw" cx="184" cy="79" r="4.500" /></>; },
  fakten: () => <>
    <Rock c="k1" d="M0 300V214c40-28 92-24 130-6s120 6 160-18 80-10 110 2v108Z" />
    <g transform="rotate(-11 200 220)"><path class="k2s" d="M196 158V30M196 52l74 34M196 52l-66 40" stroke-width="7" stroke-linecap="round" fill="none" /><path class="ka" d="M203 40l58 22-58 20Z" /><path class="k2" d="M64 150c10 6 22 8 36 8h176c34 0 58-10 74-28-2 62-34 118-92 118H142c-46 0-74-44-78-98Z" /><path class="k3" d="M70 178c60 14 170 18 266-6-4 12-8 22-14 32-86 18-172 14-242 0-4-8-8-16-10-26Z" /><path class="k3" d="M112 118h74v40h-78Z" /><rect class="kl" x="124" y="128" width="16" height="16" rx="4" /><rect class="kl" x="154" y="128" width="16" height="16" rx="4" />{[128, 178, 228, 278].map(x => <g key={x}><circle class="k4" cx={x} cy={192} r="14" /><circle class="kl" cx={x} cy={192} r="8.500" /></g>)}</g>
    <Rock c="k3" d="M0 300v-34c70-24 130-10 200-6s140-22 200-4v44Z" /><Kelp x={36} h={112} c="k4" k={.9} n={5} /><Kelp x={360} h={136} c="k4" n={6} /></>,
  text: () => { const pil = (x: number, t: number, c: string) => <g key={x} class={c}><rect x={x - 13} y={t} width="26" height={300 - t} rx="3" /><rect x={x - 21} y={t - 12} width="42" height="15" rx="4" /></g>; return <>
    <path class="k1" d="M0 300V92h400v208h-34V190c0-60-86-60-86 0v110h-34V190c0-60-86-60-86 0v110h-34V190c0-60-86-60-86 0v110Z" /><path class="k0" d="M0 92h400V74H0Z" />
    {[36, 143, 263, 372].map(x => pil(x, 118, 'k2'))}<path class="k2" d="M0 106h400V84H0Z" />
    <g transform="translate(204 246)"><path class="k3" d="M-78 26h150v18H-78z" /><path class="ka" d="M-66 6h128a8 8 0 0 1 0 20H-66Z" /><path class="kw" d="M-60 10h118v12H-60Z" /><path class="kb" d="M-52-14h112v20H-52a10 10 0 0 1 0-20Z" /><path class="kw" d="M-50-10h110v12H-50Z" /><path class="kw" d="M4-24C-16-42-44-44-66-38v-40c24-6 50-2 70 14 20-16 46-20 70-14v40c-22-6-50-4-70 14Z" /><path class="k1s" d="M4-62v36M-52-64c16-2 32 2 44 8M-52-52c16-2 32 2 44 8M60-64c-16-2-32 2-44 8M60-52c-16-2-32 2-44 8" fill="none" stroke-width="4" stroke-linecap="round" /></g>
    <Rock c="k3" d="M0 300v-16c60-12 140-10 210-6s130-8 190-2v24Z" /><Kelp x={26} h={150} c="k3" n={6} /><Kelp x={378} h={118} c="k3" n={5} /></>; },
  diagramme: () => <>
    <circle class="kw" cx="250" cy="62" r="46" opacity=".5" /><circle class="kw" cx="250" cy="62" r="31" />
    <Rock c="k1" d="M0 300V196c44 0 60-46 104-46s54 38 96 38 58-60 104-60 60 26 96 34v138Z" /><Rock c="k2" d="M0 300V238c40-2 64-30 108-30s62 34 108 34 70-46 114-46 50 16 70 20v84Z" />
    <path class="kas" d="M22 226c28-8 50-18 86-18 44 0 62 34 108 34s70-46 114-46c20 0 32 4 46 10" fill="none" stroke-width="7" stroke-linecap="round" />{[[108, 208], [216, 242], [330, 196]].map(([x, y]) => <g key={x}><circle class="ka" cx={x} cy={y} r="11" /><circle class="kw" cx={x} cy={y} r="5" /></g>)}
    <Rock c="k3" d="M0 300v-26c60 0 90-18 140-14s120 24 170 14 60-8 90-6v32Z" /><path class="kb" d="m302 246 7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" /></>,
  arith: () => { const cr = (x: number, y: number, w: number, h: number, a: number, c: string, l: string, i: number) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><path class={c} d={`M${-w} 0L${-w} ${-h * .72}L0 ${-h}L${w} ${-h * .72}V0Z`} /><path class={l} d={`M${-w} ${-h * .72}L0 ${-h}L${w * .25} ${-h * .66}L${w * .25} 0H${-w * .35}V${-h * .62}Z`} /></g>; return <>
    <path class="k1" d="M0 0h400v96l-26 36-22-62-34 88-28-96-40 46-34-66-30 78-38-92-40 86-30-60-34 100-24-70-20 28Z" />
    {cr(70, 290, 22, 150, -14, 'k1', 'k0', 1)}{cr(320, 290, 24, 176, 12, 'k1', 'k0', 2)}{cr(124, 292, 24, 136, -22, 'k2', 'k1', 3)}{cr(276, 292, 24, 140, 20, 'k2', 'k1', 4)}
    {cr(168, 290, 24, 160, -9, 'k2', 'k1', 5)}{cr(232, 290, 22, 128, 14, 'k2', 'k1', 6)}{cr(202, 292, 30, 214, 2, 'ka', 'kb', 7)}
    <Rock c="k3" d="M0 300v-26l44-18 40 14 52-16 60 20 72-18 50 16 40-20 42 16v32Z" /></>; },
  muster: () => { const pad = (x: number, y: number, r: number, c: string, i: number) => <g key={i}><path class={`${c}s`} d={`M${x} ${y}c${i % 2 ? 14 : -14} 70 ${i % 2 ? -10 : 10} 120 0 ${270 - y}`} fill="none" stroke-width="5" /><path class={c} d={`M${x} ${y}l${r * .62} ${-r * .24}A${r} ${r * .4} 0 1 1 ${x + r * .3} ${y - r * .37}Z`} /><path class="kgs" d={`M${x - r * .1} ${y}l${-r * .6} ${-r * .05}M${x - r * .08} ${y + 1}l${-r * .3} ${r * .22}M${x} ${y + 2}l${r * .3} ${r * .2}`} stroke-width="3" stroke-linecap="round" fill="none" /></g>; return <>
    {pad(58, 74, 50, 'k1', 0)}{pad(340, 66, 54, 'k1', 1)}{pad(130, 58, 40, 'k1', 2)}{pad(268, 96, 62, 'k2', 3)}{pad(96, 118, 66, 'k2', 4)}
    <g transform="translate(192 86)"><path class="k2s" d="M0 0c-10 60 12 120 0 190" fill="none" stroke-width="6" /><path class="kb" d="M0 8C-34 6-52-14-54-34c18 0 32 6 40 16C-20-40-12-58 0-70 12-58 20-40 14-18c8-10 22-16 40-16-2 20-20 40-54 42Z" /><path class="ka" d="M0 8C-22 2-32-14-32-30-18-28-8-20 0-8 8-20 18-28 32-30c0 16-10 32-32 38Z" /><circle class="kl" cx="0" cy="-4" r="6" /></g>
    <Rock c="k3" d="M0 300v-30c50-18 110-14 170-4s150 4 230-10v44Z" /><Kelp x={40} h={96} c="k3" k={.9} n={4} /><Kelp x={356} h={112} c="k3" k={.9} n={5} /><g class="kb"><circle cx="150" cy="276" r="9" /><circle cx="176" cy="282" r="7" /><circle cx="236" cy="279" r="8" /></g></>; },
  schlauch: () => { const t = (x: number, w: number, h: number, a: number, c: string, l: string, i: number) => <g key={i} transform={`translate(${x} 300) rotate(${a})`}><path class={c} d={`M${-w * .8} 10C${-w} ${-h * .4} ${-w * 1.05} ${-h * .8} ${-w} ${-h}H${w}C${w * 1.05} ${-h * .8} ${w} ${-h * .4} ${w * .8} 10Z`} /><ellipse class={l} cx="0" cy={-h} rx={w} ry={w * .42} /><ellipse class="k4" cx="0" cy={-h} rx={w * .66} ry={w * .25} /></g>; return <>
    {t(52, 24, 196, -5, 'k1', 'k0', 1)}{t(112, 20, 150, 3, 'k1', 'k0', 2)}{t(298, 26, 214, 4, 'k1', 'k0', 3)}{t(364, 20, 164, 8, 'k1', 'k0', 4)}
    {t(150, 25, 168, -8, 'k2', 'k1', 5)}{t(256, 27, 146, 9, 'k2', 'k1', 6)}{t(204, 32, 206, 1, 'ka', 'kb', 7)}{t(96, 18, 92, -12, 'k2', 'k1', 8)}{t(322, 20, 106, 10, 'k2', 'k1', 9)}
    <Rock c="k3" d="M0 300v-28c50-14 110-14 170-4s150 6 230-8v40Z" /><Fish x={350} y={60} c="kw" s={.8} /></>; },
  figuren: () => <>
    <Rock c="k1" d="M0 300V210l70-24 56 20 74-52 76 44 58-30 66 32v100Z" /><Rock c="k2" d="M0 300v-46l60-14 70 16 80-22 90 20 100-18v64Z" />
    <g transform="translate(200 172) rotate(13)"><path class="ka" d="M-26-86h52c4 14 0 22-6 30 26 14 42 42 38 74-4 30-26 52-58 52s-54-22-58-52c-4-32 12-60 38-74-6-8-10-16-6-30Z" /><path class="kb" d="M-56 6h112c2 8 2 16 0 24H-56c-2-8-2-16 0-24Z" /><path class="k3s" d="m-50 18 12-9 12 9 12-9 12 9 12-9 12 9 12-9 12 9" fill="none" stroke-width="4.500" stroke-linejoin="round" /><path class="kas" d="M-26-66c-26 0-34 20-22 38M26-66c26 0 34 20 22 38" fill="none" stroke-width="9" stroke-linecap="round" /><path class="k2" d="M22-86h6c4 14 0 22-6 30l18 14-22 18 14 26-24-14-2-40Z" /></g>
    <g><path class="kb" d="m88 268 30-22 22 24-26 20Z" /><path class="ka" d="m284 262 38-14 10 26-30 14Z" /><path class="kb" d="m262 284 18-14 14 16-16 12Z" /></g><Rock c="k3" d="M0 300v-14c60-14 130-8 200-4s140-12 200-4v22Z" /></>,
  konz: () => <>
    <path class="k1" d="M0 300V120c30-60 120-84 190-78s170 24 210 84v174h-70c6-86-40-140-124-142S78 214 80 300Z" /><path class="k2" d="M0 300v-86c34 4 52 30 60 86ZM400 300v-96c-36 6-56 36-62 96Z" />
    {[[118, 116], [164, 100], [212, 112], [258, 98], [98, 150], [146, 144], [242, 148], [290, 134], [118, 184], [166, 188], [214, 192], [262, 184], [306, 172], [142, 224], [190, 230], [238, 226], [284, 216]].map(([x, y], i) => <Fish key={i} x={x} y={y} c={i % 3 ? 'k3' : 'k2'} s={1.05} />)}<Fish x={194} y={152} c="ka" s={1.5} flip />
    <Rock c="k3" d="M0 300v-26c60-20 120-10 190-4s150-10 210-2v32Z" /><Kelp x={36} h={92} c="k3" k={.8} n={4} /><Kelp x={366} h={104} c="k3" k={.8} n={5} /></>,
  see: () => <>
    <Rock c="k1" d="M0 300V206c50-34 96-24 140 0s90 20 136-8 90-22 124 0v102Z" /><Kelp x={318} h={214} c="k1" k={1.1} n={8} /><Kelp x={70} h={180} c="k1" />
    <Rock c="k2" d="M0 300v-52c60-24 110-20 170-4s150 14 230-14v70Z" /><Kelp x={356} h={178} c="k2" k={1.1} n={7} /><Kelp x={40} h={140} c="k2" n={6} /><Fish x={232} y={178} c="k2" s={1} /><Fish x={270} y={194} c="k2" s={.8} />
    <Rock c="k3" d="M0 300v-24c70-20 130-10 200-6s140-14 200-4v34Z" /><g transform="translate(6 -34)"><path class="ka" d="M96 292c-2-20 10-36 28-36s30 16 28 36Z" /><path class="kbs" d="M112 288c-2-12 0-20 4-28M124 288v-30M136 288c2-12 0-20-4-28" fill="none" stroke-width="4" stroke-linecap="round" /></g></>,
};
/** Zeichnung einer Welt, füllt ihren Behälter; der Boden bleibt immer sichtbar */
/** Unscharfer Vordergrund am Rand: Er macht aus dem Bild einen Raum */
const NAH: Partial<Record<WorldId, ComponentChildren>> = {
  mednat: <><Coral x={18} y={320} h={210} c="k4" a={.12} w={20} /><Coral x={388} y={326} h={190} c="k4" a={-.2} w={20} /></>,
  quanti: <><path class="k4" d="M-20 320V214l14-8h34l12 8v106ZM36 320v-58l12-7h28l10 7v58ZM352 320v-90l14-8h40v98Z" /></>,
  figuren: <><path class="k4" d="M-20 320 6 226l34 40 18-26 26 80ZM330 320l26-70 20 26 34-62v106Z" /></>,
  schlauch: <><Kelp x={10} y={330} h={150} c="k4" k={1.4} n={5} /><Kelp x={394} y={334} h={190} c="k4" k={1.4} n={6} /><path class="k4" d="M-10 320v-30c30-14 60-12 80 30ZM330 320c18-34 50-38 80-28v28Z" /></>,
  arith: <><path class="k4" d="M-20 320 2 218l22 34 14 68ZM36 320l16-50 16 50ZM356 320l18-86 32 40v46Z" /></>,
};
const nah = (w: WorldId) => NAH[w] ?? <><Kelp x={14} y={330} h={210} c="k4" k={1.5} n={6} /><Kelp x={390} y={334} h={176} c="k4" k={1.5} n={5} /><path class="k4" d="M-10 320v-34c30-18 70-16 96 34ZM300 320c22-40 66-46 110-30v30Z" /></>;
interface SceneP { w: WorldId; cls?: string; rays?: boolean; wide?: boolean; /** Licht aus der Grafikkarte und unscharfer Vordergrund: nur für den Kopf einer Hauptseite */ licht?: { boden?: number; netz?: number; strahl?: number; still?: boolean }; children?: ComponentChildren }
export function Scene({ w, cls, rays, wide, licht, children }: SceneP) {
  return <div class={`sc ${wide ? 'wide' : ''} ${cls ?? ''}`} data-w={w} aria-hidden="true">{wide && <Quallen />}{wide && <svg class="hills" viewBox="0 0 400 100" preserveAspectRatio="none"><path class="k1" d="M0 100V34C50 10 96 14 150 30s100 22 150-4 80-14 100-8v82Z" /><path class="k2" d="M0 100V62c60-22 110-18 170-6s150 12 230-10v54Z" /><path class="k3" d="M0 100V82c70-14 130-8 200-4s140-10 200-4v26Z" /></svg>}<svg class="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">{ART[w]()}</svg>{licht ? <><i class="tiefe" /><Licht {...licht} /><svg class="nah l" viewBox="0 0 200 300" preserveAspectRatio="xMinYMax slice">{nah(w)}</svg><svg class="nah r" viewBox="200 0 200 300" preserveAspectRatio="xMaxYMax slice">{nah(w)}</svg></> : rays && <Rays />}{children}</div>;
}
/** Kante, mit der der helle Grund unter einer Szene aufsteigt */
export const Sand = () => <svg class="sand" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true"><path class="sand-b" d="M0 34V20C46 4 96 2 150 12s92 14 146 2 78-12 104-6v26Z" /><path class="sand-f" d="M0 34V27C52 12 104 10 158 19s96 12 148 1 70-10 94-5v19Z" /></svg>;
/** Leuchtende Quallen: nur im Nachtmeer (dunkler Modus) zu sehen */
const Quallen = () => <span class="quallen">{[0, 1, 2].map(i => <svg key={i} viewBox="0 0 40 60" class={`qu${i}`}><ellipse class="qu-h" cx="20" cy="18" rx="19" ry="17" /><path class="qu-s" d="M4 19C4 8 11 3 20 3s16 5 16 16c-4 4-8-1-12 2s-6-1-10 1-7-3-10-3Z" /><path class="qu-f" d="M9 22q-4 8 0 15t-1 15M17 23q4 9 0 17t2 17M25 23q-4 8 0 16t-1 13M32 21q4 8 0 14t1 11" /></svg>)}</span>;
/** Lichtbahnen von der Oberfläche, sehr langsam */
export const Rays = () => <svg class="rays" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M12 0h9L6 100H-16Z" /><path d="M36 0h15L46 100H18Z" /><path d="M64 0h7l19 100H70Z" /><path d="M84 0h13l31 100h-26Z" /></svg>;
/** Bullauge: runder Blick in eine Welt, der Rand zeigt den Fortschritt */
export function Port({ w, size = 64, v, lock, children }: { w: WorldId; size?: number; v?: number; lock?: boolean; children?: ComponentChildren }) {
  const b = Math.max(3.500, size * .055), r = (size - b) / 2, c = 2 * Math.PI * r;
  return <span class={`port ${lock ? 'lock' : ''}`} data-w={w} style={{ width: px(size), height: px(size) }} aria-hidden="true"><span class="port-in" style={{ inset: px(v === undefined ? 0 : b * 1.7) }}><svg viewBox="50 0 300 300">{ART[w]()}</svg></span>
    {v !== undefined && <svg class="port-r" width={size} height={size}><circle class="pr-bg" cx={size / 2} cy={size / 2} r={r} stroke-width={b} />{v > 0 && <circle class="pr-fg" cx={size / 2} cy={size / 2} r={r} stroke-width={b} stroke-dasharray={`${c}`} style={{ '--off': px(c * (1 - Math.min(1, v))), '--c': px(c) } as Record<string, string>} transform={`rotate(-90 ${size / 2} ${size / 2})`} />}</svg>}{children}</span>;
}
/** Wasserlinie: trennt Luft und Wasser. Zwei Wellen, die sich gegeneinander verschieben. */
export const Waterline = ({ cls }: { cls?: string }) => <div class={`wl ${cls ?? ''}`} aria-hidden="true"><svg viewBox="0 0 1200 40" preserveAspectRatio="none"><path class="wl-b" d="M0 18Q75 4 150 18T300 18 450 18 600 18 750 18 900 18 1050 18 1200 18V40H0Z" /></svg><svg viewBox="0 0 1200 40" preserveAspectRatio="none"><path class="wl-f" d="M0 22Q75 36 150 22T300 22 450 22 600 22 750 22 900 22 1050 22 1200 22V40H0Z" /></svg></div>;
