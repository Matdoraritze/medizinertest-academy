import type { ComponentChildren } from 'preact';
import type { FilmId } from '../core/films';
import { anticodon, ATMUNG, AUGE, bildweite, codierend, codon, ENZYM, enzym, GEN, KETTE, korrektur, mrna, NEPHRON, P0, wasser, zucker } from '../core/filmphysik';
import { clamp, mix, ramp, seg } from '../lib/ease';
import { fmt } from '../lib/format';
import type { Chap, Def } from './film';
import { useWidth } from './ui';

export const curve = (f: (x: number) => number, a: number, b: number, X: (x: number) => number, Y: (y: number) => number, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return `${i ? 'L' : 'M'}${X(q).toFixed(1)} ${Y(f(q)).toFixed(1)}`; }).join('');
export const Out = ({ a, b }: { a: [string, ComponentChildren, string?]; b: [string, ComponentChildren, string?] }) => <dl class="f-out">{[a, b].map(([t, d, s], i) => <div key={i} class={i ? 'b' : 'a'}><dt>{t}</dt><dd>{d}{s && <small>{s}</small>}</dd></div>)}</dl>;
export const Pille = ({ x, y, t, c, o = 1 }: { x: number; y: number; t: string; c: string; o?: number }) => o > .02 && <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={o}><rect x={-t.length * 4 - 8} y="-11" width={t.length * 8 + 16} height="22" rx="11" class={`f3-p ${c}`} /><text class={`f3-pt ${c}`} y="4.5" text-anchor="middle">{t}</text></g>;
/** Breite der Bühne: auf großen Bildschirmen begrenzt, damit die Zeichnung nicht zerläuft */
export const useBuehne = () => { const [ref, w] = useWidth(320); return [ref, Math.min(w, 560)] as const; };

/* ═════════ Wo entsteht das meiste ATP? ═════════ */
const ATM_C: Chap[] = [
  { at: 0, s: .15, n: 'Der Zucker wird halbiert', t: 'Die Glykolyse läuft im **Zellplasma** und braucht keinen Sauerstoff. Aus einem Zucker mit sechs C werden zwei Teile mit drei C. Ausbeute: 2 ATP.' },
  { at: .19, s: .4, n: 'Aus Zucker wird CO₂', t: 'Im Mitochondrium werden alle sechs C abgespalten. Das CO₂, das du ausatmest, stammt also aus dem **Zucker** und nicht aus dem eingeatmeten Sauerstoff.', trap: true },
  { at: .43, s: .52, n: 'Bisher nur 4 ATP', t: 'Der Zucker ist weg, und es sind erst 4 ATP da. Die Energie steckt jetzt in **Elektronen**: 10 NADH und 2 FADH₂ tragen sie zur inneren Membran.' },
  { at: .56, s: .66, n: 'Die Atmungskette pumpt', t: 'Die Elektronen werden weitergereicht. Mit ihrer Energie werden **H⁺** in den schmalen Zwischenraum gepumpt. Dort staut es sich wie Wasser hinter einem Damm.' },
  { at: .7, s: .82, n: 'Die Turbine läuft', t: 'H⁺ strömt durch die **ATP-Synthase** zurück und dreht sie. Hier entstehen rund 26 von etwa 30 ATP, also fast alles.' },
  { at: .87, s: .98, n: 'Wozu dann der Sauerstoff?', t: 'Er steht am Ende der Kette, nimmt die Elektronen auf und wird zu **Wasser**. Fehlt er, staut sich alles, und nur die 2 ATP der Glykolyse bleiben.', trap: true }];
function Atmung({ u }: { u: number }) {
  const [ref, W] = useBuehne(), g = seg(u, .04, .13), rein = seg(u, .19, .28), weg = clamp((u - .28) / .13), kette = seg(u, .56, .6), dreh = seg(u, .69, .73), atpK = Math.round(KETTE * clamp((u - .7) / .22)), atp = [Math.round(2 * seg(u, .1, .15)), Math.round(2 * seg(u, .37, .41)), atpK], nadh = Math.round(ATMUNG.glyk.nadh * seg(u, .1, .14) + ATMUNG.citrat.nadh * weg), co2 = Math.floor(weg * 6 + .001);
  const mx = 8, mw = W - 16, my = 84, mh = 142, ix = mx + 13, iy = my + 15, iw = mw - 26, ih = mh - 30, cx = ix + iw * .25, cy = iy + ih * .54, syn = ix + iw * .82, pump = ix + iw * .56, memb = iy;
  const C = (k: number): [number, number] => { const h = k < 3 ? 0 : 1, i = k % 3, a0: [number, number] = [W / 2 - 40 + k * 16, 42], a1: [number, number] = [W / 2 - 62 + h * 88 + i * 16, 42], q: [number, number] = [mix(a0[0], a1[0], g), 42], z: [number, number] = [cx + 24 * Math.cos(k * 1.047 + u * 26), cy + 24 * Math.sin(k * 1.047 + u * 26)]; return [mix(q[0], z[0], rein), mix(q[1], z[1], rein)]; };
  const turn = u * 46, by = 262, BX = 104, bw = W - BX - 34, bar = ['Glykolyse', 'Citratzyklus', 'Atmungskette'];
  return <div ref={ref} class="plot f3"><svg width={W} height={by + 76} role="img" aria-label={`${atp[0] + atp[1] + atp[2]} ATP, ${nadh} NADH, ${co2} CO₂ abgegeben${u > .9 ? ', Sauerstoff wird zu Wasser' : ''}`}>
    <rect width={W} height={my + mh + 10} rx="18" class="f3-zp" /><text class="f-l" x="12" y="19">Zellplasma</text>
    <rect x={mx} y={my} width={mw} height={mh} rx="52" class="f3-mo" /><path class="f3-mi" d={`M${ix + 40} ${iy}H${ix + iw - 40}a40 ${ih / 2} 0 0 1 0 ${ih}H${ix + iw * .72}c-4 0-6-4-6-10v-22a7 7 0 0 0-14 0v22c0 6-2 10-6 10H${ix + iw * .5}c-4 0-6-4-6-10v-16a7 7 0 0 0-14 0v16c0 6-2 10-6 10H${ix + 40}a40 ${ih / 2} 0 0 1 0-${ih}Z`} />
    <g opacity={seg(u, .2, .27) * (1 - .6 * seg(u, .56, .6))}><circle cx={cx} cy={cy} r="24" class="f3-ring" /><text class="tk" x={cx} y={cy + 4} text-anchor="middle">Zyklus</text></g>
    {[0, 1, 2, 3, 4, 5].map(k => { const [x, y] = C(k), f = clamp(weg * 6 - k); return f >= 1 ? null : <g key={k} transform={`translate(${x.toFixed(1)} ${(y - f * 70).toFixed(1)})`} opacity={1 - f * f}><circle r="8" class="f3-c" />{f > .05 && <text class="f-l" x="12" y="5">CO₂</text>}</g>; })}
    {g < .5 && u < .2 && <text class="tk" x={W / 2} y="68" text-anchor="middle">Glucose: 6 C</text>}{g >= .5 && u < .2 && <text class="tk" x={W / 2} y="68" text-anchor="middle">2 × Pyruvat: je 3 C</text>}
    {/* Elektronenträger wandern zur Membran */}{[0, 1, 2, 3].map(i => { const q = clamp((u - .43 - i * .02) / .1), an = seg(u, .28 + i * .03, .32 + i * .03); return <Pille key={i} x={mix(cx + 50, pump - 22 + i * 14, q)} y={mix(cy - 34 + i * 23, memb + 17, q)} t="e⁻" c="b" o={an * (1 - seg(u, .53 + i * .02, .57 + i * .02))} />; })}
    <g opacity={.25 + .75 * seg(u, .5, .57)}>{[0, 1, 2].map(i => <rect key={i} x={pump - 34 + i * 27} y={memb - 10} width="20" height="21" rx="7" class="f3-pu" />)}</g>
    {kette > 0 && [0, 1, 2].map(i => { const q = (u * 24 + i / 3) % 1; return <circle key={i} cx={pump - 24 + i * 27} cy={mix(memb + 28, memb - 13, q)} r="3.6" class="f3-h" opacity={kette * Math.min(1, q * 5, (1 - q) * 5)} />; })}
    {Array.from({ length: 13 }, (_, i) => <circle key={i} cx={ix + 36 + i * (iw - 72) / 12} cy={memb - 8 + (i % 2) * 4 - 1} r="3" class="f3-h" opacity={seg(u, .58 + i * .006, .62 + i * .006) * .95} />)}
    <g transform={`translate(${syn} ${memb})`} opacity={.3 + .7 * seg(u, .6, .69)}><rect x="-9" y="-9" width="18" height="19" rx="5" class="f3-sy" /><path d="M0 8v12" class="f3-st" /><g transform={`translate(0 30) scale(1 .62)`}>{[0, 1, 2].map(i => { const a = (dreh ? turn : 0) + i * 2.094; return <circle key={i} cx={9 * Math.cos(a)} cy={9 * Math.sin(a)} r="9" class={`f3-k k${i}`} />; })}</g></g>
    {dreh > 0 && [0, 1].map(i => { const q = (u * 28 + i / 2) % 1; return <circle key={i} cx={syn} cy={mix(memb - 9, memb + 24, q)} r="3.4" class="f3-h" opacity={dreh * Math.min(1, q * 5, (1 - q) * 5)} />; })}{dreh > 0 && [0, 1].map(i => { const q = (u * 15 + i / 2) % 1; return <Pille key={i} x={syn - 4 - q * 26} y={memb + 50 + q * 22} t="ATP" c="g" o={dreh * Math.min(1, q * 4, (1 - q) * 4)} />; })}
    {(() => { const o = seg(u, .86, .89), q = seg(u, .9, .95), x = pump - 14; return <g opacity={o}><Pille x={x} y={mix(memb + 74, memb + 42, seg(u, .87, .92))} t="O₂" c="r" o={1 - q} /><Pille x={x} y={memb + 42} t="H₂O" c="w" o={q} /></g>; })()}
    <text class="f-l" x={W / 2} y={my - 9} text-anchor="middle" opacity={seg(u, .6, .64)}>H⁺ staut sich im Zwischenraum</text>
    <text class="f-l" x="0" y={by - 14}>ATP aus einem Zucker</text>{bar.map((n, i) => <g key={n} transform={`translate(0 ${by + i * 24})`}><text class="tk f3-n" x="0" y="13">{n}</text><rect x={BX} y="1" width={bw} height="16" rx="5" class="f3-b0" /><rect x={BX} y="1" width={Math.max(0, bw * atp[i] / 28)} height="16" rx="5" class="f3-b1" /><text class="f-l" x={BX + bw * atp[i] / 28 + 7} y="14">{atp[i]}</text></g>)}</svg>
    <Out a={['ATP bisher', atp[0] + atp[1] + atp[2], u > .93 ? 'etwa 30 je Zucker' : undefined]} b={['Abgegeben', `${co2} CO₂`, u > .94 ? 'und Wasser aus O₂' : undefined]} /></div>;
}

/* ═════════ Vom Gen zum Protein ═════════ */
const PRO_C: Chap[] = [
  { at: 0, s: .06, n: 'Zwei Stränge, eine Vorlage', t: 'Die DNA bleibt im Zellkern. Gelesen wird nur ein Strang, der **Matrizenstrang**. Der andere heißt codierender Strang.' },
  { at: .1, s: .3, n: 'Abschreiben', t: 'Die Vorlage wird von **3′ nach 5′** gelesen, die mRNA wächst von **5′ nach 3′**. Gegenüber von A steht ein U. Fertig sieht die mRNA aus wie der codierende Strang, nur mit U statt T.', trap: true },
  { at: .38, s: .47, n: 'Hinaus aus dem Kern', t: 'Vorher werden die Introns herausgeschnitten, das ist hier weggelassen. Dann verlässt die **mRNA** den Kern durch eine Pore. Die DNA bleibt drin.' },
  { at: .52, s: .61, n: 'Übersetzen: drei auf einmal', t: 'Das Ribosom liest immer **drei** Basen, ein Codon. AUG ist der Start und steht für Methionin. Eine tRNA bringt die passende Aminosäure.' },
  { at: .66, s: .74, n: 'Codon, nicht Anticodon', t: 'Die tRNA hat unten das Gegenstück, das **Anticodon**. In der Codetabelle suchst du aber immer das **Codon** der mRNA, also UUU und nicht AAA.', trap: true },
  { at: .87, s: .97, n: 'Stopp', t: 'Für UGA gibt es keine tRNA. Die Kette löst sich ab. Aus 12 Basen werden also **3** Aminosäuren, denn das Stoppcodon zählt nicht mit.' }];
const AAC = ['a', 'b', 'g'];
function Protein({ u }: { u: number }) {
  const [ref, W] = useBuehne(), m = 22, w = (W - 2 * m) / 12, X = (i: number) => m + w * (i + .5), pol = clamp((u - .1) / .24) * 12, auf = seg(u, .06, .1) * (1 - seg(u, .35, .4)), fertig = Math.floor(pol + .001), ym = mix(104, 232, seg(u, .4, .5)), rib = seg(u, .5, .54), step = u < .66 ? 0 : u < .77 ? 1 : u < .87 ? 2 : 3, sx = mix(X(1), X(4), seg(u, .64, .67)) + (X(4) - X(1)) * (seg(u, .75, .78) + seg(u, .85, .88)), los = seg(u, .91, .97);
  const luft = (i: number) => auf * clamp(1 - Math.abs(i + .5 - pol) / 2.2) * 13, trna = (k: number) => { const a = [.55, .67, .78][k], b = [.77, .87, .93][k]; return { an: seg(u, a, a + .05), ab: seg(u, b, b + .04) }; };
  const Base = ({ x, y, c, o = 1, k }: { x: number; y: number; c: string; o?: number; k: string }) => o > .02 && <g opacity={o} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}><rect x={-w / 2 + .75} y="-11" width={w - 1.5} height="22" rx="5" class={`f3-ba ${k}`} /><text class="f3-bt" y="5" text-anchor="middle">{c}</text></g>;
  const E = ({ x, y, t }: { x: number; y: number; t: string }) => <text class="tk" x={x} y={y + 4} text-anchor="middle">{t}</text>;
  return <div ref={ref} class="plot f3"><svg width={W} height="292" role="img" aria-label={`${u < .4 ? `${fertig} von 12 Basen abgeschrieben` : step < 3 ? `Codon ${codon(step)}, Anticodon ${anticodon(step)}, Aminosäure ${GEN.kette[step]}` : 'Stoppcodon UGA, die Kette aus drei Aminosäuren ist fertig'}`}>
    <rect width={W} height="128" rx="18" class="f3-ke" /><text class="f-l" x="12" y="18">Zellkern</text><rect y="136" width={W} height="156" rx="18" class="f3-zp" /><text class="f-l" x="12" y="284">Zellplasma</text><path d={`M14 132H${W / 2 - 34}M${W / 2 + 34} 132H${W - 14}`} class="f3-hu" />
    {auf > 0 && <ellipse cx={mix(X(0), X(11), pol / 12)} cy="62" rx="46" ry="38" class="f3-po" opacity={auf * .9} />}
    <E x={9} y={44} t="5′" /><E x={W - 9} y={44} t="3′" /><E x={9} y={70} t="3′" /><E x={W - 9} y={70} t="5′" />
    {[...codierend].map((c, i) => <Base key={i} x={X(i)} y={44 - luft(i)} c={c} k="d" o={.78} />)}{[...GEN.matrize].map((c, i) => <Base key={i} x={X(i)} y={70} c={c} k="d" />)}
    {[...mrna].map((c, i) => <Base key={i} x={X(i)} y={ym} c={c} k={`m ${step < 3 && u > .54 && Math.floor(i / 3) === step ? 'an' : ''}`} o={i < fertig ? 1 : 0} />)}{fertig > 0 && <><E x={9} y={ym} t="5′" />{fertig > 11 && <E x={W - 9} y={ym} t="3′" />}</>}
    {rib > 0 && <g opacity={rib * (1 - los)} transform={`translate(${(sx + (X(3) - X(0)) / 2 - w / 2).toFixed(1)} 0)`}><path d={`M${-w * 3.3} 212c-6-44 14-62 ${w * 3.3} -62s${w * 3.3 + 6} 18 ${w * 3.3} 62c-1 7-6 8-12 8H${-w * 3.3 + 12}c-6 0-11-1-12-8Z`} class="f3-ri" /><rect x={-w * 2.9} y="245" width={w * 5.8} height="20" rx="10" class="f3-ri" /></g>}
    {[0, 1, 2].map(k => { const { an, ab } = trna(k), x = X(k * 3 + 1), y = mix(150, 209, an), dx = mix(26, 0, an) - ab * 60, dy = -ab * 30; return an > 0 && ab < 1 && <g key={k} opacity={an * (1 - ab)} transform={`translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)})`}><path d="M0-10v-14" class="f3-tr" /><rect x={-w * 1.5} y="-11" width={w * 3} height="21" rx="6" class="f3-ac" /><text class="f3-bt" y="5" text-anchor="middle" style={{ letterSpacing: `${Math.max(0, w - 10)}px` }}>{anticodon(k)}</text></g>; })}
    {[0, 1, 2].map(k => { const { an } = trna(k), last = u < .67 + .04 ? 0 : u < .78 + .04 ? 1 : 2, kopf = Math.min(last, 2), x0 = X(k * 3 + 1) + mix(26, 0, an), y0 = mix(116, 175, an), ziel = X(kopf * 3 + 1) - (kopf - k) * 38, zug = kopf > k ? seg(u, [.72, .82][k] - .02, [.72, .82][k] + .02) : 0, xx = mix(x0, k < kopf ? ziel : x0, zug), xe = mix(xx, W / 2 + (k - 1) * 38, los), ye = mix(y0, 162, los); return an > 0 && <g key={k} opacity={an}>{k > 0 && kopf >= k && seg(u, [.72, .82][k - 1] - .02, [.72, .82][k - 1] + .02) > .9 && <path d={`M${xe - 15} ${ye}h-8`} class="f3-tr" />}<g transform={`translate(${xe.toFixed(1)} ${ye.toFixed(1)})`}><circle r="15" class={`f3-aa ${AAC[k]}`} /><text class="f3-at" y="4" text-anchor="middle">{GEN.kette[k]}</text></g></g>; })}</svg>
    <Out a={[u < .5 ? 'Abgeschrieben' : 'Codon im Ribosom', u < .5 ? `${fertig} / 12` : codon(step), u < .5 ? 'Basen' : step < 3 ? `Anticodon ${anticodon(step)}` : 'Stopp']} b={['Kette', u < .6 ? 'noch keine' : GEN.kette.slice(0, step < 3 ? step + 1 : 3).join('-')]} /></div>;
}

/* ═════════ Niere ═════════ */
const NIE_C: Record<string, Chap[]> = {
  mit: [
    { at: 0, s: .18, n: 'Zuerst muss fast alles hinaus', t: 'Aus dem Blut werden jeden Tag **180 Liter** gepresst. Wasser, Salze, Glucose und Harnstoff gehen mit, Blutzellen und große Eiweiße bleiben im Gefäß.' },
    { at: .21, s: .38, n: 'Zwei Drittel sofort zurück', t: 'Der proximale Tubulus holt 120 Liter und die **gesamte Glucose** zurück. Gesunder Harn enthält also keinen Zucker, obwohl er vorher gefiltert wurde.', trap: true },
    { at: .43, s: .57, n: 'Die Schleife macht das Mark salzig', t: 'Der absteigende Teil lässt nur Wasser hinaus, der aufsteigende pumpt nur **Salz** hinaus. Dieses Salz braucht die Niere gleich noch.' },
    { at: .62, s: .74, n: 'Feinabstimmung', t: 'Im distalen Tubulus regelt **Aldosteron** das Natrium. Noch sind etwa 20 Liter im Rohr.' },
    { at: .79, s: .98, n: 'ADH öffnet die Wand', t: 'Im Sammelrohr setzt ADH Wasserkanäle ein. Gepumpt wird nichts: Das Wasser strömt **von selbst** ins salzige Mark. Übrig bleiben 1,5 Liter.', trap: true }],
  ohne: [
    { at: 0, s: .18, n: 'Der Anfang ist gleich', t: 'Auch ohne ADH werden 180 Liter am Tag gefiltert. Das Hormon wirkt nicht am Filter.' },
    { at: .21, s: .57, n: 'Bis hierher kein Unterschied', t: 'Proximaler Tubulus und Schleife holen ihr Wasser **ohne** ADH zurück. 145 von 180 Litern sind bereits wieder im Blut.' },
    { at: .62, s: .8, n: 'Das Sammelrohr bleibt dicht', t: 'Das Mark ist salzig genug, aber die Wasserkanäle fehlen. Das Wasser kommt nicht hinaus.' },
    { at: .85, s: .98, n: 'Bis zu 18 Liter Harn am Tag', t: 'Der Harn ist hell und stark verdünnt, die Person hat ständig Durst. Diese Krankheit heißt **Diabetes insipidus**. Mit Blutzucker hat sie nichts zu tun.', trap: true }],
};
function NiereF({ u, v }: { u: number; v: string }) {
  const [ref, W] = useBuehne(), adh = v === 'mit', x = clamp(u / .97) * 5, L = 34, R = 8, sc = W / 340, y1 = 174 * sc + 34, y2 = y1 + 106, X = (q: number) => L + q / 5 * (W - L - R), Y = (n: number) => y2 - n / 190 * (y2 - y1), k = Math.min(1, W / 330);
  // Weg durch das Nephron in einem Feld von 340 × 170
  const P: [number, number][] = [[54, 46], [76, 52], [98, 34], [112, 58], [132, 42], [142, 66], [142, 142], [156, 156], [170, 142], [170, 68], [188, 42], [208, 60], [228, 40], [248, 56], [282, 56], [282, 100], [282, 160]], T = [0, 1, 1.25, 1.5, 1.75, 2, 2.45, 2.55, 2.65, 3, 3.25, 3.5, 3.75, 4, 4.15, 4.5, 5];
  const at = (q: number): [number, number] => { const z = ramp(q, T.map((t, i) => [t, i] as const)), i = Math.min(P.length - 2, Math.floor(z)), t = z - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as [number, number]; }, [px, py] = at(x), weg = (a: number, b: number) => { const n = Math.max(2, Math.ceil((b - a) * 24)); return Array.from({ length: n + 1 }, (_, i) => { const [p, q] = at(a + (b - a) * i / n); return `${i ? 'L' : 'M'}${p.toFixed(1)} ${q.toFixed(1)}`; }).join(''); };
  const dick = (q: number) => 5 + 13 * Math.sqrt(wasser(Math.max(1, q), adh) / 180), tropf = x > 1 && x < 5 && (x < 2.5 || (adh && x > 4) || (x > 3 && x < 4)), salz = x > 2.62 && x < 3.05, wo = NEPHRON[Math.min(4, Math.floor(x))], salzig = seg(u, .5, .6);
  return <div ref={ref} class="plot f3"><svg width={W} height={y2 + 40} role="img" aria-label={`${wo}: ${fmt(wasser(x, adh), 1)} Liter Wasser und ${fmt(Math.round(zucker(x)))} Gramm Glucose sind noch im Rohr`}>
    <g transform={`scale(${sc})`}><rect width="340" height="78" rx="18" class="f3-ri0" /><rect y="82" width="340" height="92" rx="18" class="f3-ma" />{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={18 + (i * 71) % 307} cy={90 + (i * 29) % 77} r="2.2" class="f3-sa" opacity={salzig * .85 + .1} />)}
      <path d="M8 30C24 30 30 36 38 42M38 54C30 60 22 64 8 64" class="f3-gf" /><circle cx="46" cy="47" r="19" class="f3-bo" /><path d="M36 44c4-10 12-8 11 0s9 9 9 1-8-9-11-2-4 12 3 12 8-5 6-9" class="f3-gk" />
      <path d={weg(.45, 5)} class="f3-ro" />{Array.from({ length: Math.ceil(Math.max(.01, x - .45) / .1) }, (_, i) => { const a = .45 + i * .1; return <path key={i} d={weg(a, Math.max(a + .01, Math.min(x, a + .1)))} class="f3-rw" style={{ strokeWidth: dick(a) }} />; })}
      {tropf && [0, 1, 2].map(i => { const q = (u * 30 + i / 3) % 1, s = i % 2 ? 1 : -1; return <circle key={i} cx={px + s * (10 + q * 20)} cy={py + (i - 1) * 7} r="4" class="f3-wa" opacity={Math.min(1, (1 - q) * 3)} />; })}{salz && [0, 1, 2].map(i => { const q = (u * 30 + i / 3) % 1; return <circle key={i} cx={px + 10 + q * 20} cy={py + (i - 1) * 9} r="3.4" class="f3-sa" opacity={Math.min(1, (1 - q) * 3)} />; })}
      {adh && x > 3.9 && [104, 122, 140].map(y => <g key={y} opacity={seg(x, 3.9, 4.2)}><rect x="269" y={y - 5} width="8" height="10" rx="3" class="f3-ka" /><rect x="287" y={y - 5} width="8" height="10" rx="3" class="f3-ka" /></g>)}<circle cx={px} cy={py} r="6.5" class="f-p b" /></g>
    <text class="f-l" x="10" y={17 * k + 2}>Rinde</text><text class="f-l" x="10" y={168 * sc - 4}>Mark</text>
    <text class="f-l a" x="0" y={y1 - 11}>Wasser (l)</text><text class="f-l b" x="84" y={y1 - 11}>Glucose (g)</text><text class="tk" x={W - R} y={y1 - 11} text-anchor="end">pro Tag</text>
    {[0, 60, 120, 180].map(t => <g key={t}><line class="gridl" x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} /><text class="tk" x={L - 7} y={Y(t) + 4} text-anchor="end">{t}</text></g>)}{[1, 2, 3, 4].map(t => <line key={t} class="gridl v" x1={X(t)} x2={X(t)} y1={y1} y2={y2} />)}
    {(['Filter', 'prox.', 'Henle', 'distal', W < 300 ? 'Rohr' : 'Sammel.']).map((n, i) => <text key={n} class={`tk ${Math.min(4, Math.floor(x)) === i ? 'f3-hi' : ''}`} x={X(i + .5)} y={y2 + 18} text-anchor="middle">{n}</text>)}
    <path d={curve(zucker, 0, 5, X, Y)} class="f-c b dim" /><path d={curve(q => wasser(q, adh), 0, 5, X, Y)} class="f-c a dim" /><path d={curve(zucker, 0, x, X, Y)} class="f-c b" /><path d={curve(q => wasser(q, adh), 0, x, X, Y)} class="f-c a" /><circle cx={X(x)} cy={Y(zucker(x))} r="6" class="f-p b" /><circle cx={X(x)} cy={Y(wasser(x, adh))} r="7" class="f-p a" /></svg>
    <Out a={['Wasser im Rohr', `${fmt(wasser(x, adh), wasser(x, adh) < 10 ? 1 : 0)} l`, 'pro Tag']} b={['Glucose im Rohr', `${fmt(Math.round(zucker(x)))} g`, x > 1.7 ? 'alles wieder im Blut' : 'pro Tag']} /></div>;
}

/* ═════════ Nah sehen strengt an ═════════ */
const LIN_C: Record<string, Chap[]> = {
  normal: [
    { at: 0, s: .08, n: 'In die Ferne schauen', t: 'Das Licht kommt fast parallel an. Der Muskel ist **entspannt**, sein Ring ist weit, die Fasern ziehen die Linse flach. Das Bild liegt genau auf der Netzhaut.' },
    { at: .2, s: .36, n: 'Etwas kommt näher', t: 'Aus der Nähe laufen die Strahlen auseinander. Mit flacher Linse träfen sie sich erst **hinter** der Netzhaut, das Bild wird unscharf.' },
    { at: .46, s: .68, n: 'Angespannt heißt: Fasern locker', t: 'Der Ringmuskel spannt sich an und wird **enger**. Die Fasern erschlaffen, und die Linse kugelt sich von selbst ab. Sie wird nicht gezogen, sie wird losgelassen.', trap: true },
    { at: .78, s: .98, n: 'Scharf, aber anstrengend', t: 'Die rundere Linse bricht stärker, das Bild ist wieder scharf. Mit dem Alter wird sie steif. Dann fehlt das Abkugeln, und es braucht eine **Lesebrille**.' }],
  kurz: [
    { at: 0, s: .1, n: 'Das Auge ist zu lang', t: 'Strahlen aus der Ferne treffen sich schon **vor** der Netzhaut. In der Ferne ist alles unscharf, obwohl die Linse schon so flach ist wie möglich.' },
    { at: .28, s: .45, n: 'In der Nähe klappt es', t: 'Kommt der Gegenstand näher, wandert das Bild nach hinten auf die Netzhaut. Kurzsichtig heißt: In der **Nähe** siehst du gut.', trap: true },
    { at: .6, s: .9, n: 'Eine Linse, die streut', t: 'Eine **Zerstreuungslinse** mit negativer Dioptrienzahl spreizt die Strahlen vorher auf. So rutscht das Bild nach hinten.' }],
  weit: [
    { at: 0, s: .1, n: 'Das Auge ist zu kurz', t: 'Die Strahlen treffen die Netzhaut, bevor sie sich vereinen. Der Schärfepunkt läge **dahinter**.' },
    { at: .28, s: .5, n: 'Der Muskel arbeitet ständig', t: 'Junge Augen gleichen das für die Ferne aus, indem sie die Linse abkugeln. Darum sehen viele Weitsichtige in der Ferne scharf, bekommen aber leicht **Kopfschmerzen**.', trap: true },
    { at: .64, s: .92, n: 'Eine Linse, die sammelt', t: 'Eine **Sammellinse** mit positiver Dioptrienzahl nimmt dem Auge die Arbeit ab. Der Muskel kann sich wieder entspannen.' }],
};
function LinseF({ u, v }: { u: number; v: string }) {
  const [ref, W] = useBuehne(), Lm = AUGE[v as 'normal' | 'kurz' | 'weit'], kor = korrektur(Lm), nahE = v === 'normal' ? 4 * seg(u, .16, .34) : v === 'kurz' ? -kor * seg(u, .22, .42) * (1 - seg(u, .54, .62)) : 0, akk = v === 'normal' ? 4 * seg(u, .46, .66) : v === 'weit' ? kor * seg(u, .28, .46) * (1 - seg(u, .7, .84)) : 0, glas = v === 'kurz' ? seg(u, .62, .7) : v === 'weit' ? seg(u, .62, .7) : 0, stark = v === 'kurz' ? seg(u, .7, .84) : seg(u, .7, .84), b = bildweite(P0 + akk, nahE, kor * stark), daneben = (b - Lm) * 1000, scharf = Math.abs(daneben) < .15;
  // Zeichnung: Augenlänge in Pixeln, Abweichungen vierfach vergrößert
  const H = 246, cy = 92, S = Math.min(1, W / 320), r = 66 * S, lang = (Lm - AUGE.normal) * 1000 * 9 * S, cx = W - r - 34 * S - (v === 'normal' ? 0 : lang / 2), lx = cx - r + 16 * S, netz = cx + r + lang, F = netz + clamp(daneben * 14 * S, -52 * S, 46 * S), h = 23 * S, oN = nahE / 4, ox = mix(-140, Math.max(24, W * .09), Math.min(1, oN * 1.6)), bx = lx - 40 * S;
  const an = clamp(akk / 4), dl = (6 + 5.5 * an) * S, hl = (31 - 4 * an) * S, ry = (s: number) => cy + s * h, strahl = (s: number) => { const y0 = nahE > .1 ? mix(ry(s * .98), cy, clamp(oN * 1.2)) : ry(s), yb = mix(y0, ry(s), clamp((bx - ox) / (lx - ox))), kn = glas > .5 && stark > 0 ? ry(s) - s * (kor < 0 ? -1 : 1) * stark * -5 * S * (kor < 0 ? -1 : 1) : yb, m = (cy - ry(s)) / (F - lx); return `M${Math.max(-10, ox).toFixed(1)} ${(nahE > .1 ? cy : mix(yb, kn, stark)).toFixed(1)}L${bx.toFixed(1)} ${(glas > .5 ? mix(yb, kn, stark) : yb).toFixed(1)}L${lx} ${ry(s)}L${netz.toFixed(1)} ${(ry(s) + m * (netz - lx)).toFixed(1)}`; };
  const rx = 58 * S, ryy = H - 50 * S, ring = (33 - 8 * an) * S, li = (17 - 1.5 * an) * S;
  return <div ref={ref} class="plot f3"><svg width={W} height={H} role="img" aria-label={`Ziliarmuskel ${an > .15 ? 'angespannt' : 'entspannt'}, Linse ${an > .15 ? 'rund' : 'flach'}, Bild ${scharf ? 'scharf auf der Netzhaut' : daneben > 0 ? 'hinter der Netzhaut' : 'vor der Netzhaut'}`}>
    <path d={`M${lx - 2} ${cy - 44 * S}A${r} ${r} 0 0 1 ${cx} ${cy - r}h${Math.max(0, lang)}A${r} ${r} 0 0 1 ${cx + Math.max(0, lang)} ${cy + r}H${cx}A${r} ${r} 0 0 1 ${lx - 2} ${cy + 44 * S}`} class="f3-au" transform={lang < 0 ? `translate(${cx + r + lang} 0) scale(${(2 * r + lang) / (2 * r)} 1) translate(${-(cx + r)} 0)` : undefined} />
    <path d={`M${lx - 2} ${cy - 44 * S}Q${lx - 34 * S} ${cy} ${lx - 2} ${cy + 44 * S}`} class="f3-ho" />
    {[-1, 1].map(s => <g key={s}><circle cx={lx + 2} cy={cy + s * (hl + (15 - 6 * an) * S)} r={(7 + 2.5 * an) * S} class="f3-zm" /><path d={`M${lx} ${cy + s * hl}Q${lx + 7 * an * S} ${cy + s * (hl + 4 * S)} ${lx + 1} ${cy + s * (hl + (9 - 6 * an) * S)}`} class="f3-zf" /></g>)}<ellipse cx={lx} cy={cy} rx={dl} ry={hl} class="f3-li" />
    <path d={strahl(1)} class="f3-s" /><path d={strahl(-1)} class="f3-s" />{F > netz + 2 && <path d={`M${netz} ${ry(1) + (cy - ry(1)) / (F - lx) * (netz - lx)}L${F} ${cy}L${netz} ${ry(-1) + (cy - ry(-1)) / (F - lx) * (netz - lx)}`} class="f3-s str" />}<circle cx={F} cy={cy} r="5" class={`f3-fo ${scharf ? 'ok' : ''}`} />
    {glas > 0 && <path opacity={glas} class="f3-gl" d={kor < 0 ? `M${bx - 9 * S} ${cy - 40 * S}h${18 * S}Q${bx - 1} ${cy} ${bx + 9 * S} ${cy + 40 * S}h${-18 * S}Q${bx + 1} ${cy} ${bx - 9 * S} ${cy - 40 * S}Z` : `M${bx} ${cy - 40 * S}Q${bx + 15 * S} ${cy} ${bx} ${cy + 40 * S}Q${bx - 15 * S} ${cy} ${bx} ${cy - 40 * S}Z`} />}
    {nahE > .1 ? <g transform={`translate(${ox.toFixed(1)} ${cy})`}><path d="M0 24V4M0 16q9-1 10-9M0 20q-9-1-10-9" class="f3-bl" /><circle r="7" cy="-3" class="f-ball" /></g> : <text class="tk" x="0" y={cy - h - 9}>aus der Ferne</text>}
    <g transform={`translate(${rx} ${ryy})`}><circle r={43 * S} class="f3-au" /><circle r={(43 * S + ring) / 2} class="f3-rm" style={{ strokeWidth: 43 * S - ring }} />{Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), n = Math.sin(a), q = (ring + li) / 2, w = 4 * an * S; return <path key={i} d={`M${c * li} ${n * li}Q${c * q - n * w} ${n * q + c * w} ${c * ring} ${n * ring}`} class="f3-zf" />; })}<circle r={li} class="f3-li" /></g>
    <text class="f-l" x={rx + 54 * S} y={ryy - 12}>Von vorn: Ring {an > .15 ? 'eng' : 'weit'},</text><text class="f-l" x={rx + 54 * S} y={ryy + 6}>Fasern {an > .15 ? 'schlaff' : 'gespannt'},</text><text class="f-l" x={rx + 54 * S} y={ryy + 24}>Linse {an > .15 ? 'rund' : 'flach'}</text></svg>
    <Out a={['Ziliarmuskel', an > .15 ? 'angespannt' : 'entspannt', glas > .5 ? `Brille mit ${fmt(Math.round(kor * stark * 10) / 10, 1)} dpt` : undefined]} b={['Bild auf der Netzhaut', <span class="f3-e" style={{ filter: `blur(${Math.min(5, Math.abs(daneben) * 3).toFixed(1)}px)` }}>E</span>, scharf ? 'scharf' : daneben > 0 ? 'Schärfe liegt dahinter' : 'Schärfe liegt davor']} /></div>;
}

/* ═════════ Zwei Arten zu bremsen ═════════ */
const HEM_C: Record<string, Chap[]> = {
  komp: [
    { at: 0, s: .22, n: 'Ohne Hemmstoff', t: 'Mehr Substrat heißt mehr Tempo, bis alle Enzyme beschäftigt sind: **V~max~**. Die Substratmenge bei halber Höchstgeschwindigkeit heißt **K~M~**, hier 2.' },
    { at: .3, s: .4, n: 'Ein Doppelgänger', t: 'Der Hemmstoff sieht dem Substrat ähnlich und setzt sich ins **aktive Zentrum**. Solange er dort sitzt, passt kein Substrat hinein.' },
    { at: .48, s: .62, n: 'Bei wenig Substrat bremst er stark', t: 'Jetzt braucht es dreimal so viel Substrat für das halbe Tempo. **K~M~ steigt** von 2 auf 6.' },
    { at: .76, s: .98, n: 'Viel Substrat verdrängt ihn', t: 'Beide kämpfen um denselben Platz, und die Mehrheit gewinnt. Mit genug Substrat wird das alte Tempo fast erreicht: **V~max~ bleibt gleich**.', trap: true }],
  nicht: [
    { at: 0, s: .22, n: 'Ohne Hemmstoff', t: 'Die Ausgangslage ist dieselbe: V~max~ ist 100, K~M~ ist 2.' },
    { at: .3, s: .4, n: 'Er sitzt daneben', t: 'Dieser Hemmstoff bindet an **einer anderen Stelle** und verformt das Enzym. Das Substrat passt noch hinein, wird aber nicht mehr umgesetzt.' },
    { at: .48, s: .62, n: 'Wer frei ist, arbeitet normal', t: 'Die Enzyme ohne Hemmstoff sind unverändert. Das halbe Tempo der neuen Kurve liegt deshalb wieder bei 2: **K~M~ bleibt gleich**.' },
    { at: .76, s: .98, n: 'Mehr Substrat hilft nicht', t: 'Es gibt keinen Platz, um den man kämpfen könnte. Die Hälfte der Enzyme fällt aus, also **sinkt V~max~** auf die Hälfte.', trap: true }],
};
function Hemmung({ u, v }: { u: number; v: string }) {
  const [ref, W] = useBuehne(), art = v as 'komp' | 'nicht', mit = u > .34, sw: [number, number][] = [[0, 0], [.1, 2], [.24, 20], [.34, 20], [.35, 0], [.46, 0], [.6, art === 'komp' ? 6 : 2], [.72, art === 'komp' ? 6 : 2], [.94, 20]], S = ramp(u, sw), e = enzym(S, mit ? art : undefined), hem = seg(u, .35, .43), L = 36, R = 12, y1 = 150, y2 = 288, X = (q: number) => L + q / ENZYM.S * (W - L - R), Y = (q: number) => y2 - q / 108 * (y2 - y1);
  const N = 6, ew = Math.min(58, (W - 8) / N), i = ENZYM[art], es = art === 'komp' ? S / (S + ENZYM.K * (1 + (mit ? i : 0))) : S / (S + ENZYM.K), ei = mit && art === 'komp' ? ENZYM.K * i / (S + ENZYM.K * (1 + i)) : 0, ord = [2, 4, 0, 5, 1, 3], k = ew / 58;
  const zeig = u > .1 && u < .34 ? 1 - seg(u, .27, .33) : 0, kn = mit ? seg(u, .56, .6) : 0, V2 = seg(u, .86, .93);
  return <div ref={ref} class="plot f3"><svg width={W} height={y2 + 40} role="img" aria-label={`Substrat ${fmt(S, 1)} Millimol pro Liter, Geschwindigkeit ${fmt(Math.round(e.v))} Prozent${mit ? ', mit Hemmstoff' : ''}`}>
    <rect width={W} height="112" rx="18" class="f3-zp" />
    {Array.from({ length: N }, (_, n) => { const q = (ord[n] + .5) / N, aus = mit && art === 'nicht' && ord[n] % 2 === 0, voll = q < es, komp = !voll && q < es + ei + (mit && S < .3 && art === 'komp' ? 1 : 0), x = (W - ew * N) / 2 + ew * (n + .5), a = (u * 60 + n * .37) % 1; return <g key={n} transform={`translate(${x.toFixed(1)} 66) scale(${k.toFixed(2)})`}>
      <path d={aus ? 'M-22 6a22 22 0 0 0 44 0c0-13-7-21-13-23l-6 11h-9l-5-8c-6 2-11 8-11 20Z' : 'M-22 6a22 22 0 0 0 44 0c0-13-6-20-13-22a9.5 9.5 0 0 1-18 0c-7 2-13 9-13 22Z'} class={`f3-en ${aus ? 'aus' : ''}`} style={{ opacity: aus ? 1 - .35 * hem : 1 }} />
      {voll && <circle cy={aus ? -17 : -16 - (a > .8 ? (a - .8) * 90 : 0)} r="8.5" class="f3-su" opacity={a > .8 && !aus ? 1 - (a - .8) * 4 : 1} />}{komp && <path d={`M0 ${-25 - 26 * (1 - hem)}l8.5 8.5-8.5 8.5-8.5-8.5Z`} class="f3-he" opacity={hem} />}{aus && <path d={`M${20 + 24 * (1 - hem)} 10l9 9-9 9-9-9Z`} class="f3-he" opacity={hem} />}</g>; })}
    {Array.from({ length: 16 }, (_, n) => { const o = clamp(S / 20 * 16 - n + .5), x = 14 + (n * .618 % 1) * (W - 28) + Math.sin(u * 40 + n) * 5, y = 12 + n * 11 % 23; return <circle key={n} cx={x} cy={y} r="5.5" class="f3-su" opacity={o * .9} />; })}
    <g transform="translate(12 104)"><circle cx="2" cy="-4" r="5" class="f3-su" /><text class="tk" x="12" y="0">Substrat</text><g opacity={hem}><path d="M80-10l6 6-6 6-6-6Z" class="f3-he" /><text class="tk" x="92" y="0">Hemmstoff</text></g></g>
    <text class="f-l" x="0" y={y1 - 14}>Tempo (%)</text>{[0, 50, 100].map(t => <g key={t}><line class="gridl" x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} /><text class="tk" x={L - 7} y={Y(t) + 4} text-anchor="end">{t}</text></g>)}{[0, 5, 10, 15, 20].map(t => <text key={t} class="tk" x={X(t)} y={y2 + 17} text-anchor="middle">{t}</text>)}<text class="tk" x={W - R} y={y2 + 34} text-anchor="end">Substrat (mmol/l)</text>
    <path d={curve(q => enzym(q).v, 0, 20, X, Y)} class={`f-c a ${mit ? '' : 'dim'}`} opacity={mit ? .75 : 1} />{!mit && <path d={curve(q => enzym(q).v, 0, S, X, Y)} class="f-c a" />}{mit && <><path d={curve(q => enzym(q, art).v, 0, 20, X, Y)} class="f-c b dim" opacity={hem} /><path d={curve(q => enzym(q, art).v, 0, S, X, Y)} class="f-c b" /></>}
    {zeig > 0 && <g opacity={zeig}><path class="lk-g" d={`M${L} ${Y(50)}H${X(2)}V${y2}`} style={{ '--mk': 'var(--ink2)' }} /><text class="f-l a" x={X(2) + 8} y={y2 - 8}>K<tspan class="f3-m" dy="3">M</tspan><tspan dy="-3"> = 2</tspan></text></g>}{kn > 0 && <g opacity={kn}><path class="lk-g" d={`M${L} ${Y(e.V / 2)}H${X(e.K)}V${y2}`} style={{ '--mk': 'var(--ink2)' }} /><text class="f-l b" x={X(e.K) + 8} y={y2 - 8}>K<tspan class="f3-m" dy="3">M</tspan><tspan dy="-3"> = {e.K}</tspan></text></g>}
    <text class="f-l a" x={W - R} y={Y(enzym(20).v) - 9} text-anchor="end">{mit ? 'ohne Hemmstoff' : ''}</text>{V2 > 0 && <text class="f-l b" x={W - R} y={Y(enzym(20, art).v) + 22} text-anchor="end" opacity={V2}>mit Hemmstoff</text>}
    <circle cx={X(S)} cy={Y(e.v)} r="7" class={`f-p ${mit ? 'b' : 'a'}`} /></svg>
    <Out a={['Substrat', `${fmt(S, 1)} mmol/l`]} b={['Tempo', `${fmt(Math.round(e.v))} %`, mit ? `ohne Hemmstoff ${fmt(Math.round(enzym(S).v))} %` : 'vom Höchsttempo']} /></div>;
}

export const DEF_3: Record<Extract<FilmId, 'atmung' | 'protein' | 'niere' | 'linse' | 'hemmung'>, Def> = {
  atmung: { secs: 42, chaps: () => ATM_C, stage: Atmung },
  protein: { secs: 44, chaps: () => PRO_C, stage: Protein },
  niere: { secs: 38, tabs: [['mit', 'Mit ADH'], ['ohne', 'Ohne ADH']], chaps: v => NIE_C[v], stage: NiereF },
  linse: { secs: 32, tabs: [['normal', 'Normal'], ['kurz', 'Kurzsichtig'], ['weit', 'Weitsichtig']], chaps: v => LIN_C[v], stage: LinseF },
  hemmung: { secs: 36, tabs: [['komp', 'Kompetitiv'], ['nicht', 'Nicht kompetitiv']], chaps: v => HEM_C[v], stage: Hemmung },
};
