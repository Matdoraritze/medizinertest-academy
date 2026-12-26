import type { ComponentChildren } from 'preact';
import type { FilmId } from '../core/films';
import { HERZ, herz, herzAt, mlAt, o2, P50, parallel, PARALLEL, reihe, REIHE, TITR, titr, WURF, wurf } from '../core/filmphysik';
import { clamp, mix, ramp, seg } from '../lib/ease';
import { fmt } from '../lib/format';
import type { Chap, Def } from './film';
import { useWidth } from './ui';

const path = (p: [number, number][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
/** Kurve als Linienzug: f von a bis b mit n Stützstellen */
const curve = (f: (x: number) => number, a: number, b: number, X: (x: number) => number, Y: (y: number) => number, n = 90) => path(Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [X(q), Y(f(q))]; }));
const Axis = ({ x1, x2, y1, y2, X, Y, xs, ys, xl, xf = fmt, yf = fmt }: { x1: number; x2: number; y1: number; y2: number; X: (n: number) => number; Y: (n: number) => number; xs: number[]; ys: number[]; xl?: string; xf?: (n: number) => string; yf?: (n: number) => string }) => <>
  {ys.map(t => <g key={t}><line class="gridl" x1={x1} x2={x2} y1={Y(t)} y2={Y(t)} /><text class="tk" x={x1 - 7} y={Y(t) + 4} text-anchor="end">{yf(t)}</text></g>)}{xs.map(t => <text key={t} class="tk" x={X(t)} y={y2 + 17} text-anchor="middle">{xf(t)}</text>)}{xl && <text class="tk" x={x2} y={y1 - 10} text-anchor="end">{xl}</text>}</>;
const Out = ({ a, b }: { a: [string, string, string?]; b: [string, string, string?] }) => <dl class="f-out">{[a, b].map(([t, d, s], i) => <div key={i} class={i ? 'b' : 'a'}><dt>{t}</dt><dd>{d}{s && <small>{s}</small>}</dd></div>)}</dl>;
const Arrow = ({ x, y, len, c, w = 4.5 }: { x: number; y: number; len: number; c: 'a' | 'b'; w?: number }) => Math.abs(len) > 1 && <path class={`f-arr ${c}`} stroke-width={w} d={`M${x} ${y}v${len}M${x - 6} ${y + len - Math.sign(len) * 7}l6 ${Math.sign(len) * 7}l6 ${-Math.sign(len) * 7}`} />;

/* ═════════ Der Ball in der Luft ═════════ */
const WURF_C: Chap[] = [
  { at: 0, s: .05, n: 'Der Ball fliegt los', t: 'Er startet mit 15 m/s nach oben. Sobald er die Hand verlässt, wirkt nur noch die Schwerkraft. Die Beschleunigung zeigt deshalb **nach unten**.' },
  { at: .16, s: .28, n: 'Er wird langsamer', t: 'Pro Sekunde verliert er 10 m/s. Geschwindigkeit und Beschleunigung zeigen in **verschiedene** Richtungen, das heißt: Er bremst.' },
  { at: .42, s: .5, n: 'Der höchste Punkt', t: 'Die **Geschwindigkeit** ist für einen Augenblick null, die **Beschleunigung nicht**. Wäre auch sie null, bliebe der Ball oben stehen.', trap: true },
  { at: .6, s: .76, n: 'Er fällt', t: 'Jetzt zeigen beide Pfeile in dieselbe Richtung, also wird er schneller. An der Beschleunigung hat sich die ganze Zeit **nichts** geändert.' },
  { at: .9, s: 1, n: 'Zurück in der Hand', t: 'Er kommt mit 15 m/s an, genauso schnell wie beim Abwurf. Die Luft ist hier weggelassen, sie würde ihn etwas bremsen.' }];
function Wurf({ u }: { u: number }) {
  const [ref, W] = useWidth(320), t = u * WURF.T, { h, v, a } = wurf(t), S = Math.min(132, W * .38), H = 262, y = (q: number) => H - 22 - q / 11.25 * 190, bx = (q: number) => S * (q < WURF.T / 2 ? .36 : .36 + .16 * seg(q, 1.5, 1.9)), L = S + 40, R = 8, X = (q: number) => L + q / WURF.T * (W - L - R), V = (q: number) => 28 + (15 - q) / 30 * 104, A = (q: number) => 182 + (2 - q) / 14 * 56;
  return <div ref={ref} class="plot"><svg width={W} height={H} role="img" aria-label={`Nach ${fmt(t, 1)} Sekunden: Höhe ${fmt(h, 1)} Meter, Geschwindigkeit ${fmt(v, 1)} Meter pro Sekunde, Beschleunigung ${a} Meter pro Sekunde zum Quadrat`}>
    <path class="gridl" d={`M0 ${H - 10}H${S + 2}`} style={{ strokeWidth: 3 }} />{Array.from({ length: 13 }, (_, i) => i / 4).filter(q => q < t - .06).map(q => <circle key={q} cx={bx(q)} cy={y(wurf(q).h)} r="3" class="f-p a" opacity=".45" style={{ stroke: 'none' }} />)}
    <circle cx={bx(t)} cy={y(h)} r="12" class="f-ball" /><Arrow x={bx(t) + 24} y={y(h)} len={-v * 2.7} c="a" /><Arrow x={bx(t) + 42} y={y(h)} len={27} c="b" />
    <text class="f-l a" x={bx(t) + 24} y={y(h) - (Math.abs(v) < .8 ? -4 : v > 0 ? -16 : 8)} text-anchor="middle">{Math.abs(v) < .8 ? '0' : 'v'}</text><text class="f-l b" x={bx(t) + 42} y={y(h) - 7} text-anchor="middle">a</text>
    <text class="f-l a" x={L - 26} y="13">v in m/s</text><Axis x1={L} x2={W - R} y1={28} y2={136} X={X} Y={V} xs={[]} ys={[15, 0, -15]} /><path d={curve(q => wurf(q).v, 0, 3, X, V, 1)} class="f-c a dim" /><path d={curve(q => wurf(q).v, 0, t, X, V, 1)} class="f-c a" /><circle cx={X(t)} cy={V(v)} r="6.5" class="f-p a" />
    <text class="f-l b" x={L - 26} y="168">a in m/s²</text><Axis x1={L} x2={W - R} y1={182} y2={238} X={X} Y={A} xs={[0, 1, 2, 3]} ys={[0, -10]} /><path d={curve(() => a, 0, 3, X, A, 1)} class="f-c b dim" /><path d={curve(() => a, 0, t, X, A, 1)} class="f-c b" /><circle cx={X(t)} cy={A(a)} r="6.5" class="f-p b" /><text class="tk" x={W - R} y="168" text-anchor="end">Zeit (s)</text></svg>
    <Out a={['Geschwindigkeit', `${fmt(Math.abs(v), 1)} m/s`, Math.abs(v) < .3 ? 'steht einen Augenblick' : v > 0 ? 'nach oben' : 'nach unten']} b={['Beschleunigung', '10 m/s²', 'nach unten, immer']} /></div>;
}

/* ═════════ Wird Strom verbraucht? ═════════ */
const STROM_C: Record<string, Chap[]> = {
  reihe: [
    { at: 0, s: .1, n: 'Ein Kreis, ein Strom', t: 'Die Batterie treibt Elektronen durch den ganzen Kreis. Sie laufen überall **gleichzeitig** los, nicht erst an der Batterie.' },
    { at: .24, s: .35, n: 'Vor und hinter den Lampen', t: 'Beide Messgeräte zeigen **0,3 A**. In den Lampen geht kein Strom verloren: Was hineinfließt, kommt auch heraus.', trap: true },
    { at: .48, s: .6, n: 'Abgegeben wird Energie', t: 'Jedes Coulomb lässt in der ersten Lampe 3 Joule zurück, in der zweiten 6. Genau das ist die **Spannung**: 3 V und 6 V.' },
    { at: .74, s: .92, n: 'Die Rechnung geht auf', t: '3 V + 6 V = 9 V. In der Reihe **teilt sich die Spannung** auf, der größere Widerstand bekommt mehr. Der Strom ist überall gleich.' }],
  parallel: [
    { at: 0, s: .1, n: 'Zwei Wege nebeneinander', t: 'An der Verzweigung teilen sich die Elektronen auf. An beiden Lampen liegt die **volle Spannung** von 6 V.' },
    { at: .24, s: .35, n: 'Wer bekommt mehr?', t: 'Durch den kleineren Widerstand fließt **mehr Strom**: 0,6 A durch 10 Ω, aber nur 0,3 A durch 20 Ω.' },
    { at: .48, s: .6, n: 'Dahinter ist alles wieder da', t: '0,6 A und 0,3 A treffen sich wieder: **0,9 A**, genau wie davor. Auch hier wird kein Strom verbraucht.', trap: true },
    { at: .74, s: .92, n: 'Mehr Wege, weniger Widerstand', t: 'Zwei Wege lassen zusammen mehr durch als einer. Der Gesamtwiderstand ist 6,7 Ω und damit **kleiner als jeder einzelne**.' }],
};
const Lamp = ({ x, y, p }: { x: number; y: number; p: number }) => <g><circle cx={x} cy={y} r={20 + p * 3} class="f-glow" opacity={.16 + p * .13} /><circle cx={x} cy={y} r="14" class="f-lamp" /><path d={`M${x - 9.9} ${y - 9.9}l19.8 19.8M${x + 9.9} ${y - 9.9}l-19.8 19.8`} class="f-wire" /></g>;
const Meter = ({ x, y, t }: { x: number; y: number; t: string }) => <g><rect x={x - 25} y={y - 12} width="50" height="24" rx="8" class="f-met" /><text x={x} y={y + 5} text-anchor="middle" class="f-mt">{t}</text></g>;
function Strom({ u, v }: { u: number; v: string }) {
  const [ref, W] = useWidth(320), par = v === 'parallel', xl = 30, xr = W - 30, cx = W / 2, yt = 50, ym = 116, yb = 182, xa = W * .24, xb = W * .76, mid = (yt + ym) / 2, l1 = par ? W * .4 : W * .34, l2 = par ? W * .4 : W * .66;
  const route = (low: boolean): [number, number][] => par ? [[cx - 12, yb], [xl, yb], [xl, mid], [xa, mid], [xa, low ? ym : yt], [xb, low ? ym : yt], [xb, mid], [xr, mid], [xr, yb], [cx + 12, yb]] : [[cx - 12, yb], [xl, yb], [xl, yt], [xr, yt], [xr, yb], [cx + 12, yb]];
  /** Punkt auf dem Weg, q = zurückgelegter Anteil */
  const along = (pts: [number, number][], q: number): [number, number] => { const d = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = d.reduce((a, b) => a + b, 0); let k = q * all; for (let i = 0; i < d.length; i++) { if (k <= d[i]) return [mix(pts[i][0], pts[i + 1][0], k / d[i]), mix(pts[i][1], pts[i + 1][1], k / d[i])]; k -= d[i]; } return pts[pts.length - 1]; };
  const R0 = route(false), N = par ? 27 : 24, len = R0.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - R0[i][0], p[1] - R0[i][1]), 0), at = (x: number) => { const k = par ? R0[0][0] - xl + yb - mid + xa - xl + mid - yt + x - xa : R0[0][0] - xl + yb - yt + x - xl; return k / len; };
  const f1 = at(l1), f2 = at(l2), drop = 20 / len, me = (u * 2.6 + .04) % 1, E = (q: number) => par ? PARALLEL.U * (1 - clamp((q - f1 + drop) / (2 * drop))) : REIHE.U - reihe.U[0] * clamp((q - f1 + drop) / (2 * drop)) - reihe.U[1] * clamp((q - f2 + drop) / (2 * drop));
  const L = 34, top = 232, hh = 60, X = (q: number) => L + q * (W - L - 10), Y = (e: number) => top + hh * (1 - e / 9.6), A = (n: number) => `${fmt(n, 1)} A`;
  return <div ref={ref} class="plot"><svg width={W} height={top + hh + 22} role="img" aria-label={par ? `Parallelschaltung an ${PARALLEL.U} Volt. Vor und hinter der Verzweigung ${A(parallel.sum)}, in den Zweigen ${A(parallel.I[0])} und ${A(parallel.I[1])}` : `Reihenschaltung an ${REIHE.U} Volt. Überall ${A(reihe.I)}, an den Lampen ${fmt(reihe.U[0])} und ${fmt(reihe.U[1])} Volt`}>
    <path d={path(R0)} class="f-wire" />{par && <path d={path(route(true))} class="f-wire" />}<rect x={cx - 11} y={yb - 16} width="22" height="32" class="f-gap" /><path d={`M${cx - 9} ${yb - 8}v16`} class="f-wire" stroke-width="6" /><path d={`M${cx + 9} ${yb - 15}v30`} class="f-wire" /><text class="f-l" x={cx} y={yb + 32} text-anchor="middle">{fmt(par ? PARALLEL.U : REIHE.U)} V</text>
    {par ? <><Lamp x={l1} y={yt} p={3} /><Lamp x={l2} y={ym} p={1.5} /></> : <><Lamp x={l1} y={yt} p={1} /><Lamp x={l2} y={yt} p={2} /></>}
    {Array.from({ length: N }, (_, i) => { const q = (i / N + me) % 1, [x, y] = along(route(par && i % 3 === 1), q); return <circle key={i} cx={x} cy={y} r={i ? 4 : 6.5} class={i ? 'f-el' : 'f-el me'} />; })}
    <text class="f-l" x={l1} y="15" text-anchor="middle">10 Ω</text><text class="f-l" x={l2} y={par ? ym + 40 : 15} text-anchor="middle">20 Ω</text>{!par && <><text class="f-l b" x={l1} y={yt + 42} text-anchor="middle">3 V</text><text class="f-l b" x={l2} y={yt + 42} text-anchor="middle">6 V</text></>}
    {par ? <><Meter x={W * .6} y={yt} t={A(parallel.I[0])} /><Meter x={W * .6} y={ym} t={A(parallel.I[1])} /><Meter x={xl + 2} y={yb - 32} t={A(parallel.sum)} /><Meter x={xr - 2} y={yb - 32} t={A(parallel.sum)} /></> : <><Meter x={xl + 2} y={(yt + yb) / 2 + 8} t={A(reihe.I)} /><Meter x={xr - 2} y={(yt + yb) / 2 + 8} t={A(reihe.I)} /></>}
    <text class="f-l b" x="0" y={top - 6}>Energie je Coulomb (J)</text>{(par ? [0, 6] : [0, 6, 9]).map(q => <g key={q}><line class="gridl" x1={L} x2={W - 10} y1={Y(q)} y2={Y(q)} /><text class="tk" x={L - 7} y={Y(q) + 4} text-anchor="end">{q}</text></g>)}<path d={curve(E, 0, 1, X, Y, 160)} class="f-c b" /><circle cx={X(me)} cy={Y(E(me))} r="6.5" class="f-p b" /><text class="tk" x={W - 10} y={top + hh + 17} text-anchor="end">Weg durch den Kreis</text></svg></div>;
}

/* ═════════ Rechts heißt loslassen ═════════ */
const O2_C: Record<string, Chap[]> = {
  rechts: [
    { at: 0, s: .08, n: 'So liest du die Kurve', t: 'Waagerecht steht der Sauerstoffdruck, senkrecht, wie viel Hämoglobin **beladen** ist. In der Lunge mit 100 mmHg sind es etwa 97 %.' },
    { at: .18, s: .3, n: 'Gewebe in Ruhe', t: 'Hier herrschen etwa 40 mmHg. Drei Viertel sind noch beladen, nur knapp ein Viertel wird **abgegeben**.' },
    { at: .38, s: .52, n: 'Der Muskel arbeitet', t: 'Er verbraucht Sauerstoff, sein Druck sinkt auf 20 mmHg. Weil die Kurve hier **steil** ist, wird sofort viel mehr abgegeben.' },
    { at: .6, s: .78, n: 'Die Kurve rückt nach rechts', t: 'Wärme, CO₂ und H⁺ schieben sie. Rechts klingt nach mehr, heißt aber **loslassen**: Beim selben Druck ist weniger gebunden.', trap: true },
    { at: .87, s: .98, n: 'Und in der Lunge?', t: 'Dort ist die Kurve flach, deshalb fehlt kaum etwas: 94 statt 97 %. Der Muskel bekommt trotzdem deutlich mehr.' }],
  links: [
    { at: 0, s: .1, n: 'Mutter und Kind', t: 'Das Hämoglobin des ungeborenen Kindes hält Sauerstoff **fester**. Seine Kurve liegt links von der Kurve der Mutter.' },
    { at: .34, s: .5, n: 'Treffpunkt Plazenta', t: 'Bei etwa 30 mmHg ist das mütterliche Hämoglobin zu 57 % beladen, das kindliche zu 76 %. So wandert der Sauerstoff **zum Kind**.' },
    { at: .68, s: .92, n: 'Links heißt festhalten', t: 'Auch Kälte und wenig CO₂ schieben nach links. Mehr gebunden klingt gut, doch im Gewebe wird dann **weniger abgegeben**.', trap: true }],
};
function Sauerstoff({ u, v }: { u: number; v: string }) {
  const [ref, W] = useWidth(320), re = v === 'rechts', L = 42, R = 12, y1 = 30, y2 = 222, X = (p: number) => L + p / 110 * (W - L - R), Y = (s: number) => y2 - s * (y2 - y1), pc = (x: number) => `${fmt(Math.round(x * 100))} %`;
  const p50 = re ? mix(P50.normal, P50.muskel, seg(u, .58, .76)) : P50.normal, pT = re ? ramp(u, [[0, 100], [.1, 100], [.28, 40], [.38, 40], [.52, 20], [1, 20]]) : ramp(u, [[0, 100], [.14, 100], [.48, 30], [1, 30]]), sL = o2(100, p50), sT = o2(pT, p50), sK = o2(pT, P50.kind), gave = Math.max(0, sL - sT), show = pT < 97;
  return <div ref={ref} class="plot"><svg width={W} height={y2 + 24} role="img" aria-label={re ? `In der Lunge ${pc(sL)} beladen, bei ${fmt(Math.round(pT))} mmHg ${pc(sT)}` : `Bei ${fmt(Math.round(pT))} mmHg: Mutter ${pc(sT)}, Kind ${pc(sK)} beladen`}>
    <text class="f-l" x="0" y="13">Hämoglobin mit Sauerstoff (%)</text><Axis x1={L} x2={W - R} y1={y1} y2={y2} X={X} Y={Y} xs={[0, 20, 40, 60, 80, 100]} ys={[0, .25, .5, .75, 1]} yf={n => fmt(n * 100)} />
    {re && show && <><rect x={X(pT)} y={Y(sL)} width={X(100) - X(pT)} height={Y(sT) - Y(sL)} class="f-tri" /><path class="lk-g" d={`M${X(pT)} ${Y(sT)}H${X(100)}`} style={{ '--mk': 'var(--ink2)' }} /><path class="f-arr b" stroke-width="4" d={`M${X(100) + 1} ${Y(sL) + 9}V${Y(sT) - 2}M${X(100) - 5} ${Y(sT) - 9}l6 7l6-7`} /></>}
    <path d={curve(p => o2(p), 0, 110, X, Y)} class={`f-c a ${p50 > P50.normal + .2 ? 'dim' : ''}`} />{re ? p50 > P50.normal + .2 && <path d={curve(p => o2(p, p50), 0, 110, X, Y)} class="f-c a" /> : <path d={curve(p => o2(p, P50.kind), 0, 110, X, Y)} class="f-c b" />}
    <path class="lk-g" d={`M${X(pT)} ${Y(re ? sT : sK)}V${y2}`} style={{ '--mk': 'var(--ink2)' }} />{re ? <><circle cx={X(100)} cy={Y(sL)} r="6.5" class="f-p a" /><text class="f-l" x={X(100)} y={y1 - 5} text-anchor="middle">Lunge</text>{show && <><circle cx={X(pT)} cy={Y(sT)} r="7" class="f-p a" /><text class="f-l" x={X(pT) + 11} y={Y(sT) + 16}>{pT > 30 ? 'Gewebe' : 'Muskel'}</text></>}</> : <><circle cx={X(pT)} cy={Y(sT)} r="7" class="f-p a" /><circle cx={X(pT)} cy={Y(sK)} r="7" class="f-p b" /><text class="f-l b" x={X(17)} y={Y(o2(17, P50.kind)) - 4} text-anchor="end">Kind</text><text class="f-l a" x={X(44)} y={Y(o2(44)) + 18}>Mutter</text></>}</svg>
    <p class="f-x">Sauerstoffdruck (mmHg)</p>{re ? <Out a={['Beladen in der Lunge', pc(sL)]} b={['Im Gewebe abgegeben', show ? pc(gave) : '0 %', show ? `bei ${fmt(Math.round(pT))} mmHg` : 'noch nichts']} /> : <Out a={['Mutter beladen', pc(sT), `bei ${fmt(Math.round(pT))} mmHg`]} b={['Kind beladen', pc(sK), 'beim selben Druck']} />}</div>;
}

/* ═════════ Wo der Puffer hält ═════════ */
const PUFF_C: Record<string, Chap[]> = {
  schwach: [
    { at: 0, s: 0, n: 'Nur Essigsäure', t: 'Sie ist schwach: Nur etwa eines von hundert Teilchen gibt sein H⁺ von selbst ab. Der pH-Wert liegt bei 2,9.' },
    { at: .1, s: .2, n: 'Lauge dazu, der pH bewegt sich kaum', t: 'OH⁻ holt sich H⁺ von der Säure: Aus **HA** wird **A⁻**. Solange beides da ist, fängt die Mischung jede Änderung ab.' },
    { at: .28, s: .36, n: 'Halb und halb', t: 'Gleich viel HA wie A⁻: Hier ist **pH = pKs**, und die Kurve ist am flachsten. Am stärksten ist der Puffer also hier, nicht am Äquivalenzpunkt.', trap: true },
    { at: .46, s: .52, n: 'Der Puffer geht zur Neige', t: 'Es ist nur noch wenig HA übrig. Als Faustregel hält ein Puffer etwa **eine pH-Einheit** unter bis eine über dem pKs.' },
    { at: .59, s: .66, n: 'Der Äquivalenzpunkt', t: 'Alle Säure ist umgesetzt, der pH springt. Er liegt bei **8,7 und nicht bei 7**, denn A⁻ ist selbst eine schwache Base.', trap: true },
    { at: .78, s: 1, n: 'Nur noch Lauge', t: 'Niemand fängt OH⁻ mehr ab. Der pH nähert sich dem der Natronlauge.' }],
  stark: [
    { at: 0, s: 0, n: 'Nur Salzsäure', t: 'Eine starke Säure gibt **alle** H⁺ sofort ab. Bei 0,1 mol/l ist der pH-Wert genau 1.' },
    { at: .1, s: .52, n: 'Flach, aber kein Puffer', t: 'Bei 21 ml sind 84 % der Säure weg, und der pH ist erst bei 2,1. Das liegt am **Logarithmus**: Erst ein Zehntel der H⁺ macht eine Einheit aus.', trap: true },
    { at: .59, s: .66, n: 'Der Äquivalenzpunkt', t: 'Zurück bleibt Kochsalz, und das reagiert neutral. Nur bei **starker Säure mit starker Lauge** liegt dieser Punkt bei 7.' },
    { at: .78, s: 1, n: 'Nur noch Lauge', t: 'Ab hier sieht die Kurve genauso aus wie bei der Essigsäure. Der Unterschied liegt ganz im sauren Teil.' }],
};
function Puffer({ u, v }: { u: number; v: string }) {
  const [ref, W] = useWidth(320), st = v === 'stark', ml = mlAt(u), t = titr(ml, st), L = 34, R = 15, y1 = 30, y2 = 206, X = (q: number) => L + q / 50 * (W - L - R), Y = (p: number) => y2 - p / 14 * (y2 - y1), gone = st ? t.weg : t.base, N = 20, n = Math.round(gone * N), sp = Math.min(20, (W - 12) / N), eq = titr(25, st).pH;
  return <div ref={ref} class="plot"><svg width={W} height={y2 + 74} role="img" aria-label={`Nach ${fmt(ml, 1)} Milliliter Lauge: pH ${fmt(t.pH, 2)}, ${fmt(Math.round(gone * 100))} Prozent der Säure ${st ? 'neutralisiert' : 'als Base A minus'}`}>
    <text class="f-l a" x="0" y="13">pH-Wert</text><Axis x1={L} x2={W - R} y1={y1} y2={y2} X={X} Y={Y} xs={[0, 12.5, 25, 37.5, 50]} ys={[0, 2, 4, 6, 8, 10, 12, 14]} xl="ml Natronlauge" xf={q => fmt(q, q % 1 ? 1 : 0)} />
    {!st && <><rect x={L} y={Y(TITR.pKs + 1)} width={W - L - R} height={Y(TITR.pKs - 1) - Y(TITR.pKs + 1)} class="f-band" style={{ opacity: .2 * seg(u, .1, .2) * (1 - seg(u, .6, .7)) }} /><path class="lk-g" d={`M${L} ${Y(TITR.pKs)}H${W - R}`} style={{ '--mk': 'var(--ink2)' }} opacity={seg(u, .24, .34)} /><text class="f-l" x={W - R} y={Y(TITR.pKs) - 6} text-anchor="end" opacity={seg(u, .24, .34)}>pKs = 4,75</text></>}
    <path d={curve(q => titr(q, st).pH, 0, 50, X, Y, 200)} class="f-c a dim" /><path d={curve(q => titr(q, st).pH, 0, ml, X, Y, 200)} class="f-c a" /><g opacity={seg(u, .62, .66)}><path class="lk-g" d={`M${X(25)} ${Y(eq)}V${y2}`} style={{ '--mk': 'var(--ink2)' }} /><circle cx={X(25)} cy={Y(eq)} r="5" class="f-p b" /></g><circle cx={X(ml)} cy={Y(t.pH)} r="7" class="f-p a" />
    <g transform={`translate(6 ${y2 + 44})`}>{Array.from({ length: N }, (_, i) => <g key={i} transform={`translate(${i * sp + sp / 2 - 1} 0)`}><circle r={sp * .33} class={i < n ? 'f-am' : 'f-ha'} />{i >= n && <circle cx={sp * .2} cy={-sp * .32} r={sp * .17} class="f-h" />}</g>)}</g><text class="f-l b" x="0" y={y2 + 70}>{st ? `noch da: ${N - n} von ${N} H⁺` : `HA: ${N - n}`}</text>{!st && <text class="f-l a" x={W} y={y2 + 70} text-anchor="end">A⁻: {n}</text>}</svg>
    <Out a={['pH-Wert', fmt(t.pH, 2)]} b={['Lauge zugegeben', `${fmt(ml, 1)} ml`]} /></div>;
}

/* ═════════ Ein Herzschlag ═════════ */
const HERZ_C: Chap[] = [
  { at: 0, s: .1, n: 'Die Kammer füllt sich', t: 'Die Segelklappe ist offen, die Taschenklappe zu. Das meiste Blut läuft **von selbst** ein, bevor sich der Vorhof zusammenzieht.' },
  { at: .19, s: .27, n: 'Der Vorhof hilft nach', t: 'Erst ganz am Ende drückt er den Rest hinein. In Ruhe macht das nur etwa ein Fünftel der Füllung aus.' },
  { at: .34, s: .45, n: 'Alles zu, der Druck steigt', t: 'Die Kammer spannt sich an, die Segelklappe schlägt zu: erster Herzton. Beide Klappen sind **geschlossen**, also ändert sich das Volumen nicht.', trap: true },
  { at: .52, s: .63, n: 'Das Blut wird ausgeworfen', t: 'Die Taschenklappe geht erst auf, wenn der Druck den in der **Aorta** übersteigt. Rund 70 ml verlassen die Kammer, etwa 60 ml bleiben zurück.' },
  { at: .74, s: .84, n: 'Noch einmal alles zu', t: 'Die Kammer entspannt sich, die Taschenklappe schlägt zu: zweiter Herzton. Wieder fällt nur der **Druck**, das Volumen bleibt gleich.', trap: true },
  { at: .92, s: 1, n: 'Und von vorn', t: 'Liegt der Druck unter dem des Vorhofs, öffnet die Segelklappe. Klappen haben keinen eigenen Antrieb: Es zählt **allein der Druckunterschied**.' }];
const PH = { füllt: 'Füllung', vorhof: 'Vorhof zieht sich zusammen', spannt: 'Anspannung', treibt: 'Austreibung', löst: 'Entspannung' };
function Herz({ u }: { u: number }) {
  const [ref, W] = useWidth(320), t = herzAt(u), h = herz(Math.min(t, HERZ.T - 1e-6)), end = u > .955, open = h.segel || end, k = Math.cbrt(h.vol / HERZ.edv), hard = clamp((h.lv - 10) / 110), at = h.phase === 'vorhof' ? Math.sin(Math.PI * (t - HERZ.vor) / (HERZ.zu - HERZ.vor)) : 0;
  const L = 34, R = 15, X = (q: number) => L + q / HERZ.T * (W - L - R), p1 = 188, p2 = 300, P = (q: number) => p2 - q / 130 * (p2 - p1), v1 = 340, v2 = 386, V = (q: number) => v2 - (q - 40) / 100 * (v2 - v1), end2 = HERZ.T - 1e-6, q = (u * 9) % 1, z = Math.min(1, W / 290);
  const drops = (n: number, f: (s: number) => [number, number]): ComponentChildren => Array.from({ length: n }, (_, i) => { const s = (q + i / n) % 1, [x, y] = f(s); return <circle key={i} cx={x} cy={y} r="4" class="fh-d" opacity={Math.min(1, s * 5, (1 - s) * 5)} />; });
  const zone = (a: number, b: number) => <rect x={X(a)} y={p1 - 6} width={X(b) - X(a)} height={v2 - p1 + 6} class="f-band" />;
  return <div ref={ref} class="plot"><svg width={W} height={v2 + 20} role="img" aria-label={`${PH[h.phase]}: Kammerdruck ${fmt(Math.round(h.lv))} mmHg, Volumen ${fmt(Math.round(h.vol))} Milliliter, Segelklappe ${open ? 'offen' : 'zu'}, Taschenklappe ${h.tasche ? 'offen' : 'zu'}`}>
    <g class="fh" transform={`scale(${z})`}><path class="fh-a" d="M78 66V34a20 20 0 0 1 40 0v14" /><path class="fh-b" d="M78 66V34a20 20 0 0 1 40 0v14" /><ellipse cx="37" cy="34" rx={31 - at * 5} ry={25 - at * 4} class="fh-w" /><path class="fh-v" style={{ strokeWidth: 9 + hard * 6 }} d={`M22 68C${62 - 44 * k} ${68 + 38 * k} ${62 - 24 * k} ${68 + 74 * k} 64 ${68 + 80 * k}C${62 + 28 * k} ${68 + 68 * k} ${62 + 40 * k} ${68 + 36 * k} 96 68Z`} /><path class="fh-r" d="M26 56h26v18H26ZM70 52h16v22H70Z" />
      <path class="fh-m" d={open ? 'M25 66l5 20M53 66l-5 20' : 'M25 66l14 9M53 66l-14 9'} /><path class="fh-m" d={h.tasche ? 'M70 64V46M86 64V46' : 'M69 58l9 8M87 58l-9 8'} />
      {h.segel && drops(4, s => [38 + s * 12, 34 + s * 82])}{h.tasche && drops(5, s => (s < .45 ? [66 + s * 27, 118 - s * 124] : [78 + Math.max(0, s - .72) * 80, 62 - (s - .45) * 84]))}</g>
    <g transform={`translate(${140 * z} 0)`}><text class="f-l" x="0" y="28" style={{ fontSize: '15px' }}>{end ? 'Füllung' : h.phase === 'vorhof' ? 'Vorhof hilft' : PH[h.phase]}</text>{([['Segelklappe', open], ['Taschenklappe', h.tasche]] as const).map(([n, o], i) => <g key={n} transform={`translate(0 ${60 + i * 42})`}><circle cx="7" cy="-4" r="6" class={o ? 'fh-o' : 'fh-z'} /><text class="f-l" x="20" y="0">{n}</text><text class="tk" x="20" y="17" style={{ fontSize: '13px' }}>{o ? 'offen' : 'geschlossen'}</text></g>)}</g>
    {zone(HERZ.zu, HERZ.auf)}{zone(HERZ.ende, HERZ.T)}<text class="f-l" x="0" y={p1 - 16}>Druck (mmHg)</text><Axis x1={L} x2={W - R} y1={p1} y2={p2} X={X} Y={P} xs={[]} ys={[0, 40, 80, 120]} xl="Zeit in Sekunden" />
    <path d={curve(x => herz(x).aorta, 0, end2, X, P, 160)} class="f-c b dim" /><path d={curve(x => herz(x).lv, 0, end2, X, P, 160)} class="f-c a dim" /><path d={curve(x => herz(x).aorta, 0, Math.min(t, end2), X, P, 160)} class="f-c b" /><path d={curve(x => herz(x).lv, 0, Math.min(t, end2), X, P, 160)} class="f-c a" /><circle cx={X(t)} cy={P(h.aorta)} r="6" class="f-p b" /><circle cx={X(t)} cy={P(h.lv)} r="6.5" class="f-p a" /><text class="f-l b" x={X(.06)} y={P(herz(.06).aorta) - 9}>Aorta</text><text class="f-l a" x={X(.06)} y={P(9) - 8}>linke Kammer</text>
    <text class="f-l" x="0" y={v1 - 14}>Volumen der Kammer (ml)</text><Axis x1={L} x2={W - R} y1={v1} y2={v2} X={X} Y={V} xs={[0, .2, .4, .6, .8]} ys={[60, 130]} xf={n => fmt(n, 1)} /><path d={curve(x => herz(x).vol, 0, end2, X, V, 160)} class="f-c dim fh-c" /><path d={curve(x => herz(x).vol, 0, Math.min(t, end2), X, V, 160)} class="f-c fh-c" /><circle cx={X(t)} cy={V(h.vol)} r="6" class="fh-p" /></svg>
    <Out a={['Druck in der Kammer', `${fmt(Math.round(h.lv))} mmHg`]} b={['Druck in der Aorta', `${fmt(Math.round(h.aorta))} mmHg`]} /></div>;
}

export const DEF_2: Record<Extract<FilmId, 'wurf' | 'strom' | 'sauerstoff' | 'puffer' | 'herz'>, Def> = {
  wurf: { secs: 26, chaps: () => WURF_C, stage: Wurf },
  strom: { secs: 32, tabs: [['reihe', 'In Reihe'], ['parallel', 'Parallel']], chaps: v => STROM_C[v], stage: Strom },
  sauerstoff: { secs: 32, tabs: [['rechts', 'Muskel'], ['links', 'Plazenta']], chaps: v => O2_C[v], stage: Sauerstoff },
  puffer: { secs: 38, tabs: [['schwach', 'Essigsäure'], ['stark', 'Salzsäure']], chaps: v => PUFF_C[v], stage: Puffer },
  herz: { secs: 38, chaps: () => HERZ_C, stage: Herz },
};
