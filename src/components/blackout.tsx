import { BossRaum, useBoss, type Akt } from './boss3d';
import { kann3d } from './buehne';
/** Blackout, der Tiefsee-Angler: riesig, solange es dunkel ist. Zeichenfläche wie die anderen Bosse, 360 × 300. */
export type BlackMood = 'idle' | 'hit' | 'attack' | 'beaten';
const UP = 'M70 150C74 128 84 106 100 90 128 60 168 42 214 44 292 46 344 98 344 164 344 226 300 266 236 272 214 274 196 268 186 254 196 232 200 212 196 196 184 172 136 156 70 150Z';
const LOW = 'M196 196C200 214 198 236 186 254 176 266 150 272 122 266 92 260 66 244 54 224 48 212 56 206 66 210 96 222 150 224 196 196Z';
const fang = (x: number, y: number, w: number, h: number, l = 0) => `M${x - w / 2} ${y}Q${x - w * .1 + l * .4} ${y + h * .6} ${x + l} ${y + h}Q${x + w * .3 + l * .3} ${y + h * .5} ${x + w / 2} ${y}Z`;
const TOP = [[82, 151, 9, 34, -3], [99, 153, 10, 50, -4], [117, 156, 11, 40, -2], [135, 161, 10, 52, 0], [152, 167, 10, 34, 2], [168, 174, 9, 30, 3]], BOT = [[68, 212, 9, -36, 4], [86, 219, 11, -54, 4], [106, 223, 10, -36, 2], [126, 224, 11, -46, 0], [146, 221, 10, -32, -2], [164, 215, 9, -24, -3]];
interface BKP { mood?: BlackMood; /** Wie viel Licht auf ihn fällt, 0–1 */ lit?: number; size?: number; still?: boolean; name?: string }
export function BlackoutArt({ akt, verz, flach, ...p }: BKP & { akt?: Akt; verz?: number; flach?: boolean }) { const da = useBoss('blackout'); return da && !flach && kann3d() ? <BossRaum area="blackout" t={0} {...p} mood={p.mood ?? 'idle'} size={p.size ?? 360} name={p.name ?? 'Blackout, ein riesiger Tiefsee-Angler'} akt={akt} verz={verz} /> : <BlackoutBild {...p} />; }
export function BlackoutBild({ mood = 'idle', lit = .3, size = 360, still, name }: BKP) {
  return <svg class={`boss-art b-blackout bm-${mood} ${still ? 'still' : ''}`} style={{ '--lit': `${Math.round(lit * 100)}%` } as Record<string, string>} width={size} height={Math.round(size * .833)} viewBox="0 0 360 300" role="img" aria-label={name ?? 'Blackout, ein riesiger Tiefsee-Angler'}>
    <defs><radialGradient id="bk-lure"><stop offset="0" stop-color="#eafff6" /><stop offset=".22" stop-color="#8ff5dc" stop-opacity=".9" /><stop offset="1" stop-color="#3fd6c0" stop-opacity="0" /></radialGradient></defs>
    <g class="bb">
      <path class="bk3" d="M326 150C352 134 366 108 392 98 386 124 384 140 372 158 386 176 392 196 396 222 368 214 350 192 326 182Z" /><path class="bk2l" d="M340 160c18-12 30-28 44-50M342 168c20 8 32 22 46 42" />
      <path class="bk3" d="M176 50C182 26 194 14 212 4 210 18 216 26 226 30 236 18 250 12 268 10 262 24 268 34 278 40 288 34 302 34 316 40 306 50 308 62 314 74Z" />
      <path class="bk0" d="M92 146C140 146 186 166 202 200 196 236 150 246 60 216 80 200 84 170 92 146Z" />
      <g class="jaw"><path class="bk2" d={LOW} /><path class="bkr" d="M56 214C64 234 92 252 122 258" />{BOT.map((t, i) => <path key={i} class="bkt" d={fang(t[0], t[1], t[2], t[3], t[4])} />)}</g>
      <path class="bk1" d={UP} /><path class="bk2" d="M344 164C344 226 300 266 236 272 214 274 196 268 186 254 240 262 300 236 344 164Z" />
      {TOP.map((t, i) => <path key={i} class="bkt" d={fang(t[0], t[1], t[2], t[3], t[4])} />)}
      <path class="bkr" d="M70 150C74 128 84 106 100 90 120 68 146 53 176 47" />
      <path class="bk3" d="M236 176C262 160 296 172 304 204 286 200 270 204 256 214 248 204 240 192 236 176Z" /><path class="bk2l" d="M250 184c16-4 32 2 44 12M254 194c10-1 20 1 28 5" />
      <g class="bkw">{[[196, 82, 5], [232, 70, 4], [262, 92, 6], [288, 122, 4], [226, 112, 4], [206, 134, 3], [300, 146, 3]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
      <g class="bkd">{[[214, 230], [234, 236], [254, 238], [274, 234], [292, 226], [308, 214]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}</g>
      <g class="eye"><circle class="bk0" cx="142" cy="108" r="21" /><circle cx="142" cy="108" r="16" fill="#e8f6e4" /><circle cx="137" cy="110" r="7" fill="#0b1018" /><circle cx="134" cy="106" r="2.5" fill="#fff" /></g>
      <path class="bk1 brow" d="M112 92C126 78 152 78 170 92 156 92 132 94 112 100Z" />
      <g class="lure"><path class="bk2s" d="M152 56C130 18 74 4 44 40" /><circle class="lure-g" cx="40" cy="58" r="74" fill="url(#bk-lure)" /><path class="bk2" d="M36 40h12l-2 10H34Z" /><ellipse cx="40" cy="60" rx="11" ry="13" fill="#d9fff0" /></g>
    </g></svg>;
}
/** Im Hellen ist er ein kleiner, etwas verlegener Fisch. */
export const BlackoutTiny = ({ size = 96 }: { size?: number }) => <svg class="bk-tiny" width={size} height={Math.round(size * .9)} viewBox="0 0 120 108" role="img" aria-label="Blackout, bei Licht ganz klein">
  <path d="M92 62c10-8 14-16 24-18-2 10-2 16 0 34-10-2-16-6-24-10Z" fill="#33406a" /><path d="M58 26c4-8 10-12 18-12-2 6 0 9 4 12 5-4 10-4 14-2-4 4-4 8-2 14Z" fill="#33406a" />
  <path d="M10 66C10 42 30 26 56 26s42 16 42 40-18 36-44 36S10 90 10 66Z" fill="#53659b" /><path d="M96 58c4 26-14 44-42 44-20 0-36-8-42-22 14 10 60 14 84-22Z" fill="#43538a" />
  <path d="M48 28C44 8 28 4 20 14" fill="none" stroke="#33406a" stroke-width="4" stroke-linecap="round" /><circle cx="18" cy="20" r="8" fill="#ffe08a" /><circle cx="16" cy="18" r="2.5" fill="#fff" />
  <circle cx="40" cy="58" r="13" fill="#fff" /><circle cx="37" cy="60" r="7" fill="#141c33" /><circle cx="34.5" cy="57" r="2.5" fill="#fff" /><circle cx="68" cy="58" r="11" fill="#fff" /><circle cx="65" cy="60" r="6" fill="#141c33" /><circle cx="63" cy="57.5" r="2" fill="#fff" />
  <ellipse cx="27" cy="76" rx="7" ry="4" fill="#ff8fa3" opacity=".7" /><ellipse cx="78" cy="75" rx="7" ry="4" fill="#ff8fa3" opacity=".7" /><path d="M44 80q8 6 16 0" fill="none" stroke="#1d2747" stroke-width="3" stroke-linecap="round" /><path d="M47 81l2 6 3-5Z" fill="#fff" /><path d="M76 84c8-2 14 2 16 10-8 0-14-2-16-10Z" fill="#33406a" /></svg>;
