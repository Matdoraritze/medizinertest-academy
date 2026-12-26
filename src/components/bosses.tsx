import type { ComponentChildren } from 'preact';
import type { AreaId } from '../core/types';

export type BMood = 'idle' | 'hit' | 'attack' | 'beaten' | 'calm';
/** t: Fortschritt des Kampfes (0 = frisch, 1 = besiegt), n: Zusatzwert je Boss (z. B. Zahl der Arme) */
export interface BP { mood: BMood; t: number; arms?: boolean[]; patches?: boolean[] }

const INK = '#1d2233';
/** Augen und Mund im selben Strich wie bei Lotte */
function Face({ x, y, gap, r = 9, mood, line = INK, mouth = 18, my = 22, white }: { x: number; y: number; gap: number; r?: number; mood: BMood; line?: string; mouth?: number; my?: number; white?: boolean }) {
  const eye = (s: 1 | -1) => {
    const cx = x + s * gap / 2;
    if (mood === 'hit') return <path d={s < 0 ? `M${cx - r} ${y - r * .8}L${cx + r * .7} ${y}L${cx - r} ${y + r * .8}` : `M${cx + r} ${y - r * .8}L${cx - r * .7} ${y}L${cx + r} ${y + r * .8}`} />;
    if (mood === 'beaten') return <path d={`M${cx - r * .8} ${y - r * .8}L${cx + r * .8} ${y + r * .8}M${cx + r * .8} ${y - r * .8}L${cx - r * .8} ${y + r * .8}`} />;
    return <g stroke="none" class="eye" style={{ transformOrigin: `${cx}px ${y}px` }}>{white && <circle cx={cx} cy={y} r={r * 1.55} fill="#fff" />}<circle cx={cx} cy={y} r={r} fill={INK} /><circle cx={cx + r * .33} cy={y - r * .38} r={r * .34} fill="#fff" /><circle cx={cx - r * .32} cy={y + r * .4} r={r * .16} fill="#fff" opacity=".7" /></g>;
  }, b = r * (white ? 1.9 : 1.5), m = mouth / 2, Y = y + my;
  return <g fill="none" stroke={line} stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round">{eye(-1)}{eye(1)}
    {(mood === 'idle' || mood === 'attack') && <path d={`M${x - gap / 2 - r * 1.1} ${y - b - 3}l${r * 2} ${r * .75}M${x + gap / 2 + r * 1.1} ${y - b - 3}l${-r * 2} ${r * .75}`} />}
    {mood === 'attack' ? <path d={`M${x - m} ${Y}q${m} ${-m * .5} ${mouth} 0c0 ${m * 1.7} ${-mouth} ${m * 1.7} ${-mouth} 0Z`} fill="#6d1b34" /> : mood === 'calm' || mood === 'beaten' ? <path d={`M${x - m} ${Y - 2}q${m} ${m * .9} ${mouth} 0`} /> : mood === 'hit' ? <circle cx={x} cy={Y + 2} r={m * .5} fill="#6d1b34" /> : <path d={`M${x - m} ${Y + 3}q${m} ${-m * .7} ${mouth} 0`} />}</g>;
}
const Cheek = ({ x, y, gap, c }: { x: number; y: number; gap: number; c: string }) => <g fill={c} opacity=".6"><ellipse cx={x - gap / 2} cy={y} rx="9" ry="5.500" /><ellipse cx={x + gap / 2} cy={y} rx="9" ry="5.500" /></g>;

/* ── Naturwissenschaften: Krake ── */
const ARMS = ['M78 104C58 124 30 112 20 138 12 160 34 170 42 156', 'M90 112C80 138 60 142 62 162 64 176 84 176 84 162', 'M130 112C140 138 160 142 158 162 156 176 136 176 136 162', 'M142 104C162 124 190 112 200 138 208 160 186 170 178 156'];
const TUCK = ['M78 104C64 110 60 120 66 128', 'M92 112C86 122 88 130 96 130', 'M128 112C134 122 132 130 124 130', 'M142 104C156 110 160 120 154 128'];
function Krake({ mood, arms = [true, true, true, true] }: BP) {
  const on = (i: number) => mood === 'calm' || arms[i];
  return <><g fill="none" stroke-linecap="round"><path d="M100 112c-4 22-14 26-14 42M120 112c4 22 14 26 14 42" stroke="#5a2f7f" stroke-width="13" />{ARMS.map((d, i) => <g key={i} class={`arm a${i}`}><path d={on(i) ? d : TUCK[i]} stroke={on(i) ? '#8b52b8' : '#a987c4'} stroke-width="17" />{on(i) && <path d={d} stroke="#d9b3ec" stroke-width="5" stroke-dasharray=".1 13" />}</g>)}</g>
    <path d="M110 16c38 0 56 26 54 58-1 26-12 44-54 44s-53-18-54-44c-2-32 16-58 54-58Z" fill="#8b52b8" /><path d="M60 88c10 18 26 24 50 24s40-6 50-24c-2 20-14 34-50 34s-48-14-50-34Z" fill="#6f3d99" opacity=".7" />
    <g fill="#b98ad6"><circle cx="86" cy="38" r="7" /><circle cx="104" cy="28" r="4.500" /><circle cx="134" cy="36" r="5.500" /><circle cx="146" cy="50" r="3.500" /></g><Cheek x={110} y={92} gap={74} c="#e58bb8" /><Face x={110} y={72} gap={46} mood={mood} white line="#3d1c57" my={26} /></>;
}
/* ── Grundverständnis: Muräne ── */
const Morla = ({ mood, t }: BP) => {
  const back = mood === 'calm' ? 0 : t * 26;
  return <><path d="M150 176c-8-34 4-66 30-74 22-6 40 14 40 40v34Z" fill="#5b6577" /><path d="M164 176c-4-26 4-50 22-52 16-2 26 18 26 52Z" fill="#2f3747" /><g transform={`translate(${back} ${back * .35})`}>
    <path d="M196 164C176 158 188 126 168 112 148 98 128 118 104 104 92 96 88 84 88 76" fill="none" stroke="#a8781f" stroke-width="48" stroke-linecap="round" /><path d="M196 164C176 158 188 126 168 112 148 98 128 118 104 104 92 96 88 84 88 76" fill="none" stroke="#e2ab3b" stroke-width="40" stroke-linecap="round" /><path d="M188 142c-2-12-8-22-20-30-16-10-34 2-54-4" fill="none" stroke="#7d5410" stroke-width="7" stroke-dasharray=".1 15" stroke-linecap="round" />
    <path d="M30 74c0-28 26-46 54-46 32 0 48 20 48 46 0 28-22 44-52 44-34 0-50-18-50-44Z" fill="#e2ab3b" /><path d="M36 92c12 10 28 12 46 12s34-4 46-16c-6 20-24 30-48 30-22 0-38-10-44-26Z" fill="#c48e22" opacity=".75" /><g fill="#7d5410"><circle cx="112" cy="46" r="5" /><circle cx="98" cy="38" r="3.500" /><circle cx="118" cy="62" r="3.500" /><circle cx="62" cy="38" r="3.500" /></g>
    <Cheek x={80} y={90} gap={66} c="#ef8a5a" /><Face x={80} y={70} gap={40} mood={mood} line="#5d3b08" my={24} mouth={30} />{(mood === 'idle' || mood === 'attack') && <g fill="#fff"><path d="m71 95 4 8 4-9ZM83 94l4 9 4-8Z" /></g>}</g></>;
};
/* ── Quanti: Kugelfisch, bläht sich mit dem Druck auf ── */
const Blubb = ({ mood, t }: BP) => {
  const s = mood === 'calm' ? .86 : .72 + .34 * t, sp = mood === 'calm' ? .35 : t;
  return <g transform={`translate(110 92) scale(${s})`} style={{ transition: 'transform .5s' }}><g fill="#e8893a">{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M-7 -66L0 ${-72 - 18 * sp}L7 -66Z`} transform={`rotate(${i * 20})`} />)}</g><path d="M62 -8c16-18 34-20 38-12-4 8-6 20 0 34-8 6-26 0-38-12Z" fill="#e8893a" /><path d="M-8 -66c4-16 22-18 30-6l-8 10Z" fill="#e8893a" />
    <circle r="70" fill="#f7b04e" /><path d="M-66 22c14 14 40 20 66 20s52-6 66-20C58 54 32 70 0 70s-58-16-66-48Z" fill="#fff1d6" /><g fill="#d9772a" opacity=".75"><circle cx="-30" cy="-44" r="7" /><circle cx="4" cy="-52" r="5" /><circle cx="34" cy="-40" r="8" /><circle cx="50" cy="-16" r="4.500" /><circle cx="-52" cy="-20" r="4.500" /></g><path d="M56 6c14-6 24 0 24 8s-12 14-24 8Z" fill="#e8893a" /><path d="M-56 6c-14-6-24 0-24 8s12 14 24 8Z" fill="#e8893a" />
    <Cheek x={0} y={18} gap={84} c="#f0705a" /><Face x={0} y={-6} gap={54} r={10} mood={mood} white line="#7c3c0c" my={30} mouth={20} /></g>;
};
/* ── Fakten: Nebelqualle ── */
const Nebula = ({ mood }: BP) => <><g fill="none" stroke-linecap="round" class="tent"><path d="M70 104c-8 18 8 26-2 46M88 110c-6 20 8 30 0 56M110 112c4 20-8 32 0 60M132 110c6 20-8 30 0 56M150 104c8 18-8 26 2 46" stroke="#f1a9cf" stroke-width="7" /><path d="M80 108c-4 14 6 20 0 32M140 108c4 14-6 20 0 32" stroke="#d873ae" stroke-width="10" /></g>
  <path d="M110 18c44 0 66 34 66 72 0 14-8 18-14 12-6-6-14-6-20 2-6 8-14 8-20 0-6-6-18-6-24 0-6 8-14 8-20 0-6-8-14-8-20-2-6 6-14 2-14-12 0-38 22-72 66-72Z" fill="#ec8fc1" /><path d="M110 18c44 0 66 34 66 72 0 6-2 10-4 12-6-42-30-66-70-66-30 0-46 18-54 44 4-36 26-62 62-62Z" fill="#f8c4de" opacity=".8" /><g fill="#fff" opacity=".55"><circle cx="78" cy="46" r="7" /><circle cx="94" cy="36" r="4" /></g><Cheek x={110} y={86} gap={70} c="#d9508f" /><Face x={110} y={68} gap={44} mood={mood} line="#7c2154" my={22} /></>;
/* ── Text: Seeschlange ── */
const Saga = ({ mood }: BP) => <><g fill="none" stroke-linecap="round"><path d="M206 150c-2-26-24-26-28 0M178 164c-4-46-44-46-48 0" stroke="#1f7d6b" stroke-width="25" /><path d="M206 150c-2-26-24-26-28 0M178 164c-4-46-44-46-48 0" stroke="#35a88f" stroke-width="18" /><path d="M118 168C96 158 106 128 88 112" stroke="#1f7d6b" stroke-width="37" /><path d="M118 168C96 158 106 128 88 112" stroke="#35a88f" stroke-width="30" /><path d="M118 166C98 156 108 130 92 114" stroke="#f3e3a8" stroke-width="10" stroke-dasharray="1 13" /></g>
  <g fill="#f3a63b"><path d="m56 38-10-22 22 14ZM80 28l2-24 14 20ZM106 34l16-18v24Z" /></g><path d="M80 24c32 0 50 20 50 46s-20 44-50 44-52-16-52-42 20-48 52-48Z" fill="#35a88f" /><path d="M32 84c10 12 28 16 48 16s36-4 46-16c-4 20-22 30-46 30s-44-10-48-30Z" fill="#f3e3a8" /><g fill="#1f7d6b"><circle cx="102" cy="40" r="4" /><circle cx="112" cy="52" r="3" /><circle cx="60" cy="38" r="4" /></g><Cheek x={80} y={84} gap={72} c="#f08a6a" /><Face x={80} y={66} gap={42} mood={mood} line="#0d4a3e" my={26} mouth={26} white /></>;
/* ── Diagramme: Krebs ── */
const Zacke = ({ mood }: BP) => <><g fill="none" stroke="#b5352f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M62 118 40 126l-8 20M72 130l-18 12-4 20M158 118l22 8 8 20M148 130l18 12 4 20" /><path d="M56 96C36 94 30 80 34 66M164 96c20-2 26-16 22-30" stroke-width="13" /></g>
  <g class="claw l"><path d="M34 66C12 60 8 30 26 18c2 10 8 16 14 18 2-8 8-14 16-14 8 20-2 42-22 44Z" fill="#e4554b" /></g><g class="claw r"><path d="M186 66c22-6 26-36 8-48-2 10-8 16-14 18-2-8-8-14-16-14-8 20 2 42 22 44Z" fill="#e4554b" /></g>
  <path d="M92 66 88 44M128 66l4-22" stroke="#e4554b" stroke-width="9" stroke-linecap="round" /><path d="M110 60c44 0 64 18 64 42s-24 42-64 42-64-18-64-42 20-42 64-42Z" fill="#e4554b" /><path d="M50 112c12 14 32 18 60 18s48-4 60-18c-6 20-28 32-60 32s-54-12-60-32Z" fill="#b5352f" opacity=".6" /><path d="M66 82l12 12 12-14 10 8" fill="none" stroke="#ffb3a6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9" /><Cheek x={110} y={112} gap={86} c="#ffa08f" /><Face x={110} y={40} gap={46} r={8.5} mood={mood} white line="#6d1712" my={74} mouth={28} /></>;
/* ── Arithmetik: Schwertfisch ── */
const Turbo = ({ mood }: BP) => <><path d="M8 92 76 82v14Z" fill="#b9c6da" /><path d="M176 92c10-26 26-40 38-42-6 16-8 28-8 42s4 28 10 44c-14-2-30-18-40-44Z" fill="#3c5aa8" /><path d="M98 58c4-24 22-40 44-42-4 16-2 30 8 44Z" fill="#3c5aa8" /><path d="M112 122c0 16 8 28 22 34 0-14 4-24 12-32Z" fill="#3c5aa8" /><path d="M58 92c14-28 40-42 72-42 28 0 46 14 58 42-12 28-30 42-58 42-32 0-58-14-72-42Z" fill="#5a80d6" /><path d="M62 98c16 12 38 18 68 18 24 0 42-6 56-18-12 26-30 36-56 36-30 0-54-12-68-36Z" fill="#e6eefc" /><path d="M132 78c14 6 14 26 0 32" fill="none" stroke="#3c5aa8" stroke-width="5" stroke-linecap="round" /><Cheek x={96} y={104} gap={46} c="#f08a9a" /><Face x={98} y={84} gap={34} r={8} mood={mood} line="#1b2c5c" my={22} mouth={18} /></>;
/* ── Muster: Sepia in Tarnung ── */
const PATCH: [number, number, number][] = [[78, 40, 13], [104, 30, 12], [132, 34, 13], [152, 52, 12], [160, 78, 11], [62, 60, 12], [58, 84, 11], [92, 52, 9], [122, 54, 9], [142, 72, 8]];
const HUES = ['#f4b740', '#e8663f', '#4fb3a4', '#8f6ad0', '#e85d8a', '#5b93e0', '#f4b740', '#4fb3a4', '#e8663f', '#8f6ad0'];
const Sepia = ({ mood, patches }: BP) => <><g fill="none" stroke-linecap="round" stroke="#8a7a68" stroke-width="11" class="tent"><path d="M82 118c-10 14-8 26-18 36M98 124c-4 16 0 26-6 40M122 124c4 16 0 26 6 40M138 118c10 14 8 26 18 36" /></g><path d="M46 66c-20 10-20 34-2 42M174 66c20 10 20 34 2 42" fill="none" stroke="#c9b9a3" stroke-width="12" stroke-linecap="round" /><path d="M110 14c42 0 64 26 64 58 0 34-26 54-64 54S46 106 46 72c0-32 22-58 64-58Z" fill="#a89782" />
  {PATCH.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={mood === 'calm' || patches?.[i] ? HUES[i] : '#93836f'} style={{ transition: 'fill .5s' }} />)}<path d="M56 92c14 14 32 18 54 18s40-4 54-18c-6 22-26 34-54 34s-48-12-54-34Z" fill="#8a7a68" opacity=".55" /><Cheek x={110} y={104} gap={74} c="#e89a86" /><Face x={110} y={86} gap={44} mood={mood} white line="#4b3f31" my={24} /></>;
/* ── Schlauchfiguren: verknoteter Aal ── */
const Karl = ({ mood, t }: BP) => {
  const k = mood === 'calm' ? 0 : Math.max(0, Math.ceil((1 - t) * 4));
  return <><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M96 88c26 14 52-2 78 10 26 12 22 42-4 44-30 2-58-10-92-4-24 4-42 14-54 24" stroke="#235c4a" stroke-width="31" /><path d="M96 88c26 14 52-2 78 10 26 12 22 42-4 44-30 2-58-10-92-4-24 4-42 14-54 24" stroke="#49a37f" stroke-width="24" /><path d="M110 88c22 6 44-4 64 8 18 10 14 32-6 34-30 2-58-10-92-4" stroke="#8fd6b4" stroke-width="5" stroke-dasharray="14 12" opacity=".8" /></g>
    {[[136, 94], [178, 118], [128, 138], [74, 142]].slice(0, k).map(([x, y], i) => <g key={i} class="knot"><circle cx={x} cy={y} r="21" fill="#235c4a" /><circle cx={x} cy={y} r="16.500" fill="#49a37f" /><path d={`M${x - 10} ${y + 6}q10 -18 20 -4M${x - 8} ${y - 6}q10 16 18 2`} fill="none" stroke="#235c4a" stroke-width="4" stroke-linecap="round" /></g>)}
    <path d="M62 20c30 0 46 18 46 42s-18 40-46 40-46-16-46-40 18-42 46-42Z" fill="#49a37f" /><path d="M18 72c12 12 26 16 44 16s32-4 44-16c-4 20-20 30-44 30s-40-10-44-30Z" fill="#c9f0dc" /><path d="M56 22c2-12 12-16 20-14-2 6-4 10-6 16Z" fill="#235c4a" /><Cheek x={62} y={74} gap={64} c="#ef9a86" /><Face x={62} y={56} gap={38} mood={mood} line="#123b2e" my={24} /></>;
};
/* ── Figuren: Riesenmuschel, öffnet sich ── */
const Perla = ({ mood, t }: BP) => {
  const o = mood === 'calm' ? 1 : t, up = -34 * o;
  return <><path d="M34 116c0-8 34-14 76-14s76 6 76 14-18 48-76 48-76-40-76-48Z" fill="#6b4c93" />{o > .12 && <><ellipse cx="110" cy="112" rx={66} ry={10 + 12 * o} fill="#3d2560" /><circle cx="110" cy={114 - 12 * o} r={8 + 9 * o} fill="#fdf3ff" /><circle cx={105} cy={109 - 12 * o} r={3 + 2 * o} fill="#fff" /><circle cx="110" cy={114 - 12 * o} r={8 + 9 * o} fill="none" stroke="#d7b8f0" stroke-width="2.500" /></>}
    <g style={{ transition: 'transform .5s', transform: `translateY(${up}px)` }}><path d="M34 116c-6-52 30-86 76-86s82 34 76 86c-10 8-20 0-26-4-8 10-18 10-26 2-6 8-18 8-24 0-6 8-18 8-24 0-8 8-18 8-26-2-6 4-16 12-26 4Z" fill="#a47fd0" /><path d="M110 34v72M84 40 72 104M136 40l12 64M62 56l-14 50M158 56l14 50" stroke="#7f5bb0" stroke-width="5" stroke-linecap="round" opacity=".55" /><Cheek x={110} y={92} gap={78} c="#f29ac0" /><Face x={110} y={74} gap={46} mood={mood} line="#3d2560" my={24} white /></g></>;
};
/* ── Konzentration: Schwarm ── */
const FISH = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 14 + Math.sqrt(i) * 15.5; return [110 + Math.cos(a) * r * 1.12, 88 + Math.sin(a) * r * .72] as const; });
const Schwarm = ({ mood, t }: BP) => { const n = mood === 'calm' ? 14 : Math.max(mood === 'beaten' ? 4 : 5, Math.round(26 * (1 - t))); return <>{FISH.slice(0, n).map(([x, y], i) => <g key={i} class="sf" style={{ animationDelay: `${-i * .27}s` }}><g transform={`translate(${x} ${y})`}><path d="M10 0 22-8v16Z" fill="#2c6f8f" /><ellipse rx="14" ry="8.500" fill={i % 3 ? '#4aa3c7' : '#79c3de'} /><circle cx="-7" cy="-1.500" r="2.500" fill={INK} />{(mood === 'idle' || mood === 'attack') && <path d="M-11-6l7 2.500" stroke={INK} stroke-width="1.800" stroke-linecap="round" />}</g></g>)}</>; };

const ART: Record<AreaId, (p: BP) => ComponentChildren> = { natwi: Krake, mednat: Morla, quanti: Blubb, fakten: Nebula, text: Saga, diagramme: Zacke, arith: Turbo, muster: Sepia, schlauch: Karl, figuren: Perla, konz: Schwarm };
export function BossArt({ area, mood = 'idle', t = 0, size = 200, still, name, arms, patches }: { area: AreaId; mood?: BMood; t?: number; size?: number; still?: boolean; name?: string; arms?: boolean[]; patches?: boolean[] }) {
  const A = ART[area];
  return <svg class={`boss-art b-${area} bm-${mood} ${still ? 'still' : ''}`} width={size} height={Math.round(size * .82)} viewBox="0 0 220 180" role="img" aria-label={name ?? 'Boss'}><g class="bb"><A mood={mood} t={t} arms={arms} patches={patches} /></g></svg>;
}
