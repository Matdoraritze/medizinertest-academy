import type { FilmId } from '../core/films';
import { antikoerper, blutzucker, zuckerAt, fluss, KONTAKT, kopf, muskelAt, protonen, radiusAt, SARKO, sarkomer, tagAt, zuckerEnde } from '../core/filmphysik2';
import { clamp, mix, ramp, seg } from '../lib/ease';
import { fmt } from '../lib/format';
import type { Chap, Def } from './film';
import { curve, Out, Pille, useBuehne } from './film-3';

const reihe = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Immer dieselbe Streuung, damit der Film vor- und rückwärts gleich aussieht */
const zuf = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
/** Gleichmäßig verstreut, ohne Klumpen */
const verteilt = (i: number, k = 0) => (.31 + k * .47 + i * (k ? .5698403 : .7548777)) % 1;
/** Zehn mal zehn Plätze in gemischter Reihenfolge */
const PLATZ = reihe(100).sort((a, b) => zuf(a + 3) - zuf(b + 3));

/* ═════════ Wie ein Muskel sich zusammenzieht ═════════ */
const MUS_C: Chap[] = [
  { at: 0, s: .1, n: 'Ein Muskel in Ruhe', t: 'Zwischen zwei **Z-Scheiben** liegen dünne Aktinfäden und dicke Myosinfäden. Noch deckt ein Schutzfaden die Bindestellen am Aktin zu.' },
  { at: .16, s: .33, n: 'Calcium macht den Weg frei', t: 'Ein Nervensignal lässt **Ca²⁺** aus dem Speicher der Muskelzelle strömen. Es zieht den Schutzfaden zur Seite, die Bindestellen liegen offen.' },
  { at: .37, s: .54, n: 'Greifen und kippen', t: 'Der Myosinkopf bindet und **kippt**. Dabei zieht er das Aktin um rund 10 Nanometer zur Mitte. ADP und Phosphat fallen ab.' },
  { at: .57, s: .68, n: 'ATP löst den Griff', t: 'Neues ATP zieht nicht, es **löst** den Kopf vom Aktin. Seine Spaltung spannt ihn für den nächsten Schlag. Fehlt ATP, bleiben alle Köpfe hängen: Das ist die Totenstarre.', trap: true },
  { at: .79, s: .985, n: 'Kein Faden wird kürzer', t: 'Nach vielen Schlägen stehen die Z-Scheiben näher zusammen. Aktin und Myosin sind so **lang wie vorher**, sie überlappen nur weiter. Darum bleibt die A-Bande gleich, I-Bande und H-Zone schrumpfen.', trap: true }];
function MuskelF({ u }: { u: number }) {
  const [ref, W] = useBuehne(), H = 268, z = muskelAt(u), K = kopf(z), k = K.huebe / SARKO.huebe, q = sarkomer(k), s = (W - 66) / SARKO.ruhe, m = W / 2, hz = q.L / 2 * s, a = SARKO.aktin * s, my = SARKO.myosin / 2 * s, ca = seg(u, .16, .24), frei = seg(u, .24, .32), Yz = 26, Yu = 108, reihen = [38, 67, 96], dick = [52.5, 81.5];
  const lage = K.kippt * 2 - 1, P = 25, zug = K.huebe * P % P, cy = 246, cx = m, arm = 33, w = lage * .4, tief = (1 - K.bindet) * 7, tx = cx + arm * Math.sin(w), ty = cy - arm * Math.cos(w) + tief - 6;
  return <div ref={ref} class="plot f3"><svg width={W} height={H} role="img" aria-label={`Sarkomer ${fmt(q.L, 1)} Mikrometer lang, Myosinkopf ${K.bindet > .5 ? 'gebunden' : 'gelöst'}`}>
    {[-1, 1].map(d => <g key={d}><path d={`M${m + d * hz} ${Yz}${reihe(8).map(i => `l${i % 2 ? -4 : 4} ${(Yu - Yz) / 8}`).join('')}`} class="f4-z" />{reihen.map(y => <g key={y}><path d={`M${m + d * hz} ${y}H${m + d * (hz - a)}`} class="f4-ak" /><path d={`M${m + d * hz} ${y}h${d * a}`} class="f4-ak blass" /></g>)}{dick.map(y => <path key={y} d={`M${m + d * (hz + (q.L / 2 - SARKO.myosin / 2) * s)} ${y}h${d * my * 2}`} class="f4-my blass" />)}</g>)}
    {dick.map((y, r) => <g key={y}><path d={`M${m - my} ${y}H${m + my}`} class="f4-my" />{reihe(12).map(i => { const d = i < 6 ? -1 : 1, x = m + d * (my * .2 + (i % 6) * my * .145), n = d * lage * 3.6, o = i % 2 ? -1 : 1; return <path key={i} d={`M${x} ${y + o * 3}l${-n} ${o * 8}`} class={`f4-hs ${r}`} />; })}</g>)}
    {ca > 0 && reihe(14).map(i => { const r = reihen[i % 3], x = 18 + verteilt(i) * (W - 36), f = clamp(ca * 1.5 - zuf(i + 40) * .5); return <circle key={i} cx={x} cy={mix(-6, r - 6, f)} r="3.6" class="f4-ca" opacity={clamp(f * 3)} />; })}
    <text class="tk" x={m - hz} y="17" text-anchor="middle">Z</text><text class="tk" x={m + hz} y="17" text-anchor="middle">Z</text>{q.H * s > 24 && <text class="tk" x={m} y="17" text-anchor="middle" opacity={clamp((q.H * s - 24) / 10)}>H-Zone</text>}
    <path d={`M${m - my} 121v6H${m + my}v-6`} class="f4-kl" /><text class="f-l" x={m} y="142" text-anchor="middle">A-Bande</text>{q.I * s / 2 > 16 && [-1, 1].map(d => <g key={d}><path d={`M${m + d * (my + 3)} 121v6H${m + d * hz}v-6`} class="f4-kl" /><text class="tk" x={m + d * (my + 3 + hz) / 2} y="142" text-anchor="middle">I</text></g>)}
    <clipPath id="f4mk"><rect x="1" y="152" width={W - 2} height={H - 154} rx="16" /></clipPath><rect x="1" y="152" width={W - 2} height={H - 154} rx="16" class="f4-zo" /><g clip-path="url(#f4mk)">
      <g transform={`translate(${zug} 0)`}>{reihe(Math.ceil(W / P) + 4).map(i => { const x = cx - P * .4 + (i - Math.ceil(W / P / 2) - 2) * P; return <g key={i}><circle cx={x} cy="183" r="12" class="f4-pe" /><circle cx={x} cy="190" r="4" class="f4-bs" opacity={.25 + .75 * frei} /></g>; })}<path d={`M${-3 * P} ${191 - 14 * frei}${reihe(Math.ceil(W / P) + 6).map(() => `q${P / 4} -5 ${P / 2} 0t${P / 2} 0`).join('')}`} class="f4-tm" />{ca > .8 && reihe(3).map(i => <circle key={i} cx={cx + (i - 1) * P * 4 - P * .9} cy={mix(150, 171, seg(ca, .8, 1))} r="5" class="f4-ca" />)}</g>
      <path d={`M-4 ${cy + 8}H${W + 4}`} class="f4-mg" />{[-1, 1].map(d => { const g = kopf(z + .5 + d * .2), n = (g.kippt * 2 - 1) * .4, X = cx + d * P * 4.4, an = z > .02 ? 1 : 0, T = (1 - g.bindet * an) * 7; return <g key={d} opacity=".34"><path d={`M${X} ${cy + 4}L${X + arm * Math.sin(n)} ${cy - arm * Math.cos(n) + T}`} class="f4-ar" /><ellipse cx={X + arm * Math.sin(n)} cy={cy - arm * Math.cos(n) + T - 6} rx="12" ry="9" class="f4-ko" /></g>; })}
      <path d={`M${cx} ${cy + 4}L${tx} ${ty + 6}`} class="f4-ar" /><ellipse cx={tx} cy={ty} rx="14" ry="10.5" class="f4-ko" transform={`rotate(${w * 40} ${tx} ${ty})`} /><Pille x={tx - 46} y={ty + 14} t="ATP" c="g" o={K.atp} /><Pille x={tx + 52 + (1 - K.adp) * 30} y={ty + 14 + (1 - K.adp) * 16} t="ADP + P" c="" o={K.adp} /></g>
    <text class="f-l" x="12" y="170">Aktin</text><text class="f-l" x="12" y="240">Myosin</text></svg>
    <Out a={['Von Z zu Z', `${fmt(q.L, 1)} µm`, `I-Bande ${fmt(q.I, 1)} µm`]} b={['Myosinfaden', `${fmt(SARKO.myosin, 1)} µm`, 'bleibt gleich lang']} /></div>;
}

/* ═════════ Wie der Körper den Blutzucker hält ═════════ */
const ZUC_C: Record<string, Chap[]> = {
  gesund: [
    { at: 0, s: .06, n: 'Vor dem Frühstück', t: 'Rund 90 mg/dl. Die Leber gibt genau so viel Zucker ins Blut ab, wie Gehirn und Körper verbrauchen.' },
    { at: .1, s: .26, n: 'Der Zucker steigt', t: 'Aus dem Darm strömt Glucose ins Blut. Die Bauchspeicheldrüse merkt das und schüttet **Insulin** aus.' },
    { at: .32, s: .44, n: 'Insulin öffnet die Türen', t: 'Muskel- und Fettzellen holen Träger an ihre Hülle und nehmen Zucker auf. Die Leber hängt ihn zu langen Ketten zusammen: **Glykogen**.' },
    { at: .52, s: .64, n: 'Zurück in der Mitte', t: 'Weniger Zucker, weniger Insulin: Die Regelung bremst sich selbst. Das nennt man **negative Rückkopplung**.' },
    { at: .72, s: .96, n: 'Glucagon ist nicht Glykogen', t: 'Stunden später sendet die Bauchspeicheldrüse **Glucagon**. Dieses Hormon lässt die Leber ihr Glykogen wieder abbauen. Das eine ist der Bote, das andere der Vorrat.', trap: true }],
  typ1: [
    { at: 0, s: .07, n: 'Es fehlt das Insulin', t: 'Beim Typ-1-Diabetes sind die Zellen zerstört, die Insulin bilden. Schon nüchtern ist zu viel Zucker im Blut.' },
    { at: .14, s: .3, n: 'Volles Blut, leere Zellen', t: 'Nach dem Essen steigt der Wert auf fast 300. Die Türen der Muskelzellen bleiben zu: Sie **hungern**, obwohl das Blut voller Zucker ist.', trap: true },
    { at: .4, s: .54, n: 'Zucker im Harn', t: 'Ab etwa 180 mg/dl schafft es die Niere nicht mehr, allen Zucker zurückzuholen. Er nimmt Wasser mit. Deshalb der große **Durst**.' },
    { at: .62, s: .92, n: 'Insulin von außen', t: 'Gespritztes Insulin öffnet die Türen, der Wert fällt. Zu viel davon wäre gefährlich, denn das Gehirn braucht immer Zucker.' }],
};
const sechs = (x: number, y: number, r: number) => `M${reihe(6).map(i => `${(x + r * Math.cos(i * Math.PI / 3)).toFixed(1)} ${(y + r * Math.sin(i * Math.PI / 3)).toFixed(1)}`).join('L')}Z`;
function ZuckerF({ u, v }: { u: number; v: string }) {
  const [ref, breit] = useBuehne(), W = Math.max(306, breit), H = 292, art = v as 'gesund' | 'typ1', T = zuckerEnde(art), t = zuckerAt(art, u), q = blutzucker(art, t), n = Math.round(q.g / 6), oben = v === 'typ1' ? 320 : 155, unten = v === 'typ1' ? 0 : 55, y1 = 196, B = 74, L = 32, X = (h: number) => L + h / T * (W - L - 8), Y = (g: number) => y1 + B * (1 - (g - unten) / (oben - unten)), bx = 64, ax = W - 74, auf = clamp(q.ins * 1.35), zieht = clamp((q.ins - .1) * 1.6), gibt = clamp((q.glu - .2) * 5) * (1 - zieht);
  const fl = t * 260, zelle = Math.min(9, Math.round(reihe(40).reduce((a, i) => a + blutzucker(art, t * i / 40).ins, 0) / 40 * t * 3.4)), kette = Math.round(q.leber * 11);
  return <div ref={ref} class="plot f3"><svg width={breit} height={H * breit / W} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Blutzucker ${Math.round(q.g)} Milligramm pro Deziliter, Insulin ${q.ins > .3 ? 'hoch' : 'niedrig'}, Glucagon ${q.glu > .28 ? 'aktiv' : 'niedrig'}`}>
    <path d={`M0 66H${W}`} class="f4-aw" /><path d={`M0 66H${W}`} class="f4-bl" />
    {reihe(n).map(i => { const x = (verteilt(i) * (W + 20) + fl * (.85 + .3 * zuf(i + 90))) % (W + 20) - 10; return <path key={i} d={sechs(x, 54 + verteilt(i, 1) * 24, 4.2)} class="f4-gl" />; })}
    <path d={`M${bx - 46} 24q14 -17 40 -13q30 -7 52 3q9 6 -2 12q-22 5 -40 3q-30 9 -46 3q-8 -3 -4 -8Z`} class="f4-ps" />{reihe(5).map(i => <circle key={i} cx={bx - 26 + i * 15} cy={19 + (i % 2) * 3} r="4.4" class={i % 2 ? 'f4-al' : `f4-be ${v === 'typ1' ? 'tot' : ''}`} />)}
    {reihe(7).map(i => { const f = (t * 1.9 + i / 7) % 1; return <g key={i}>{v === 'gesund' && q.ins > .1 && <circle cx={bx - 28 + (i % 4) * 14 + f * 26} cy={26 + f * 36} r="3.4" class="f4-in" opacity={clamp(q.ins * 1.6 - i / 9) * Math.sin(Math.PI * clamp(f * 1.1))} />}{q.glu > .2 && <path d={`M${bx + 4 + (i % 3) * 12 + f * 22} ${23 + f * 36}l4 7h-8Z`} class="f4-gc" opacity={clamp(q.glu * 4 - i / 9) * Math.sin(Math.PI * clamp(f * 1.1))} />}</g>; })}
    <text class="f-l" x={bx + 56} y="15">Bauchspeicheldrüse</text>
    {v === 'typ1' && t > 5.4 && t < 7 && <g transform={`translate(${W - 40} ${30 - 14 * (1 - clamp((t - 5.4) * 5))})`} opacity={clamp((7 - t) * 3)}><path d="M0 18V4M-6 4H6V-16H-6ZM0 -16V-24M-5 -24H5" class="f4-sp" /><rect x="-4.500" y={-14 + 12 * clamp((t - 5.5) * 3)} width="9" height={16 - 12 * clamp((t - 5.5) * 3)} class="f4-in" /></g>}
    {q.darm > .06 && <g opacity={clamp(q.darm * 2)}><path d={`M${W - 34} 14v24m-7 -8l7 8l7 -8`} class="f4-pf" /><text class="f-l" x={W - 46} y="33" text-anchor="end">aus dem Darm</text></g>}
    <path d={`M${bx - 50} 118q4 -16 34 -15q44 -4 62 9q12 12 -8 24q-20 14 -44 14q-42 4 -44 -32Z`} class="f4-le" />{reihe(kette).map(i => <g key={i}>{i > 0 && <path d={`M${bx - 34 + ((i - 1) % 6) * 12} ${118 + Math.floor((i - 1) / 6) * 13 + ((i - 1) % 2) * 3}L${bx - 34 + (i % 6) * 12} ${118 + Math.floor(i / 6) * 13 + (i % 2) * 3}`} class="f4-kt" opacity={i % 6 ? 1 : 0} />}<path d={sechs(bx - 34 + (i % 6) * 12, 118 + Math.floor(i / 6) * 13 + (i % 2) * 3, 5)} class="f4-gl" /></g>)}<text class="f-l" x={bx} y="168" text-anchor="middle">Leber</text>
    {zieht > .05 && <path d={`M${bx + 46} 84v20m-6 -7l6 7l6 -7`} class="f4-pf" opacity={zieht} />}{gibt > .05 && <path d={`M${bx + 46} 104v-20m-6 7l6 -7l6 7`} class="f4-pf c" opacity={gibt} />}
    <path d={`M${ax - 58} 108h116q10 0 10 10v22q0 10 -10 10h-116q-10 0 -10 -10v-22q0 -10 10 -10Z`} class="f4-mz" />{reihe(4).map(i => { const x = ax - 42 + i * 28; return <g key={i}><path d={`M${x - 8} 108h16`} class="f4-lo" opacity={auf} /><path d={`M${x - 5.500 * auf - 1} 101v13M${x + 5.500 * auf + 1} 101v13`} class="f4-tr" opacity={.25 + .75 * auf} />{auf > .3 && reihe(2).map(j => { const f = (t * 3.1 + j / 2 + i * .23) % 1; return <path key={j} d={sechs(x, 86 + f * 40, 4)} class="f4-gl" opacity={auf * Math.sin(Math.PI * f)} />; })}</g>; })}{reihe(zelle).map(i => <path key={i} d={sechs(ax - 48 + i * 12, 138 - (i % 2) * 5, 4.2)} class="f4-gl" />)}<text class="f-l" x={ax} y="168" text-anchor="middle">Muskelzelle</text>
    <rect x={L} y={Y(140)} width={W - L - 8} height={Y(70) - Y(140)} class="f4-ok" />{(v === 'typ1' ? [100, 200, 300] : [60, 100, 140]).map(g => <g key={g}><line class="gridl" x1={L} x2={W - 8} y1={Y(g)} y2={Y(g)} /><text class="tk" x={L - 6} y={Y(g) + 4} text-anchor="end">{g}</text></g>)}{v === 'typ1' && <g><path class="lk-g" d={`M${L} ${Y(180)}H${W - 8}`} style={{ '--mk': 'var(--bad)' }} /><text class="tk" x={W - 10} y={Y(180) - 5} text-anchor="end">Nierenschwelle</text></g>}
    <path d={curve(h => blutzucker(art, h).g, 0, T, X, Y, 120)} class="f-c a dim" /><path d={curve(h => blutzucker(art, h).g, 0, Math.max(.01, t), X, Y, 120)} class="f-c a" /><circle cx={X(t)} cy={Y(q.g)} r="6.5" class="f-p a" />{reihe(Math.floor(T / 2) + 1).map(i => <text key={i} class="tk" x={X(i * 2)} y={H - 6} text-anchor={!i ? 'start' : i * 2 > T - .5 ? 'end' : 'middle'}>{i ? `${i * 2} h` : '0'}</text>)}</svg>
    <Out a={['Blutzucker', `${Math.round(q.g)} mg/dl`, q.harn > .02 ? 'Zucker im Harn' : q.g > 145 ? 'zu hoch' : 'im Zielbereich']} b={['Bote im Blut', q.ins > .3 ? 'Insulin' : q.glu > .28 ? 'Glucagon' : 'beide leise', q.ins > .3 ? 'Speicher füllen' : q.glu > .28 ? (v === 'typ1' ? 'Leber legt nach' : 'Vorrat abbauen') : undefined]} /></div>;
}

/* ═════════ Warum ein enges Gefäß so viel ausmacht ═════════ */
const GEF_C: Chap[] = [
  { at: 0, s: .1, n: 'In der Mitte schnell, am Rand fast still', t: 'Blut klebt an der Wand. Jede Schicht gleitet an der nächsten vorbei, am schnellsten ist die **Mitte**. Je weiter der Weg zur Wand, desto mehr Tempo.' },
  { at: .19, s: .36, n: 'Etwas enger, halb so viel', t: 'Der Radius sinkt nur auf 84 %. Trotzdem kommt bei gleichem Druck bloß noch die **Hälfte** an.' },
  { at: .45, s: .65, n: 'Halber Radius: ein Sechzehntel', t: 'Nicht die Hälfte und nicht ein Viertel. Die Fläche schrumpft auf ein Viertel, und das Blut fließt im Schnitt auch nur ein Viertel so schnell: ¼ · ¼ = **¹⁄₁₆**.', trap: true },
  { at: .78, s: .96, n: 'Der Körper nutzt das aus', t: 'Kleine Arterien müssen nur 19 % weiter werden, schon fließt **doppelt** so viel. So lenkt der Körper Blut dorthin, wo er es braucht.' }];
const tropfen = (x: number, y: number, r: number) => `M${x} ${y}C${x + r * .45} ${y + r * .75} ${x + r} ${y + r * 1.05} ${x + r} ${y + r * 1.62}A${r} ${r} 0 0 1 ${x - r} ${y + r * 1.62}C${x - r} ${y + r * 1.05} ${x - r * .45} ${y + r * .75} ${x} ${y}Z`;
/** Zurückgelegter Weg bis u: Das Tempo folgt dem Radius im Quadrat */
const wegBis = (u: number) => { let s = 0; for (let i = 0; i < 48; i++) s += radiusAt(u * (i + .5) / 48) ** 2; return s * u / 48; };
function GefaessF({ u }: { u: number }) {
  const [ref, W] = useBuehne(), H = 262, r = radiusAt(u), f = fluss(r), R0 = 42, R = R0 * r, cy = 72, wand = Math.sqrt(R * R + 1500) - R, s = wegBis(u) * 3400, px = W * .3, l = 66, qx = 62, qy = 200, qr = 33, g = Math.min(25, (W - 150) / 8.3), gx = W - g * 8.24, voll = f * 16;
  return <div ref={ref} class="plot f3"><svg width={W} height={H} role="img" aria-label={`Radius ${Math.round(r * 100)} Prozent, Durchfluss ${fmt(f * 100, f < .1 ? 1 : 0)} Prozent`}>
    <rect x="-4" y={cy - R - wand} width={W + 8} height={2 * (R + wand)} class="f4-wa" /><rect x="-4" y={cy - R} width={W + 8} height={2 * R} class="f4-lu" />{reihe(Math.ceil(W / 34) + 1).map(i => [-1, 1].map(d => <ellipse key={`${i}${d}`} cx={i * 34 - 6} cy={cy + d * (R + wand / 2)} rx="11" ry={Math.max(2, wand / 2 - 4)} class="f4-mu" />))}
    {reihe(34).map(i => { const y = (verteilt(i, 1) * 2 - 1) * .86, x = (verteilt(i) * (W + 40) + s * (1 - y * y) * 1.15 + 6000) % (W + 40) - 20; return <ellipse key={i} cx={x} cy={cy + y * (R - 5)} rx={Math.min(7, R * .3)} ry={Math.min(4.6, R * .2)} class="f4-ey" />; })}
    <path d={`M${px} ${cy - R}${reihe(21).map(i => { const y = i / 10 - 1; return `L${(px + l * r * r * (1 - y * y)).toFixed(1)} ${(cy + y * R).toFixed(1)}`; }).join('')}Z`} class="f4-pr" />{[-.66, -.33, 0, .33, .66].map(y => { const x = px + l * r * r * (1 - y * y); return x - px > 9 ? <path key={y} d={`M${px} ${cy + y * R}H${x}m-5 -4l5 4l-5 4`} class="f4-vp" /> : null; })}<path d={`M${px} ${cy - R}V${cy + R}`} class="f4-vp" />
    <circle cx={qx} cy={qy} r={qr * r + (Math.sqrt(qr * qr * r * r + 520) - qr * r)} class="f4-wa" /><circle cx={qx} cy={qy} r={qr * r} class="f4-lu ganz" /><circle cx={qx} cy={qy} r={qr} class="f4-og" /><path d={`M${qx} ${qy}h${qr * r}`} class="f4-vp" /><text class="f-l" x={qx} y={H - 4} text-anchor="middle">Fläche {Math.round(r * r * 100)} %</text>
    {reihe(voll > 16.4 ? 32 : 16).map(i => { const x = gx + (i % 8) * g * 1.03, y = H - 24 - g * 1.16 - (voll > 16.4 ? 3 - Math.floor(i / 8) : 1 - Math.floor(i / 8)) * g * 1.16 - (voll > 16.4 ? 0 : g * .55), a = clamp(voll - i), id = `f4t${i}`; return <g key={i}><clipPath id={id}><rect x={x} y={y + g * 1.06 * (1 - a)} width={g} height={g * 1.06 * a + .5} /></clipPath>{a < .98 && <path d={tropfen(x + g / 2, y, g * .4)} class="f4-t0" />}<path d={tropfen(x + g / 2, y, g * .4)} class="f4-t1" clip-path={`url(#${id})`} /></g>; })}<text class="f-l" x={W - 4} y={H - 4} text-anchor="end">Das kommt an</text></svg>
    <Out a={['Radius', `${Math.round(r * 100)} %`, `Druck unverändert`]} b={['Durchfluss', `${fmt(f * 100, f < .1 ? 1 : 0)} %`, Math.abs(r - .5) < .02 ? '0,5 · 0,5 · 0,5 · 0,5' : 'Radius hoch vier']} /></div>;
}

/* ═════════ Was eine Impfung im Körper tut ═════════ */
const IMP_C: Record<string, Chap[]> = {
  aktiv: [
    { at: 0, s: .11, n: 'Ein Steckbrief, kein Erreger', t: 'Der Impfstoff bringt ein Stück des Erregers mit oder den Bauplan dafür. Fresszellen tragen es in den **Lymphknoten** und zeigen es dort herum.' },
    { at: .16, s: .27, n: 'Wer passt dazu?', t: 'Jede B-Zelle trägt eine andere Form auf ihrer Hülle. Unter Millionen passt nur eine Handvoll. **T-Helferzellen** geben ihnen das Startsignal.' },
    { at: .31, s: .56, n: 'Aus einer werden viele', t: 'Die passende Zelle teilt sich wieder und wieder. Die meisten Nachkommen geben **Antikörper** ab. Das dauert ein bis zwei Wochen.' },
    { at: .62, s: .72, n: 'Weniger Antikörper heißt nicht schutzlos', t: 'Nach Wochen sinkt der Wert im Blut wieder. Die **Gedächtniszellen** bleiben, oft jahrelang. Sie sind der eigentliche Gewinn.', trap: true },
    { at: .77, s: .97, n: 'Jetzt kommt der echte Erreger', t: 'Statt Wochen dauert es nur Tage, und es entstehen bis zu hundertmal so viele Antikörper. Der Erreger ist besiegt, bevor du etwas merkst.' }],
  passiv: [
    { at: 0, s: .12, n: 'Fertige Antikörper', t: 'Bei der passiven Impfung spritzt man die Antikörper selbst. Sie schützen **sofort**. Das hilft, wenn der Kontakt schon passiert ist.' },
    { at: .36, s: .6, n: 'Sie werden abgebaut', t: 'Nach rund drei Wochen ist die Hälfte weg, nach sechs Wochen drei Viertel. Der Körper bildet keine nach.' },
    { at: .7, s: .95, n: 'Nichts gelernt', t: 'Die eigenen B-Zellen waren nie beteiligt, also gibt es **keine** Gedächtniszellen. Beim nächsten Kontakt beginnt der Körper bei null.', trap: true }],
};
const Y_ = ({ x, y, w = 0, o = 1, s = 1 }: { x: number; y: number; w?: number; o?: number; s?: number }) => o > .02 ? <path d="M0 9V0L-6 -8M0 0L6 -8" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${w.toFixed(0)}) scale(${s})`} class="f4-ig" opacity={o} /> : null;
const FORM = ['M-4 0A4 4 0 0 1 4 0', 'M-4 0V-5H4V0', 'M-5 0L0 -7L5 0', 'M-5 -5L0 0L5 -5', 'M-5 0Q-2.500 -7 0 0Q2.500 -7 5 0'];
const Virus = ({ x, y, o = 1 }: { x: number; y: number; o?: number }) => <g transform={`translate(${x} ${y})`} opacity={o}>{reihe(9).map(i => <g key={i} transform={`rotate(${i * 40})`}><path d="M0 -13V-18M-5 -18L0 -25L5 -18Z" class="f4-vi" /></g>)}<circle r="14" class="f4-vk" /></g>;
function ImpfF({ u, v }: { u: number; v: string }) {
  const [ref, W] = useBuehne(), H = 286, pas = v === 'passiv', tag = pas ? ramp(u, [[0, 0], [.16, 1], [.62, 60], [.72, 80], [.78, KONTAKT], [1, KONTAKT + 14]]) : tagAt(u), wert = antikoerper(tag, pas), y1 = 168, B = 92, L = 52, X = (d: number) => L + ramp(d, [[0, 0], [60, .62], [KONTAKT - 4, .7], [KONTAKT + 14, 1]]) * (W - L - 8), Y = (q: number) => y1 + B * (1 - Math.log10(Math.max(1, q)) / 4.2), my = 66;
  const zeig = seg(u, 0, .1), such = clamp((u - .14) / .12), gefunden = seg(u, .25, .28), teil = ramp(u, [[.3, 1], [.36, 2], [.4, 4], [.46, 8], [.61, 8], [.73, 1.5], [.79, 1.5], [.84, 4], [.9, 9], [1, 9]]), n = Math.round(teil), virus = seg(u, .75, .82), y = clamp(Math.log10(Math.max(1, wert)) / 4) * (pas ? 1.5 : 1.15), cx = W * .54, ab = Math.round(y * 26), wx = mix(W + 30, W - 58, virus);
  return <div ref={ref} class="plot f3"><svg width={W} height={H} role="img" aria-label={`Tag ${Math.round(tag)}, Antikörper relativ ${Math.round(wert)}${pas ? ', keine Gedächtniszellen' : u > .5 ? ', Gedächtniszellen vorhanden' : ''}`}>
    <rect x="1" y="1" width={W - 2} height="140" rx="18" class="f4-lk" />
    {!pas && <g opacity={1 - seg(u, .32, .42)}><g transform={`translate(${mix(-40, 44, zeig)} ${my})`}><path d="M-20 0q-14 -18 -3 -24q8 4 10 12q-2 -20 9 -22q6 9 3 19q10 -13 19 -8q0 9 -11 14q12 2 12 10q-8 7 -18 2q4 14 -5 18q-10 -3 -9 -16q-9 9 -16 4q-2 -7 9 -9Z" class="f4-fz" /><path d="M20 -8L30 -13V-3Z" class="f4-vi" transform="rotate(4)" /></g><text class="f-l" x="12" y="24" opacity={zeig}>Fresszelle</text></g>}
    {!pas && u < .43 && reihe(5).map(i => { const x = W * .4 + i * Math.min(48, W * .125), pass = i === 2, ring = clamp(1 - Math.abs(such * 5.4 - i - .3) * 1.5) * (1 - gefunden) + (pass ? gefunden : 0); return <g key={i} opacity={pass ? 1 - seg(u, .31, .34) : 1 - seg(u, .28, .38)}><circle cx={x} cy={my + (i % 2) * 14 - 6} r="16" class={`f4-bz ${pass && gefunden > .5 ? 'an' : ''}`} /><path d={FORM[i]} transform={`translate(${x} ${my + (i % 2) * 14 - 23})`} class="f4-re" /><circle cx={x} cy={my + (i % 2) * 14 - 6} r="24" class="f4-ri" opacity={ring} /></g>; })}
    {!pas && u < .4 && <g opacity={seg(u, .2, .24) * (1 - seg(u, .33, .37))}><circle cx={mix(W * .4 - 40, W * .4 + 2 * Math.min(48, W * .125) - 6, seg(u, .2, .27))} cy={my + 42} r="13" class="f4-th" /><text x={mix(W * .4 - 40, W * .4 + 2 * Math.min(48, W * .125) - 6, seg(u, .2, .27))} y={my + 47} text-anchor="middle" class="f4-tt">T</text></g>}
    {!pas && u > .3 && reihe(n).map(i => { const g = i < 2, a = i * 2.4 + .6, d = n === 1 ? 0 : Math.min(1, .35 + n / 9) * (24 + (i % 3) * 13), x = cx + Math.cos(a) * d * 1.5, y2 = my + 6 + Math.sin(a) * d * .82, o = clamp(teil - i + .5); return <g key={i} opacity={o}><circle cx={x} cy={y2} r={g ? 13 : 15} class={g && u > .46 ? 'f4-gz' : 'f4-bz an'} />{g && u > .46 ? <path d={`M${x - 4.5} ${y2 + 1}l3.500 3.500l6 -7`} class="f4-hk" /> : <path d={FORM[2]} transform={`translate(${x} ${y2 - 15})`} class="f4-re" />}</g>; })}
    {pas && u < .16 && <g transform={`translate(38 ${40 + 10 * seg(u, 0, .08)}) rotate(-90)`} opacity={1 - seg(u, .1, .16)}><path d="M0 30V14M-9 14H9V-22H-9ZM0 -22V-34M-7 -34H7" class="f4-sp" /></g>}
    {reihe(Math.min(30, ab)).map(i => { const bx = 18 + verteilt(i) * (W - 36) + 6 * Math.sin(u * 40 + i), by = 20 + verteilt(i, 1) * 98 + 5 * Math.cos(u * 34 + i * 2), dock = virus > .9 && !pas && i < 8 ? seg(u, .86 + i * .008, .92 + i * .008) : 0, a = i * 45 * Math.PI / 180; return <Y_ key={i} x={mix(bx, wx + Math.cos(a) * 31, dock)} y={mix(by, my + 4 + Math.sin(a) * 31, dock)} w={mix(zuf(i + 70) * 360, a * 180 / Math.PI + 270 - 180, dock)} o={clamp(y * 26 - i)} s={.85} />; })}
    {virus > 0 && <Virus x={wx} y={my + 4} />}{pas && virus > .5 && reihe(3).map(i => <Virus key={i} x={wx - 58 - i * 44} y={my + (i % 2 ? 26 : -16)} o={seg(u, .84 + i * .035, .9 + i * .035)} />)}
    {!pas && u > .46 && u < .76 && <text class="f-l" x="14" y="128" opacity={seg(u, .46, .5)}>mit Haken: Gedächtniszellen</text>}{virus > .3 && <text class="f-l" x={W - 12} y="128" text-anchor="end" opacity={virus}>{pas ? 'echter Erreger, 10 Monate später' : '10 Monate später'}</text>}
    <text class="f-l a" x="0" y="160">Antikörper im Blut</text>{[1, 10, 100, 1000, 10000].map(q => <g key={q}><line class="gridl" x1={L} x2={W - 8} y1={Y(q)} y2={Y(q)} /><text class="tk" x={L - 6} y={Y(q) + 4} text-anchor="end">{fmt(q)}</text></g>)}
    <path d={`M${X(62)} ${y1 + B}l5 -6l5 12l5 -6`} class="f4-kl" /><path d={curve(d => antikoerper(d, pas), 0, 60, X, Y, 80) + curve(d => antikoerper(d, pas), 60, KONTAKT + 14, X, Y, 160).replace('M', 'L')} class="f-c a dim" /><path d={curve(d => antikoerper(d, pas), 0, Math.max(.1, tag), X, Y, 260)} class="f-c a" /><circle cx={X(tag)} cy={Y(wert)} r="6.5" class="f-p a" />
    {[[0, 'Tag 0'], ...(W < 300 ? [] : [[28, '4 Wochen']]), [KONTAKT, 'Kontakt']].map(([d, s]) => <text key={d} class="tk" x={X(+d)} y={H - 6} text-anchor={d ? 'middle' : 'start'}>{s}</text>)}</svg>
    <Out a={['Zeit', tag < 1 ? 'Tag 0' : tag < 90 ? `Tag ${Math.round(tag)}` : tag < KONTAKT ? 'Monate später' : `${Math.round(tag - KONTAKT)} Tage nach Kontakt`]} b={['Gedächtniszellen', pas ? 'keine' : u > .46 ? 'vorhanden' : 'noch keine', pas ? 'nur geliehener Schutz' : undefined]} /></div>;
}

/* ═════════ Warum pH 3 zehnmal so sauer ist wie pH 4 ═════════ */
const PH_C: Chap[] = [
  { at: 0, s: .09, n: 'Ein Punkt für pH 4', t: 'Der pH-Wert zählt Nullen. pH 4 heißt 10⁻⁴, also 0,0001 mol H⁺ pro Liter. Wir malen dafür **einen** Punkt.' },
  { at: .14, s: .27, n: 'Eine Stufe tiefer: zehn Punkte', t: 'pH 3 heißt 0,001 mol pro Liter. Eine Null weniger, also **zehnmal** so viele H⁺. Kleiner pH-Wert, mehr Säure.' },
  { at: .33, s: .48, n: 'Zwei Stufen sind nicht das Doppelte', t: 'Von pH 4 auf pH 2 sind es zwei Stufen: 10 · 10 = **100-mal** so viele H⁺. Auf dieser Leiter wird malgenommen, nicht addiert.', trap: true },
  { at: .54, s: .74, n: 'Verdünnen geht rückwärts', t: 'Ein Zehntel der Säure, aufgefüllt mit Wasser: Der pH steigt um genau **eins**. Über 7 kommst du so nie, denn auch reines Wasser hat etwas H⁺.' },
  { at: .8, s: .95, n: 'Klein sieht harmlos aus', t: 'Blut hat pH 7,4. Fällt er auf 7,1, klingt das nach wenig. Es sind aber **doppelt** so viele H⁺, und das ist lebensgefährlich.', trap: true }];
const phAt = (u: number) => ramp(u, [[0, 4], [.13, 4], [.25, 3], [.32, 3], [.45, 2], [.64, 2], [.73, 3], [.77, 3], [.8, 7.4], [.85, 7.4], [.93, 7.1], [1, 7.1]]);
function PhF({ u }: { u: number }) {
  const [ref, W] = useBuehne(), H = 262, pH = phAt(u), blut = u > .785, um = 1 - Math.min(1, Math.abs(u - .785) / .025), c = protonen(pH), n = blut ? Math.round(c * 1e8) : u > .54 && u < .73 ? Math.round(mix(100, 10, seg(u, .55, .62))) : Math.min(100, Math.round(c * 1e4)), pegel = u < .54 || blut ? 1 : u < .635 ? mix(1, .1, seg(u, .55, .62)) : mix(.1, 1, seg(u, .635, .72)), bw = Math.min(230, W - 124), bx = 6, by = 22, bh = 196, liq = (bh - 22) * pegel, r = blut ? 9 : 4.6;
  const lx = W - 50, ly = 16, lh = H - 42, Yp = (p: number) => ly + (p - 1) / 7 * lh, farbe = (p: number) => ['#e23b3b', '#ec5a34', '#f07f2e', '#f2a82c', '#edc83a', '#c9cf45', '#93c455', '#57b368', '#3aa58a', '#3a92a8', '#3f7cb8', '#4a66b6', '#5753a8', '#624596', '#6a3a86'][Math.round(clamp(p, 0, 14))];
  const fl = by + bh - liq, stufe = (a: number, b: number, t: string, o: number, w = 20) => o > .02 && <g opacity={o}><path d={`M${lx - 6} ${Yp(a)}C${lx - w - 12} ${Yp(a)} ${lx - w - 12} ${Yp(b)} ${lx - 7} ${Yp(b)}m-7 -3l7 3l-3 7`} class="f4-pf" /><text class="f-l" x={lx - w - 6} y={(Yp(a) + Yp(b)) / 2 + 5} text-anchor="end">{t}</text></g>;
  return <div ref={ref} class="plot f3"><svg width={W} height={H} role="img" aria-label={`pH ${fmt(pH, 1)}`}>
    <clipPath id="f4gl"><path d={`M${bx + 5} ${by}V${by + bh - 18}q0 18 18 18H${bx + bw - 23}q18 0 18 -18V${by}Z`} /></clipPath><g clip-path="url(#f4gl)" opacity={1 - um * .9}><rect x={bx} y={fl} width={bw} height={liq + 4} fill={blut ? 'var(--c8)' : farbe(pH)} opacity=".26" /><path d={`M${bx} ${fl}q${bw / 8} -4 ${bw / 4} 0t${bw / 4} 0t${bw / 4} 0t${bw / 4} 0`} class="f4-we" />
      {reihe(n).map(i => { const spalten = blut ? 3 : 10, pl = PLATZ[i % 100], x0 = blut ? bx + 38 + (i % spalten) * (bw - 76) / 2 : bx + 20 + (pl % 10) * (bw - 40) / 9, zy = blut ? Math.floor(i / spalten) : Math.floor(pl / 10), y0 = blut ? by + 44 + zy * 58 : by + 34 + zy * (bh - 52) / 9, xx = x0 + 3 * Math.sin(u * 60 + i * 1.7), yy = Math.max(fl + 9, by + bh - 12 - (by + bh - 12 - y0) * pegel) + 3 * Math.cos(u * 50 + i * 2.3) * pegel; return <g key={i}><circle cx={xx} cy={yy} r={r} class="f4-hp" />{(blut || n <= 12) && <text x={xx} y={yy + (blut ? 4 : 3)} text-anchor="middle" class="f4-ht" style={{ fontSize: blut ? '11px' : '7px' }}>{blut ? 'H⁺' : '+'}</text>}</g>; })}
      {u > .63 && u < .73 && <path d={`M${bx + bw * .5} ${by - 20}V${fl}`} class="f4-st" />}</g>
    <path d={`M${bx - 1} ${by - 5}l6 7V${by + bh - 18}q0 18 18 18H${bx + bw - 23}q18 0 18 -18V${by + 2}l6 -7`} class="f4-gs" />{[.25, .5, .75, 1].map(k => <path key={k} d={`M${bx + 5} ${by + bh - (bh - 22) * k}h12`} class="f4-gs d" />)}
    <text class="f-l" x={bx + bw / 2} y={H - 8} text-anchor="middle">{blut ? W < 300 ? '1 Punkt: 10 nmol' : '1 Punkt = 10 nmol pro Liter' : n === 1 ? '1 Punkt' : `${n} Punkte`}</text>
    {reihe(14).map(i => <rect key={i} x={lx} y={Yp(1 + i / 2)} width="24" height={lh / 14 + .6} fill={farbe(1 + i / 2)} />)}{reihe(8).map(i => <text key={i} class={`tk ${Math.abs(pH - i - 1) < .15 ? 'f3-hi' : ''}`} x={lx + 32} y={Yp(i + 1) + 4}>{i + 1}</text>)}<path d={`M${lx + 26} ${Yp(pH)}h-28m7 -7l-8 7l8 7Z`} class="f4-ze" />
    {stufe(4, 3, '· 10', seg(u, .22, .27) * (1 - seg(u, .54, .57)))}{stufe(3, 2, '· 10', seg(u, .4, .45) * (1 - seg(u, .54, .57)))}{stufe(2, 3, ': 10', seg(u, .68, .73) * (1 - seg(u, .76, .78)))}{blut && u > .87 && <text class="f-l" x={lx - 12} y={Yp(7.1) - 8} text-anchor="end" opacity={seg(u, .87, .92)}>· 2</text>}</svg>
    <Out a={['pH-Wert', fmt(pH, 1), blut ? 'im Blut' : pH < 6.9 ? 'sauer' : undefined]} b={['H⁺ pro Liter', blut ? `${Math.round(c * 1e9)} nmol` : `${fmt(c, 4)} mol`, blut ? 'normal sind 40' : undefined]} /></div>;
}

export const DEF_4: Record<Extract<FilmId, 'muskel' | 'zucker' | 'gefaess' | 'impfung' | 'phwert'>, Def> = {
  muskel: { secs: 42, chaps: () => MUS_C, stage: MuskelF },
  zucker: { secs: 40, tabs: [['gesund', 'Gesund'], ['typ1', 'Typ-1-Diabetes']], chaps: v => ZUC_C[v], stage: ZuckerF },
  gefaess: { secs: 34, chaps: () => GEF_C, stage: GefaessF },
  impfung: { secs: 40, tabs: [['aktiv', 'Aktiv'], ['passiv', 'Passiv']], chaps: v => IMP_C[v], stage: ImpfF },
  phwert: { secs: 38, chaps: () => PH_C, stage: PhF },
};
