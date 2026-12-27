import type { ComponentChildren, JSX, RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Schauspiel } from '../core/theater';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { Lotte } from './lotte';
import { regie, type Regie } from './lotte3d';

/* Requisiten aus Pappe: helle Schnittkante, eine Farbe, an Fäden aufgehängt. k zählt die Szenen, a[0] gilt, solange der Vorhang zu ist. */
type Lage = [x: number, y: number, deckt?: number, gross?: number, dreh?: number];
const P = ({ k, a, d = 0, children }: { k: number; a: Lage[]; d?: number; children: ComponentChildren }) => { const [x, y, o = 1, s = 1, r = 0] = a[Math.min(k + 1, a.length - 1)]; return <g class="th-p" style={{ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`, opacity: o, transitionDelay: `${d}s` }}>{children}</g>; };
const C = ({ d, f, faden }: { d: string; f: string; faden?: number }) => <>{faden !== undefined && <path d={`M0 ${faden}V-320`} stroke="#fff" stroke-opacity=".5" stroke-width="1" />}<path d={d} fill={f} stroke="#fff" stroke-width="5" stroke-linejoin="round" /><path d={d} fill={f} /></>;
const T = ({ x = 0, y = 0, t, f = '#fff', g = 13 }: { x?: number; y?: number; t: string; f?: string; g?: number }) => <text x={x} y={y + g * .36} style={{ fill: f, fontSize: `${g}px` }} text-anchor="middle">{t}</text>;
const kreis = (r: number, x = 0, y = 0) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const Ball = ({ t, f, r = 13, g = 12, faden }: { t: string; f: string; r?: number; g?: number; faden?: boolean }) => <><C d={kreis(r)} f={f} faden={faden ? -r : undefined} /><T t={t} g={g} /></>;
const ROT = '#c22a4a', TIEF = '#8d1c36';

/* ── Sechs Bühnenbilder ── */
const O2: [number, number][] = [[102, 176], [120, 142], [240, 142], [258, 176]], ZIEL: [number, number][] = [[232, 150], [276, 138], [262, 190], [304, 176]];
function Blut({ k }: { k: number }) {
  return <><P k={k} a={[[0, -330], [0, 0], [0, -330]]}><C d="M26 90V276H84Q62 236 74 196T58 128Q52 108 66 90Z" f="#e9d3a4" /><C d="M334 90V276H276Q300 238 286 200T304 132Q310 108 294 90Z" f="#e9d3a4" /><g fill="#c89f5a"><circle cx="46" cy="126" r="9" /><circle cx="52" cy="176" r="12" /><circle cx="44" cy="232" r="10" /><circle cx="318" cy="122" r="10" /><circle cx="310" cy="184" r="9" /><circle cx="318" cy="238" r="13" /></g></P>
    <P k={k} a={[[150, 190, 0], [262, 128, 1, 1, 200], [300, -40, 0, 1, 420]]} d={k === 0 ? .7 : 0}><C d={kreis(20)} f="#6b4fae" /><path d="M-10 -4q6 -8 12 0t10 2M-8 7q8 5 15 -2" stroke="#cdbdf5" stroke-width="3" fill="none" stroke-linecap="round" /></P>
    <P k={k} a={[[0, 190], [0, 190], [0, 0], [0, 190]]}>{[[62, 246, 34], [104, 262, 26], [298, 246, 34], [256, 262, 26], [330, 208, 24], [30, 208, 24]].map(([x, y, r], i) => <C key={i} d={kreis(r, x, y)} f={i % 2 ? '#f2a7a4' : '#ee9490'} />)}</P>
    <P k={k} a={[[0, -260], [0, -260], [0, -260], [0, 0], [0, -260]]}><C d="M20 60H340V118Q300 126 262 134T180 142T98 134T20 118Z" f="#cf4545" /></P><P k={k} a={[[0, 190], [0, 190], [0, 190], [0, 0], [0, 190]]}><C d="M20 284H340V262Q300 256 260 254T180 252T100 254T20 262Z" f="#cf4545" /></P>
    <P k={k} a={[[240, 0], [240, 0], [240, 0], [240, 0], [0, 0], [240, 0]]}><C d="M196 252Q178 186 230 128Q276 98 330 116V256Q262 274 196 252Z" f="#b93b3b" /><path d="M214 236Q206 186 246 138M238 244Q234 190 272 128M266 246Q264 190 300 122" stroke="#e58a80" stroke-width="4" fill="none" stroke-linecap="round" /><T x={286} y={238} t="38,5 °C" g={12} /></P>
    {O2.map(([x, y], i) => <P key={i} k={k} d={(k === 1 ? .5 : 0) + i * (k === 1 ? .34 - i * .05 : .16)} a={[[50 + i * 86, -30], [50 + i * 86, -30], [x, y], [128 + i * 34, 118 + (i % 2) * 8, 0, .6], [ZIEL[i][0], ZIEL[i][1]], [ZIEL[i][0], -40, 0]]}><Ball t="O₂" f="#2f6fe0" r={14} /></P>)}
    <P k={k} a={[[0, 200], [0, 200], [0, 200], [0, 200], [0, 200], [0, 0]]}><C d="M28 262Q26 176 92 150Q112 144 108 168Q92 214 96 266Z" f="#7b2d56" /><C d="M332 262Q334 176 268 150Q248 144 252 168Q268 214 264 266Z" f="#7b2d56" /><T x={64} y={232} t="Milz" /><T x={296} y={232} t="Milz" /></P></>;
}
const RAUTE = 'M0 -24L20 0L0 24L-20 0Z', HALB1 = 'M0 -24L20 0H-20Z', HALB2 = 'M0 24L20 0H-20Z';
function Enzym({ k }: { k: number }) {
  return <><P k={k} a={[[62, -60], [62, 172, 1, 1, -12], [-60, 172, 0]]} d={.1}><C d={kreis(20)} f="#e0683c" faden={-20} /></P><P k={k} a={[[306, -60], [306, 190, 1, 1, 14], [430, 190, 0]]} d={.3}><C d="M-18 -18H18V18H-18Z" f="#5a54c8" faden={-18} /></P><P k={k} a={[[92, -60], [96, 232, 1, 1, 8], [-60, 232, 0]]} d={.5}><C d="M0 -20L20 16H-20Z" f="#2f6fe0" faden={-20} /></P>
    <P k={k} a={[[262, -60], [262, 118, 1, 1, 10], [180, 118], [180, 118, 0]]} d={k === 0 ? .9 : 0}><C d={RAUTE} f="#e7a51d" faden={k === 0 ? -24 : undefined} /></P>
    {k >= 2 && <><P k={k} a={[[180, 118, 0], [180, 118, 0], [180, 118, 0], [86, 142, 1, 1, -22], [-60, 142, 0]]}><C d={HALB1} f="#e7a51d" /></P><P k={k} a={[[180, 118, 0], [180, 118, 0], [180, 118, 0], [276, 148, 1, 1, 24], [430, 148, 0]]}><C d={HALB2} f="#e7a51d" /></P></>}
    <P k={k} a={[[180, -60], [180, -60], [180, -60], [180, -60], [180, 118], [310, 80, 0, 1, 120]]}><C d={RAUTE} f="#8b8f9c" /><path d="M-9 -4l6 4M9 -4l-6 4M-6 9q6 -5 12 0" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none" /></P>
    {[0, 1, 2, 3, 4].map(i => <P key={i} k={k} d={k === 3 ? 1.1 + i * .16 : 0} a={[[0, -60], [0, -60], [0, -60], [i < 3 ? -40 : 400, 150], [[60, 92, 74, 288, 262][i], [158, 196, 232, 176, 222][i], 1, .7, i * 14 - 20], [i < 3 ? -40 : 400, 240, 0]]}><C d={RAUTE} f="#e7a51d" /></P>)}
    <P k={k} a={[[306, 420], [306, 420], [306, 420], [306, 420], [306, 420], [306, 250]]}><C d="M-9 -118A9 9 0 0 1 9 -118V-26A20 20 0 1 1 -9 -26Z" f="#f5fbff" /><circle r="13" cy="-10" fill={ROT} /><path d="M0 -10V-104" stroke={ROT} stroke-width="8" stroke-linecap="round" /><T x={-36} y={-100} t="70 °C" /></P>
    <P k={k} a={[[54, 420], [54, 420], [54, 420], [54, 420], [54, 420], [54, 262]]} d={.2}><C d="M-26 0Q-34 -30 -12 -52Q-12 -34 0 -30Q4 -56 -4 -74Q30 -54 28 -14Q28 0 20 0Z" f="#e0683c" /><path d="M-12 0Q-14 -16 0 -28Q14 -14 10 0Z" fill="#ffd35c" /></P></>;
}
const U0 = 90, V = (mv: number) => 226 - (mv + 80) * .92;
function Nerv({ k }: { k: number }) {
  const kurven = ['M206 218H330', 'M206 218H236Q246 218 252 210Q258 218 270 218H330', `M206 218H236L244 ${V(-55)}L254 ${V(30)}L268 ${V(-78)}Q280 218 296 218H330`];
  return <><P k={k} a={[[180, 0], [0, 0], [0, 0], [0, 0], [0, 0], [180, 0]]}><C d="M196 112H332V256H196Z" f="#0f3a47" /><path d={`M204 ${V(-55)}H326`} stroke="#ffb1bf" stroke-width="1.500" stroke-dasharray="4 4" /><g class="th-mv"><text x="326" y={V(-55) - 6} text-anchor="end">Schwelle</text><text x="204" y="130">+30 mV</text><text x="204" y="249">−70 mV</text></g>
      {kurven.map((d, i) => (k === i || (k === 3 && i === 2)) && <path key={i} class={k === 3 ? '' : 'th-zug'} d={d} pathLength={1} fill="none" stroke="#ffd35c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />)}
      {k === 3 && <><rect x="254" y="114" width="40" height="140" fill="#fff" opacity=".16" /><T x={274} y={148} t="Pause" g={11} /></>}</P>
    <P k={k} a={[[-60, 150], [-60, 150], [58, 158, 1, .62, 20], [-60, 150], [58, 158, 1, .9, 20], [-60, 150]]} d={.2}><C d="M-30 -6H10V-14L34 0L10 14V6H-30Z" f="#e0683c" /></P><P k={k} a={[[-90, 150], [-90, 150], [-90, 150], [52, 160, 1, 1.25, 16], [-90, 150]]} d={.1}><C d="M-30 -6H10V-14L34 0L10 14V6H-30Z" f="#e0683c" /></P>
    <P k={k} a={[[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 1], [0, 0, 0]]} d={.7}>{[...Array(10)].map((_, i) => { const a = i * Math.PI / 5; return <path key={i} d={`M${138 + Math.cos(a) * 74} ${186 + Math.sin(a) * 66}L${138 + Math.cos(a) * 92} ${186 + Math.sin(a) * 84}`} stroke="#ffd35c" stroke-width="6" stroke-linecap="round" />; })}</P>
    {[0, 1, 2, 3, 4].map(i => <P key={i} k={k} d={k === 4 ? .5 + i * .16 : 0} a={[[120, 180, 0], [120, 180, 0], [120, 180, 0], [120, 180, 0], [120, 180, 0], [166 + (i % 3) * 16, 150 + i * 17]]}><C d={kreis(8)} f="#e7a51d" /></P>)}<P k={k} a={[[0, 60, 0], [0, 60, 0], [0, 60, 0], [0, 60, 0], [0, 60, 0], [0, 0, 1]]}><T x={U0 + 91} y={128} t="Spalt" f="#fff" /></P></>;
}
const Virus = ({ r = 24 }: { r?: number }) => <>{[...Array(10)].map((_, i) => { const a = i * Math.PI / 5; return <g key={i}><path d={`M${Math.cos(a) * r} ${Math.sin(a) * r}L${Math.cos(a) * (r + 9)} ${Math.sin(a) * (r + 9)}`} stroke="#6d1f6b" stroke-width="4" /><circle cx={Math.cos(a) * (r + 11)} cy={Math.sin(a) * (r + 11)} r="4.500" fill="#a93fa5" /></g>; })}<C d={kreis(r)} f="#a93fa5" /><path d={`M${-r * .5} ${-r * .35}l${r * .34} ${r * .2}M${r * .5} ${-r * .35}l${-r * .34} ${r * .2}M${-r * .4} ${r * .42}q${r * .4} ${-r * .34} ${r * .8} 0`} stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" /></>;
const Ypsi = () => <><path d="M0 16V0L-10 -12M0 0L10 -12" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none" /><path d="M0 16V0L-10 -12M0 0L10 -12" stroke="#5a54c8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none" /></>;
function Abwehr({ k }: { k: number }) {
  return <><P k={k} a={[[430, 150], [262, 168], [430, 120], [270, 176], [430, 176], [278, 170]]} d={k === 4 ? .1 : .3}><Virus r={k === 4 ? 22 : 26} /></P>
    {[...Array(6)].map((_, i) => { const a = i * Math.PI / 3 + .3, x = 270 + Math.cos(a) * 42, y = 176 + Math.sin(a) * 42, r = a * 180 / Math.PI + 90; return <P key={i} k={k} d={(k === 2 ? .3 : 0) + i * .14} a={[[120, 170, 0, .3], [120, 170, 0, .3], [120, 170, 0, .3], [x, y, 1, .9, r + 180], [x + 180, y, 0, .9, r + 180], [120, 170, 0, .3]]}><Ypsi /></P>; })}
    {[...Array(12)].map((_, i) => { const a = i * Math.PI / 6 + .1, q = 38 + (i % 2) * 14; return <P key={`z${i}`} k={k} d={k === 4 ? .35 + i * .04 : 0} a={[[128, 170, 0, .3], [128, 170, 0, .3], [128, 170, 0, .3], [128, 170, 0, .3], [128, 170, 0, .3], [278 + Math.cos(a) * q, 170 + Math.sin(a) * q, 1, .7, a * 180 / Math.PI + 270]]}><Ypsi /></P>; })}
    <P k={k} a={[[296, -90], [296, -90], [296, -90], [296, -90], [296, 128], [296, -90]]}><C d="M10 -26A28 28 0 1 0 22 18A22 22 0 0 1 10 -26Z" f="#ffe08a" faden={-28} /></P><P k={k} a={[[68, -90], [68, -90], [68, -90], [68, -90], [68, 148], [68, -90]]} d={.2}><C d="M0 -14L4 -4L14 -4L6 3L9 14L0 7L-9 14L-6 3L-14 -4L-4 -4Z" f="#ffe08a" faden={-14} /></P>
    <P k={k} a={[[66, -90], [66, -90], [66, -90], [66, -90], [66, -90], [56, 168]]} d={.2}><C d={kreis(25)} f="#f5fbff" faden={-25} /><path d="M0 0V-15M0 0L10 6" stroke="#0c2a31" stroke-width="4" stroke-linecap="round" /></P></>;
}
function Pumpe({ k }: { k: number }) {
  const NA: Lage[][] = [0, 1, 2].map(i => { const u = [74, 104, 64][i], v = [226, 246, 256][i]; return [[u, v], [u, v], [[80, 100, 122][i], [214, 238, 218][i]], [[262, 292, 318][i], [182, 152, 194][i]], [[262, 292, 318][i], [182, 152, 194][i]], [[96, 72, 118][i], [148, 214, 232][i]]]; }), KA: Lage[][] = [0, 1].map(i => { const u = [276, 312][i], v = [236, 220][i]; return [[u, v], [u, v], [u, v], [[96, 70][i], [170, 218][i]], [[96, 70][i], [170, 218][i]], [[256, 306][i], [150, 226][i]]]; });
  return <><path d="M0 30H180V270H0Z" fill="#fff" opacity=".07" />{[104, 122].map(y => <g key={y}><path d={`M168 ${y - 4}H192M168 ${y + 4}H192`} stroke="#c98a3a" stroke-width="3.500" /><C d={kreis(8, 162, y)} f="#f1c25c" /><C d={kreis(8, 198, y)} f="#f1c25c" /></g>)}<C d="M124 276V174Q116 142 148 136Q180 130 212 136Q244 142 236 174V276Z" f="#17604f" /><path d="M150 276V190Q150 160 180 160T210 190V276" fill="#0d4438" />
    <P k={k} a={[[0, 0]]}><T x={72} y={120} t="innen" g={15} /><T x={290} y={120} t="außen" g={15} /></P>
    {NA.map((a, i) => <P key={i} k={k} a={a} d={k === 2 ? i * .14 : i * .08}><Ball t="Na⁺" f="#e0683c" r={14} g={11} /></P>)}{KA.map((a, i) => <P key={`k${i}`} k={k} a={a} d={k === 2 ? .8 + i * .2 : 0}><Ball t="K⁺" f="#5a54c8" r={16} /></P>)}
    <P k={k} a={[[180, -60], [180, -60], [180, 126], [180, 200, 0, .2], [180, -60, 0]]} d={k === 2 ? .1 : .3}><C d="M-26 -14H26L18 0L26 14H-26L-18 0Z" f="#17966f" /><T t="ATP" /></P>
    <P k={k} a={[[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 1], [0, 0, 0]]}>{[0, 1, 2].map(i => <g key={i} class="th-atp" style={{ animationDelay: `${i * -.8}s` }}><C d="M-20 -11H20L14 0L20 11H-20L-14 0Z" f="#17966f" /><T t="ATP" g={11} /></g>)}</P>
    <P k={k} a={[[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 1]]}>{[[52, 176], [118, 188], [88, 252], [128, 146]].map(([x, y], i) => <C key={i} d={`M${x} ${y - 13}q11 13 0 21q-11 -8 0 -21Z`} f="#58b7e8" />)}</P></>;
}
const BASEN = 'AUGUUUGGCUAA', FARBE: Record<string, string> = { A: '#17966f', U: ROT, G: '#5a54c8', C: '#2f6fe0' }, SAEURE = [['Met', '#e7a51d'], ['Phe', '#e0683c'], ['Gly', '#2f6fe0']] as const;
function Koch({ k }: { k: number }) {
  const fehlt = k === 3, ru = [0, 0, 1, 2, 1, 3][k + 1], B = fehlt ? BASEN.replace('AUGUU', 'AUGU').slice(0, 11) : BASEN, w = 25, x0 = 180 - w * 1.5 - ru * w * 3;
  return <><rect x="0" y="232" width="360" height="54" fill="#d9e6ea" /><rect x="0" y="232" width="360" height="5" fill="#fff" /><rect x={180 - w * 1.5 - 7} y="237" width={w * 3 + 14} height="42" rx="9" fill="#0c3a46" />
    <g class="th-p" style={{ transform: `translate(${x0}px,0)` }}>{[...B].map((b, i) => <g key={`${fehlt}${i}`} transform={`translate(${i * w} 243)`}><rect x="1.500" width={w - 3} height="30" rx="5" fill={FARBE[b]} stroke="#fff" stroke-width="1.500" /><T x={w / 2} y={16} t={b} g={15} />{i % 3 === 2 && i < B.length - 1 && <path d={`M${w} -3V33`} stroke="#0c2a31" stroke-width="1.500" stroke-dasharray="3 3" />}</g>)}</g>
    <P k={k} a={[[430, 150, 0], [430, 150, 0], [288, 186], [430, 150, 0]]} d={.2}><C d="M-22 -14Q-24 -34 0 -34T22 -14Q22 4 8 8V26H-8V8Q-22 4 -22 -14Z" f="#1c6b7c" /><T y={-14} t="tRNA" g={11} /><T y={18} t="AAA" g={9} /></P>
    {SAEURE.map(([n, f], i) => <P key={n} k={k} d={k === i ? .5 : 0} a={[[430, 130, 0], ...[0, 1, 2, 3, 4].map((s): Lage => (s < i ? [430, 130, 0] : s === 3 ? (i === 2 ? [66, 220, 0, .8] : [66 + i * 14, 198 - i * 38]) : s === 4 ? [[62, 92, 70][i], [148, 172, 204][i], 1, 1] : [66 + (i % 2) * 14, 142 + (s - i) * 38, 1]))]}><Ball t={n} f={f} r={18} /></P>)}
    <P k={k} a={[[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 1], [0, 0, 0]]} d={.3}><C d="M252 160H324V208H252Z" f="#fff7e6" /><T x={288} y={175} t="AUG UUG" f="#0c2a31" g={12} /><T x={288} y={191} t="GCU AA" f="#0c2a31" g={12} /><path d="M259 202H317" stroke={ROT} stroke-width="3" /></P>
    <P k={k} a={[[298, -80], [298, -80], [298, -80], [298, -80], [298, -80], [298, 168]]} d={.4}><C d="M-11 -27H11L27 -11V11L11 27H-11L-27 11V-11Z" f={ROT} faden={-27} /><T t="STOPP" g={12} /></P></>;
}
const BUEHNE: Record<string, (p: { k: number }) => JSX.Element> = { blut: Blut, enzym: Enzym, nerv: Nerv, abwehr: Abwehr, pumpe: Pumpe, koch: Koch };
/** Helligkeit der Rückwand je Szene */
const WAND: Record<string, string[]> = { blut: ['#7a4a2c', '#2f7f93', '#6d1a24', '#8a2d2d', '#4b2440'], enzym: ['#1d5f6e', '#1d5f6e', '#1d5f6e', '#1d5f6e', '#8a3b22'], nerv: ['#1b4b63', '#1b4b63', '#24386e', '#1b4b63', '#24386e'], abwehr: ['#1f5a63', '#2c4c7d', '#1f5a63', '#16294f', '#1f5a63'], pumpe: ['#1c6b7c', '#1c6b7c', '#1c6b7c', '#1c6b7c', '#3a4650'], koch: ['#5d8f96', '#5d8f96', '#5d8f96', '#8a5350', '#5d8f96'] };
/** Wer in einer Szene mitspielt: kleine Lotten neben ihr */
const MIT: Record<string, [k: number, x: number, y: number, m: number, g: string, item: string][]> = { nerv: [[4, 274, 270, .86, 'erschrocken', 'k-nerv']], abwehr: [[1, 78, 266, .62, 'kaempferisch', 'k-abwehr'], [1, 284, 266, .62, 'kaempferisch', 'k-abwehr']] };

/** Die Bühne: Vorhang, Pappkulisse, Scheinwerfer, Lotte im Kostüm und ihre Sprechblase */
export function Buehnenbild({ s, k, zu, morph, W, blumen, satz, onTipp, r }: { s: Schauspiel; k: number; zu: boolean; morph: string; W: number; blumen?: boolean; satz?: string; onTipp?: () => void; r?: RefObject<Regie> }) {
  const B = BUEHNE[s.id], z = s.szenen[Math.max(0, k)], e = W / 360, m = (z.m ?? 1) * 132, y = z.y ?? 268, eig = useRef(regie()), R = r ?? eig;
  const fig = (x: number, fy: number, gr: number) => ({ left: `${(x - gr / 2) * e}px`, top: `${(fy - gr * .95) * e}px`, width: `${gr * e}px`, height: `${gr * e}px` });
  return <div class={`th ${zu ? 'zu' : ''}`} style={{ '--wand': WAND[s.id][Math.max(0, k)] } as Record<string, string>}>
    <svg class="th-b" viewBox="0 0 360 320" aria-hidden="true"><path d="M180 -30L40 276H320Z" fill="#fff" opacity=".07" /><ellipse cx={z.x} cy={y + 2} rx="78" ry="10" fill="#fff" opacity=".13" class="th-licht" />{s.id !== 'koch' && <B k={k} />}<path d="M0 270H360V320H0Z" fill="#6e4326" /><path d="M0 270H360" stroke="#c28552" stroke-width="3" /><path d="M0 286H360M0 303H360M60 271V286M210 271V286M130 287V303M300 287V303M44 304V320M230 304V320" stroke="#4c2c17" stroke-width="1.500" />{s.id === 'koch' && null}</svg>
    {W > 0 && <button type="button" class="th-l" style={{ ...fig(z.x, y, m), transform: z.q ? `scale(${z.q},${2 - z.q > 1 ? 1 + (1 - z.q) * .3 : 1 - (z.q - 1) * .6})` : undefined }} aria-label={`Lotte als ${s.rolle} antippen`} onClick={() => { play('bubble'); R.current.akt = 'wig'; R.current.seit = performance.now() / 1000; onTipp?.(); }}><Lotte probe step={4} mood={zu ? 'froh' : blumen ? 'geruehrt' : z.g} morph={morph} item={s.item} size={Math.round(m * e)} r={R} dreh={z.dreh} /></button>}
    {W > 0 && !zu && (MIT[s.id] ?? []).filter(x => x[0] === k).map((x, i) => <span key={`${k}${i}`} class="th-m" style={{ ...fig(x[1], x[2], x[3] * 132), animationDelay: `${.4 + i * .2}s` }} aria-hidden="true"><Lotte probe step={4} mood={x[4]} morph={morph} item={x[5]} size={Math.round(x[3] * 132 * e)} dreh={x[1] > 180 ? -.4 : .3} /></span>)}
    {s.id === 'koch' && <svg class="th-b th-v" viewBox="0 0 360 320" aria-hidden="true"><B k={k} /></svg>}
    <svg class="th-b th-v" viewBox="0 0 360 320" aria-hidden="true">{[34, 92, 150, 210, 268, 326].map(x => <g key={x} transform={`translate(${x} 318)`}><path d="M-15 2Q-14 -14 0 -15Q14 -14 15 2Z" fill="#f3d9b0" /><path d="M0 -14V2M-7 -12L-4 2M7 -12L4 2" stroke="#c79a62" stroke-width="1.500" /></g>)}
      {blumen && [...Array(8)].map((_, i) => <g key={i} class="th-blume" style={{ '--x': `${[58, 96, 128, 214, 246, 284, 306, 76][i]}px`, '--y': `${[284, 298, 280, 296, 279, 292, 278, 304][i]}px`, '--r': `${[70, -80, 110, -110, 60, -70, 95, -60][i]}deg`, animationDelay: `${.5 + (i * 37 % 8) * .12}s` } as Record<string, string>}><path d="M0 4Q5 20 -2 34M2 18q9 -7 13 -1q-4 6 -13 1" stroke="#17966f" stroke-width="3" fill="none" stroke-linecap="round" />{[0, 72, 144, 216, 288].map(a => <circle key={a} cx={Math.cos(a * Math.PI / 180) * 6.500} cy={Math.sin(a * Math.PI / 180) * 6.500} r="5.500" fill={i % 3 ? '#e8476a' : '#ffd35c'} stroke="#fff" stroke-width="1" />)}<circle r="4" fill={i % 3 ? '#ffd35c' : '#c22a4a'} /></g>)}</svg>
    {satz && !zu && <p class="th-s" key={satz} style={{ '--sx': `${z.x / 3.6}%` } as Record<string, string>}>{satz}</p>}
    <span class="th-vh" aria-hidden="true"><Tuch /></span><span class="th-vh re" aria-hidden="true"><Tuch /></span>
    <svg class="th-b th-v" viewBox="0 0 360 320" aria-hidden="true"><path d={`M0 0H360V22${[...Array(9)].map((_, i) => `Q${340 - i * 40} 46 ${320 - i * 40} 22`).join('')}Z`} fill={ROT} /><path d={`M360 22${[...Array(9)].map((_, i) => `Q${340 - i * 40} 46 ${320 - i * 40} 22`).join('')}`} fill="none" stroke="#f3c04b" stroke-width="3" /><path d={[...Array(8)].map((_, i) => `M${40 + i * 40} 0V22`).join('')} stroke={TIEF} stroke-width="2.500" /></svg>
  </div>;
}
/** Eine Hälfte des Vorhangs mit Falten */
const Tuch = () => <svg viewBox="0 0 200 320" preserveAspectRatio="none"><rect width="200" height="320" fill={ROT} />{[...Array(7)].map((_, i) => <path key={i} d={`M${14 + i * 29} 0Q${8 + i * 29} 160 ${14 + i * 29} 320H${26 + i * 29}Q${20 + i * 29} 160 ${26 + i * 29} 0Z`} fill={TIEF} opacity=".75" />)}<path d="M0 309H200" stroke="#f3c04b" stroke-width="7" /></svg>;
/** Vorhang auf nach kurzer Pause */
export function useVorhang(): [boolean, (zu: boolean) => void] { const [zu, set] = useState(!reduced()); useEffect(() => { if (!zu) return; const t = setTimeout(() => { play('wisch'); set(false); }, 650); return () => clearTimeout(t); }, []); return [zu, set]; }
