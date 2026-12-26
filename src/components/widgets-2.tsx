import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { fmt } from '../lib/format';
import { play } from '../lib/sound';
import { inline } from './rich';
import { Seg } from './ui';
import { Bars, Out, Part, Slider, Stepper } from './wkit';

type P = [number, number];
const path = (p: P[]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
const css = (o: Record<string, string | number>) => o as Record<string, string>;

/* ── Mathematik ── */
function Geo() {
  const [a, s] = useState(2), o = 6 * a * a, v = a ** 3, k = a * 13, x = 150 - k * .7, y = 128;
  return <><svg class="draw" viewBox="0 0 300 140" role="img" aria-label={`Würfel mit ${a} cm Kantenlänge`}><g class="cube3"><path d={`M${x} ${y}h${k}v${-k}h${-k}Z`} /><path class="t" d={`M${x} ${y - k}l${k * .4} ${-k * .4}h${k}l${-k * .4} ${k * .4}Z`} /><path class="r" d={`M${x + k} ${y}l${k * .4} ${-k * .4}v${-k}l${-k * .4} ${k * .4}Z`} /></g></svg>
    <Slider label="Kantenlänge" v={a} set={s} min={1} max={6} show={`${a} cm`} />
    <Bars rows={[['Oberfläche', o / 216, `${o} cm²`], ['Volumen', v / 216, `${v} cm³`, 'var(--c2)'], ['Verhältnis', 1 / a, `${fmt(6 / a, 1)} : 1`, 'var(--c4)']]} />
    <Out big={a === 1 ? 'Ausgangsgröße' : `Oberfläche ${a * a}-fach, Volumen ${v}-fach`}>Die Fläche wächst mit dem Quadrat, das Volumen mit der dritten Potenz. Für jeden Kubikzentimeter bleibt immer weniger Oberfläche.</Out></>;
}
function Dist() {
  const base = [4, 5, 5, 6, 7, 8], [x, s] = useState(9), v = [...base, x], mean = v.reduce((a, b) => a + b, 0) / 7, med = 6, X = (n: number) => 14 + n / 30 * 272, seen = new Map<number, number>();
  return <><svg class="draw" viewBox="0 0 300 118" role="img" aria-label={`Mittelwert ${fmt(mean, 1)}, Median ${med}`}><path class="ax2" d="M10 84H290" />{[0, 10, 20, 30].map(n => <text key={n} x={X(n)} y="112" text-anchor="middle">{n}</text>)}
    {v.map((n, i) => { const k = seen.get(n) ?? 0; seen.set(n, k + 1); return <circle key={i} cx={X(n)} cy={74 - k * 17} r="7.500" fill={i === 6 ? 'var(--c2)' : 'var(--c1)'} style={css({ transition: 'cx .15s' })} />; })}
    <path d={`M${X(med)} 86l-7 12h14Z`} fill="var(--c6)" /><path d={`M${X(mean)} 86l-7 12h14Z`} fill="var(--c4)" style={css({ transition: 'd .15s' })} /></svg>
    <Slider label="Größter Wert" v={x} set={s} min={9} max={30} show={fmt(x)} />
    <div class="two-n"><div><b style={css({ color: 'var(--c4)' })}>{fmt(mean, 1)}</b><small>Mittelwert</small></div><div><b style={css({ color: 'var(--c6)' })}>{med}</b><small>Median</small></div></div>
    <Out>{x < 13 ? 'Beide liegen nah beieinander. Zieh den größten Wert nach rechts.' : 'Ein einziger Ausreißer verschiebt den Mittelwert. Der Median bleibt, wo er ist. Deshalb gibt man Einkommen oder Liegezeiten meist als Median an.'}</Out></>;
}

/* ── Physik ── */
function Move() {
  const [a, sa] = useState(2), [t, st] = useState(3), raf = useRef(0), [run, sr] = useState(false), s = a * t * t / 2, v = a * t, X = (q: number) => 34 + q / 6 * 250, Y = (q: number) => 128 - q / 24 * 108;
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const go = () => { cancelAnimationFrame(raf.current); play('tap'); sr(true); const t0 = performance.now(), f = (n: number) => { const k = Math.min(6, (n - t0) / 550); st(k >= 6 ? 6 : +k.toFixed(2)); if (k < 6) raf.current = requestAnimationFrame(f); else sr(false); }; raf.current = requestAnimationFrame(f); };
  return <><svg class="draw" viewBox="0 0 300 34" role="img" aria-label={`Wagen nach ${fmt(s, 1)} m`}><path class="ax2" d="M8 30H292" /><g transform={`translate(${8 + s / 72 * 250} 12)`}><rect width="30" height="11" rx="4" fill="var(--c1)" /><path d="M6 0l4-6h10l5 6Z" fill="var(--c1)" /><circle cx="8" cy="12" r="4.500" class="wh" /><circle cx="22" cy="12" r="4.500" class="wh" /></g></svg>
    <svg class="draw" viewBox="0 0 300 156" role="img" aria-label="Geschwindigkeit über der Zeit"><path d={`M${X(0)} ${Y(0)}L${X(t)} ${Y(v)}V${Y(0)}Z`} fill="var(--c1)" opacity=".22" /><path class="ax2" d={`M${X(0)} 14V${Y(0)}H288`} /><path d={`M${X(0)} ${Y(0)}L${X(t)} ${Y(v)}`} class="ln" /><circle cx={X(t)} cy={Y(v)} r="5" fill="var(--c1)" />{[0, 2, 4, 6].map(n => <text key={n} x={X(n)} y="146" text-anchor="middle">{n}{n === 6 ? ' s' : ''}</text>)}{[0, 12, 24].map(n => <text key={n} x="28" y={Y(n) + 4} text-anchor="end">{n}</text>)}<text x="40" y="14">v in m/s</text>{t > 2.500 && <text x={X(t) - 8} y={Y(0) - 8} text-anchor="end">Fläche = {fmt(s, 1)} m</text>}</svg>
    <Slider label="Beschleunigung a" v={a} set={sa} min={1} max={4} show={`${a} m/s²`} /><Slider label="Zeit t" v={t} set={n => { cancelAnimationFrame(raf.current); sr(false); st(n); }} min={0} max={6} step={.5} show={`${fmt(t, 1)} s`} />
    <button type="button" class="btn b-soft small" disabled={run} onClick={go}>Abspielen</button>
    <Out big={`${fmt(s, 1)} m`}>v = a · t = {fmt(v, 1)} m/s, s = ½ · {a} · {fmt(t, 1)}² = {fmt(s, 1)} m. Verdoppelst du die Zeit, vervierfacht sich die Strecke.</Out></>;
}
function Lever() {
  const [m, sm] = useState(5), [d, sd] = useState(30), [w, sw] = useState(20), F = w * d / m, X = (c: number) => 52 + c * 5.600;
  return <><svg class="draw" viewBox="0 0 300 172" role="img" aria-label="Unterarm als Hebel"><path d="M44 12h20v102H44z" class="bone" /><path d="M44 104h236a10 10 0 0 1 0 20H44z" class="bone" /><path d={`M70 16Q${(70 + X(m)) / 2 + 20 + F / 14} ${56 - F / 40} ${X(m)} 106Q${(70 + X(m)) / 2 - 2} 62 70 16Z`} class="musk" /><circle cx="54" cy="114" r="13" class="joint" />
    <g transform={`translate(${X(d)} 124)`}><path d="M0 0v10" class="ln k" /><circle cy="25" r={9 + w / 8} fill="var(--c1)" /><text x={d > 33 ? -(16 + w / 8) : 16 + w / 8} y="30" text-anchor={d > 33 ? 'end' : 'start'}>{w} N</text></g>
    <text x="8" y="166">Ellenbogen</text></svg>
    <Slider label="Last in der Hand" v={w} set={sw} min={10} max={50} step={5} show={`${w} N`} /><Slider label="Abstand der Last" v={d} set={sd} min={15} max={40} show={`${d} cm`} /><Slider label="Ansatz des Muskels" v={m} set={sm} min={3} max={10} show={`${m} cm`} />
    <Out big={`Muskelkraft ${fmt(F, 0)} N`}>{inline(`Kraft mal Kraftarm = Last mal Lastarm: F · ${m} cm = ${w} N · ${d} cm. Der Muskel zieht **${fmt(d / m, 1)}-mal** so stark, wie die Last wiegt. Dafür ist die Hand schnell und legt lange Wege zurück.`)}</Out></>;
}
function Circuit() {
  const [k, sk] = useState<'r' | 'p'>('r'), [on, so] = useState([true, true]), n = on.filter(Boolean).length, U = 12, R = 6;
  const I = k === 'r' ? (n === 2 ? U / (2 * R) : 0) : n * U / R, each = (i: number) => (k === 'r' ? (n === 2 ? I : 0) : on[i] ? U / R : 0), total = k === 'r' ? (n === 2 ? 2 * R : null) : n ? R / n : null;
  const Lamp = ({ i, x, y }: { i: number; x: number; y: number }) => { const p = each(i) ** 2 * R / 24; return <Part on={on[i]} name={`Lampe ${i + 1} ${on[i] ? 'herausdrehen' : 'eindrehen'}`} pick={() => so(on.map((o, j) => (j === i ? !o : o)))} x="lamp"><circle cx={x} cy={y} r="24" fill="var(--gold)" opacity={p * .4} /><circle cx={x} cy={y} r="13" class="glass" style={css({ fill: `color-mix(in srgb,var(--gold) ${p * 90}%,var(--card))` })} />{on[i] ? <path d={`M${x - 6} ${y + 4}l4-8 4 8 4-8`} class="w" /> : <path d={`M${x - 7} ${y - 7}l14 14m0-14-14 14`} class="w" />}</Part>; };
  const wire = k === 'r' ? 'M40 78V24H260V136H40V96' : 'M40 78V24H250V136H40V96M150 24V136', flow = (i: number) => (k === 'r' ? wire : i ? 'M40 78V24H250V136H40V96' : 'M40 78V24H150V136H40V96');
  return <><Seg label="Schaltung" opts={[['r', 'Reihe'], ['p', 'Parallel']]} v={k} set={v => { sk(v); so([true, true]); }} />
    <svg class="draw circ" viewBox="0 0 300 160" role="group" aria-label={`Zwei Lampen in ${k === 'r' ? 'Reihe' : 'Parallelschaltung'}`}><path d={wire} class="w" />{(k === 'r' ? [0] : [0, 1]).map(i => (each(i) > 0 ? <path key={i} d={flow(i)} class="flow" style={css({ animationDuration: `${2.2 / each(i)}s` })} /> : null))}<path d="M26 80h28M33 94h14" class="w bat" /><text x="8" y="68">12 V</text>{k === 'r' ? <><Lamp i={0} x={105} y={24} /><Lamp i={1} x={200} y={24} /></> : <><Lamp i={0} x={150} y={80} /><Lamp i={1} x={250} y={80} /></>}</svg>
    <p class="mut sm c">Tippe auf eine Lampe, um sie herauszudrehen.</p>
    <Bars rows={[['Widerstand', total ? total / 12 : 1, total ? `${fmt(total)} Ω` : 'unendlich', 'var(--c4)'], ['Strom gesamt', I / 4, `${fmt(I)} A`]]} />
    <Out>{k === 'r' ? (n === 2 ? 'Reihe: Die Widerstände addieren sich. Beide Lampen teilen sich die Spannung und leuchten schwächer.' : 'Der Kreis ist unterbrochen. Alles geht aus.') : n === 2 ? 'Parallel: Jede Lampe bekommt die vollen 12 V. Der Gesamtwiderstand ist kleiner als der kleinste einzelne.' : n ? 'Die andere Lampe leuchtet unverändert weiter. So sind auch Steckdosen verschaltet.' : 'Kein Weg mehr für den Strom.'}</Out></>;
}
function Wave() {
  const [f, sf] = useState(2), [A, sA] = useState(24), l = 200 / f, pts = useMemo(() => Array.from({ length: 180 }, (_, i) => { const x = -210 + i * 3; return [x, 62 - A * Math.sin(x / l * 2 * Math.PI)] as P; }), [f, A]);
  return <><svg class="draw wv" viewBox="0 0 300 124" role="img" aria-label="Fortschreitende Welle"><defs><clipPath id="wc"><rect width="300" height="124" rx="12" /></clipPath></defs><path class="ax" d="M0 62H300" /><g clip-path="url(#wc)"><path d={path(pts)} class="ln mv" style={css({ '--l': `${l}px`, animationDuration: `${2.4 / f}s` })} /></g><path d={`M20 112h${l}M20 107v10M${20 + l} 107v10`} class="ln k" /><text x={20 + l / 2} y="104" text-anchor="middle">λ</text></svg>
    <Slider label="Frequenz f" v={f} set={sf} min={1} max={6} show={`${f} Hz`} /><Slider label="Amplitude" v={A} set={sA} min={6} max={38} step={4} show={`${A / 2} cm`} />
    <Out big={`λ = ${fmt(6 / f, 1)} m`}>{inline(`Die Welle läuft immer mit 6 m/s, denn das Tempo bestimmt das **Medium**. Es gilt c = λ · f, also λ = 6 : ${f}. Höhere Frequenz heißt kürzere Welle. Die Amplitude ändert daran nichts, sie steht für die Energie.`)}</Out></>;
}

/* ── Chemie ── */
const EL = 'H Wasserstoff,He Helium,Li Lithium,Be Beryllium,B Bor,C Kohlenstoff,N Stickstoff,O Sauerstoff,F Fluor,Ne Neon,Na Natrium,Mg Magnesium,Al Aluminium,Si Silicium,P Phosphor,S Schwefel,Cl Chlor,Ar Argon,K Kalium,Ca Calcium'.split(',').map(x => x.split(' '));
const conf = (z: number) => { const o: string[] = []; let n = z; for (const [k, c] of [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2]] as const) { if (n <= 0) break; o.push(`${k}^${Math.min(c, n)}^`); n -= c; } return o.join(' '); };
function Shell() {
  const [z, s] = useState(6), sh = [2, 8, 8, 2].map((c, i, a) => Math.max(0, Math.min(c, z - a.slice(0, i).reduce((x, y) => x + y, 0)))).filter(Boolean), out = sh[sh.length - 1], [sy, n] = EL[z - 1], full = z === 2 || out === 8;
  return <><svg class="draw" viewBox="0 0 300 208" role="img" aria-label={`${n}: ${sh.join(', ')} Elektronen je Schale`}>{sh.map((c, i) => { const r = 36 + i * 21; return <g key={i}><circle cx="150" cy="104" r={r} class={`orb ${i === sh.length - 1 ? 'x' : ''}`} />{Array.from({ length: c }, (_, k) => { const w = (k % 4) * Math.PI / 2 + Math.floor(k / 4) * .3 - Math.PI / 2; return <circle key={k} cx={150 + r * Math.cos(w)} cy={104 + r * Math.sin(w)} r="6" fill={i === sh.length - 1 ? 'var(--c2)' : 'var(--c1)'} />; })}</g>; })}<circle cx="150" cy="104" r="22" fill="var(--c4)" /><text x="150" y="110" text-anchor="middle" class="on-c b">{sy}</text></svg>
    <Slider label={`Ordnungszahl: ${n}`} v={z} set={s} min={1} max={20} show={String(z)} />
    <Out big={full ? 'Volle Außenschale: Edelgas' : `${out} Außenelektron${out === 1 ? '' : 'en'}`}>{inline(`Schalen: ${sh.join(' – ')}. Konfiguration: ${conf(z)}. ${full ? 'Solche Atome reagieren kaum.' : z === 1 ? 'Wasserstoff kann sein Elektron abgeben oder teilen.' : out <= 3 ? `${n} gibt seine Außenelektronen eher ab.` : out >= 6 ? `Bis zur vollen Schale fehl${8 - out === 1 ? 't' : 'en'} ${8 - out}. ${n} nimmt Elektronen auf.` : `${n} teilt seine Elektronen meist mit Partnern.`}`)}</Out></>;
}
const HT: [number, number][] = [[0, -20], [42, 0], [372, 0], [792, 100], [3052, 100], [3092, 120]];
function Phase() {
  const [e, s] = useState(200), i = Math.max(1, HT.findIndex(q => q[0] >= e)), [a, b] = [HT[i - 1], HT[i]], T = a[1] + (b[1] - a[1]) * (e - a[0]) / (b[0] - a[0]), X = (q: number) => 36 + q / 3092 * 252, Y = (q: number) => 112 - (q + 20) / 140 * 100, k = e < 42 ? 0 : e <= 372 ? (e - 42) / 330 : e < 792 ? 1 : e <= 3052 ? 1 + (e - 792) / 2260 : 2;
  const pt = useMemo(() => Array.from({ length: 24 }, (_, j) => { const c = j % 8, r = Math.floor(j / 8), h = (n: number) => ((Math.sin(j * 127.1 + n * 311.7) * 43758.5) % 1 + 1) % 1; return { s: [66 + c * 24, 20 + r * 20] as P, l: [60 + c * 25 + h(1) * 12, 22 + r * 19 + h(2) * 9] as P, g: [14 + h(3) * 272, 8 + h(4) * 56] as P, o: h(5), d: h(6) }; }), []);
  const names = e < 42 ? 'Eis' : e <= 372 ? 'Eis schmilzt' : e < 792 ? 'Wasser' : e <= 3052 ? 'Wasser siedet' : 'Dampf';
  return <><svg class={`draw prt ${k < .5 ? 'a' : k < 1.5 ? 'b' : 'c'}`} viewBox="0 0 300 72" role="img" aria-label={names}><rect width="300" height="72" rx="14" class="bx" />{pt.map((q, j) => { const to = k <= 1 ? (q.o < k ? q.l : q.s) : q.o < k - 1 ? q.g : q.l; return <circle key={j} r="7" cx={to[0]} cy={to[1]} style={css({ animationDelay: `${-q.d}s`, transition: 'cx .5s,cy .5s' })} />; })}</svg>
    <svg class="draw" viewBox="0 0 300 138" role="img" aria-label={`${fmt(T, 0)} Grad`}>{[0, 100].map(n => <g key={n}><path class="ax" d={`M36 ${Y(n)}H290`} /><text x="30" y={Y(n) + 4} text-anchor="end">{n}</text></g>)}<path d={path(HT.map(q => [X(q[0]), Y(q[1])] as P))} class="ln" /><circle cx={X(e)} cy={Y(T)} r="6.500" fill="var(--c2)" /><text x="288" y="134" text-anchor="end">zugeführte Wärme</text><text x="8" y="10">°C</text></svg>
    <Slider label="Wärme für 1 g Wasser" v={e} set={s} min={0} max={3092} step={1} show={`${fmt(e)} J`} />
    <Out big={`${names}: ${fmt(T, 0)} °C`}>{e < 42 ? 'Die Teilchen schwingen auf festen Plätzen.' : e <= 372 ? 'Die Wärme löst das Gitter auf. Solange noch Eis da ist, bleibt es bei 0 °C.' : e < 792 ? 'Die Teilchen gleiten aneinander vorbei. Jetzt steigt die Temperatur wieder.' : e <= 3052 ? 'Der längste Abschnitt: Jedes Teilchen muss sich ganz von den anderen lösen.' : 'Weit voneinander entfernt, schnell und ungeordnet.'}</Out></>;
}

/* ── Biologie ── */
function Pcr() {
  const [s, set] = useState(0), cy = Math.floor(s / 3), st = s % 3, n = 2 ** cy, big = cy > 2, show = Math.min(4, n), N = [['95 °C: Trennen', 'Hitze löst die Wasserstoffbrücken. Aus jedem Doppelstrang werden zwei Einzelstränge.'], ['55 °C: Primer lagern sich an', 'Kurze Startstücke binden an die Enden des gesuchten Abschnitts.'], ['72 °C: Verlängern', 'Die Polymerase ergänzt jeden Einzelstrang. Es gibt doppelt so viele Doppelstränge.']];
  const Row = ({ i }: { i: number }) => { const x = show === 1 ? 60 : i % 2 ? 158 : 12, w = show === 1 ? 180 : 130, y = (show > 2 ? 24 + Math.floor(i / 2) * 58 : 52), g = st === 0 && s ? 0 : 0, open = !s ? 4 : 13; return <g key={i}>{!s ? <><path d={`M${x} ${y - 4}h${w}`} class="dn a" /><path d={`M${x} ${y + 4}h${w}`} class="dn b" /></> : <><path d={`M${x} ${y - open + g}h${w}`} class="dn a" /><path d={`M${x} ${y + open}h${w}`} class="dn b" />{st >= 1 && <><path d={`M${x + w} ${y - open + 7}h${st === 2 ? -w : -26}`} class="dn n b" /><path d={`M${x} ${y + open - 7}h${st === 2 ? w : 26}`} class="dn n a" /><path d={`M${x + w} ${y - open + 7}h-26M${x} ${y + open - 7}h26`} class="dn p" /></>}</>}</g>; };
  const cnt = st === 2 && s ? n * 2 : n, go = (k: number) => { play('tap'); set(k); };
  // s = 0 ist der Anfang, danach zählt jeder Schritt; Zyklus c endet mit Schritt 3c + 2
  const title = !s && !big ? 'Zyklus 1 · 95 °C: Trennen' : `Zyklus ${cy + 1} · ${N[st][0]}`;
  return <><div class="wstep"><button type="button" class="btn b-soft small" disabled={!s} onClick={() => go(s - 1)}>Zurück</button><b>{title}</b><button type="button" class="btn b-soft small" disabled={s >= 29} onClick={() => go(s + 1)}>Weiter</button></div>
    {!big ? <svg class="draw pcr" viewBox="0 0 300 108" role="img" aria-label={title}>{Array.from({ length: show }, (_, i) => <Row key={i} i={i} />)}</svg> : <div class="sq fine" aria-hidden="true">{Array.from({ length: Math.min(128, cnt) }, (_, i) => <i key={i} />)}</div>}
    <Out big={`${fmt(cnt)} Doppelstr${cnt === 1 ? 'ang' : 'änge'}`}>{!s ? 'Der Anfang: ein einziger Doppelstrang. Gleich wird er erhitzt.' : N[st][1]}</Out>
    {s < 29 && <button type="button" class="link c" onClick={() => go(29)}>Bis Zyklus 10 vorspulen</button>}{s === 29 && <button type="button" class="link c" onClick={() => go(0)}>Von vorn</button>}</>;
}
function Gel() {
  const S = [2, 5, 9], [on, so] = useState<number[]>([5]), cut = S.filter(x => on.includes(x)), f = [0, ...cut, 10].slice(1).map((x, i) => x - [0, ...cut][i]), Y = (kb: number) => 34 + (1 - Math.log(kb) / Math.log(10)) * 112, X = (k: number) => 20 + k * 26, uniq = [...new Set(f)].sort((a, b) => b - a);
  return <><svg class="draw" viewBox="0 0 300 62" role="group" aria-label="DNA mit Schnittstellen"><path d="M20 34H280" class="dn a" /><path d="M20 41H280" class="dn b" />{S.map(x => { const o = on.includes(x); return <Part key={x} on={o} name={`Schnittstelle bei ${x} kb`} pick={() => so(o ? on.filter(y => y !== x) : [...on, x])} x="cut"><rect x={X(x) - 18} y="4" width="36" height="54" class="hit" /><path d={`M${X(x)} 24v26`} class={o ? 'on' : ''} /><text x={X(x)} y="18" text-anchor="middle">{o ? '✂ ' : ''}{x}</text></Part>; })}<text x="20" y="60">0</text><text x="280" y="60" text-anchor="end">10 kb</text></svg>
    <svg class="draw gel" viewBox="0 0 300 176" role="img" aria-label={`Banden bei ${uniq.join(', ')} kb`}><rect x="40" y="8" width="220" height="152" rx="10" class="bx" /><path d="M86 16h38M176 16h38" class="slot" />{[10, 8, 6, 4, 3, 2, 1].map(k => <g key={k}><path d={`M88 ${Y(k)}h34`} class="bd m" /><text x="78" y={Y(k) + 4} text-anchor="end">{k}</text></g>)}{f.map((k, i) => <path key={i} d="M178 0h34" class="bd" style={css({ transform: `translateY(${Y(k)}px)`, transition: 'transform .6s cubic-bezier(.2,.8,.25,1)' })} />)}<text x="34" y="22" text-anchor="end">−</text><text x="34" y="160" text-anchor="end">+</text><text x="105" y="174" text-anchor="middle">Vergleich</text><text x="195" y="174" text-anchor="middle">Probe</text></svg>
    <p class="mut sm c">Tippe auf eine Schnittstelle.</p><Out big={`${f.length} ${f.length === 1 ? 'Stück' : 'Stücke'}: ${f.join(' + ')} kb`}>DNA ist negativ geladen und wandert zum Pluspol. Kurze Stücke kommen weiter.{uniq.length < f.length ? ' Zwei gleich lange Stücke liegen in derselben Bande.' : ''}</Out></>;
}
const ORG: [string, string, string][] = [
  ['n', 'Zellkern', 'Enthält die DNA. Hier wird sie zu mRNA abgeschrieben. Durch Kernporen gelangt die mRNA nach außen.'],
  ['r', 'Raues ER', 'Mit Ribosomen besetzt. Stellt Proteine her, die die Zelle verlassen, in die Membran eingebaut werden oder in Lysosomen gehören.'],
  ['g', 'Glattes ER', 'Ohne Ribosomen. Bildet Lipide und Steroidhormone, entgiftet in der Leber, speichert Ca²⁺ im Muskel.'],
  ['a', 'Golgi-Apparat', 'Die Poststelle: verändert, sortiert und verschickt Proteine in Bläschen.'],
  ['m', 'Mitochondrium', 'Citratzyklus und Atmungskette. Liefert den größten Teil des ATP. Doppelte Membran, eigene DNA, 70S-Ribosomen.'],
  ['l', 'Lysosom', 'Saures Bläschen mit Enzymen (pH etwa 5). Baut altes Material und aufgenommene Bakterien ab.'],
  ['c', 'Zentriolen', 'Hier beginnt der Spindelapparat, der bei der Teilung die Chromosomen trennt.'],
  ['z', 'Zellmembran', 'Doppelschicht aus Phospholipiden mit Proteinen. Bestimmt, was hinein- und hinausgelangt.'],
];
function Cell() {
  const [i, s] = useState(0), k = ORG[i][0], at = (c: string) => ({ on: k === c, name: ORG.find(o => o[0] === c)![1], pick: () => s(ORG.findIndex(o => o[0] === c)) }), Mi = ({ x, y, r }: { x: number; y: number; r: number }) => <g transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="27" ry="13.500" fill="var(--c2)" class="f" /><path d="M-19 0q3-11 6 0t6 0 6 0 6 0 6 0 6 0" class="in" /></g>;
  return <><svg class="draw cellx" viewBox="0 0 300 230" role="group" aria-label="Tierische Zelle"><Part {...at('z')}><path d="M150 8c70-4 140 34 141 104 1 66-58 112-134 112C78 226 8 186 8 114 8 52 74 12 150 8Z" class="mem" /></Part>
    <Part {...at('r')}><path d="M92 58c-34 22-42 74-14 108M80 48C36 74 26 138 62 180M68 38C14 70 6 150 44 194" transform="translate(8 2)" class="er" />{[[62, 66], [52, 92], [48, 120], [54, 148], [72, 166], [38, 78], [30, 106], [32, 138], [44, 166]].map(([x, y]) => <circle key={`${x}${y}`} cx={x + 6} cy={y} r="3" fill="var(--c1)" />)}</Part>
    <Part {...at('n')}><circle cx="130" cy="112" r="45" fill="var(--c7)" class="f" /><circle cx="130" cy="112" r="45" class="por" /><circle cx="142" cy="102" r="13" fill="var(--c7)" /></Part>
    <Part {...at('g')}><path d="M112 182c14-14 24 12 38 0s22 10 36 0M118 198c14-12 24 10 36 0s20 8 32 0" class="er s" /></Part>
    <Part {...at('a')}><path d="M196 132q24-14 46 6M194 144q26-13 52 6M194 156q26-11 50 7M200 168q20-9 40 6" class="gol" /><circle cx="256" cy="134" r="6" fill="var(--c4)" /><circle cx="252" cy="178" r="5" fill="var(--c4)" /></Part>
    <Part {...at('m')}><Mi x={212} y={58} r={-16} /><Mi x={246} y={98} r={28} /></Part>
    <Part {...at('l')}><circle cx="166" cy="38" r="12" fill="var(--c8)" class="f" /><circle cx="226" cy="196" r="10" fill="var(--c8)" class="f" /></Part>
    <Part {...at('c')}><g fill="var(--c6)"><rect x="186" y="92" width="22" height="9" rx="3" /><rect x="192" y="104" width="9" height="20" rx="3" /></g></Part></svg>
    <Stepper i={i} set={s} n={ORG.length} title={ORG[i][1]} /><Out>{ORG[i][2]}</Out></>;
}
function Select() {
  const N = 60, start = () => Array.from({ length: N }, (_, i) => (i === 17 || i === 41 ? 2 : 1)), [c, set] = useState<number[]>(start), [g, sg] = useState(0), live = c.filter(Boolean).length, res = c.filter(x => x === 2).length, q = live ? res / live : 0, few = live < N;
  const kill = () => { play('wrong'); set(c.map(x => (x === 2 ? 2 : x && Math.random() < .06 ? 1 : 0))); }, grow = () => { play('bubble'); const L = c.filter(Boolean); if (!L.length) return; const o = c.map(x => x || L[Math.floor(Math.random() * L.length)]); set(o); sg(g + 1); };
  return <><div class="colony" role="img" aria-label={`${live} Bakterien, davon ${res} resistent`}>{c.map((x, i) => <i key={i} class={x === 2 ? 'r' : x ? 's' : ''} style={css({ '--d': `${(i * 37 % 100) * 3}ms`, '--a': `${i * 53 % 180}deg` })} />)}</div>
    <Bars rows={[['Resistent', q, `${Math.round(q * 100)} %`, 'var(--c2)'], ['Empfindlich', live ? 1 - q : 0, `${live ? Math.round((1 - q) * 100) : 0} %`]]} />
    <div class="row g8"><button type="button" class="btn b-soft small grow" disabled={few} onClick={kill}>Antibiotikum geben</button><button type="button" class="btn b-soft small grow" disabled={!few} onClick={grow}>Vermehren lassen</button></div>
    <Out big={g ? `Generation ${g + 1}` : 'Anfang'}>{q < .1 && !few ? 'Zwei von 60 Bakterien sind zufällig resistent, noch vor der ersten Behandlung.' : few ? 'Fast nur resistente überleben. Ihre Nachkommen erben die Resistenz.' : q > .97 ? inline('Kein einziges Bakterium hat sich angepasst. Die **Population** hat sich verändert, weil die einen starben und die anderen sich vermehrten.') : 'Der Anteil der resistenten Bakterien ist gestiegen. Behandle noch einmal.'}</Out>{q > .97 && !few && <button type="button" class="link c" onClick={() => { set(start()); sg(0); }}>Von vorn</button>}</>;
}
function Eye() {
  const [e, se] = useState(0), [n, sn] = useState(0), [g, sg] = useState(0), d = e + g + n, acc = Math.max(0, Math.min(1, d)), rest = d - acc, L = 206 + e * -16, back = L + 58, F = back + rest * 24, H = 20, y0 = 74;
  const off = (F - 148) || 1, end = (s: number) => y0 + s * H * (1 - (back - 148) / off), src: P = n ? [6, y0] : [0, 0], glass = 96, ray = (s: number): P[] => [n ? src : [0, y0 + s * H], [148, y0 + s * H], rest < 0 ? [back, end(s)] : [Math.min(back, F), rest === 0 ? y0 : end(s)]];
  return <><Seg label="Auge" opts={[[0, 'Normal'], [-1, 'Kurzsichtig'], [1, 'Weitsichtig']]} v={e} set={v => { se(v); }} /><Seg label="Entfernung" opts={[[0, 'In die Ferne'], [1, 'In die Nähe']]} v={n} set={sn} /><Seg label="Brille" opts={[[0, 'Ohne'], [1, 'Minusglas'], [-1, 'Plusglas']]} v={g} set={sg} />
    <svg class="draw eye" viewBox="0 0 320 148" role="img" aria-label={rest === 0 ? 'Scharfes Bild auf der Netzhaut' : 'Unscharfes Bild'}><ellipse cx={(134 + back) / 2} cy={y0} rx={(back - 134) / 2} ry="60" class="ball" /><path d={`M${back - 16} ${y0 - 44}Q${back + 15} ${y0} ${back - 16} ${y0 + 44}`} class="ret" /><path d={`M137 ${y0 - 27}Q112 ${y0} 137 ${y0 + 27}`} class="cor" />{g !== 0 && <path d={g < 0 ? `M${glass} 34q13 40 0 80q-13-40 0-80` : `M${glass - 8} 34h16q-9 40 0 80h-16q9-40 0-80`} class="lens" />}<ellipse cx="156" cy={y0} rx={7 + acc * 6} ry={27 - acc * 4} class="lens" style={css({ transition: 'rx .3s,ry .3s' })} />
      {[1, -1].map(s => <path key={s} d={path(ray(s))} class="ray2" />)}<path d={`M${n ? 6 : 0} ${y0}H${back}`} class="ray2" opacity=".5" />{rest > 0 && [1, -1].map(s => <path key={s} d={`M${back} ${end(s)}L${Math.min(316, F)} ${y0}`} class="ray2 v" />)}<circle cx={Math.min(316, F)} cy={y0} r="4.500" fill={rest ? 'var(--bad)' : 'var(--good-b)'} />{n > 0 && <circle cx="6" cy={y0} r="5" fill="var(--c1)" />}</svg>
    <Out big={rest === 0 ? 'Scharf' : rest < 0 ? 'Unscharf: Bild vor der Netzhaut' : 'Unscharf: Bild hinter der Netzhaut'} tone={rest === 0 ? 'g' : 'b'}>{inline(rest === 0 ? (acc ? `Die Linse ist rund: Der Ziliarmuskel ist **angespannt**.${n ? '' : ' In die Ferne sollte das nicht nötig sein, es ermüdet auf Dauer.'}` : 'Die Linse ist flach, der Ziliarmuskel **entspannt**.') : rest < 0 ? 'Das Licht wird zu stark gebündelt. Flacher als flach kann die Linse nicht werden. Ein **Minusglas** hilft.' : 'Die Linse ist schon so rund wie möglich, das Licht wird trotzdem zu schwach gebündelt. Ein **Plusglas** hilft.')}</Out></>;
}
const EAR: [string, string][] = [['Gehörgang', 'Die Ohrmuschel fängt den Schall ein, der Gehörgang leitet ihn weiter. Noch ist es Luft, die schwingt.'], ['Trommelfell', 'Eine dünne Haut, die im Takt des Schalls mitschwingt. Hier endet das Außenohr.'], ['Gehörknöchelchen', 'Hammer, Amboss und Steigbügel. Sie übertragen die Schwingung auf eine viel kleinere Fläche. Das verstärkt den Druck etwa 20-fach.'], ['Ovales Fenster', 'Der Steigbügel drückt auf diese Membran. Ab hier schwingt Flüssigkeit statt Luft.'], ['Schnecke', 'Eine Welle läuft über die Basilarmembran. Hohe Töne lenken sie am Anfang aus, tiefe an der Spitze. Haarzellen machen daraus elektrische Signale.'], ['Hörnerv', 'Er leitet die Signale über den Hirnstamm zur Hörrinde im Schläfenlappen.']];
function Ear() {
  const [i, s] = useState(0), at = (k: number) => ({ on: i === k, name: EAR[k][0], pick: () => s(k) });
  return <><svg class="draw ear" viewBox="0 0 300 172" role="group" aria-label="Schnitt durch das Ohr"><path d="M34 14C2 18 0 70 18 96c10 16 4 34 18 40 14 4 18-14 14-30" class="aur" /><path d="M40 66h72M40 104h72" class="wl" />
    <Part {...at(0)}><rect x="38" y="68" width="72" height="34" class="fl" />{i === 0 && [52, 70, 88].map(x => <path key={x} d={`M${x} 74q7 11 0 22`} class="snd" />)}</Part>
    <Part {...at(1)}><path d="M112 62Q122 85 112 108" class="drum" /><rect x="104" y="58" width="20" height="54" class="hit" /></Part>
    <Part {...at(2)}><path d="M118 84l14-22M132 62l20 10M152 72l4 16" class="oss" /><circle cx="132" cy="61" r="7" class="ob" /><circle cx="152" cy="71" r="6" class="ob" /><path d="M156 88l16-6v14Z" class="ob" /></Part>
    <Part {...at(3)}><path d="M176 76v26" class="win" /><rect x="168" y="66" width="16" height="46" class="hit" /></Part>
    <g class="bog"><ellipse cx="196" cy="46" rx="17" ry="24" /><ellipse cx="216" cy="50" rx="24" ry="15" /><circle cx="192" cy="50" r="19" /></g>
    <Part {...at(4)}><path d="M180 90c30-14 74-8 76 24s-42 40-54 18 12-34 26-24 6 22-4 18" class="coc" /></Part>
    <Part {...at(5)}><path d="M254 100C272 92 280 96 296 88M256 110c16-6 26-4 40-8" class="nv" /></Part>
    <path d="M150 104c2 34-14 48-34 62" class="wl" /><text x="8" y="166">Außenohr</text><text x="124" y="136" text-anchor="middle">Mittelohr</text><text x="292" y="166" text-anchor="end">Innenohr</text><text x="298" y="24" text-anchor="end">Bogengänge</text></svg>
    <Stepper i={i} set={s} n={EAR.length} title={EAR[i][0]} /><Out>{EAR[i][1]}</Out></>;
}

/* ── Medizinisches Grundverständnis ── */
const HP: { n: string; av: boolean; sl: boolean; t: string; f: string }[] = [
  { n: 'Füllung', av: true, sl: false, f: 'in', t: 'Diastole. Die Kammern sind entspannt, die **Segelklappen** offen. Blut strömt aus den Vorhöfen ein, zum Schluss helfen die Vorhöfe mit.' },
  { n: 'Anspannung', av: false, sl: false, f: '', t: 'Systole beginnt. Der Druck steigt, die Segelklappen schlagen zu: **erster Herzton**. Alle vier Klappen sind geschlossen.' },
  { n: 'Austreibung', av: false, sl: true, f: 'out', t: 'Der Kammerdruck übersteigt den Druck in den Arterien. Die **Taschenklappen** öffnen, Blut strömt in Lunge und Körper.' },
  { n: 'Entspannung', av: false, sl: false, f: '', t: 'Diastole beginnt. Der Kammerdruck fällt, die Taschenklappen schließen: **zweiter Herzton**. Wieder sind alle vier Klappen zu.' },
];
function Heart() {
  const [i, s] = useState(0), p = HP[i], sys = i === 1 || i === 2, V = ({ x, y, o, up }: { x: number; y: number; o: boolean; up?: boolean }) => <path d={o ? (up ? `M${x - 13} ${y}l3-11M${x + 13} ${y}l-3-11` : `M${x - 15} ${y}l4 14M${x + 15} ${y}l-4 14`) : up ? `M${x - 13} ${y}q7 7 13 0q6 7 13 0` : `M${x - 15} ${y}l15 9 15-9`} class={`val ${o ? 'o' : ''}`} />;
  return <><svg class="draw heart" viewBox="-26 0 352 236" role="img" aria-label={`Herzphase ${p.n}`}>
    <path d="M126 92V40q0-20-26-20H64" class="ves b" /><path d="M172 92V52q0-30 34-30h38" class="ves r" />
    <path d="M58 82q0-26 30-26h26v56H58Z" class="ch b" /><path d="M242 82q0-26-30-26h-26v56h56Z" class="ch r" />
    <path d={sys ? 'M66 118h72v78Q78 184 66 118Z' : 'M58 118h80v92Q66 192 58 118Z'} class="ch b v" /><path d={sys ? 'M234 118h-72v84q62-10 72-84Z' : 'M242 118h-80v98q72-16 80-98Z'} class="ch r v" />
    <path d="M150 60V222" class="sep" /><path d={sys ? 'M56 114Q58 200 150 224 242 206 244 114' : 'M48 114Q50 208 150 230 250 212 252 114'} class="mus" />
    <V x={84} y={115} o={p.av} /><V x={216} y={115} o={p.av} /><V x={126} y={104} o={p.sl} up /><V x={174} y={104} o={p.sl} up />
    {p.f === 'in' && <><path d="M84 68V168" class="fl b" /><path d="M216 68V172" class="fl r" /></>}{p.f === 'out' && <><path d="M108 172Q126 150 126 92V40q0-20-26-20H60" class="fl b" /><path d="M192 176Q172 150 172 92V52q0-30 34-30h42" class="fl r" /></>}
    <text x="46" y="25" text-anchor="end">Lunge</text><text x="262" y="27">Körper</text>{[['rechter', 'Vorhof', 80], ['rechte', 'Kammer', 146]].map(([a, b, y]) => <text key={b} text-anchor="end" x="36" y={y}>{a}<tspan x="36" dy="15">{b}</tspan></text>)}{[['linker', 'Vorhof', 80], ['linke', 'Kammer', 146]].map(([a, b, y]) => <text key={b} x="264" y={y}>{a}<tspan x="264" dy="15">{b}</tspan></text>)}</svg>
    <Stepper i={i} set={s} n={4} title={`${i + 1}. ${p.n}`} /><Out>{inline(p.t)}</Out>{i === 3 && <button type="button" class="link c" onClick={() => s(0)}>Nächster Herzschlag</button>}</>;
}
const NEP: { n: string; d: string; w: number; na: number; t: string }[] = [
  { n: 'Glomerulus', d: 'M52 52a22 22 0 1 0 1 1', w: 100, na: 100, t: 'Blutdruck presst täglich etwa 180 Liter Filtrat ab. Zellen und große Proteine bleiben im Blut.' },
  { n: 'Proximaler Tubulus', d: 'M74 60c26-34 44 26 62-6 8-14 20-10 20 8', w: 35, na: 33, t: 'Holt etwa zwei Drittel von Wasser und Na⁺ zurück, dazu normalerweise die gesamte Glucose und fast alle Aminosäuren.' },
  { n: 'Absteigender Schenkel', d: 'M156 62V176q0 18 13 18', w: 20, na: 33, t: 'Durchlässig für Wasser, kaum für Salz. Das salzige Nierenmark zieht Wasser heraus.' },
  { n: 'Aufsteigender Schenkel', d: 'M169 194q13 0 13-18V72', w: 20, na: 8, t: 'Umgekehrt: pumpt Salz hinaus, lässt kein Wasser durch. So entsteht das salzige Mark. Hier wirken Schleifendiuretika.' },
  { n: 'Distaler Tubulus', d: 'M182 72c0-30 18-28 24-8s20 20 30-4', w: 16, na: 4, t: 'Feineinstellung: Aldosteron steigert die Aufnahme von Na⁺ und die Abgabe von K⁺.' },
  { n: 'Sammelrohr', d: 'M236 60q16-6 16 12V210', w: 1, na: 1, t: 'ADH entscheidet: Viel ADH öffnet Wasserkanäle, der Harn wird konzentriert. Ohne ADH gehen viele Liter verloren.' },
];
function Nephron() {
  const [i, s] = useState(0), p = NEP[i];
  return <><svg class="draw nep" viewBox="0 0 300 222" role="group" aria-label="Nephron"><path d="M0 100H300" class="ax" /><text x="299" y="92" text-anchor="end">Rinde</text><text x="299" y="117" text-anchor="end">Mark</text>{NEP.map((q, k) => <Part key={q.n} on={k === i} name={q.n} pick={() => s(k)}><path d={q.d} class="hit" /><path d={q.d} class={`tub ${k < i ? 'past' : ''}`} />{!k && <path d="M44 42c14-8 18 6 6 8s-14 14 0 12 18-4 12-12" class="cap" />}</Part>)}<path d={p.d} class="tubf" pointer-events="none" /></svg>
    <Stepper i={i} set={s} n={NEP.length} title={p.n} />
    <Bars rows={[['Wasser übrig', p.w / 100, `${p.w} %`], ['Na⁺ übrig', p.na / 100, `${p.na} %`, 'var(--c4)']]} /><Out>{p.t} {i === 5 ? 'Von 180 Litern bleiben etwa 1,5 Liter Harn.' : ''}</Out></>;
}
export const WIDGETS_2: Record<string, () => ComponentChildren> = { geo: Geo, dist: Dist, move: Move, lever: Lever, circuit: Circuit, wave: Wave, shell: Shell, phase: Phase, pcr: Pcr, gel: Gel, cell: Cell, select: Select, eye: Eye, ear: Ear, heart: Heart, nephron: Nephron };
