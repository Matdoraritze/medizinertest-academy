import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { FilmId } from '../core/films';
import { clamp, ease, mix, seg } from '../lib/ease';
import { fmt } from '../lib/format';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { DEF_2 } from './film-2';
import { DEF_3 } from './film-3';
import { DEF_4 } from './film-4';
import { Icon } from './icons';
import { FachZeile } from './fachtext';
import { Seg, useWidth } from './ui';

/** Kapitel: at = Beginn auf der Zeitleiste (0–1) */
export interface Chap { at: number; /** Standbild: hier ist zu sehen, was der Text beschreibt */ s: number; n: string; t: string; trap?: boolean }
export interface Def { secs: number; tabs?: [string, string][]; chaps: (v: string) => Chap[]; stage: (p: { u: number; v: string }) => ComponentChildren }

/* ═════════ 1 · Höhe oder Steigung? ═════════ */
interface Ctx { top: string; low: string; x: string; X: number; Y: number; D: number; ty: number[]; td: number[]; tx: number[]; f: (x: number) => number; d: (x: number) => number; h: (n: number) => string; s: (n: number) => string }
const sig = (x: number) => 1 / (1 + Math.exp(-(x - 30) / 5));
const S: Record<string, Ctx> = {
  fall: { top: 'Fälle insgesamt', low: 'neue Fälle pro Tag', x: 'Tag', X: 60, Y: 400, D: 20, tx: [0, 15, 30, 45, 60], ty: [0, 100, 200, 300, 400], td: [0, 10, 20], f: x => 400 * sig(x), d: x => 80 * sig(x) * (1 - sig(x)), h: n => (Math.round(n) === 1 ? '1 Fall' : `${fmt(Math.round(n))} Fälle`), s: n => `${fmt(n, n < 9.95 ? 1 : 0)} pro Tag` },
  weg: { top: 'Weg (m)', low: 'Geschwindigkeit (m/s)', x: 'Zeit (s)', X: 60, Y: 400, D: 20, tx: [0, 15, 30, 45, 60], ty: [0, 100, 200, 300, 400], td: [0, 10, 20], f: x => 400 * sig(x), d: x => 80 * sig(x) * (1 - sig(x)), h: n => `${fmt(Math.round(n))} m`, s: n => `${fmt(n, n < 9.95 ? 1 : 0)} m/s` },
  enz: { top: 'gebildetes Produkt (µmol)', low: 'Reaktionsgeschwindigkeit (µmol/min)', x: 'Zeit (min)', X: 40, Y: 80, D: 8, tx: [0, 10, 20, 30, 40], ty: [0, 20, 40, 60, 80], td: [0, 4, 8], f: x => 80 * (1 - Math.exp(-x / 10)), d: x => 8 * Math.exp(-x / 10), h: n => `${fmt(Math.round(n))} µmol`, s: n => `${fmt(n, 1)} µmol/min` },
};
const STEIG: Record<string, Chap[]> = {
  fall: [
    { at: 0, s: .12, n: 'Der Ausbruch beginnt', t: 'Oben stehen **alle Fälle seit Beginn**, unten die **neuen Fälle** pro Tag. Beides ist noch klein.' },
    { at: .24, s: .36, n: 'Die Kurve wird steiler', t: 'Jeden Tag kommen mehr neue Fälle dazu als am Tag davor. Oben wächst die Steigung, unten die Höhe.' },
    { at: .44, s: .5, n: 'Die steilste Stelle', t: 'Hier kommen die meisten neuen Fälle dazu. Das Maximum unten liegt genau unter der **steilsten** Stelle oben.' },
    { at: .6, s: .68, n: 'Oben steigt es weiter', t: 'Die Summe wächst noch, aber flacher. Die neuen Fälle werden also schon **weniger**. Wer nur auf die Höhe schaut, übersieht das.', trap: true },
    { at: .84, s: .98, n: 'Oben am höchsten, unten fast null', t: 'Die Summe ist jetzt am größten, es kommt aber kaum noch etwas dazu. Eine Summenkurve kann flach werden, aber nie fallen.' }],
  weg: [
    { at: 0, s: .12, n: 'Das Auto fährt an', t: 'Oben steht der **Weg**, unten die **Geschwindigkeit**. Noch ist beides klein.' },
    { at: .24, s: .36, n: 'Es wird schneller', t: 'In jeder Sekunde kommt mehr Weg dazu. Die Wegkurve wird steiler, unten steigt die Geschwindigkeit.' },
    { at: .44, s: .5, n: 'Höchstes Tempo', t: 'An der **steilsten** Stelle der Wegkurve ist das Auto am schnellsten: 20 m/s, das sind 72 km/h.' },
    { at: .6, s: .68, n: 'Weiter weg, aber langsamer', t: 'Der Weg nimmt noch zu, obwohl das Auto **bremst**. Weiter oben heißt weiter weg, nicht schneller.', trap: true },
    { at: .84, s: .98, n: 'Waagerecht heißt: es steht', t: 'Kommt kein Weg mehr dazu, ist die Steigung null. Die Wegkurve bleibt trotzdem auf ihrer Höhe.' }],
  enz: [
    { at: 0, s: .03, n: 'Start mit viel Substrat', t: 'Die Produktkurve ist gleich am Anfang am **steilsten**. Hier misst man die Anfangsgeschwindigkeit.' },
    { at: .24, s: .3, n: 'Substrat wird knapp', t: 'Pro Minute entsteht weniger neues Produkt. Oben flacht die Kurve ab, unten sinkt das Tempo.' },
    { at: .48, s: .6, n: 'Mehr Produkt, weniger Tempo', t: 'Es ist viel mehr Produkt da als am Anfang, trotzdem läuft die Reaktion **langsamer**. Tempo ist die Steigung, nicht die Höhe.', trap: true },
    { at: .78, s: .95, n: 'Fast fertig', t: 'Das Substrat ist beinahe verbraucht. Oben wird die Kurve waagerecht, unten geht die Geschwindigkeit gegen null.' }],
};
function Slope({ u, v }: { u: number; v: string }) {
  const [ref, W] = useWidth(320), c = S[v], L = 42, R = 14, A = 138, B = 78, y1 = 24, y2 = y1 + A + 38, X = (x: number) => L + x / c.X * (W - L - R), Y = (n: number) => y1 + A * (1 - n / (c.Y * 1.04)), Z = (n: number) => y2 + B * (1 - n / (c.D * 1.08)), x = u * c.X, px = X(x), py = Y(c.f(x)), pz = Z(c.d(x));
  const line = (f: (x: number) => number, Q: (n: number) => number, to: number) => Array.from({ length: 81 }, (_, i) => i / 80 * to).map((q, i) => `${i ? 'L' : 'M'}${X(q).toFixed(1)} ${Q(f(q)).toFixed(1)}`).join('');
  const m = (Y(1) - Y(0)) * c.d(x) / (X(1) - X(0)), len = 62 / Math.hypot(1, m), dx = c.X / 6, bx = Math.min(c.X, x + dx), tri = X(bx) - px;
  return <div ref={ref} class="plot"><svg width={W} height={y2 + B + 24} role="img" aria-label={`${c.top}: ${c.h(c.f(x))}. ${c.low}: ${c.s(c.d(x))}`}>
    <text class="f-l a" x="0" y="13">{c.top}</text><text class="f-l b" x="0" y={y2 - 12}>{c.low}</text>
    {c.ty.map(t => <g key={t}><line class="gridl" x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} /><text class="tk" x={L - 7} y={Y(t) + 4} text-anchor="end">{fmt(t)}</text></g>)}
    {c.td.map(t => <g key={t}><line class="gridl" x1={L} x2={W - R} y1={Z(t)} y2={Z(t)} /><text class="tk" x={L - 7} y={Z(t) + 4} text-anchor="end">{t}</text></g>)}
    {c.tx.map(t => <text key={t} class="tk" x={X(t)} y={y2 + B + 17} text-anchor="middle">{t}</text>)}<text class="tk" x={W - R} y={y2 - 12} text-anchor="end">{c.x}</text>
    <path d={line(c.f, Y, c.X)} class="f-c a dim" /><path d={line(c.d, Z, c.X)} class="f-c b dim" /><path d={line(c.f, Y, x)} class="f-c a" /><path d={line(c.d, Z, x)} class="f-c b" />
    <line class="lk-g" x1={px} x2={px} y1={py} y2={y2 + B} style={{ '--mk': 'var(--ink2)' }} />
    <clipPath id={`clip-${v}`}><rect x={L} y={y1 - 8} width={W - L} height={A + 12} /></clipPath><g clip-path={`url(#clip-${v})`}>{tri > 6 && <path class="f-tri" d={`M${px} ${py}h${tri}v${m * tri}Z`} />}
    <line class="f-tan" x1={px - len} x2={px + len} y1={py - m * len} y2={py + m * len} /></g><circle cx={px} cy={py} r="7" class="f-p a" /><circle cx={px} cy={pz} r="7" class="f-p b" /></svg>
    <dl class="f-out"><div class="a"><dt>Höhe oben</dt><dd>{c.h(c.f(x))}</dd></div><div class="b"><dt>Steigung = Höhe unten</dt><dd>{c.s(c.d(x))}</dd></div></dl></div>;
}

/* ═════════ 2 · Chromosom oder Chromatid? ═════════ */
type Pose = [x: number, y: number, rot: number, bend?: number];
/** Bewegungsspur: Startlage, dann [Beginn, Ende, Ziel] */
const track = (u: number, p0: Pose, moves: [number, number, Pose][]): Pose => moves.reduce<Pose>((p, [a, b, q]) => { const k = seg(u, a, b); return k ? [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k), mix(p[3] ?? 0, q[3] ?? 0, k)] : p; }, p0);
const HALF = [24, 24, 15, 15], START: Pose[] = [[122, 84, 22], [214, 152, -24], [208, 78, 58], [132, 170, -52]];
const TEIL: Record<string, Chap[]> = {
  mitose: [
    { at: 0, s: .1, n: 'Vor der Verdopplung', t: 'Diese Zelle hat 4 Chromosomen: zwei Paare, Blau von der Mutter, Orange vom Vater. Jedes besteht aus **einem** Chromatid.' },
    { at: .17, s: .34, n: 'S-Phase: Die DNA verdoppelt sich', t: 'Aus 4 Chromatiden werden 8. Chromosomen sind es weiterhin **4**, denn je zwei Chromatiden hängen an **einem** Zentromer. Zähle Zentromere!', trap: true },
    { at: .38, s: .52, n: 'Metaphase: Aufreihen', t: 'Alle Chromosomen stehen **einzeln** in der Mitte. Von beiden Seiten setzen Spindelfasern an.' },
    { at: .56, s: .71, n: 'Anaphase: Schwestern trennen sich', t: 'Die Zentromere teilen sich. Jedes Chromatid zählt ab jetzt als eigenes Chromosom, deshalb sind es für kurze Zeit **8**.', trap: true },
    { at: .76, s: .97, n: 'Zwei gleiche Tochterzellen', t: 'Jede Zelle hat wieder 4 Chromosomen mit je einem Chromatid. Beide sind genetisch gleich.' }],
  meiose: [
    { at: 0, s: .155, n: 'Verdopplung', t: 'Auch hier verdoppelt sich zuerst die DNA: 4 Chromosomen, danach 8 Chromatiden. Das passiert nur **einmal**, obwohl zwei Teilungen folgen.' },
    { at: .18, s: .35, n: 'Paare finden sich', t: 'Jetzt der Unterschied zur Mitose: Mütterliches und väterliches Chromosom legen sich nebeneinander und tauschen Stücke aus (**Crossing-over**).' },
    { at: .36, s: .48, n: '1. Teilung: Paare trennen sich', t: 'Es trennen sich **Chromosomen**, nicht Chromatiden. Wer nach links kommt, ist Zufall.' },
    { at: .54, s: .61, n: 'Halbiert, aber noch verdoppelt', t: 'Jede Zelle hat nur noch **2** Chromosomen, aber **4** Chromatiden. Die Halbierung ist damit schon nach der ersten Teilung geschehen.', trap: true },
    { at: .7, s: .8, n: '2. Teilung: Schwestern trennen sich', t: 'Jetzt läuft es wie in der Mitose: Zentromere teilen sich, einzelne Chromatiden wandern auseinander.' },
    { at: .88, s: .98, n: 'Vier verschiedene Keimzellen', t: 'Je 2 Chromosomen mit einem Chromatid. Keine Zelle gleicht der anderen. Beim Menschen: 23 statt 46.' }],
};
type Cell = [number, number, number, number];
function Cells({ u, v }: { u: number; v: string }) {
  const M = v === 'mitose', rep = M ? seg(u, .19, .32) : seg(u, .03, .14), sepd = M ? u > .6 : u > .775;
  const sister = (c: number, s: number): Pose => {
    if (M) { const y = [50, 156, 209, 103][c], lay: Pose[] = [[-22, -34, 18], [22, 32, -16], [-24, 40, -38], [24, -40, 40]], e = lay[c], sx = s ? 252 : 88; return track(u, START[c], [[.38, .5, [170, y, 0]], [.58, .7, [sx, y, 0, s ? -13 : 13]], [.76, .92, [sx + e[0], 125 + e[1], e[2]]]]); }
    const mat = c % 2 === 0, A = c < 2, left = c === 0 || c === 3, y = A ? 82 : 172, cx = left ? 88 : 252, y2 = s ? 185 : 65;
    return track(u, START[c], [[.18, .26, [170 + (left ? -12 : 12), y, 0]], [.37, .43, [170 + (left ? -24 : 24), y, 0]], [.45, .53, [cx, y, 0, left ? 12 : -12]], [.62, .7, [cx + (A ? -24 : 30), 125, 90]], [.76, .86, [cx + (A ? -24 : 30), y2, 90, s ? -10 : 10]], [.88, .95, [cx + (A ? -23 : 27), y2, (mat ? 62 : 116)]]]);
  };
  const cells: Cell[] = M ? (() => { const e = seg(u, .57, .69), k = seg(u, .74, .88), cx = mix(46 * e, 82, k), rx = mix(118, 76, k), ry = mix(112, 100, k); return [[170 - cx, 125, rx, ry], [170 + cx, 125, rx, ry]]; })()
    : (() => { const k = seg(u, .5, .58), q = seg(u, .84, .94); return ([[88, 1], [88, -1], [252, 1], [252, -1]] as const).map(([x, d]) => [mix(170, x, k), 125 + d * 60 * q, mix(118, 76, k), mix(mix(112, 100, k), 54, q)] as Cell); })();
  const half = rep > .5, chr = M ? u > .84 ? 4 : u > .62 ? 8 : 4 : u > .92 ? 2 : u > .8 ? 4 : u > .56 ? 2 : 4, chd = M ? u > .84 ? 4 : half ? 8 : 4 : u > .92 ? 2 : u > .56 ? 4 : half ? 8 : 4;
  const swap = M ? 0 : seg(u, .27, .34), sp1 = M ? seg(u, .42, .5) * (1 - seg(u, .68, .74)) : seg(u, .38, .43) * (1 - seg(u, .52, .56)), sp2 = M ? 0 : seg(u, .66, .7) * (1 - seg(u, .84, .88));
  const P = [0, 1, 2, 3].map(c => [0, 1].map(s => sister(c, s))), off = (rep * 5.5) * (1 - (M ? seg(u, .58, .62) : seg(u, .76, .79)));
  const one = (c: number, s: number) => {
    const [x, y, r, b = 0] = P[c][s], h = HALF[c], a = r * Math.PI / 180, o = s ? off : -off, X = x + Math.cos(a) * o, Y = y + Math.sin(a) * o, col = c % 2 ? 'var(--c2)' : 'var(--c1)', other = c % 2 ? 'var(--c1)' : 'var(--c2)', inner = c < 2 && (c === 0 ? s === 1 : s === 0), g = s ? rep : 1;
    // Beim Auseinanderziehen gehen die Zentromere voran, die Arme hängen nach
    const lead = `M${b} ${-h}Q${-b * .9} 0 ${b} ${h}`;
    return g > .02 && <g key={`${c}${s}`} transform={`translate(${X.toFixed(2)} ${Y.toFixed(2)}) rotate(${r.toFixed(1)}) scale(1 ${g.toFixed(3)})`}><path d={lead} class="cr" stroke={col} />{inner && swap > 0 && <path d={`M${b * .8} ${h * .42}Q${b * .9} ${h * .7} ${b} ${h}`} class="cr" stroke={other} opacity={swap} />}</g>;
  };
  const cen = (c: number, s: number) => { const [x, y, r] = P[c][s], a = r * Math.PI / 180, d = sepd ? (s ? off : -off) : 0; return <circle key={`z${c}${s}`} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={sepd || rep < .1 ? 4 : 5.5} class="cen" />; };
  const n = M ? u > .84 ? 2 : 1 : u > .92 ? 4 : u > .56 ? 2 : 1;
  return <div><svg class="f-cells" viewBox="0 0 340 250" role="img" aria-label={`${n === 1 ? 'Eine Zelle' : `${n} Zellen`} mit je ${chr} Chromosomen und ${chd} Chromatiden`}>
    {cells.map((c, i) => <ellipse key={i} cx={c[0]} cy={c[1]} rx={c[2]} ry={c[3]} class="mem" />)}{cells.map((c, i) => <ellipse key={i} cx={c[0]} cy={c[1]} rx={c[2] - 2.5} ry={c[3] - 2.5} class="cyt" />)}
    {sp1 > 0 && <g class="spi" opacity={sp1}>{[0, 1, 2, 3].flatMap(c => [0, 1].filter(s => M || (s === 0) === (c === 0 || c === 3)).map(s => <path key={`${c}${s}`} d={`M${s ? 306 : 34} 125L${P[c][s][0].toFixed(1)} ${P[c][s][1].toFixed(1)}`} />))}<circle cx="34" cy="125" r="3.5" /><circle cx="306" cy="125" r="3.5" /></g>}
    {sp2 > 0 && <g class="spi" opacity={sp2}>{[0, 1, 2, 3].flatMap(c => [0, 1].map(s => <path key={`${c}${s}`} d={`M${P[c][s][0] > 170 ? 256 : 92} ${s ? 218 : 32}L${P[c][s][0].toFixed(1)} ${P[c][s][1].toFixed(1)}`} />))}</g>}
    {[0, 1, 2, 3].map(c => [0, 1].map(s => one(c, s)))}{[0, 1, 2, 3].map(c => (sepd ? [0, 1] : [0]).map(s => cen(c, s)))}
    {swap > 0 && swap < 1 && <circle cx="170" cy="96" r="15" class="xo" />}</svg>
    <dl class="f-out"><div><dt>Chromosomen je Zelle</dt><dd>{chr}<small>Mensch: {chr === 2 ? 23 : chr / 4 * 46}</small></dd></div><div><dt>Chromatiden je Zelle</dt><dd>{chd}<small>Mensch: {chd === 2 ? 23 : chd / 4 * 46}</small></dd></div></dl></div>;
}

/* ═════════ 3 · Wer bewegt sich beim Aktionspotenzial? ═════════ */
const V = (t: number) => t < 1 ? -70 : t < 1.4 ? -70 + (t - 1) / .4 * 15 : t < 1.9 ? -55 + ease((t - 1.4) / .5) * 85 : t < 2.9 ? 30 - ease((t - 1.9) / 1) * 108 : t < 4.4 ? -78 + ease((t - 2.9) / 1.5) * 8 : -70;
/** Zeitlupe: Jedes Kapitel bekommt gleich viel Film, obwohl die Spitze nur Bruchteile einer Millisekunde dauert. */
const MS = [0, 1, 1.4, 1.9, 2.15, 2.65, 3.1, 4.4, 5], AT = [0, .12, .24, .38, .5, .64, .78, .9, 1];
const ms = (u: number) => { let i = 0; while (i < AT.length - 2 && u > AT[i + 1]) i++; return mix(MS[i], MS[i + 1], clamp((u - AT[i]) / (AT[i + 1] - AT[i]))); };
const AKT: Chap[] = [
  { at: 0, s: .06, n: 'Ruhe', t: 'Offen sind fast nur K⁺-Hintergrundkanäle. Etwas K⁺ sickert hinaus, deshalb ist es innen negativ: etwa −70 mV.' },
  { at: .12, s: .2, n: 'Ein Reiz', t: 'Der Reiz verschiebt die Spannung. Erst ab der Schwelle von etwa −55 mV öffnen die Na⁺-Kanäle wie eine Lawine. Darunter passiert nichts.' },
  { at: .24, s: .33, n: 'Aufstrich', t: 'Na⁺ strömt **ein**. Innen wird es positiver, das öffnet noch mehr Na⁺-Kanäle.' },
  { at: .38, s: .46, n: 'Die Spitze', t: 'Bei etwa +30 mV verstopft ein beweglicher Teil die Na⁺-Kanäle: Sie sind **inaktiviert**. Gleichzeitig gehen die K⁺-Kanäle auf.' },
  { at: .5, s: .57, n: 'Repolarisation: Wer war’s?', t: 'K⁺ strömt **aus** und macht das Innere wieder negativ. Die Pumpe war es nicht: Sie arbeitet dafür viel zu langsam.', trap: true },
  { at: .64, s: .7, n: 'Inaktiviert ist nicht geschlossen', t: 'Ein **geschlossener** Na⁺-Kanal lässt sich öffnen, ein **inaktivierter** nicht. Darum ist die Stelle kurz unerregbar und das Signal läuft nur vorwärts.', trap: true },
  { at: .78, s: .84, n: 'Unterschwingen', t: 'Die Na⁺-Kanäle sind wieder geschlossen und bereit. Die K⁺-Kanäle schließen träge, deshalb ist es innen kurz negativer als in Ruhe.' },
  { at: .9, s: .96, n: 'Und die Pumpe?', t: 'Pro Signal wandern nur sehr wenige Ionen. Die Pumpe gleicht das langsam und ständig aus: 3 Na⁺ hinaus, 2 K⁺ hinein.' }];
function Nerve({ u }: { u: number }) {
  const [ref, W] = useWidth(320), t = ms(u), v = V(t), L = 40, R = 10, A = 116, X = (q: number) => L + q / 5 * (W - L - R), Y = (q: number) => 22 + (40 - q) / 125 * (A - 8), top = A + 66, k = W / 340;
  const gNa = t < 1.4 ? seg(t, 1.2, 1.4) * .4 : t < 1.9 ? .4 + .6 * seg(t, 1.4, 1.6) : 1 - seg(t, 1.88, 2), na = t < 1.25 ? 'zu' : t < 1.92 ? 'offen' : t < 3.05 ? 'inaktiviert' : 'zu', gK = seg(t, 1.8, 2.2) * (1 - seg(t, 2.7, 4.3)), kv = gK > .12 ? 'offen' : 'zu';
  const m0 = top, m1 = top + 34, bot = top + 126, H = bot + 6, cx = [.17, .44, .67, .88].map(q => q * W), pts = Array.from({ length: 101 }, (_, i) => i / 20).map((q, i) => `${i ? 'L' : 'M'}${X(q).toFixed(1)} ${Y(V(q)).toFixed(1)}`).join('');
  const Ion = ({ x, y, k: K, o = 1 }: { x: number; y: number; k?: boolean; o?: number }) => <g opacity={o} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}><circle r="8.5" class={K ? 'ik' : 'in'} /><path d="M-3.5 0h7M0-3.5v7" class="pl" /></g>;
  /** Strom durch einen Kanal: Teilchen wandern gleichmäßig hintereinander, dir 1 = hinein */
  const flow = (x: number, g: number, n: number, dir: 1 | -1, K: boolean, speed: number) => g > .03 && Array.from({ length: n }, (_, i) => { const q = (u * speed + i / n) % 1, y = dir > 0 ? mix(m0 - 34, m1 + 32, q) : mix(m1 + 32, m0 - 34, q); return <Ion key={i} x={x + Math.sin(q * 6 + i) * (q < .28 || q > .72 ? 5 : 0)} y={y} k={K} o={g * Math.min(1, q * 6, (1 - q) * 6)} />; });
  const Gate = ({ x, s, c }: { x: number; s: string; c: string }) => <g><path class={`ch ${c}`} d={`M${x - 11} ${m0 - 7}v${m1 - m0 + 14}M${x + 11} ${m0 - 7}v${m1 - m0 + 14}`} />{s === 'zu' && <path class={`ch ${c} gate`} d={`M${x - 8} ${m1 - 3}h16`} />}{s === 'inaktiviert' && <><path class={`ch ${c} str`} d={`M${x + 12} ${m1 + 8}q12 14-4 10`} /><circle cx={x} cy={m1 + 5} r="9" class={`plug ${c}`} /></>}</g>;
  const pq = (u * 7) % 1, cap = Math.max(11.5, 12.5 * Math.min(1, k));
  return <div ref={ref} class="plot"><svg width={W} height={H} role="img" aria-label={`${fmt(Math.round(v))} Millivolt nach ${fmt(t, 1)} Millisekunden. Na⁺-Kanäle ${na}, K⁺-Kanäle ${kv}.`}>
    <text class="f-l" x="0" y="12">Spannung innen (mV)</text><text class="tk" x={W - R} y={A + 34} text-anchor="end">Zeit (ms)</text>
    {[30, 0, -55, -70].map(q => <g key={q}><line class={`gridl ${q === -55 ? 'th' : ''}`} x1={L} x2={W - R} y1={Y(q)} y2={Y(q)} /><text class="tk" x={L - 7} y={Y(q) + (q === -55 ? 1 : q === -70 ? 8 : 4)} text-anchor="end">{fmt(q)}</text></g>)}{[0, 1, 2, 3, 4].map(q => <text key={q} class="tk" x={X(q)} y={A + 34} text-anchor="middle">{q}</text>)}
    <path d={pts} class="f-c b dim" /><path d={Array.from({ length: 81 }, (_, i) => i / 80 * t).map((q, i) => `${i ? 'L' : 'M'}${X(q).toFixed(1)} ${Y(V(q)).toFixed(1)}`).join('')} class="f-c b" /><circle cx={X(t)} cy={Y(v)} r="7" class="f-p b" />
    <rect x="0" y={top - 44} width={W} height="44" class="aus" /><rect x="0" y={m1} width={W} height={bot - m1} class="inn" style={{ opacity: .45 + clamp((v + 78) / 108) * .55 }} /><rect x="0" y={m0} width={W} height={m1 - m0} class="lip" /><path d={`M0 ${m0 + 1}H${W}M0 ${m1 - 1}H${W}`} class="hd" />
    {cx.map((x, i) => <rect key={i} x={x - 12} y={m0 - 1} width="24" height={m1 - m0 + 2} class="hole" />)}
    <Gate x={cx[0]} s={na} c="n" /><Gate x={cx[1]} s={kv} c="k" /><Gate x={cx[2]} s="offen" c="k" />
    {flow(cx[0], gNa, 5, 1, false, 34)}{flow(cx[1], gK, 5, -1, true, 26)}{flow(cx[2], .85, 1, -1, true, 9)}
    {pq < .5 ? [[-8, 5], [8, 5], [0, -7]].map(([a, b], i) => <Ion key={i} x={cx[3] + a} y={mix(m1 + 26, m0 - 22, pq * 2) + b} o={Math.min(1, pq * 8, (.5 - pq) * 8)} />) : [-8, 8].map(a => <Ion key={a} x={cx[3] + a} y={mix(m0 - 22, m1 + 26, pq * 2 - 1)} k o={Math.min(1, (pq - .5) * 8, (1 - pq) * 8)} />)}
    <rect x={cx[3] - 20} y={m0 - 7} width="40" height={m1 - m0 + 14} rx="12" class="pump" /><text x={cx[3]} y={(m0 + m1) / 2 + 4.5} text-anchor="middle" class="pt3">ATP</text>
    <g style={{ fontSize: `${cap}px` }} class="nlab"><text x="4" y={top - 30}>außen</text><text x="4" y={bot - 7}>innen</text>{[['Na⁺-Kanal', na], ['K⁺-Kanal', kv], ['K⁺-Leck', 'offen'], ['Pumpe', 'langsam']].map(([a, b], i) => <text key={a} x={i === 3 ? Math.min(cx[3], W - 24) : cx[i]} y={m1 + 56} text-anchor="middle"><tspan x={i === 3 ? Math.min(cx[3], W - 24) : i === 0 ? Math.max(cx[0], 34) : cx[i]}>{a}</tspan><tspan x={i === 3 ? Math.min(cx[3], W - 24) : i === 0 ? Math.max(cx[0], 34) : cx[i]} dy="1.15em" class={b === 'inaktiviert' ? 'warnt' : 'st'}>{b}</tspan></text>)}</g></svg>
    <ul class="f-key"><li><i class="in" />Na⁺</li><li><i class="ik" />K⁺</li><li class="r">{fmt(t, 1)} ms, {fmt(Math.round(v))} mV</li></ul></div>;
}

const DEF: Record<FilmId, Def> = {
  steigung: { secs: 30, tabs: [['fall', 'Ausbruch'], ['weg', 'Fahrt'], ['enz', 'Enzym']], chaps: v => STEIG[v], stage: Slope },
  teilung: { secs: 34, tabs: [['mitose', 'Mitose'], ['meiose', 'Meiose']], chaps: v => TEIL[v], stage: Cells },
  aktion: { secs: 44, chaps: () => AKT, stage: Nerve },
  ...DEF_2, ...DEF_3, ...DEF_4,
};
export const filmSecs = (id: FilmId) => DEF[id].secs;
export const filmChaps = (id: FilmId) => (DEF[id].tabs ?? [['', '']]).map(([v]) => DEF[id].chaps(v));
/** Standbild aus dem Film, verkleinert: dieselbe Zeichnung wie im Film, nur unbewegt */
export function Standbild({ id, k = 2 }: { id: FilmId; k?: number }) {
  const D = DEF[id], v = D.tabs?.[0][0] ?? '', C = D.chaps(v), [ref, W] = useWidth(170), Stage = D.stage as (p: { u: number; v: string }) => preact.JSX.Element;
  return <div class="fbild" ref={ref} aria-hidden="true"><div style={{ width: '340px', scale: `${W / 340}` }}><Stage u={C[Math.min(k, C.length - 1)].s} v={v} /></div></div>;
}
/** Erklärfilm: gezeichnet statt gefilmt. Der Regler schiebt die Zeit, die Grafik folgt in beide Richtungen. */
export function Film({ id, onEnd }: { id: FilmId; onEnd?: () => void }) {
  const D = DEF[id], [v, sv] = useState(D.tabs?.[0][0] ?? ''), [u, set] = useState(() => (reduced() ? D.chaps(D.tabs?.[0][0] ?? '')[0].s : 0)), [run, go] = useState(false), C = D.chaps(v), at = C.reduce((k, c, i) => (u >= c.at - 1e-6 ? i : k), 0), c = C[at], less = reduced(), end = useRef(onEnd), seen = useRef(false), glide = useRef(0); end.current = onEnd;
  /** Stoppt Abspielen und Gleiten, sobald jemand selbst eingreift */
  const free = () => { go(false); cancelAnimationFrame(glide.current); };
  useEffect(() => () => cancelAnimationFrame(glide.current), []);
  useEffect(() => { if (!run) return; let last = performance.now(), id = 0; const f = (n: number) => { const d = Math.min(.1, (n - last) / 1000); last = n; set(x => { const y = Math.min(1, x + d / D.secs); if (y >= 1) go(false); return y; }); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, [run]);
  useEffect(() => { if (u >= C[C.length - 1].s - .005 && !seen.current) { seen.current = true; end.current?.(); } }, [u]);
  const jump = (i: number) => { play('tap'); free(); const to = C[Math.max(0, Math.min(C.length - 1, i))].s; if (less) { set(to); return; } const from = u, t0 = performance.now(), dur = 500 + Math.abs(to - from) * 5000; const f = (n: number) => { const k = clamp((n - t0) / dur); set(from + (to - from) * ease(k)); if (k < 1) glide.current = requestAnimationFrame(f); }; glide.current = requestAnimationFrame(f); }, Stage = D.stage as (p: { u: number; v: string }) => preact.JSX.Element;
  return <div class="film">
    {D.tabs && <Seg label="Beispiel" opts={D.tabs} v={v} set={x => { free(); sv(x); set(less ? D.chaps(x)[0].s : 0); }} />}
    <div class="film-s"><Stage key={v} u={u} v={v} /></div>
    <div class="film-c"><label class="slider"><span class="sr">Zeit im Film</span><input type="range" min={0} max={1000} value={Math.round(u * 1000)} aria-valuetext={`Kapitel ${at + 1} von ${C.length}: ${c.n}`} style={{ '--p': `${u * 100}%` } as Record<string, string>} onInput={e => { free(); set(+e.currentTarget.value / 1000); }} /></label>
      <div class="film-b"><button type="button" class="round" aria-label="Kapitel zurück" disabled={!at && u <= c.s + .02} onClick={() => jump(u > c.s + .02 ? at : at - 1)}><Icon n="left" s={22} /></button>{less ? <span class="film-n">{at + 1} / {C.length}</span> : <button type="button" class="round big" aria-label={run ? 'Anhalten' : u >= 1 ? 'Von vorn abspielen' : 'Abspielen'} onClick={() => { play('tap'); cancelAnimationFrame(glide.current); if (run) go(false); else { if (u >= 1) set(0); go(true); } }}><Icon n={run ? 'pause' : 'play'} s={26} fill={!run} /></button>}<button type="button" class="round" aria-label="Kapitel weiter" disabled={at === C.length - 1 && u >= c.s - .02} onClick={() => jump(u < c.s - .02 ? at : at + 1)}><Icon n="right" s={22} /></button></div></div>
    <div class="film-t" aria-live={run ? 'off' : 'polite'} onClick={free}>{C.map((x, i) => <div key={`${v}${i}`} class={`${i === at ? 'on' : ''} ${x.trap ? 'tr' : ''}`} aria-hidden={i !== at}><b class="fh">{x.n}</b>{x.trap && <b class="fl">Häufiger Fehler</b>}<p><FachZeile t={x.t} titel={x.n} an={i === at} /></p></div>)}</div>
  </div>;
}
