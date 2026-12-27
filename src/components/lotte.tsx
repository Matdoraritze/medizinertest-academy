import type { RefObject } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import { GEFUEHL, STIMMUNG } from '../core/gefuehle';
import { kann3d } from './buehne';
import { LotteRaum, gefuehlVon, regie, useGebaut, type Regie } from './lotte3d';
import { play } from '../lib/sound';
import type { Lichter } from '../lib/wesen';
import { lotteStep } from '../core/grow';
import { reduced } from '../state/settings';
import { gefuehlGesehen, state } from '../state/store';
export type Mood = 'happy' | 'think' | 'wow' | 'sad' | 'sleep' | 'focus' | 'joy';

/* Blick: Lottes Pupillen folgen dem Finger oder der Maus und kehren nach kurzer Zeit zurück */
const eyes = new Set<SVGSVGElement>(); let home = 0, raf = 0, last = { x: 0, y: 0 };
const look = () => { raf = 0; for (const e of eyes) { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue; const dx = last.x - (r.left + r.width / 2), dy = last.y - (r.top + r.height * .44), l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 120) * 4; e.style.setProperty('--gx', `${(dx / l * k).toFixed(2)}px`); e.style.setProperty('--gy', `${(dy / l * k * .8).toFixed(2)}px`); } };
const follow = (e: PointerEvent) => { if (reduced()) return; last = { x: e.clientX, y: e.clientY }; raf ||= requestAnimationFrame(look); clearTimeout(home); home = window.setTimeout(() => { for (const s of eyes) { s.style.setProperty('--gx', '0px'); s.style.setProperty('--gy', '0px'); } }, 1800); };
function useGaze(still?: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => { const e = ref.current; if (still || !e) return; if (!eyes.size) { addEventListener('pointermove', follow, { passive: true }); addEventListener('pointerdown', follow, { passive: true }); } eyes.add(e); return () => { eyes.delete(e); if (!eyes.size) { removeEventListener('pointermove', follow); removeEventListener('pointerdown', follow); } }; }, [still]);
  return ref;
}
interface Pal { body: string; shade: string; belly: string; gill: string; barb: string; cheek: string; eye: string; spots?: string; line: string }
/** Farbschläge, wie es sie bei echten Axolotln gibt */
export const MORPHS: Record<string, Pal> = {
  rosa: { body: '#FBD9DC', shade: '#F2BDC5', belly: '#FFF1F0', gill: '#D93862', barb: '#EF6C8C', cheek: '#F59BAE', eye: '#2A1B2B', line: '#A8415E' },
  wild: { body: '#7E8250', shade: '#646A3E', belly: '#B9B98A', gill: '#7A3B52', barb: '#A35B71', cheek: '#97914F', eye: '#1D1B14', spots: '#4C5230', line: '#3A3F22' },
  gold: { body: '#FFD868', shade: '#F3BC3C', belly: '#FFF1C2', gill: '#EE6F4B', barb: '#FF9670', cheek: '#FFB04C', eye: '#54301A', spots: '#FFF3C9', line: '#A8671A' },
  melanoid: { body: '#3D4259', shade: '#2C3044', belly: '#5B617D', gill: '#6E4E96', barb: '#9670C4', cheek: '#54506F', eye: '#0E101A', line: '#171A28' },
  kupfer: { body: '#C27B52', shade: '#A5613C', belly: '#E7B592', gill: '#8E3140', barb: '#B9505C', cheek: '#D98E6B', eye: '#3A1B12', spots: '#A05B37', line: '#5F2F1C' },
  gfp: { body: '#A6F06B', shade: '#7BD648', belly: '#E0FFC2', gill: '#23A05B', barb: '#4FD080', cheek: '#6FDB6A', eye: '#0F3D25', line: '#1E7A43' },
  nacht: { body: '#3E4C9A', shade: '#2C3778', belly: '#6E7DCB', gill: '#8B7BE8', barb: '#B9A9FF', cheek: '#6A6FC9', eye: '#0B0E24', spots: '#FFE9A3', line: '#1A2152' },
  chimaere: { body: 'split', shade: '#8C7F96', belly: '#D9CDD8', gill: '#C2476A', barb: '#E07A96', cheek: '#E796AA', eye: '#1D1826', line: '#5B4A62' },
};
const Gill = ({ x, y, a, len, p, i }: { x: number; y: number; a: number; len: number; p: Pal; i: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}><g class="gill" style={{ animationDelay: `${i * -.37}s` }}>
    {[.34, .56, .78].map((t, k) => <path key={k} d={`M0 ${-len * t}l${-11 + k * 1.500} -6M0 ${-len * t}l${11 - k * 1.500} -6`} stroke={p.barb} stroke-width="6" stroke-linecap="round" />)}
    <path d={`M0 4V${-len}`} stroke={p.gill} stroke-width="8.500" stroke-linecap="round" /><path d={`M-2 0V${-len + 3}`} stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".34" />
  </g></g>
);
/** Größe im Bild je Entwicklungsstufe: Ei, Larve, Larve mit Vorderbeinen, Jungtier, ausgewachsen */
const SIZE = [1, .8, .86, .93, 1], GILL = [.5, .62, .76, .9, 1];
/** Die gezeichnete Lotte: für Geräte ohne 3D und bis die Formen gebaut sind */
export function LotteBild({ mood = 'happy', morph = 'rosa', item = 'ohne', size = 120, still, step: st }: { mood?: Mood; morph?: string; item?: string; size?: number; still?: boolean; step?: number }) {
  const step = st ?? lotteStep(state().p), egg = step === 0, larva = step < 3, gl = GILL[step];
  const p = MORPHS[morph] ?? MORPHS.rosa, id = useId().replace(/\W/g, ''), split = p.body === 'split', body = split ? `url(#s${id})` : p.body, ref = useGaze(still);
  const up = mood === 'wow' || mood === 'joy', think = mood === 'think', eyeY = 88, ex = 33;
  const eye = (s: 1 | -1) => {
    const x = 100 + s * ex;
    if (mood === 'sleep') return <path d={`M${x - 9} ${eyeY}q9 8 18 0`} stroke={p.eye} stroke-width="4.500" fill="none" stroke-linecap="round" />;
    if (mood === 'joy') return <path d={`M${x - 11} ${eyeY + 4}q11 -15 22 0`} stroke={p.eye} stroke-width="5.500" fill="none" stroke-linecap="round" />;
    const r = up ? 10.500 : mood === 'focus' ? 8 : 8.800, dx = think ? 2.500 : 0, dy = think ? -2.500 : 0;
    return <g class="eye" style={{ transformOrigin: `${x}px ${eyeY}px` }}><g class="pup"><circle cx={x + dx} cy={eyeY + dy} r={r} fill={p.eye} /><circle cx={x + dx + 3} cy={eyeY + dy - 3.500} r={r * .33} fill="#fff" /><circle cx={x + dx - 3} cy={eyeY + dy + 3.500} r={r * .17} fill="#fff" opacity=".7" /></g></g>;
  };
  const mouth = { happy: <path d="M83 101q17 15 34 0" />, think: <path d="M91 104q9 4 18-2" />, wow: <path d="M91 104q9-6 18 0c3 14-21 14-18 0Z" fill="#8A2B45" />, joy: <><path d="M84 99q16-3 32 0c0 22-32 22-32 0Z" fill="#8A2B45" /><path d="M91 111q9-5 18 0-9 7-18 0Z" fill="#F08BA3" stroke="none" /></>, sad: <path d="M88 110q12-10 24 0" />, sleep: <path d="M93 104q7 5 14 0" />, focus: <path d="M88 105q12 5 24-1" /> }[mood];
  const gills = <><Gill x={48} y={98} a={-104} len={35 * gl} p={p} i={0} /><Gill x={46} y={80} a={-74} len={40 * gl} p={p} i={1} /><Gill x={56} y={63} a={-46} len={36 * gl} p={p} i={2} />
    <Gill x={152} y={98} a={104} len={35 * gl} p={p} i={3} /><Gill x={154} y={80} a={74} len={40 * gl} p={p} i={4} /><Gill x={144} y={63} a={46} len={36 * gl} p={p} i={5} /></>;
  const kopf = 'M100 42c43 0 68 22 68 49 0 28-28 43-68 43S32 119 32 91c0-27 25-49 68-49Z', face = <><path d={kopf} fill={body} />
      <path d="M40 112c12 15 34 22 60 22s48-7 60-22c-14 10-36 14-60 14s-46-4-60-14Z" fill={p.shade} opacity=".4" /><path d={kopf} fill={`url(#l${id})`} /><path d="M160 74c10 30-14 52-52 56" fill="none" stroke="#bff3f4" stroke-width="3.500" stroke-linecap="round" opacity=".38" /><ellipse cx="68" cy="60" rx="17" ry="8" transform="rotate(-27 68 60)" fill="#fff" opacity=".42" />
      {p.spots && <g fill={p.spots} opacity=".75"><circle cx="70" cy="60" r="4" /><circle cx="84" cy="53" r="2.600" /><circle cx="126" cy="57" r="4.500" /><circle cx="141" cy="67" r="2.800" /><circle cx="107" cy="50" r="2.400" /><circle cx="59" cy="72" r="2.400" />{!larva && <><circle cx="78" cy="152" r="2.600" /><circle cx="124" cy="158" r="3" /></>}</g>}
      <ellipse cx="54" cy="105" rx="13" ry="8.500" fill={`url(#w${id})`} /><ellipse cx="146" cy="105" rx="13" ry="8.500" fill={`url(#w${id})`} /><g fill={p.line} opacity=".45"><circle cx="95" cy="93" r="1.500" /><circle cx="105" cy="93" r="1.500" /></g>
      {eye(-1)}{eye(1)}
      <g stroke={p.line} stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">{mouth}{mood === 'sad' && <path d="M56 73l16-5M144 73l-16-5" />}{mood === 'focus' && <path d="M57 72l19 5M143 72l-19 5" />}{think && <path d="M56 70q10-6 19-2M126 65q10-4 18 4" />}</g></>;
  const dark = split ? '#4A4660' : undefined, zzz = mood === 'sleep' && <g class="zzz" fill={p.line} font-family="Gabarito Variable, sans-serif" font-weight="700"><text x="158" y="48" font-size="20">z</text><text x="172" y="30" font-size="14">z</text></g>;
  const defs = <defs><radialGradient id={`l${id}`} cx=".34" cy=".2" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".55" /><stop offset=".42" stop-color="#fff" stop-opacity="0" /><stop offset=".72" stop-color={p.line} stop-opacity="0" /><stop offset="1" stop-color={p.line} stop-opacity=".34" /></radialGradient><radialGradient id={`w${id}`}><stop offset="0" stop-color={p.cheek} stop-opacity=".95" /><stop offset="1" stop-color={p.cheek} stop-opacity="0" /></radialGradient>
    <radialGradient id={`g${id}`} cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#f4ffff" stop-opacity=".5" /><stop offset=".62" stop-color="#c9eef1" stop-opacity=".26" /><stop offset="1" stop-color="#2f93a3" stop-opacity=".62" /></radialGradient>{split && <linearGradient id={`s${id}`} gradientUnits="userSpaceOnUse" x1="99.500" x2="100.500" y1="0" y2="0"><stop offset="0" stop-color="#FBE1E0" /><stop offset="1" stop-color="#4A4660" /></linearGradient>}</defs>;
  if (egg) return (
    <svg ref={ref} class={`lotte egg ${still ? 'still' : ''} m-${mood}`} width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Lotte, noch im Ei">
      {defs}<path d="M14 190q36-26 92-22t82 20q-44 14-92 10t-82-8Z" fill="#2f8f72" /><path d="M24 189q70-16 150-2" stroke="#7ccbaa" stroke-width="3" fill="none" stroke-linecap="round" />
      <ellipse cx="102" cy="184" rx="52" ry="7" fill="#04212d" opacity=".28" /><circle cx="100" cy="98" r="82" fill="#bfe6ea" opacity=".5" /><circle cx="100" cy="99" r="66" fill="#f1fdfd" opacity=".55" /><circle cx="100" cy="98" r="82" fill={`url(#g${id})`} /><circle cx="100" cy="98" r="81" fill="none" stroke="#e8feff" stroke-width="2" opacity=".75" />
      <g class="curl"><path d="M64 122c10 30 60 36 78 8 8-13 4-28-6-32" stroke={p.shade} stroke-width="20" fill="none" stroke-linecap="round" opacity=".5" /><path d="M64 120c10 28 58 34 74 8 7-12 4-24-4-28" stroke={split ? '#6A6480' : p.body} stroke-width="13" fill="none" stroke-linecap="round" />
        <g transform="translate(97 98) scale(.6) translate(-100 -90)">{gills}{face}</g></g>
      <path d="M42 70q11-29 42-37" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".92" /><circle cx="36" cy="86" r="4.500" fill="#fff" opacity=".9" /><path d="M160 122q-10 28-38 40" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".45" />{zzz}
    </svg>
  );
  return (
    <svg ref={ref} class={`lotte ${still ? 'still' : ''} m-${mood}`} width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Lotte, das Axolotl">
      {defs}{!larva && <ellipse cx="104" cy="191" rx="46" ry="6" fill="#04212d" opacity=".2" />}<g transform={step < 4 ? `translate(100 190) scale(${SIZE[step]}) translate(-100 -190)` : undefined}>
      {larva ? <g class="tail"><path d="M72 128c-6 40 16 66 54 66 40 0 68-26 62-70-2-10-14-8-18 2-6 16-18 26-32 22-8-3-8-12-8-22Z" fill={p.shade} opacity=".6" /><path d="M76 122c-6 34 10 58 44 60 30 2 52-16 56-44-14 18-34 24-46 14-7-6-6-18-6-30Z" fill={split ? '#6A6480' : p.body} /><path d="M86 136c-2 18 6 32 22 38-6-12-6-24-4-38Z" fill={p.belly} opacity=".9" /></g>
        : <g class="tail"><path d="M116 170c30 12 66-2 66-38 0-20-22-24-28-8-5 15-16 22-36 20Z" fill={p.shade} /><path d="M124 162c24 7 48-4 50-30 0-9-10-11-13-2-6 17-20 24-37 23Z" fill={split ? '#6A6480' : p.body} /></g>}
      {gills}
      {!larva && <><g fill={p.shade}><ellipse cx="80" cy="183" rx="15" ry="8" /><ellipse cx="120" cy="183" rx="15" ry="8" /></g>
      <g class="belly"><path d="M70 122c-11 26-7 62 30 62s41-36 30-62Z" fill={body} /><path d="M82 140c-5 18-1 36 18 36s23-18 18-36Z" fill={p.belly} opacity=".9" /><path d="M70 122c-11 26-7 62 30 62s41-36 30-62Z" fill={`url(#l${id})`} /></g></>}
      {step >= 2 && <g stroke={split ? '#FBE1E0' : p.body} stroke-width={larva ? 11 : 14} stroke-linecap="round" fill="none">{larva ? <><path class="arm-l" d={up ? 'M76 136q-20-2-26-16' : 'M78 134q-16 8-18 22'} /><path class="arm-r" stroke={dark} d={up ? 'M122 136q20-2 26-16' : 'M122 134q14 8 14 22'} /></> : <><path class="arm-l" d={up ? 'M70 138Q48 134 42 118' : 'M71 140Q56 150 54 162'} /><path class="arm-r" stroke={dark} d={up ? 'M130 138q22-4 28-20' : think ? 'M130 146q10-8-8-20' : 'M129 140q15 10 17 22'} /></>}</g>}
      {face}
      {item === 'brille' && <g fill="#ffffff30" stroke="#2A2F45" stroke-width="4"><circle cx="67" cy="88" r="18" /><circle cx="133" cy="88" r="18" /><path d="M85 86q15-7 30 0M49 84l-12-3M151 84l12-3" fill="none" /></g>}
      {item === 'stetho' && <g fill="none" stroke="#2F4A63" stroke-width="5" stroke-linecap="round"><path d="M70 128c2 22 20 30 30 30s28-8 30-30" /><path d="M100 158v9" /><circle cx="100" cy="172" r="6.500" fill="#D7DEE8" /></g>}
      {item === 'haube' && <g><path d="M47 62C52 26 78 18 100 18s48 8 53 44c-14-9-33-12-53-12s-39 3-53 12Z" fill="#3FA796" /><path d="M47 62c14-9 33-12 53-12s39 3 53 12c2 5-2 8-5 6-14-7-30-10-48-10s-34 3-48 10c-3 2-7-1-5-6Z" fill="#2F8577" /><path d="M70 33q4-5 9-6M112 25q9 1 15 5" stroke="#7FD0C2" stroke-width="4" stroke-linecap="round" fill="none" /></g>}
      {item === 'lampe' && <g><path d="M40 66q60-28 120 0" stroke="#2A2F45" stroke-width="8" fill="none" stroke-linecap="round" /><circle cx="100" cy="50" r="13" fill="#D7DEE8" stroke="#2A2F45" stroke-width="4" /><circle cx="100" cy="50" r="6.500" fill="#FFF3B0" /><path d="M100 50 70 8h60Z" fill="#FFF3B0" opacity=".22" /></g>}
      {item === 'laterne' && <g><path d="M100 40C104 8 136-6 158 10" fill="none" stroke="#33406a" stroke-width="6" stroke-linecap="round" /><circle cx="160" cy="24" r="22" fill="#ffe08a" opacity=".35" /><circle cx="160" cy="24" r="12" fill="#ffe08a" stroke="#33406a" stroke-width="3" /><circle cx="156" cy="20" r="3.5" fill="#fff" /></g>}
      {item === 'k-blut' && <g><path d="M46 146c0-17 108-17 108 0s-108 17-108 0Z" fill="#D5342F" stroke="#A81F22" stroke-width="3" /><path d="M66 143c8-7 60-7 68 0-8 8-60 8-68 0Z" fill="#A81F22" /><ellipse cx="104" cy="40" rx="42" ry="13" fill="#D5342F" stroke="#A81F22" stroke-width="3" /><ellipse cx="104" cy="38" rx="17" ry="4" fill="#A81F22" /></g>}
      {item === 'k-enzym' && <path d="M56 58C48 26 70 8 86 16c-2 16 4 28 14 28s16-12 14-28c16-8 38 10 30 42-26-10-62-10-88 0Z" fill="#17966F" stroke="#0B6A4E" stroke-width="3" stroke-linejoin="round" />}
      {item === 'k-nerv' && <g stroke="#2F6FE0" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M42 68q58-30 116 0M64 56 50 26M82 50l-8-34M101 48V10M119 50l8-34M137 56l14-30" /><g fill="#9CC4FF" stroke="none"><circle cx="50" cy="24" r="6" /><circle cx="74" cy="14" r="6" /><circle cx="101" cy="9" r="6" /><circle cx="127" cy="14" r="6" /><circle cx="151" cy="24" r="6" /></g></g>}
      {item === 'k-abwehr' && <g fill="none" stroke-linecap="round" stroke-width="7"><path d="M42 68q58-30 116 0M72 52V32M72 32 58 14M72 32l14-18M128 52V32M128 32l-14-18M128 32l14-18" stroke="#5A54C8" /><path d="m52 20 8-10M84 10l8 10M108 20l8-10M140 10l8 10" stroke="#F7B92E" stroke-width="6" /></g>}
      {item === 'k-pumpe' && <g><path d="M44 62C46 28 72 18 100 18s54 10 56 44q-56-18-112 0Z" fill="#26304F" /><path d="M43 64q57-19 114 0l1-10q-58-19-116 0Z" fill="#F08A24" /><path d="M58 66q42-10 84 0 8 6-2 8-40-8-80 0-10-2-2-8Z" fill="#26304F" /></g>}
      {item === 'k-koch' && <g fill="#fff" stroke="#C9D6DE" stroke-width="3"><path d="M66 54V34C46 32 48 6 70 10c6-14 54-14 60 0 22-4 24 22 4 24v20q-34-9-68 0Z" stroke-linejoin="round" /></g>}
      {item === 'krone' && <g><path d="m68 48-6-32 20 13 18-21 18 21 20-13-6 32q-32-9-64 0Z" fill="#F7B92E" stroke="#C98912" stroke-width="3" stroke-linejoin="round" /><circle cx="100" cy="31" r="5" fill="#D93862" /></g>}
      {zzz}</g>
    </svg>
  );
}

interface L { mood?: Mood | string; morph?: string; item?: string; size?: number; still?: boolean; step?: number; /** Blickwinkel im Bogenmaß */ dreh?: number; /** kleiner als 1: näher dran */ nah?: number; r?: RefObject<Regie>; /** nur anschauen, nicht als gesehen merken */ probe?: boolean; /** nach so vielen Sekunden hält sie still */ kurz?: number; licht?: Lichter }
/** Lotte, das Axolotl: wächst nach, was verloren geht – auch Wissen. mood: Grundstimmung oder eines der 30 Gefühle. step: Entwicklungsstufe, sonst die erreichte */
export function Lotte({ mood = 'happy', morph = 'rosa', item = 'ohne', size = 120, still, step, dreh, nah, r, probe, kurz, licht }: L) {
  const da = useGebaut(), st = step ?? lotteStep(state().p), g = gefuehlVon(mood), raum = da && kann3d();
  useEffect(() => { if (still || probe || !st || size < 50) return; const t = setTimeout(() => gefuehlGesehen(g), 700); return () => clearTimeout(t); }, [g]);
  if (!raum) return <LotteBild mood={(mood in STIMMUNG ? mood : FLACH[g] ?? 'happy') as Mood} morph={morph} item={item} size={size} still={still} step={st} />;
  return <span class={`lotte l3d ${still ? 'still' : ''}`} style={{ width: `${size}px` }} data-gef={g} role="img" aria-label={st ? `Lotte, das Axolotl: ${GEFUEHL[g].name.toLowerCase()}` : 'Lotte, noch im Ei'}><LotteRaum gefuehl={g} size={size} morph={MORPHS[morph] ? morph : 'rosa'} pal={MORPHS[morph] ?? MORPHS.rosa} item={item} step={st} still={still} r={r} dreh={dreh} nah={nah} kurz={kurz} licht={licht} /></span>;
}
/** Welche gezeichnete Stimmung einem Gefühl am nächsten kommt */
const FLACH: Record<string, Mood> = { stolz: 'joy', verliebt: 'joy', kichernd: 'joy', geruehrt: 'joy', satt: 'joy', begeistert: 'joy', geistesblitz: 'wow', staunend: 'wow', erschrocken: 'wow', neugierig: 'wow', nachdenklich: 'think', skeptisch: 'think', schwindelig: 'think', nervoes: 'focus', mutig: 'focus', kaempferisch: 'focus', konzentriert: 'focus', traurig: 'sad', sehnsucht: 'sad', frierend: 'sad', schlafend: 'sleep', gaehnend: 'sleep', verschlafen: 'sleep' };

const ACTS: [string, Mood][] = [['hop', 'joy'], ['loop', 'wow'], ['peek', 'joy'], ['wig', 'joy']];
/** Lotte zum Anfassen: Antippen lässt sie hüpfen oder zwinkern, Wischen dreht sie. Danach wendet sie sich wieder dir zu. */
export function LiveLotte({ mood = 'happy', size = 140, morph, item, step, licht }: { mood?: Mood | string; size?: number; morph?: string; item?: string; step?: number; licht?: Lichter }) {
  const [act, set] = useState(-1), [gef, setG] = useState<string | null>(null), n = useRef(0), t = useRef(0), r = useRef(regie()), zug = useRef<{ x: number; y: number; a: number; weg: number; lt: number; lx: number } | null>(null), kurz = useRef<number[]>([]), war = useRef(false);
  useEffect(() => () => clearTimeout(t.current), []);
  const zeig = (g: string | null, a: number, ms: number) => { set(a); setG(g); clearTimeout(t.current); t.current = window.setTimeout(() => { set(-1); setG(null); }, ms); };
  const poke = () => {
    if (war.current) { war.current = false; return; } play('bubble'); const now = performance.now(), i = n.current++ % ACTS.length; kurz.current = [...kurz.current.filter(x => now - x < 5000), now]; const oft = kurz.current.length;
    r.current.akt = oft > 2 ? 'wig' : ACTS[i][0] as 'hop'; r.current.seit = now / 1000; r.current.zwinker = now / 1000; r.current.frei = 0; zeig(oft > 6 ? 'verlegen' : oft > 2 ? 'kichernd' : 'frech', i, oft > 2 ? 2200 : 1500);
  };
  const ab = (e: PointerEvent) => { if (reduced() || !kann3d()) return; zug.current = { x: e.clientX, y: e.clientY, a: r.current.dreh, weg: 0, lt: performance.now(), lx: e.clientX }; war.current = false; };
  const zieh = (e: PointerEvent) => { const z = zug.current; if (!z) return; const dx = e.clientX - z.x; z.weg = Math.max(z.weg, Math.abs(dx)); if (z.weg < 8) return; const el = e.currentTarget as HTMLElement; if (!r.current.zieht) { r.current.zieht = true; try { el.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ } } const now = performance.now(), d = Math.max(8, now - z.lt); r.current.dreh = z.a + dx / Math.max(60, el.clientWidth) * 3.4; r.current.vdreh = (e.clientX - z.lx) / Math.max(60, el.clientWidth) * 3.4 / d * 1000; z.lt = now; z.lx = e.clientX; };
  const los = () => { const z = zug.current; zug.current = null; if (!r.current.zieht) return; r.current.zieht = false; r.current.frei = performance.now(); war.current = true; setTimeout(() => { war.current = false; }, 60); if (Math.abs(r.current.vdreh) > 15) { r.current.vdreh = Math.sign(r.current.vdreh) * Math.min(26, Math.abs(r.current.vdreh)); r.current.frei += 900; zeig('schwindelig', -1, 4200); } else if (z && z.weg > 30) zeig('neugierig', -1, 1600); };
  return <button type="button" class={`poke ${act >= 0 ? ACTS[act][0] : ''}`} data-fly="lotte" aria-label="Lotte antippen" onClick={poke} onPointerDown={ab} onPointerMove={zieh} onPointerUp={los} onPointerCancel={los}><Lotte mood={gef && kann3d() ? gef : act >= 0 ? ACTS[act][1] : mood} size={size} morph={morph} item={item} step={step} r={r} licht={licht} />{act >= 0 && <span class="pk" key={n.current} aria-hidden="true"><i /><i /><i /><i /></span>}</button>;
}
