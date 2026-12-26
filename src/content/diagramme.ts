import { author, numeric, statements } from '../core/author';
import { fmt } from '../lib/format';
import type { Rng } from '../lib/rng';
import type { AreaContent, Figure, LookStep, Mark, Trap } from '../core/types';

const x = author('diagramme');
type S = [string, boolean, string, Mark[]?];
/** Eine Idee, zwei Fassungen: zufällig die richtige oder die falsche Aussage. marks: Stellen, an denen man es abliest */
const tf = (r: Rng, yes: string, no: string, why: string, marks?: Mark[]): S => (r.chance(.5) ? [yes, true, why, marks] : [no, false, why, marks]);
/* Kurzschreibweisen für Markierungen */
const pt = (s: number, x: number, t?: string): Mark => ({ m: 'pt', s, x, t }), xy = (x: number, y: number, t?: string): Mark => ({ m: 'xy', x, y, t }), dy = (s: number, a: number, b: number, t?: string): Mark => ({ m: 'dy', s, a, b, t }), seg = (s: number, a: number, b: number, t?: string): Mark => ({ m: 'seg', s, a, b, t });
const gap = (x: number, y: number, y2: number, t?: string): Mark => ({ m: 'gap', x, y, y2, t }), hl = (y: number, t?: string): Mark => ({ m: 'h', y, t }), vl = (x: number, t?: string, x2?: number): Mark => ({ m: 'v', x, x2, t }), bar = (i: number, s = 0, t?: string): Mark => ({ m: 'bar', i, s, t }), cell = (r: number, ...c: number[]): Mark[] => c.map(c => ({ m: 'cell', r, c }));
/** Stellen, an denen ein Linienzug eine Höhe kreuzt */
const cross = (p: [number, number][], y: number) => p.slice(1).flatMap((b, i) => { const a = p[i]; return (a[1] - y) * (b[1] - y) < 0 || b[1] === y ? [a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])] : []; });
const trap = (t: string, marks: Mark[]): LookStep => ({ head: 'Falle', t, marks, trap: true });
/** Drei Aussagen aus einem Vorrat berechneter Aussagen */
const ask = (r: Rng, q: string, fig: Figure, pool: S[], ex = '') => statements(r, q, r.sample(pool, 3), ex, { fig, ask: 'Welche der Aussagen lassen sich aus den Daten ableiten?' });
const range = (a: number, b: number, s: number) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => +(a + i * s).toFixed(4));
const f1 = (n: number) => fmt(n, 1);

/* ───────── Ablesen ───────── */
x.skill('ablesen');
x.gen('spiegel', 1, r => {
  const peakA = r.pick([12, 14, 16]), peakB = r.pick([8, 9]), lo = r.pick([4, 5]), hi = r.pick([10, 11]);
  const A: [number, number][] = [[0, 0], [1, peakA], [2, peakA * .75], [3, peakA * .5], [4, peakA * .35], [6, peakA * .15], [8, peakA * .06], [10, 0.3], [12, 0]];
  const B: [number, number][] = [[0, 0], [1, 2], [2, 5], [3, 7], [4, peakB], [6, peakB - .4], [8, 6.4], [10, 5.5], [12, 3]];
  const fig: Figure = { k: 'line', x: { label: 'Zeit nach Einnahme (h)', min: 0, max: 12, ticks: range(0, 12, 2) }, y: { label: 'Plasmakonzentration (mg/l)', min: 0, max: 18, ticks: range(0, 18, 2) }, series: [{ name: 'Präparat A', pts: A }, { name: 'Präparat B', pts: B }] };
  return ask(r, `Zwei Präparate enthalten denselben Wirkstoff in gleicher Dosis. Die Abbildung zeigt den Verlauf der Plasmakonzentration nach einmaliger Einnahme. Wirksam ist der Stoff ab ${lo} mg/l, oberhalb von ${hi} mg/l treten Nebenwirkungen auf.`, fig, [
    tf(r, 'Bei Präparat A sind vorübergehend Nebenwirkungen zu erwarten, bei Präparat B nicht.', 'Bei beiden Präparaten sind vorübergehend Nebenwirkungen zu erwarten.', `A erreicht ${peakA} mg/l (über ${hi}), B höchstens ${peakB} mg/l.`, [hl(hi, 'Nebenwirkungen'), pt(0, 1), pt(1, 4)]),
    tf(r, 'Präparat B wirkt länger als Präparat A.', 'Präparat A wirkt länger als Präparat B.', `B liegt von etwa 2 h bis nach 10 h im Bereich ab ${lo} mg/l, A fällt schon zwischen 3 und 5 h darunter.`, [hl(lo, 'wirksam ab'), ...[A, B].map((q, i) => { const c = cross(q, lo); return seg(i, c[0], c[c.length - 1]); })]),
    tf(r, 'Präparat A wirkt schneller als Präparat B.', 'Beide Präparate erreichen ihr Maximum zur selben Zeit.', 'A hat das Maximum nach 1 h, B erst nach 4 h.', [pt(0, 1, '1 h'), pt(1, 4, '4 h')]),
    ['Eine Stunde nach der Einnahme ist die Konzentration bei A mehr als doppelt so hoch wie bei B.', true, `A: ${peakA} mg/l, B: 2 mg/l.`, [pt(0, 1), pt(1, 1)]],
    ['Präparat B enthält weniger Wirkstoff als Präparat A.', false, 'Der Text sagt: gleiche Dosis. Die Kurven unterscheiden sich durch die Geschwindigkeit der Freisetzung.'],
  ]);
}, 130);

x.gen('phopt', 1, r => {
  const [a, b, c] = r.shuffle([[2, 1.3], [7, 1.5], [8.5, 1.2]] as const).map(([m, w], i) => ({ m, w, n: ['Enzym 1', 'Enzym 2', 'Enzym 3'][i] }));
  const es = [a, b, c], act = (e: typeof a, p: number) => 100 * Math.exp(-((p - e.m) ** 2) / (2 * e.w ** 2));
  const fig: Figure = { k: 'line', x: { label: 'pH-Wert', min: 0, max: 12, ticks: range(0, 12, 1) }, y: { label: 'Aktivität (% des Maximums)', min: 0, max: 100, ticks: range(0, 100, 20) }, series: es.map(e => ({ name: e.n, pts: range(0, 12, .25).map(p => [p, +act(e, p).toFixed(1)] as [number, number]) })) };
  const acid = es.find(e => e.m === 2)!, neu = es.find(e => e.m === 7)!, bas = es.find(e => e.m === 8.5)!, ix = (e: typeof a) => es.indexOf(e), half = (e: typeof a) => { const h = e.w * Math.sqrt(2 * Math.log(2)); return seg(ix(e), e.m - h, e.m + h); };
  return ask(r, 'Die Aktivität dreier Enzyme wurde bei verschiedenen pH-Werten gemessen und jeweils auf ihren höchsten Wert (= 100 %) bezogen.', fig, [
    tf(r, `Im Magensaft (pH ≈ 2) ist am ehesten ${acid.n} wirksam.`, `Im Magensaft (pH ≈ 2) ist am ehesten ${bas.n} wirksam.`, `${acid.n} hat sein Maximum bei pH 2, die anderen sind dort praktisch unwirksam.`, [vl(2, 'Magensaft'), pt(ix(acid), 2, '')]),
    tf(r, `Bei pH 8 erreichen ${neu.n} und ${bas.n} beide mehr als die Hälfte ihrer maximalen Aktivität.`, `Bei pH 8 ist ${neu.n} unwirksam.`, `Bei pH 8 liegen beide Kurven deutlich über 50 %.`, [hl(50, 'Hälfte'), pt(ix(neu), 8), pt(ix(bas), 8)]),
    [`${bas.n} setzt bei pH 8,5 mehr Substrat pro Minute um als ${acid.n} bei pH 2.`, false, 'Alle Kurven sind auf ihr **eigenes** Maximum bezogen. Über den absoluten Umsatz sagt das Diagramm nichts.', [pt(ix(acid), 2, 'eigene 100 %'), pt(ix(bas), 8.5, 'eigene 100 %')]],
    tf(r, `Bei keinem der gemessenen pH-Werte erreichen alle drei Enzyme zugleich mehr als 50 % ihrer Aktivität.`, `Bei pH 5 erreichen alle drei Enzyme mehr als 50 % ihrer Aktivität.`, `${acid.n} liegt nur bis etwa pH 3,5 über 50 %, ${neu.n} erst ab etwa pH 5,2 und ${bas.n} erst ab etwa pH 7,1.`, [hl(50, 'Hälfte'), ...es.map(half)]),
  ], 'Achte bei „% des Maximums“ immer darauf, **wessen** Maximum gemeint ist.');
}, 130);

x.gen('spiro', 2, r => {
  const vt = r.pick([.5, .6, .4]), per = r.pick([3, 4, 5]), frc = r.pick([2.4, 2.6]), top = r.pick([5.4, 5.8, 6]), low = r.pick([1.2, 1.4]);
  const pts: [number, number][] = [];
  for (let t = 0; t <= per * 3; t += .1) pts.push([+t.toFixed(2), +(frc + vt / 2 - vt / 2 * Math.cos(2 * Math.PI * t / per)).toFixed(3)]);
  const t0 = per * 3, seg = (a: number, b: number, d: number, s: number) => { for (let t = .1; t <= d + .001; t += .1) pts.push([+(s + t).toFixed(2), +(a + (b - a) * (.5 - .5 * Math.cos(Math.PI * t / d))).toFixed(3)]); };
  seg(frc, top, 2, t0); seg(top, low, 3, t0 + 2); seg(low, frc, 2, t0 + 5);
  const end = Math.ceil(t0 + 7), vc = top - low, freq = 60 / per, mv = vt * freq;
  const fig: Figure = { k: 'line', x: { label: 'Zeit (s)', min: 0, max: end + (end % 2), ticks: range(0, end + (end % 2), 2) }, y: { label: 'Lungenvolumen (l)', min: 0, max: 7, ticks: range(0, 7, 1) }, series: [{ name: 'Volumen', pts }], note: `Ruheatmung zwischen ${fmt(frc)} l und ${fmt(frc + vt)} l; höchster Wert ${fmt(top)} l, tiefster Wert ${fmt(low)} l.` };
  const kind = r.int(0, 1);
  if (kind) return { q: 'Die Abbildung zeigt das Lungenvolumen einer Person: zuerst drei ruhige Atemzüge, dann eine maximale Einatmung und eine maximale Ausatmung.', ask: 'Wie groß ist das Atemminutenvolumen in Ruhe (Volumen pro Atemzug · Atemzüge pro Minute)?', fig,
    ...numeric(r, mv, [[(frc + vt) * freq, 'Gemeint ist nur das **bewegte** Volumen, nicht der Gesamtinhalt der Lunge.', 'ablesen'], [vt * per, 'Die Dauer eines Atemzugs ist nicht die Frequenz.', 'kehrwert'], [vc * freq, 'Das wäre bei maximalen Atemzügen.', 'begriff'], [vt * 3, 'Drei Atemzüge dauern keine Minute.', 'einheit']] as [number, string, Trap][], n => `${fmt(n, 1)} l/min`),
    ex: `Atemzug: ${fmt(vt)} l. Ein Atemzug dauert ${per} s → ${freq} pro Minute. ${fmt(vt)} · ${freq} = ${fmt(mv, 1)} l/min.`,
    look: { steps: [{ head: 'Volumen', t: `Ein ruhiger Atemzug bewegt ${fmt(vt)} l: von ${fmt(frc)} bis ${fmt(frc + vt)} l.`, marks: [hl(frc), gap(per / 2, frc, frc + vt, `${fmt(vt)} l`)] }, { head: 'Zeit', t: `Von Tal zu Tal vergehen ${per} s: 60 : ${per} = ${freq} Atemzüge pro Minute.`, marks: [vl(0, `${per} s`, per)] }, { head: 'Rechnen', t: `${fmt(vt)} l · ${freq} = **${fmt(mv, 1)} l/min**`, marks: [vl(0, `${per} s`, per), gap(per / 2, frc, frc + vt, `${fmt(vt)} l`)] }, trap(`Die Höhe der Kurve ist der ganze Inhalt der Lunge (${fmt(frc + vt)} l). Gefragt ist nur, was sich pro Atemzug bewegt.`, [pt(0, per / 2)])] } };
  return ask(r, 'Die Abbildung zeigt das Lungenvolumen einer Person: zuerst drei ruhige Atemzüge, dann eine maximale Einatmung und eine maximale Ausatmung.', fig, [
    tf(r, `Die Person atmet in Ruhe etwa ${freq}-mal pro Minute.`, `Die Person atmet in Ruhe etwa ${per}-mal pro Minute.`, `Ein Atemzug dauert ${per} s: 60 : ${per} = ${freq}.`, [vl(0, `${per} s`, per)]),
    tf(r, `Mit einer maximalen Ausatmung nach maximaler Einatmung werden ${f1(vc)} l ausgeatmet.`, `Mit einer maximalen Ausatmung nach maximaler Einatmung werden ${f1(top)} l ausgeatmet.`, `${f1(top)} − ${f1(low)} = ${f1(vc)} l. Ein Rest von ${f1(low)} l bleibt immer in der Lunge.`, [hl(low), gap(t0 + 2, low, top, `${f1(vc)} l`)]),
    [`Auch nach maximaler Ausatmung bleibt Luft in der Lunge.`, true, `Der tiefste Wert ist ${f1(low)} l, nicht 0.`, [pt(0, t0 + 5, `${f1(low)} l`)]],
    tf(r, `Nach einer normalen Ausatmung könnte die Person noch ${f1(frc - low)} l zusätzlich ausatmen.`, `Nach einer normalen Ausatmung kann die Person nichts mehr ausatmen.`, `${f1(frc)} − ${f1(low)} = ${f1(frc - low)} l Reserve.`, [hl(frc), gap(t0 + 5, low, frc, `${f1(frc - low)} l`)]),
  ]);
}, 150);

x.gen('labor', 1, r => {
  const n = ['Hämoglobin (g/dl)', 'Ferritin (µg/l)', 'CRP (mg/l)', 'Kreatinin (mg/dl)'];
  const norm = ['12–16', '15–150', '< 5', '0,5–1,0'];
  const P = [
    [r.pick([8.4, 9.1]), r.pick([6, 9]), r.pick([1, 2]), .7],
    [r.pick([9.8, 10.4]), r.pick([320, 410]), r.pick([68, 85]), .8],
    [r.pick([13.1, 14.2]), r.pick([60, 95]), r.pick([2, 3]), r.pick([2.1, 2.6])],
    [r.pick([12.8, 13.6]), r.pick([12, 13]), r.pick([1, 4]), .6],
  ];
  const names = ['P1', 'P2', 'P3', 'P4'];
  const fig: Figure = { k: 'table', head: ['Messwert', 'Normbereich', ...names], rows: n.map((l, i) => [l, norm[i], ...P.map(p => fmt(p[i], 1))]) };
  return ask(r, 'Die Tabelle zeigt Blutwerte von vier Patientinnen. Ferritin ist ein Maß für die Eisenspeicher, steigt aber auch bei Entzündungen. CRP ist bei Entzündungen erhöht. Kreatinin steigt, wenn die Niere schlechter arbeitet. Bei einer Anämie liegt das Hämoglobin unter der Norm.', fig, [
    tf(r, 'Die Werte von P1 passen zu einer Anämie bei leeren Eisenspeichern.', 'Die Werte von P1 passen zu einer Anämie bei vollen Eisenspeichern.', 'Hämoglobin und Ferritin sind beide erniedrigt.', [...cell(0, 1, 2), ...cell(1, 1, 2)]),
    ['Bei P2 beweist das hohe Ferritin übervolle Eisenspeicher.', false, 'CRP ist stark erhöht – das Ferritin könnte allein durch die Entzündung gestiegen sein.', [...cell(1, 3), ...cell(2, 1, 3)]],
    tf(r, 'Nur bei P3 spricht der Kreatininwert für eine eingeschränkte Nierenfunktion.', 'Bei zwei Patientinnen spricht der Kreatininwert für eine eingeschränkte Nierenfunktion.', 'Nur P3 liegt über 1,0 mg/dl.', cell(3, 1, 4)),
    ['Bei P4 können die Eisenspeicher bereits vermindert sein, obwohl noch keine Anämie besteht.', true, 'Ferritin liegt knapp unter der Norm, Hämoglobin ist noch normal.', [...cell(0, 1, 5), ...cell(1, 1, 5)]],
    tf(r, 'Genau zwei der vier Patientinnen haben eine Anämie.', 'Genau drei der vier Patientinnen haben eine Anämie.', 'Hämoglobin unter 12 g/dl: P1 und P2.', cell(0, 1, 2, 3)),
  ]);
}, 130);

/* ───────── Absolut, relativ, Index ───────── */
x.skill('bezug');
x.gen('alters', 2, r => {
  const cats = ['20–39', '40–59', '60–79', '≥ 80'];
  const rate = [r.pick([20, 25]), r.pick([80, 100]), r.pick([300, 320]), r.pick([600, 640])], pop = [200, 250, 150, 50];
  const cases = rate.map((x2, i) => x2 * pop[i] / 100);
  const fig: Figure = { k: 'bar', cats, y: { label: 'Neuerkrankungen je 100.000 Personen und Jahr', min: 0, max: 700, ticks: range(0, 700, 100) }, series: [{ name: 'Rate', vals: rate }], note: `Einwohnerzahl der Region: ${cats.map((c, i) => `${c} Jahre: ${pop[i]}.000`).join(' · ')}` };
  const mx = cases.indexOf(Math.max(...cases)), o = cases.map((c, i) => [c, i]).sort((a, b) => b[0] - a[0]);
  const eq = o[0][0] === o[1][0];
  return ask(r, 'Die Abbildung zeigt für eine Region, wie viele von je 100.000 Personen einer Altersgruppe innerhalb eines Jahres an einer bestimmten Krankheit erkranken. Die Größe der Altersgruppen ist angegeben.', fig, [
    ['In der Gruppe ab 80 Jahren gibt es die meisten Neuerkrankungen (absolute Zahl).', mx === 3 && !eq, `Rate · Personen: ${cats.map((c, i) => `${c}: ${fmt(cases[i])}`).join(', ')} Fälle.`, cases.map((c, i) => bar(i, 0, `${fmt(c)} Fälle`))],
    tf(r, 'Das Erkrankungsrisiko einer einzelnen Person ist in der Gruppe ab 80 Jahren am höchsten.', 'Das Erkrankungsrisiko einer einzelnen Person ist in der Gruppe 60–79 Jahre am höchsten.', `Die Rate ist das Risiko: ${rate[3]} je 100.000 bei ≥ 80.`, [bar(2, 0, `${rate[2]}`), bar(3, 0, `${rate[3]}`)]),
    tf(r, `In der Gruppe 40–59 Jahre erkranken pro Jahr etwa ${fmt(cases[1])} Personen.`, `In der Gruppe 40–59 Jahre erkranken pro Jahr etwa ${fmt(rate[1])} Personen.`, `${rate[1]} je 100.000 bei 250.000 Personen: ${rate[1]} · 2,5 = ${fmt(cases[1])}.`, [bar(1, 0, `${rate[1]} je 100.000`)]),
    tf(r, `Von der Gruppe 60–79 zur Gruppe ab 80 Jahren steigt das Risiko etwa auf das Doppelte.`, `Von der Gruppe 60–79 zur Gruppe ab 80 Jahren steigt das Risiko etwa auf das Vierfache.`, `${rate[2]} → ${rate[3]}: Faktor ${f1(rate[3] / rate[2])}.`, [bar(2, 0, `${rate[2]}`), bar(3, 0, `${rate[3]}`)]),
  ], '**Rate** = Risiko pro Person. **Fallzahl** = Rate · Gruppengröße. Eine kleine Gruppe mit hoher Rate kann weniger Fälle haben.');
}, 150);

x.gen('index', 2, r => {
  const yrs = [2016, 2018, 2020, 2022, 2024], A = [100, 110, 125, 140, r.pick([160, 150])], B = [100, 105, 110, 115, r.pick([120, 125])];
  const a0 = r.pick([20, 40]), b0 = a0 * r.pick([4, 5]);
  const a1 = a0 * A[4] / 100, b1 = b0 * B[4] / 100;
  const fig: Figure = { k: 'line', x: { label: 'Jahr', min: 2016, max: 2024, ticks: yrs, fmt: n => String(n) }, y: { label: 'Behandlungen (Index, 2016 = 100)', min: 80, max: 180, ticks: range(80, 180, 20) }, series: [{ name: 'Klinik A', dots: true, pts: yrs.map((y, i) => [y, A[i]]) }, { name: 'Klinik B', dots: true, pts: yrs.map((y, i) => [y, B[i]]) }], note: `Behandlungen im Jahr 2016: Klinik A ${a0}.000 · Klinik B ${b0}.000` };
  return ask(r, 'Die Abbildung zeigt, wie sich die Zahl der Behandlungen in zwei Kliniken entwickelt hat. Der Wert des Jahres 2016 wurde jeweils gleich 100 gesetzt.', fig, [
    ['Im Jahr 2024 führt Klinik A mehr Behandlungen durch als Klinik B.', a1 > b1, `A: ${a0}.000 · ${fmt(A[4] / 100)} = ${fmt(a1)}.000; B: ${b0}.000 · ${fmt(B[4] / 100)} = ${fmt(b1)}.000.`, [pt(0, 2024, `${fmt(a1)}.000`), pt(1, 2024, `${fmt(b1)}.000`)]],
    tf(r, `In Klinik A ist die Zahl der Behandlungen von 2016 bis 2024 um ${A[4] - 100} % gestiegen.`, `In Klinik A ist die Zahl der Behandlungen von 2016 bis 2024 um ${A[4]} % gestiegen.`, `Index ${A[4]} bedeutet **auf** ${A[4]} %, also **um** ${A[4] - 100} %.`, [hl(100, 'Start'), gap(2024, 100, A[4], `+ ${A[4] - 100} %`)]),
    ['Die Zahl der **zusätzlichen** Behandlungen von 2016 bis 2024 ist in Klinik A größer als in Klinik B.', a1 - a0 > b1 - b0, `A: + ${fmt(a1 - a0)}.000, B: + ${fmt(b1 - b0)}.000.`, [pt(0, 2024, `+ ${fmt(a1 - a0)}.000`), pt(1, 2024, `+ ${fmt(b1 - b0)}.000`)]],
    ['Im Jahr 2016 führten beide Kliniken gleich viele Behandlungen durch.', false, 'Beide starten bei 100, weil das der Bezugswert ist. Die absoluten Zahlen stehen unter der Abbildung.', [pt(0, 2016, 'gleich 100 gesetzt')]],
    tf(r, 'Prozentual wächst Klinik A stärker als Klinik B.', 'Prozentual wächst Klinik B stärker als Klinik A.', `Index 2024: A ${A[4]}, B ${B[4]}.`, [pt(0, 2024), pt(1, 2024)]),
  ], 'Ein Index zeigt nur die **relative** Entwicklung. Für absolute Vergleiche brauchst du die Ausgangswerte.');
}, 150);

x.gen('energie', 1, r => {
  const cats = ['25 %', '50 %', '75 %', '90 %'], tot = [r.pick([20, 25]), r.pick([40, 50]), 75, r.pick([90, 100])], fs = [.8, .5, .3, .1];
  const fat = tot.map((t, i) => +(t * fs[i]).toFixed(1)), kh = tot.map((t, i) => +(t - fat[i]).toFixed(1));
  const mx = fat.indexOf(Math.max(...fat));
  const fig: Figure = { k: 'bar', stacked: true, cats, y: { label: 'Energieumsatz (kJ/min)', min: 0, max: 100, ticks: range(0, 100, 10) }, series: [{ name: 'Fette', vals: fat }, { name: 'Kohlenhydrate', vals: kh }], note: 'Belastung in Prozent der maximalen Sauerstoffaufnahme' };
  return ask(r, 'Die Abbildung zeigt, wie viel Energie eine Person bei unterschiedlicher Belastung pro Minute aus Fetten und Kohlenhydraten gewinnt.', fig, [
    tf(r, 'Mit steigender Belastung sinkt der **Anteil** der Fette an der Energiegewinnung.', 'Mit steigender Belastung steigt der **Anteil** der Fette an der Energiegewinnung.', `Anteil der Fette: ${fs.map(v => `${v * 100} %`).join(' → ')}.`, fs.map((v, i) => bar(i, 0, `${v * 100} %`))),
    [`Bei 25 % Belastung wird pro Minute am meisten Fett umgesetzt.`, mx === 0, `Fette absolut: ${fat.map(v => fmt(v)).join(' → ')} kJ/min. Am meisten bei ${cats[mx]}.`, fat.map((v, i) => bar(i, 0, fmt(v)))],
    tf(r, `Bei 75 % Belastung werden etwa ${fmt(kh[2])} kJ/min aus Kohlenhydraten gewonnen.`, `Bei 75 % Belastung werden etwa ${fmt(tot[2])} kJ/min aus Kohlenhydraten gewonnen.`, `Gestapelt: Die Kohlenhydrate reichen von ${fmt(fat[2])} bis ${fmt(tot[2])}, also ${fmt(kh[2])} kJ/min.`, [bar(2, 1, fmt(kh[2]))]),
    ['Wer möglichst viel Fett umsetzen möchte, sollte nach diesen Daten so leicht wie möglich trainieren.', false, `Der **Anteil** ist dort am höchsten, die **Menge** aber nicht (${fmt(fat[0])} statt ${fmt(fat[mx])} kJ/min).`, [bar(0, 0, fmt(fat[0])), bar(mx, 0, fmt(fat[mx]))]],
  ], 'Gestapelte Säulen: Den oberen Abschnitt nie an der Achse ablesen, sondern als Differenz.');
}, 140);

x.gen('kumul', 3, r => {
  const neu = r.pick([[10, 20, 40, 60, 40, 20, 10, 0], [5, 15, 30, 50, 50, 30, 15, 5], [20, 30, 50, 70, 50, 20, 10, 0]]);
  const cum: [number, number][] = [[0, 0]]; let s = 0; neu.forEach((n, i) => { s += n; cum.push([i + 1, s]); });
  const top = Math.ceil(s / 50) * 50, mx = neu.indexOf(Math.max(...neu)) + 1;
  const fig: Figure = { k: 'line', x: { label: 'Woche', min: 0, max: 8, ticks: range(0, 8, 1) }, y: { label: 'Fälle insgesamt (kumuliert)', min: 0, max: top, ticks: range(0, top, 50) }, series: [{ name: 'Fälle', dots: true, pts: cum }], note: `Werte am Wochenende: ${cum.slice(1).map(p => p[1]).join(' · ')}` };
  return ask(r, 'Bei einem Ausbruch wurden alle seit Beginn gemeldeten Fälle fortlaufend aufsummiert.', fig, [
    tf(r, `In Woche ${mx} wurden ${neu[mx - 1]} neue Fälle gemeldet.`, `In Woche ${mx} wurden ${cum[mx][1]} neue Fälle gemeldet.`, `Neue Fälle = Differenz: ${cum[mx][1]} − ${cum[mx - 1][1]} = ${neu[mx - 1]}.`, [dy(0, mx - 1, mx, `+ ${neu[mx - 1]}`)]),
    ['Bis zur letzten Woche nimmt die Zahl der wöchentlich neuen Fälle ständig zu.', false, `Die Kurve steigt zwar, wird aber flacher. Neue Fälle: ${neu.join(', ')}.`, [dy(0, mx - 1, mx, `+ ${neu[mx - 1]}`), dy(0, 6, 7, `+ ${neu[6]}`)]],
    tf(r, 'Wo die Kurve am steilsten ist, werden pro Woche die meisten neuen Fälle gemeldet.', 'Am höchsten Punkt der Kurve werden pro Woche die meisten neuen Fälle gemeldet.', 'Die **Steigung** einer kumulativen Kurve ist die Zahl der neuen Fälle.', [dy(0, mx - 1, mx, 'am steilsten'), pt(0, 8, 'am höchsten')]),
    tf(r, `Insgesamt wurden ${s} Fälle gemeldet.`, `Insgesamt wurden ${fmt(cum.reduce((q, p) => q + p[1], 0))} Fälle gemeldet.`, 'Der Endwert der Kurve ist bereits die Summe.', [pt(0, 8)]),
    ['Kumulative Fallzahlen können niemals sinken, wenn keine Meldungen zurückgenommen werden.', true, 'Es kommt immer nur etwas hinzu.', [seg(0, 0, 8)]],
  ], 'Kumuliert = aufsummiert. Frage immer: Zeigt die Achse einen **Bestand** oder eine **Veränderung**?');
}, 160);

/* ───────── Kurven vergleichen ───────── */
x.skill('kurven');
const logT = (n: number) => fmt(n, 4);
x.gen('dosis', 2, r => {
  const ea = r.pick([1, 2]), eb = r.pick([10, 20]), mb = r.pick([100]), ma = r.pick([50, 60]);
  const hill = (c: number, e: number, m: number) => m * c / (c + e);
  const xs = range(-2, 3, .1).map(p => 10 ** p);
  const fig: Figure = { k: 'line', x: { label: 'Dosis (mg, logarithmisch)', min: .01, max: 1000, ticks: [.01, .1, 1, 10, 100, 1000], log: true, fmt: logT }, y: { label: 'Wirkung (%)', min: 0, max: 100, ticks: range(0, 100, 10) }, series: [{ name: 'Wirkstoff A', pts: xs.map(c => [c, +hill(c, ea, ma).toFixed(2)]) }, { name: 'Wirkstoff B', pts: xs.map(c => [c, +hill(c, eb, mb).toFixed(2)]) }] };
  return ask(r, 'Die Abbildung zeigt den Zusammenhang zwischen Dosis und Wirkung für zwei Schmerzmittel. Als **Wirkstärke** (Potenz) bezeichnet man, wie niedrig die Dosis ist, bei der die Hälfte der jeweils eigenen Maximalwirkung erreicht wird. Als **Wirksamkeit** bezeichnet man die maximal erreichbare Wirkung.', fig, [
    tf(r, 'A hat die höhere Wirkstärke, B die höhere Wirksamkeit.', 'A hat sowohl die höhere Wirkstärke als auch die höhere Wirksamkeit.', `A: halbe Maximalwirkung schon bei etwa ${ea} mg, Maximum aber nur ${ma} %. B: etwa ${eb} mg, Maximum 100 %.`, [hl(ma, 'Maximum A'), pt(0, ea, `${ea} mg`), pt(1, eb, `${eb} mg`)]),
    tf(r, `Eine Wirkung von 80 % lässt sich mit A auch durch sehr hohe Dosen nicht erreichen.`, `Eine Wirkung von 80 % lässt sich mit A erreichen, wenn man die Dosis ausreichend erhöht.`, `Die Kurve von A nähert sich ${ma} % und steigt nicht weiter.`, [hl(80, 'nie erreicht'), pt(0, 1000, `${ma} %`)]),
    tf(r, 'Bei einer Dosis von 1 mg wirkt A stärker als B.', 'Bei einer Dosis von 1 mg wirkt B stärker als A.', 'Bei 1 mg liegt die Kurve von A deutlich über der von B.', [pt(0, 1, 'A'), pt(1, 1, 'B')]),
    ['Von 10 mg auf 100 mg wird die Dosis um denselben **Betrag** erhöht wie von 1 mg auf 10 mg.', false, 'Auf der logarithmischen Achse sind gleiche Abstände gleiche **Faktoren** (· 10): + 90 mg gegenüber + 9 mg.', [vl(1, '+ 9 mg', 10), vl(10, '+ 90 mg', 100)]],
  ]);
}, 160);

x.gen('hbo2', 2, r => {
  const p1 = 27, p2 = r.pick([35, 38]), n = 2.7, sat = (p: number, h: number) => 100 * p ** n / (p ** n + h ** n);
  const cause = r.pick([['pH 7,4', 'pH 7,2'], ['37 °C', '40 °C']]);
  const xs = range(0, 100, 2);
  const s = (p: number, h: number) => Math.round(sat(p, h));
  const fig: Figure = { k: 'line', x: { label: 'O₂-Partialdruck (mmHg)', min: 0, max: 100, ticks: range(0, 100, 10) }, y: { label: 'O₂-Sättigung des Hämoglobins (%)', min: 0, max: 100, ticks: range(0, 100, 10) }, series: [{ name: cause[0], pts: xs.map(p => [p, +sat(p, p1).toFixed(1)]) }, { name: cause[1], pts: xs.map(p => [p, +sat(p, p2).toFixed(1)]) }] };
  return ask(r, `Die Abbildung zeigt, wie viel Prozent des Hämoglobins bei verschiedenen Sauerstoffpartialdrücken mit O₂ beladen sind – bei ${cause[0]} und bei ${cause[1]}. In den Lungenbläschen beträgt der Partialdruck etwa 100 mmHg, im arbeitenden Muskel etwa 20 bis 30 mmHg.`, fig, [
    tf(r, `Bei ${cause[1]} gibt das Hämoglobin im Muskel mehr Sauerstoff ab als bei ${cause[0]}.`, `Bei ${cause[1]} gibt das Hämoglobin im Muskel weniger Sauerstoff ab als bei ${cause[0]}.`, `Bei 30 mmHg sind nur noch etwa ${s(30, p2)} % beladen statt ${s(30, p1)} % – es wurde mehr abgegeben.`, [pt(0, 30, `${s(30, p1)} %`), pt(1, 30, `${s(30, p2)} %`)]),
    tf(r, 'In den Lungenbläschen unterscheiden sich beide Kurven nur geringfügig.', 'In den Lungenbläschen unterscheiden sich beide Kurven stärker als im Muskel.', `Bei 100 mmHg liegen beide über 90 %.`, [pt(0, 100, 'Lunge'), gap(30, s(30, p2), s(30, p1), 'Muskel')]),
    tf(r, 'Sinkt der Partialdruck von 100 auf 80 mmHg, ändert sich die Sättigung kaum.', 'Sinkt der Partialdruck von 100 auf 80 mmHg, sinkt auch die Sättigung um etwa 20 Prozentpunkte.', 'Im oberen Bereich verläuft die Kurve flach.', [vl(80, undefined, 100), seg(0, 80, 100, 'flach'), seg(1, 80, 100)]),
    ['Eine Verdopplung des Partialdrucks verdoppelt stets auch die Sättigung.', false, 'Die Kurve ist S-förmig, nicht proportional.', [pt(0, 40, `${s(40, p1)} %`), pt(0, 80, `${s(80, p1)} %`)]],
    tf(r, `Die Hälfte des Hämoglobins ist bei ${cause[0]} schon bei einem niedrigeren Partialdruck beladen als bei ${cause[1]}.`, `Die Hälfte des Hämoglobins ist bei ${cause[1]} schon bei einem niedrigeren Partialdruck beladen als bei ${cause[0]}.`, `50 % werden bei etwa ${p1} mmHg bzw. ${p2} mmHg erreicht.`, [hl(50, 'Hälfte'), xy(p1, 50, `${p1}`), xy(p2, 50, `${p2}`)]),
  ]);
}, 150);

x.gen('keime', 3, r => {
  const g = r.pick([1, 1.5]), t0 = 1, n0 = 1000, stop = 6;
  // Zehnfachung alle g Stunden
  const N = (t: number) => t < t0 ? n0 : Math.min(n0 * 10 ** ((t - t0) / g), 1e9);
  const M = (t: number) => t <= 3 ? N(t) : N(3) * 10 ** (-(t - 3) / 2);
  const xs = range(0, 10, .5);
  const fig: Figure = { k: 'line', x: { label: 'Zeit (h)', min: 0, max: 10, ticks: range(0, 10, 1) }, y: { label: 'Keime pro ml (logarithmisch)', min: 10, max: 1e9, ticks: [10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9], log: true, fmt: n => `10^${Math.round(Math.log10(n))}^` }, series: [{ name: 'ohne Zusatz', pts: xs.map(t => [t, N(t)]) }, { name: 'Zusatz nach 3 h', pts: xs.map(t => [t, Math.max(10, M(t))]) }] };
  void stop;
  const f = 10 ** (2 / g);
  return ask(r, 'Zwei Bakterienkulturen wurden gleich angesetzt. Einer Kultur wurde nach 3 Stunden ein Wirkstoff zugesetzt.', fig, [
    tf(r, 'Der Wirkstoff tötet Bakterien ab und verhindert nicht nur ihre Vermehrung.', 'Der Wirkstoff verhindert nur die Vermehrung, ohne Bakterien abzutöten.', 'Die Keimzahl **sinkt** nach dem Zusatz. Bei reiner Hemmung bliebe sie konstant.', [seg(1, 3, 8, 'sinkt')]),
    tf(r, `Ohne Zusatz hat sich die Keimzahl zwischen Stunde 2 und Stunde 4 auf ungefähr das ${fmt(Math.round(f))}-Fache erhöht.`, 'Ohne Zusatz hat sich die Keimzahl zwischen Stunde 2 und Stunde 4 etwa verdoppelt.', `Pro ${fmt(g)} h eine Zehnerpotenz. In 2 h: 10^${g === 1 ? '2' : '4/3'}^ ${g === 1 ? '=' : '≈'} ${fmt(Math.round(f))}.`, [dy(0, 2, 4, `· ${fmt(Math.round(f))}`)]),
    ['Ohne Zusatz wächst die Kultur zwischen Stunde 2 und 5 linear, da die Kurve dort eine Gerade ist.', false, 'Eine Gerade auf logarithmischer Achse bedeutet **exponentielles** Wachstum.', [seg(0, 2, 5, 'exponentiell')]],
    tf(r, 'Nach dem Zusatz sinkt die Keimzahl alle zwei Stunden auf ein Zehntel.', 'Nach dem Zusatz sinkt die Keimzahl alle zwei Stunden auf die Hälfte.', 'Pro 2 h geht es eine Zehnerpotenz nach unten.', [dy(1, 4, 6, ': 10')]),
    ['In der ersten Stunde vermehren sich die Bakterien kaum.', true, 'Beide Kurven verlaufen dort waagerecht.', [vl(0, 'waagerecht', 1), seg(0, 0, 1)]],
  ], 'Logarithmische Achse: gleicher Abstand = gleicher **Faktor**.');
}, 170);

x.gen('km', 3, r => {
  const ta = [0, 4, 8, 12, 16, 20, 24, 30, 36], A = [100, 92, 84, 76, 68, 60, 54, r.pick([48, 46]), 42], B = [100, 84, 68, 56, r.pick([48, 46]), 38, 30, 24, 20];
  const fig: Figure = { k: 'line', x: { label: 'Monate nach Therapiebeginn', min: 0, max: 36, ticks: range(0, 36, 4) }, y: { label: 'Überlebende (%)', min: 0, max: 100, ticks: range(0, 100, 10) }, series: [{ name: 'Therapie A', step: true, pts: ta.map((t, i) => [t, A[i]]) }, { name: 'Therapie B', step: true, pts: ta.map((t, i) => [t, B[i]]) }] };
  return ask(r, 'In einer Studie erhielten je 200 Personen Therapie A oder B. Dargestellt ist, wie viel Prozent zum jeweiligen Zeitpunkt noch leben. Der Zeitpunkt, zu dem erstmals höchstens die Hälfte noch lebt, heißt mediane Überlebenszeit.', fig, [
    tf(r, 'Die mediane Überlebenszeit beträgt mit Therapie B 16 Monate.', 'Die mediane Überlebenszeit beträgt mit Therapie B 24 Monate.', `B fällt bei 16 Monaten von 56 % auf ${B[4]} % – unter die Hälfte.`, [hl(50, 'Hälfte'), pt(1, 16, '16 Monate')]),
    tf(r, `Nach 12 Monaten sind in Gruppe B etwa ${200 - 2 * B[3]} Personen verstorben.`, `Nach 12 Monaten sind in Gruppe B etwa ${100 - B[3]} Personen verstorben.`, `${100 - B[3]} % von 200 Personen = ${200 - 2 * B[3]}.`, [gap(12, B[3], 100, `${100 - B[3]} %`), pt(1, 12, `${B[3]} % leben`)]),
    tf(r, 'Ab Monat 4 leben in Gruppe A durchgehend mehr Personen als in Gruppe B.', 'Nach 24 Monaten leben in Gruppe B mehr Personen als in Gruppe A.', 'Kurve A liegt ab Monat 4 durchgehend über B, beide Gruppen sind gleich groß.', [seg(0, 4, 36, 'A'), seg(1, 4, 36, 'B')]),
    ['Mit Therapie A lebt jede Person mindestens so lange wie mit Therapie B.', false, 'Kurven beschreiben **Gruppen**, nicht einzelne Personen. Auch in A sterben manche früh.'],
    tf(r, 'Zwischen Monat 4 und 8 sterben in Gruppe B doppelt so viele Personen wie in Gruppe A.', 'Zwischen Monat 4 und 8 sterben in beiden Gruppen gleich viele Personen.', 'A: 92 → 84 (8 %), B: 84 → 68 (16 %).', [dy(0, 4, 8, '− 8 %'), dy(1, 4, 8, '− 16 %')]),
  ]);
}, 170);

/* ───────── Zusammenhänge ───────── */
x.skill('zusammen');
x.gen('streu', 1, r => {
  const m = r.pick([-1.5, -1.2]), b = 95, pts: [number, number][] = range(5, 40, 2.5).map(v => [v, Math.round(b + m * v + r.float(-6, 6))]);
  const out: [number, number] = [r.pick([32, 35]), r.pick([84, 88])]; pts.push(out);
  const fig: Figure = { k: 'scatter', x: { label: 'Zigaretten pro Tag', min: 0, max: 45, ticks: range(0, 45, 5) }, y: { label: 'Lungenfunktion (% des Sollwerts)', min: 0, max: 100, ticks: range(0, 100, 10) }, series: [{ name: 'Personen', pts }] };
  return ask(r, `Bei ${pts.length} Personen gleichen Alters wurden Zigarettenkonsum und Lungenfunktion gemessen. Jeder Punkt steht für eine Person.`, fig, [
    tf(r, 'Im Mittel ist die Lungenfunktion umso schlechter, je mehr geraucht wird.', 'Im Mittel ist die Lungenfunktion umso besser, je mehr geraucht wird.', 'Die Punktwolke fällt von links oben nach rechts unten.', [{ m: 'ln', x: 5, y: b + m * 5, x2: 40, y2: b + m * 40, t: 'Trend' }]),
    ['Jede Person, die mehr raucht als eine andere, hat eine schlechtere Lungenfunktion als diese.', false, `Der Zusammenhang gilt nur im Mittel. Eine Person mit ${out[0]} Zigaretten hat ${out[1]} %.`, [xy(out[0], out[1], `${out[1]} %`)]],
    [`Eine Person weicht deutlich vom allgemeinen Trend ab.`, true, `Sie raucht ${out[0]} Zigaretten täglich und hat trotzdem ${out[1]} %.`, [{ m: 'ln', x: 5, y: b + m * 5, x2: 40, y2: b + m * 40 }, xy(out[0], out[1], 'Ausreißer')]],
    ['Die Daten beweisen, dass Rauchen die Ursache der schlechteren Lungenfunktion ist.', false, 'Ein Zusammenhang in einer einmaligen Messung beweist keine Ursache – auch wenn sie hier plausibel ist.'],
    tf(r, 'Alle Personen mit weniger als 10 Zigaretten täglich erreichen mindestens 60 % des Sollwerts.', 'Alle Personen mit weniger als 10 Zigaretten täglich liegen unter 60 % des Sollwerts.', 'Links im Diagramm liegen alle Punkte weit oben.', [vl(0, 'unter 10', 10), hl(60, '60 %')]),
  ]);
}, 130);

x.gen('vier', 3, r => {
  const D = r.pick([50, 100, 200]), H = 1000 - D, se = r.pick([80, 90]), fp = D === 200 && se === 80 ? 10 : r.pick([10, 5]); // 200/80/5 ergäbe zufällig Sensitivität = Vorhersagewert
  const tp = D * se / 100, fpos = H * fp / 100;
  const fig: Figure = { k: 'table', head: ['', 'krank', 'gesund', 'gesamt'], rows: [['Test positiv', fmt(tp), fmt(fpos), fmt(tp + fpos)], ['Test negativ', fmt(D - tp), fmt(H - fpos), fmt(1000 - tp - fpos)], ['gesamt', fmt(D), fmt(H), '1.000']] };
  const ppv = 100 * tp / (tp + fpos);
  return ask(r, '1.000 Personen wurden mit einem neuen Test und zusätzlich mit einem sicheren Verfahren untersucht. Sensitivität = Anteil der Kranken mit positivem Test. Spezifität = Anteil der Gesunden mit negativem Test.', fig, [
    tf(r, `Die Sensitivität beträgt ${se} %.`, `Die Sensitivität beträgt ${fmt(Math.round(ppv))} %.`, `${fmt(tp)} von ${D} Kranken sind positiv: ${se} %. (${fmt(Math.round(ppv))} % ist der Anteil der Kranken unter den **Positiven**.)`, [...cell(0, 1), ...cell(2, 1)]),
    tf(r, `Die Spezifität beträgt ${100 - fp} %.`, `Die Spezifität beträgt ${fp} %.`, `${fmt(H - fpos)} von ${H} Gesunden sind negativ: ${100 - fp} %.`, [...cell(1, 2), ...cell(2, 2)]),
    [`Von den Personen mit positivem Test ist mehr als die Hälfte tatsächlich krank.`, ppv > 50, `${fmt(tp)} von ${fmt(tp + fpos)} = ${fmt(ppv, 0)} %.`, cell(0, 1, 3)],
    ['In einer Gruppe, in der die Krankheit seltener ist, wäre bei gleicher Sensitivität und Spezifität ein kleinerer Anteil der positiven Ergebnisse richtig.', true, 'Weniger Kranke liefern weniger richtig positive, mehr Gesunde aber mehr falsch positive Ergebnisse.', cell(0, 1, 2)],
    ['Wer ein negatives Ergebnis hat, ist sicher gesund.', false, `${fmt(D - tp)} Kranke haben ein negatives Ergebnis.`, cell(1, 1)],
  ], 'Immer zuerst fragen: Anteil **wovon**? Spalte (krank/gesund) oder Zeile (positiv/negativ)?');
}, 170);

x.gen('simpson', 3, r => {
  // Klinik A besser in beiden Schweregraden, insgesamt aber schlechter
  const [la, lan, sa, san, lb, lbn, sb, sbn] = r.pick([[2, 100, 80, 400, 12, 400, 30, 100], [1, 50, 54, 450, 16, 400, 18, 100], [3, 100, 72, 400, 20, 400, 25, 100]]);
  const pc = (a: number, b: number) => `${fmt(100 * a / b, 1)} %`;
  const fig: Figure = { k: 'table', head: ['', 'Klinik A', 'Klinik B'], rows: [['leichte Fälle: Patienten', String(lan), String(lbn)], ['leichte Fälle: Komplikationen', String(la), String(lb)], ['schwere Fälle: Patienten', String(san), String(sbn)], ['schwere Fälle: Komplikationen', String(sa), String(sb)]] };
  return ask(r, 'Zwei Kliniken führen denselben Eingriff durch. Die Tabelle unterscheidet leichte und schwere Fälle.', fig, [
    tf(r, 'Bei leichten **und** bei schweren Fällen hat Klinik A die niedrigere Komplikationsrate.', 'Bei schweren Fällen hat Klinik B die niedrigere Komplikationsrate.', `Leicht: A ${pc(la, lan)}, B ${pc(lb, lbn)}. Schwer: A ${pc(sa, san)}, B ${pc(sb, sbn)}.`, [0, 1, 2, 3].flatMap(i => cell(i, 1, 2))),
    tf(r, 'Fasst man alle Fälle zusammen, hat Klinik A die höhere Komplikationsrate.', 'Fasst man alle Fälle zusammen, hat Klinik A die niedrigere Komplikationsrate.', `Gesamt: A ${la + sa} von ${lan + san} = ${pc(la + sa, lan + san)}, B ${lb + sb} von ${lbn + sbn} = ${pc(lb + sb, lbn + sbn)}.`, [0, 1, 2, 3].flatMap(i => cell(i, 1, 2))),
    ['Klinik A behandelt einen größeren Anteil schwerer Fälle.', true, `A: ${san} von ${lan + san}, B: ${sbn} von ${lbn + sbn}.`, [...cell(0, 1, 2), ...cell(2, 1, 2)]],
    ['Die Gesamtrate zeigt, dass der Eingriff in Klinik B für **jede** Patientengruppe sicherer ist.', false, 'In beiden Gruppen ist A besser. Die Gesamtrate wird durch die Mischung verzerrt.', [...cell(0, 2), ...cell(2, 1)]],
  ], 'Das ist das **Simpson-Paradoxon**: Ein Trend in allen Teilgruppen kann sich in der Summe umkehren.');
}, 180);

x.gen('gruppe', 1, r => {
  const t = ['Woche 0', 'Woche 4', 'Woche 8'], V = [160, r.pick([146, 148]), r.pick([134, 136])], P = [160, r.pick([154, 155]), r.pick([152, 150])];
  const fig: Figure = { k: 'bar', cats: t, y: { label: 'systolischer Blutdruck (mmHg)', min: 100, max: 170, ticks: range(100, 170, 10) }, series: [{ name: 'Medikament', vals: V }, { name: 'Placebo', vals: P }], note: 'Beachte: Die Achse beginnt bei 100.' };
  return ask(r, 'In einer Studie erhielt eine Gruppe ein blutdrucksenkendes Medikament, die andere ein Placebo. Dargestellt sind Mittelwerte.', fig, [
    ['In der Medikamentengruppe hat sich der Blutdruck bis Woche 8 mehr als halbiert.', false, `Die Achse beginnt bei 100! ${V[0]} → ${V[2]} mmHg sind nur ${fmt(100 * (V[0] - V[2]) / V[0], 0)} % weniger.`, [{ m: 'base', t: 'Start bei 100' }, bar(0, 0, `${V[0]}`), bar(2, 0, `${V[2]}`)]],
    tf(r, `Gegenüber Placebo beträgt der zusätzliche Effekt in Woche 8 etwa ${P[2] - V[2]} mmHg.`, `Gegenüber Placebo beträgt der zusätzliche Effekt in Woche 8 etwa ${V[0] - V[2]} mmHg.`, `Senkung Medikament ${V[0] - V[2]}, Placebo ${P[0] - P[2]}. Differenz: ${P[2] - V[2]} mmHg.`, [bar(2, 0, `${V[2]}`), bar(2, 1, `${P[2]}`)]),
    tf(r, 'Auch in der Placebogruppe ist der mittlere Blutdruck gesunken.', 'In der Placebogruppe blieb der mittlere Blutdruck unverändert.', `${P.join(' → ')} mmHg.`, P.map((v, i) => bar(i, 1, `${v}`))),
    ['Bei jeder einzelnen Person der Medikamentengruppe ist der Blutdruck gesunken.', false, 'Mittelwerte sagen nichts über jede einzelne Person.'],
    tf(r, 'Zu Beginn der Studie hatten beide Gruppen denselben mittleren Blutdruck.', 'Zu Beginn der Studie war der mittlere Blutdruck in der Placebogruppe höher.', 'Woche 0: jeweils 160 mmHg.', [bar(0, 0), bar(0, 1, '160')]),
  ], 'Erster Blick immer auf den **Achsenanfang**. Abgeschnittene Achsen lassen kleine Unterschiede riesig wirken.');
}, 130);

/* ───────── Berechnen ───────── */
x.skill('rechnen');
x.gen('clear', 2, r => {
  const [u, v, p] = r.pick([[60, 2, 1], [80, 1.5, 1], [50, 2, .8], [90, 1, 1.5], [120, 1, 2], [70, 2, 2]] as const);
  const c = u * v / p;
  const fig: Figure = { k: 'table', head: ['Größe', 'Zeichen', 'Wert'], rows: [['Konzentration im Harn', 'U', `${u} mg/dl`], ['Harnmenge pro Minute', 'V', `${fmt(v)} ml/min`], ['Konzentration im Plasma', 'P', `${fmt(p)} mg/dl`]] };
  return { q: 'Die Clearance gibt an, welches Plasmavolumen pro Minute vollständig von einem Stoff befreit wird. Es gilt: C = U · V : P. Normal sind für diesen Stoff 90 bis 140 ml/min.', fig, ask: 'Welche Aussage trifft zu?',
    ...(() => {
      const say = (n: number, flip = false) => { const low = (n < 90) !== flip; return `C = ${fmt(n, 1)} ml/min, der Wert ist ${n > 140 ? 'erhöht' : low ? 'erniedrigt' : 'normal'}.`; };
      const w: [string, string, Trap][] = [[say(c, true), 'Richtig gerechnet, aber falsch mit dem Normbereich verglichen.', 'ablesen'], [say(p * v / u * 1000), 'U und P sind vertauscht.', 'umkehr'], [say(c * 2), 'Rechenfehler um den Faktor 2.', 'formel'], [say(u / (v * p)), 'V gehört in den Zähler.', 'formel'], [say(u * p / v), 'P gehört in den Nenner.', 'formel'], [say(c / 2), 'Rechenfehler um den Faktor 2.', 'formel']];
      return { a: say(c), w: w.filter((y, i) => y[0] !== say(c) && w.findIndex(z => z[0] === y[0]) === i).slice(0, 4) };
    })(),
    ex: `C = ${u} · ${fmt(v)} : ${fmt(p)} = ${fmt(c)} ml/min. mg/dl kürzt sich, übrig bleibt ml/min.`,
    look: { steps: [{ head: 'Ablesen', t: `U = ${u}, V = ${fmt(v)}, P = ${fmt(p)}. Nur P steht in der Formel unter dem Bruchstrich.`, marks: [0, 1, 2].flatMap(i => cell(i, 1, 2)) }, { head: 'Rechnen', t: `C = ${u} · ${fmt(v)} : ${fmt(p)} = **${fmt(c)} ml/min**. mg/dl kürzt sich weg.`, marks: [0, 1, 2].flatMap(i => cell(i, 2)) }, trap(`Der Normbereich steht im Text, nicht in der Tabelle: 90 bis 140 ml/min. ${fmt(c)} liegt ${c > 140 ? 'darüber' : c < 90 ? 'darunter' : 'darin'}.`, [])] } };
}, 130);

x.gen('anstieg', 1, r => {
  const ys = r.pick([[40, 50, 65, 80, 100], [20, 30, 45, 60, 80], [50, 60, 80, 90, 125]]), yr = [2005, 2010, 2015, 2020, 2025];
  const i = r.int(0, 2), j = r.int(i + 1, 4), p = 100 * (ys[j] - ys[i]) / ys[i];
  const fig: Figure = { k: 'bar', cats: yr.map(String), y: { label: 'Fälle pro Jahr', min: 0, max: 140, ticks: range(0, 140, 10) }, series: [{ name: 'Fälle', vals: ys }] };
  return { q: 'Die Abbildung zeigt die jährlich gemeldeten Fälle einer Erkrankung in einer Region.', ask: `Um wie viel Prozent ist die Zahl von ${yr[i]} bis ${yr[j]} gestiegen?`, fig,
    ...numeric(r, p, [[ys[j] - ys[i], 'Das ist die Zunahme in Fällen, nicht in Prozent.', 'absolut'], [100 * (ys[j] - ys[i]) / ys[j], 'Bezugswert ist der **alte** Wert.', 'prozentbasis'], [100 * ys[j] / ys[i], 'Das ist „gestiegen **auf**“, gefragt ist „**um**“.', 'prozentbasis'], [p / 5, none(), 'teilschritt']] as [number, string, Trap][], n => `${fmt(n, 0)} %`),
    ex: `${ys[i]} → ${ys[j]}: + ${ys[j] - ys[i]} Fälle. ${ys[j] - ys[i]} : ${ys[i]} = ${fmt(p / 100, 2)} = ${fmt(p, 0)} %.`,
    look: { steps: [{ head: 'Ablesen', t: `${yr[i]}: ${ys[i]} Fälle. ${yr[j]}: ${ys[j]} Fälle.`, marks: [bar(i, 0, `${ys[i]}`), bar(j, 0, `${ys[j]}`)] }, { head: 'Rechnen', t: `Zunahme: ${ys[j]} − ${ys[i]} = ${ys[j] - ys[i]}. Geteilt durch den **alten** Wert: ${ys[j] - ys[i]} : ${ys[i]} = ${fmt(p / 100, 2)} = **${fmt(p, 0)} %**`, marks: [bar(i, 0, `alt: ${ys[i]}`), bar(j, 0, `+ ${ys[j] - ys[i]}`)] }, trap(`Wer durch ${ys[j]} teilt, nimmt den falschen Bezugswert. „Gestiegen um“ geht immer vom Anfang aus.`, [bar(j, 0, `${ys[j]}`)])] } };
}, 100);
function none() { return undefined as unknown as string; }

x.gen('steigung', 2, r => {
  const t = [0, 10, 20, 30, 40], a = r.pick([[0, 30, 50, 60, 64], [0, 24, 40, 50, 54], [0, 40, 60, 70, 72]]);
  const fig: Figure = { k: 'line', x: { label: 'Zeit (min)', min: 0, max: 40, ticks: t }, y: { label: 'gebildetes Produkt (µmol)', min: 0, max: 80, ticks: range(0, 80, 10) }, series: [{ name: 'Produkt', dots: true, pts: t.map((v, i) => [v, a[i]]) }], note: `Messwerte: ${a.join(' · ')} µmol` };
  const v0 = a[1] / 10, v2 = (a[3] - a[2]) / 10, f = v0 / v2;
  return { q: 'Ein Enzym setzt eine begrenzte Menge Substrat um. Dargestellt ist die Menge des gebildeten Produkts.', fig, ask: 'Wievielmal so hoch ist die mittlere Reaktionsgeschwindigkeit in den ersten 10 Minuten wie zwischen Minute 20 und 30?',
    ...numeric(r, f, [[a[1] / a[3], 'Verglichen wurden die Produktmengen, nicht die Geschwindigkeiten.', 'ablesen'], [a[3] / a[1], 'Höhe statt Steigung abgelesen.', 'ablesen'], [1 / f, 'Kehrwert.', 'kehrwert'], [a[2] / (a[3] - a[2]), 'Die ersten **10** Minuten sind gefragt, nicht 20.', 'detail']] as [number, string, Trap][], n => `${fmt(n, 1)}-mal`),
    ex: `Geschwindigkeit = Steigung. 0–10 min: ${a[1]} : 10 = ${fmt(v0)} µmol/min. 20–30 min: (${a[3]} − ${a[2]}) : 10 = ${fmt(v2)} µmol/min. Verhältnis: ${fmt(f, 1)}.`,
    look: { steps: [{ head: 'Anfang', t: `0 bis 10 min: ${a[1]} µmol in 10 min = ${fmt(v0)} µmol/min`, marks: [dy(0, 0, 10, `+ ${a[1]}`)] }, { head: 'Später', t: `20 bis 30 min: ${a[3]} − ${a[2]} = ${a[3] - a[2]} µmol in 10 min = ${fmt(v2)} µmol/min`, marks: [dy(0, 20, 30, `+ ${a[3] - a[2]}`)] }, { head: 'Vergleichen', t: `${fmt(v0)} : ${fmt(v2)} = **${fmt(f, 1)}-mal** so schnell`, marks: [dy(0, 0, 10, `+ ${a[1]}`), dy(0, 20, 30, `+ ${a[3] - a[2]}`)] }, trap(`Bei Minute 30 ist mehr Produkt da als bei Minute 10 (${a[3]} statt ${a[1]} µmol), trotzdem läuft die Reaktion dort langsamer. Tempo ist die **Steigung**, nicht die Höhe.`, [pt(0, 10, `${a[1]}`), pt(0, 30, `${a[3]}`)])] } };
}, 130);

x.gen('naehr', 2, r => {
  const A = [r.pick([10, 12]), r.pick([60, 50]), r.pick([5, 8])], B = [r.pick([20, 25]), r.pick([20, 30]), r.pick([15, 20])];
  const kc = (v: number[]) => 4 * v[0] + 4 * v[1] + 9 * v[2], ka = kc(A), kb = kc(B);
  const pf = (v: number[]) => 100 * 9 * v[2] / kc(v);
  const fig: Figure = { k: 'table', head: ['je 100 g', 'Produkt A', 'Produkt B'], rows: [['Eiweiß (g)', ...[A, B].map(v => fmt(v[0]))], ['Kohlenhydrate (g)', ...[A, B].map(v => fmt(v[1]))], ['Fett (g)', ...[A, B].map(v => fmt(v[2]))]], note: 'Energiegehalt: Eiweiß und Kohlenhydrate je 4 kcal/g, Fett 9 kcal/g' };
  return ask(r, 'Die Tabelle zeigt die Nährstoffe zweier Lebensmittel.', fig, [
    [`Produkt A liefert pro 100 g mehr Energie als Produkt B.`, ka > kb, `A: ${ka} kcal, B: ${kb} kcal.`, [0, 1, 2].flatMap(i => cell(i, 1, 2))],
    tf(r, `Bei Produkt B stammt mehr als ein Drittel der Energie aus Fett.`, `Bei Produkt B stammen ${B[2]} % der Energie aus Fett.`, `Fett: 9 · ${B[2]} = ${9 * B[2]} von ${kb} kcal = ${fmt(pf(B), 0)} %. (${B[2]} % ist der Anteil an der **Masse**.)`, cell(2, 2)),
    tf(r, `Für ${B[0]} g Eiweiß müsste man etwa ${fmt(100 * B[0] / A[0], 0)} g von Produkt A essen.`, `Für ${B[0]} g Eiweiß müsste man etwa ${fmt(100 * A[0] / B[0] , 0)} g von Produkt A essen.`, `${B[0]} : ${A[0]} · 100 g = ${fmt(100 * B[0] / A[0], 0)} g.`, cell(0, 1, 2)),
    ['Produkt A enthält kein Wasser.', false, `Die Nährstoffe ergeben nur ${A[0] + A[1] + A[2]} g von 100 g. Woraus der Rest besteht, steht nicht da – Wasser ist jedenfalls nicht ausgeschlossen.`, [0, 1, 2].flatMap(i => cell(i, 1))],
  ]);
}, 160);

const all = ['ablesen', 'bezug', 'kurven', 'zusammen', 'rechnen'];
const D = (o: { x: string; y: string; ymin: number; ymax: number; st: number; cats: string[]; v: number[] }): Figure => ({ k: 'bar', cats: o.cats, y: { label: o.y, min: o.ymin, max: o.ymax, ticks: range(o.ymin, o.ymax, o.st) }, series: [{ name: o.x, vals: o.v }] });
/* ───────── Schwer, aus Version 5 ───────── */
x.skill('ablesen');
x.gen('schleife', 3, r => {
  const E = r.pick([120, 130, 140]), S = r.pick([50, 60, 70]), sv = E - S, ef = 100 * sv / E;
  const p: [number, number][] = [[S, 6], [S + sv * .5, 5], [E, 10], [E, 80], [E - sv * .3, 114], [E - sv * .55, 120], [E - sv * .8, 112], [S, 100], [S, 6]];
  const fig: Figure = { k: 'line', x: { label: 'Volumen der linken Kammer (ml)', min: 30, max: 150, ticks: range(30, 150, 10) }, y: { label: 'Druck in der linken Kammer (mmHg)', min: 0, max: 140, ticks: range(0, 140, 20) }, series: [{ name: 'ein Herzschlag', pts: p }], note: `Eckpunkte: ${S} ml und ${E} ml. Die Schleife wird gegen den Uhrzeigersinn durchlaufen.` };
  return ask(r, 'Die Abbildung zeigt Druck und Volumen der linken Herzkammer während eines einzigen Herzschlags. Die Einlassklappe führt vom Vorhof in die Kammer, die Auslassklappe von der Kammer in die Aorta.', fig, [
    tf(r, `Mit diesem Schlag wirft die Kammer ${sv} ml Blut aus.`, `Mit diesem Schlag wirft die Kammer ${E} ml Blut aus.`, `Die Schleife reicht von ${E} ml bis ${S} ml: ${E} − ${S} = ${sv} ml. Die übrigen ${S} ml bleiben in der Kammer.`, [vl(S, `${S} ml`), vl(E, `${E} ml`)]),
    tf(r, 'Auf den beiden senkrechten Strecken sind beide Klappen geschlossen.', 'Auf der rechten senkrechten Strecke strömt Blut in die Aorta.', 'Dort ändert sich der Druck, aber nicht das Volumen. Es fließt also nichts hinein und nichts hinaus.', [gap(E, 10, 80, 'Volumen gleich'), gap(S, 6, 100)]),
    ['Die Kammer wirft mehr als die Hälfte ihres Inhalts aus.', ef > 50, `${sv} von ${E} ml sind ${fmt(ef, 0)} %.`, [vl(S, `${S} ml`), vl(E, `${E} ml`)]],
    tf(r, 'Der Punkt rechts unten steht für das Ende der Füllung.', 'Der Punkt rechts unten steht für das Ende des Auswurfs.', 'Rechts ist das Volumen am größten, unten der Druck noch niedrig: Die Kammer ist voll und spannt sich noch nicht an.', [xy(E, 10, 'voll, entspannt')]),
    tf(r, 'Die Auslassklappe öffnet sich, bevor die Kammer ihren höchsten Druck erreicht.', 'Die Auslassklappe öffnet sich erst, wenn die Kammer ihren höchsten Druck erreicht.', 'Das Volumen beginnt bei 80 mmHg zu sinken. Der höchste Druck von 120 mmHg kommt erst danach.', [xy(E, 80, 'Klappe auf'), hl(120, 'höchster Druck')]),
    ['Aus der Abbildung lässt sich ablesen, wie lange dieser Herzschlag dauert.', false, 'Auf den Achsen stehen Volumen und Druck. Die Zeit kommt nicht vor.'],
  ], 'Eine Schleife liest man als Weg: Ecke für Ecke fragen, was sich gerade ändert und was gleich bleibt.');
}, 170);

x.skill('bezug');
x.gen('letal', 3, r => {
  const [na, da, nb, db] = r.pick([[200, 60, 20000, 200], [500, 100, 30000, 300], [400, 160, 50000, 250], [300, 90, 12000, 240]] as const), la = 100 * da / na, lb = 100 * db / nb;
  const fig: Figure = { k: 'table', head: ['pro Jahr', 'Krankheit A', 'Krankheit B'], rows: [['neu Erkrankte', fmt(na), fmt(nb)], ['daran Gestorbene', fmt(da), fmt(db)]], note: 'Region mit 1 Million Menschen' };
  return ask(r, 'In einer Region mit 1 Million Menschen wurden zwei Krankheiten ein Jahr lang vollständig erfasst.', fig, [
    tf(r, 'Wer an A erkrankt, stirbt eher daran als jemand, der an B erkrankt.', 'Wer an B erkrankt, stirbt eher daran als jemand, der an A erkrankt.', `Bezug sind die Erkrankten. A: ${fmt(da)} von ${fmt(na)} = ${fmt(la, 1)} %. B: ${fmt(db)} von ${fmt(nb)} = ${fmt(lb, 1)} %.`, [...cell(0, 1, 2), ...cell(1, 1, 2)]),
    tf(r, 'Für eine zufällig ausgewählte Person der Region ist es wahrscheinlicher, in einem Jahr an B zu sterben als an A.', 'Für eine zufällig ausgewählte Person der Region ist es wahrscheinlicher, in einem Jahr an A zu sterben als an B.', `Bezug sind alle Menschen der Region. Dann zählt nur die Zahl der Gestorbenen: ${fmt(db)} bei B, ${fmt(da)} bei A.`, cell(1, 1, 2)),
    [`Von den an B Erkrankten sterben ${fmt(lb, 1)} %.`, true, `${fmt(db)} : ${fmt(nb)} = ${fmt(lb, 1)} %.`, [...cell(0, 2), ...cell(1, 2)]],
    [`Würde die Zahl der Erkrankungen an B halbiert, gäbe es bei gleicher Behandlung immer noch mehr Todesfälle durch B als durch A.`, db / 2 > da, `Halb so viele Erkrankte, halb so viele Todesfälle: ${fmt(db / 2)} bei B, ${fmt(da)} bei A.`, cell(1, 1, 2)],
    ['Eine Behandlung, die das Sterberisiko der Erkrankten halbiert, rettet bei B mehr Menschen als bei A.', true, `Bei B wären es ${fmt(db / 2)}, bei A ${fmt(da / 2)} Menschen im Jahr.`, cell(1, 1, 2)],
    [`Die Hälfte aller Gestorbenen der Region ist an A oder B gestorben.`, false, 'Wie viele Menschen insgesamt gestorben sind, steht nicht in der Tabelle.'],
  ], 'Dieselbe Zahl Gestorbener ergibt zwei Raten: geteilt durch die **Erkrankten** oder geteilt durch **alle**.');
}, 160);

x.skill('kurven');
x.gen('hemm', 3, r => {
  const e = r.pick([1, 2]), k = r.pick([10, 20]), m = r.pick([40, 50, 60]), hill = (c: number, h: number, top: number) => +(top * c / (c + h)).toFixed(2), xs = range(-2, 3, .1).map(p => 10 ** p);
  const fig: Figure = { k: 'line', x: { label: 'Dosis des Wirkstoffs (mg, logarithmisch)', min: .01, max: 1000, ticks: [.01, .1, 1, 10, 100, 1000], log: true, fmt: logT }, y: { label: 'Wirkung (%)', min: 0, max: 100, ticks: range(0, 100, 10) }, series: [{ name: 'allein', pts: xs.map(c => [c, hill(c, e, 100)]) }, { name: 'mit Hemmstoff X', pts: xs.map(c => [c, hill(c, e * k, 100)]) }, { name: 'mit Hemmstoff Y', pts: xs.map(c => [c, hill(c, e, m)]) }] };
  return ask(r, 'Ein Wirkstoff wird allein und zusammen mit je einem von zwei Hemmstoffen gegeben. Die Menge der Hemmstoffe bleibt immer gleich.', fig, [
    tf(r, 'Die Hemmung durch X lässt sich durch mehr Wirkstoff fast vollständig überwinden.', 'Die Hemmung durch Y lässt sich durch mehr Wirkstoff fast vollständig überwinden.', `Mit X erreicht die Kurve bei hohen Dosen fast 100 %. Mit Y bleibt sie bei ${m} % stehen.`, [pt(1, 1000, 'X'), pt(2, 1000, 'Y'), hl(m, 'Grenze mit Y')]),
    tf(r, `Mit X braucht man für die halbe Wirkung etwa die ${k}-fache Dosis.`, 'Mit X braucht man für die halbe Wirkung etwa die doppelte Dosis.', `50 % werden allein bei ${e} mg erreicht, mit X bei ${e * k} mg. Das ist der **Faktor** ${k}.`, [hl(50), xy(e, 50, `${e} mg`), xy(e * k, 50, `${e * k} mg`)]),
    [`Mit Y wird die Hälfte der dann noch möglichen Höchstwirkung bei etwa derselben Dosis erreicht wie ohne Hemmstoff.`, true, `Mit Y ist ${m} % das Höchste, die Hälfte davon ${m / 2} %. Das liegt bei ${e} mg, genau wie die 50 % ohne Hemmstoff.`, [xy(e, m / 2, `${m / 2} %`), xy(e, 50, '50 %'), vl(e, `${e} mg`)]],
    tf(r, 'Bei sehr hoher Dosis ist die Wirkung mit X größer als mit Y.', 'Bei jeder Dosis ist die Wirkung mit X größer als mit Y.', 'Bei kleinen Dosen liegt die Kurve mit Y höher, bei großen die Kurve mit X. Die Kurven kreuzen sich.', [pt(1, e, 'X'), pt(2, e, 'Y'), pt(1, 1000, ''), pt(2, 1000, '')]),
    ['X und Y binden an dieselbe Stelle des Rezeptors.', false, 'Über den Ort der Bindung sagt die Abbildung nichts. Die verschiedenen Kurven sprechen eher dagegen.'],
  ], 'Verschiebt sich die Kurve nach **rechts**, hilft mehr Wirkstoff. Wird sie **flacher**, hilft es nicht.');
}, 170);

x.skill('rechnen');
x.gen('flaeche', 3, r => {
  const [A, h] = r.pick([[8, 4], [10, 5], [10, 4], [7, 3], [8, 3]] as const), iv = 5 * A, or = 7 * h, res = 100 * or / iv;
  const I: [number, number][] = [[0, A], [4, A / 2], [8, A / 4], [12, 0]], O: [number, number][] = [[0, 0], [2, h], [6, h], [10, 0], [12, 0]];
  const fig: Figure = { k: 'line', x: { label: 'Zeit (h)', min: 0, max: 12, ticks: range(0, 12, 2) }, y: { label: 'Konzentration im Blut (mg/l)', min: 0, max: 12, ticks: range(0, 12, 2) }, series: [{ name: 'gespritzt', dots: true, pts: I }, { name: 'geschluckt', dots: true, pts: O }], note: `Gespritzt: ${I.map(q => fmt(q[1])).join(' · ')} mg/l nach 0 · 4 · 8 · 12 h. Geschluckt: ${O.map(q => fmt(q[1])).join(' · ')} mg/l nach 0 · 2 · 6 · 10 · 12 h.` };
  return { q: 'Dieselbe Dosis eines Wirkstoffs wird einmal in die Vene gespritzt und einmal geschluckt. Die Fläche unter der Kurve ist ein Maß dafür, wie viel Wirkstoff insgesamt ins Blut gelangt ist. Gespritzt sind das 100 %.', fig, ask: 'Wie viel Prozent des geschluckten Wirkstoffs gelangen ins Blut?',
    ...numeric(r, res, [[100 * h / A, 'Verglichen wurden die höchsten Punkte, nicht die Flächen.', 'ablesen'], [100 * (iv - or) / iv, 'Das ist der Teil, der **nicht** ankommt.', 'umkehr'], [100 * 4 * h / iv, 'Nur das flache Stück wurde gezählt. Anstieg und Abfall gehören dazu.', 'teilschritt'], [100 * 10 * h / iv, 'Anstieg und Abfall sind Dreiecke. Sie zählen nur halb.', 'formel']] as [number, string, Trap][], n => `${fmt(n, 0)} %`, undefined, { max: 100 }),
    ex: `Geschluckt: Dreieck 2 · ${h} : 2 = ${h}, Rechteck 4 · ${h} = ${4 * h}, Dreieck 4 · ${h} : 2 = ${2 * h}. Zusammen ${or}. Gespritzt: ${fmt(3 * A)} + ${fmt(1.5 * A)} + ${fmt(.5 * A)} = ${iv}. ${or} : ${iv} = ${fmt(res, 0)} %.`,
    look: { steps: [{ head: 'Geschluckt', t: `Dreieck, Rechteck, Dreieck: ${h} + ${4 * h} + ${2 * h} = **${or}**`, marks: [{ m: 'area', s: 1, a: 0, b: 12 }] }, { head: 'Gespritzt', t: `Drei Stücke zu je 4 h, jeweils mittlere Höhe mal Breite: ${fmt(3 * A)} + ${fmt(1.5 * A)} + ${fmt(.5 * A)} = **${iv}**`, marks: [{ m: 'area', s: 0, a: 0, b: 12 }] }, { head: 'Vergleichen', t: `${or} : ${iv} = **${fmt(res, 0)} %**`, marks: [{ m: 'area', s: 0, a: 0, b: 12 }, { m: 'area', s: 1, a: 0, b: 12 }] }, trap(`Wer nur die Spitzen vergleicht (${h} und ${A} mg/l), übersieht, wie lange der Wirkstoff im Blut bleibt.`, [pt(0, 0, `${A}`), pt(1, 2, `${h}`)])] } };
}, 170);


export const diagramme: AreaContent = {
  templates: x.list,
  skills: { ablesen: 'Sicher ablesen', bezug: 'Absolut & relativ', kurven: 'Kurven vergleichen', zusammen: 'Zusammenhänge deuten', rechnen: 'Aus Daten rechnen' },
  lessons: [
    { id: 'ablesen', title: 'Achsen zuerst', sub: 'Was zeigt das Bild überhaupt?', skills: ['ablesen'], learn: [
      { k: 'text', title: '20 Sekunden, die sich lohnen', body: 'Bevor du eine Antwort liest, beantworte:\n\n1. **x-Achse**: Was? Welche Einheit?\n2. **y-Achse**: Menge, Anteil, Rate oder Index? Beginnt sie bei 0? Linear?\n3. **Legende**: Welche Linie ist was?\n4. **Kleingedrucktes**: Bezugsgröße, Fußnote' },
      { k: 'widget', title: 'Der Achsen-Trick', body: 'Verschiebe den Anfang der Achse. Die Daten bleiben gleich – der Eindruck nicht.', w: 'axis' },
      { k: 'check', q: 'Säule A reicht bis 104, Säule B bis 108. Die Achse beginnt bei 100. Was stimmt?', opts: ['B ist etwa 4 % größer als A', 'B ist doppelt so groß wie A', 'B ist 8 % größer als A', 'B ist 4-mal so groß wie A'], a: 0, ex: 'Optisch wirkt B doppelt so hoch. Tatsächlich: 108 : 104 ≈ 1,04.' },
      { k: 'steps', title: 'Genau ablesen', steps: [['Blatt oder Stiftkante anlegen', 'Senkrecht zur Kurve, dann waagerecht zur Achse'], ['Teilstriche zählen', 'Wie viel ist **ein** Kästchen wert?'], ['Einheit notieren', 'mg oder µg? Pro Tag oder pro Stunde?']] },
      { k: 'check', q: '„Aktivität in % des Maximums“ – was kannst du **nicht** ablesen?', opts: ['Welches von zwei Enzymen absolut mehr umsetzt', 'Bei welchem pH ein Enzym am aktivsten ist', 'Ob ein Enzym bei pH 7 noch halb so aktiv ist', 'Ob zwei Enzyme dasselbe Optimum haben'], a: 0, ex: 'Jede Kurve ist auf ihr eigenes Maximum bezogen. Absolutwerte fehlen.' } ] },
    { id: 'bezug', title: 'Absolut & relativ', sub: 'Prozent wovon? Pro wie viele?', skills: ['bezug'], learn: [
      { k: 'text', title: 'Vier Arten von Zahlen', body: '- **Absolute Zahl**: 500 Fälle\n- **Rate**: 50 Fälle je 100.000 Personen\n- **Anteil**: 20 % aller Fälle\n- **Index**: 2016 = 100\n\nDie meisten falschen Antworten in diesem Untertest vertauschen zwei davon.' },
      { k: 'example', title: 'Rate und Fallzahl', q: 'Ab 80: 600 Fälle je 100.000 bei 50.000 Personen. 60–79: 300 je 100.000 bei 150.000 Personen. Wo gibt es mehr Fälle?', steps: ['Ab 80: 600 · 0,5 = 300 Fälle', '60–79: 300 · 1,5 = 450 Fälle'], result: '60–79 – trotz halb so hohem Risiko' },
      { k: 'check', q: 'Index: 2016 = 100, 2024 = 150. Was folgt sicher?', opts: ['Zunahme um 50 %', 'Zunahme um 150 %', 'Es gibt 150 Fälle', 'Es gibt mehr Fälle als in einer Region mit Index 120'], a: 0, ex: 'Index 150 heißt auf 150 %, also um 50 %. Absolute Zahlen kennt man nicht.' },
      { k: 'text', title: 'Gestapelt und kumuliert', body: '**Gestapelte Säulen**: Nur der unterste Abschnitt beginnt bei 0. Alle anderen sind Differenzen.\n\n**Kumulierte Kurven**: zeigen die Summe bis dahin. Neue Fälle sind die **Steigung**. Eine kumulierte Kurve kann flacher werden, aber nicht sinken.' },
      { k: 'check', q: 'Kumulierte Fälle: Woche 3: 70, Woche 4: 130, Woche 5: 170. Wann gab es die meisten neuen Fälle?', opts: ['Woche 4', 'Woche 5', 'Woche 3', 'Nicht ablesbar'], a: 0, ex: 'Woche 4: +60, Woche 5: +40.' } ] },
    { id: 'kurven', title: 'Kurven lesen', sub: 'Höhe, Steigung, Schnittpunkt', skills: ['kurven'], learn: [
      { k: 'text', title: 'Fünf Dinge an jeder Kurve', body: '1. **Startwert** und Endwert\n2. **Maximum/Minimum** – wo und wie hoch?\n3. **Steigung** – schnell oder langsam?\n4. **Sättigung** – flacht sie ab?\n5. **Schnittpunkte** – ab hier kehrt sich der Vergleich um' },
      { k: 'widget', title: 'Höhe oder Steigung?', body: 'Der häufigste Lesefehler überhaupt: die Höhe ablesen, wenn nach der Veränderung gefragt ist. Schieb den Punkt über die Kurve und beobachte beides.', w: 'film-steigung' },
      { k: 'widget', title: 'Linear oder logarithmisch?', body: 'Dieselben Daten auf zwei Achsen. Schalte um und beobachte, wie aus der Kurve eine Gerade wird.', w: 'logaxis' },
      { k: 'check', q: 'Auf einer logarithmischen Achse steigt eine Kurve als Gerade. Das Wachstum ist …', opts: ['exponentiell', 'linear', 'gesättigt', 'quadratisch'], a: 0, ex: 'Gleiche Strecke = gleicher Faktor pro Zeit = exponentiell.' },
      { k: 'text', title: 'Verschoben oder gestaucht?', body: 'Zwei S-Kurven nebeneinander:\n\n- **Nach rechts verschoben**: Man braucht mehr, um dieselbe Wirkung zu erzielen.\n- **Niedrigeres Maximum**: Man kommt nie so hoch – egal wie viel man gibt.\n\nDas sind zwei verschiedene Eigenschaften. Beurteile sie getrennt.' },
      { k: 'check', q: 'Kurve A erreicht 50 % bei 1 mg, Kurve B bei 10 mg. Beide erreichen 100 %. Was stimmt?', opts: ['A braucht eine niedrigere Dosis, beide sind gleich wirksam', 'A ist wirksamer', 'B ist wirksamer', 'B wirkt bei jeder Dosis stärker'], a: 0, ex: 'Gleiches Maximum = gleiche Wirksamkeit. A ist nur potenter.' } ] },
    { id: 'zusammen', title: 'Zusammenhänge deuten', sub: 'Trend, Ausreißer, Trugschluss', skills: ['zusammen'], learn: [
      { k: 'text', title: 'Vom Muster zur Aussage', body: 'Eine Punktwolke zeigt einen **Trend im Mittel**. Sie sagt nichts über jede einzelne Person und **beweist keine Ursache**.\n\nVorsicht bei: „jede Person“, „immer“, „weil“, „beweist“.' },
      { k: 'check', q: 'Mittlerer Blutdruck sinkt in Gruppe A um 10 mmHg. Was ist sicher?', opts: ['Bei mindestens einer Person ist er gesunken', 'Bei allen Personen ist er gesunken', 'Bei den meisten Personen ist er um 10 gesunken', 'Das Medikament ist die Ursache'], a: 0, ex: 'Sinkt der Mittelwert, muss mindestens ein Wert gesunken sein. Mehr weiß man nicht.' },
      { k: 'text', title: 'Placebo abziehen', body: 'Der Effekt eines Medikaments ist nicht „vorher minus nachher“, sondern:\n\n**(Veränderung mit Medikament) − (Veränderung mit Placebo)**\n\nSonst rechnest du Zufall, Zeit und Erwartung dem Wirkstoff zu.' },
      { k: 'example', title: 'Vierfeldertafel lesen', q: '90 von 100 Kranken sind positiv. 90 von 900 Gesunden sind positiv. Wie viele Positive sind krank?', steps: ['Positive: 90 + 90 = 180', 'Kranke darunter: 90'], result: '50 % – obwohl der Test 90 % der Kranken findet' },
      { k: 'check', q: 'Klinik A ist bei leichten und bei schweren Fällen besser als B, insgesamt aber schlechter. Wie geht das?', opts: ['A behandelt viel mehr schwere Fälle', 'Das ist unmöglich', 'B behandelt mehr Menschen', 'Die Tabelle enthält einen Fehler'], a: 0, ex: 'Schwere Fälle treiben die Gesamtrate nach oben. Vergleiche deshalb innerhalb der Gruppen.' } ] },
    { id: 'rechnen', title: 'Aus Daten rechnen', sub: 'Veränderung, Steigung, Bilanz', skills: ['rechnen'], learn: [
      { k: 'text', title: 'Drei Rechnungen genügen', body: '- **Veränderung in %**: (neu − alt) : **alt**\n- **Verhältnis**: A : B\n- **Steigung**: Δy : Δx, mit Einheit\n\nDie Einheit der Steigung verrät ihre Bedeutung: µmol pro Minute = Geschwindigkeit.' },
      { k: 'check', q: 'Von 40 auf 60 Fälle – und dann wieder auf 40. Um wie viel Prozent gestiegen, um wie viel gefallen?', opts: ['+50 %, dann −33 %', '+50 %, dann −50 %', '+33 %, dann −33 %', '+20 %, dann −20 %'], a: 0, ex: '20 : 40 = 50 %. 20 : 60 = 33 %. Der Bezugswert hat sich geändert.' },
      { k: 'example', title: 'Steigung ablesen', q: 'Produktmenge: 0 min → 0, 10 min → 30, 20 min → 40 µmol. Geschwindigkeit im zweiten Abschnitt?', steps: ['Δy = 40 − 30 = 10 µmol', 'Δx = 10 min'], result: '1 µmol/min' },
      { k: 'check', fig: D({ x: 'Fälle', y: 'Fälle', ymin: 0, ymax: 100, st: 20, cats: ['2020', '2025'], v: [80, 60] }), q: 'Um wie viel Prozent sind die Fälle gesunken?', opts: ['25 %', '20 %', '33 %', '75 %'], a: 0, ex: '20 : 80 = 25 %. „20 %“ wäre die absolute Differenz.' } ] },
    { id: 'mix', title: 'Fallen-Parcours', sub: 'Alle Darstellungen gemischt', skills: all, practice: [1, 2, 2, 2, 3, 3], test: [2, 2, 2, 3, 3, 3], learn: [
      { k: 'steps', title: 'Checkliste gegen Fallen', steps: [['Achse bei 0?', 'Abgeschnitten → Unterschiede wirken größer'], ['Log-Achse?', 'Gleiche Abstände = gleiche Faktoren'], ['Prozent wovon?', 'Grundwert suchen'], ['Bestand oder Zufluss?', 'Kumuliert oder pro Zeit'], ['Mittelwert oder Einzelperson?', 'Mittelwerte sagen nichts über Einzelne']] },
      { k: 'check', q: 'Welche Aussage lässt sich aus einem Diagramm **nie** beweisen?', opts: ['„… weil A die Ursache von B ist“', '„… ist 2020 höher als 2010“', '„… hat sein Maximum bei 7“', '„… nimmt im Mittel zu“'], a: 0, ex: 'Beobachtungsdaten zeigen Zusammenhänge. Ursachen brauchen Experimente.' } ] },
    { id: 'experte', title: 'Expertenmodus', sub: 'Schwere Darstellungen im Testtempo', skills: all, practice: [2, 3, 3, 3], test: [2, 3, 3, 3, 3], pass: .6, learn: [
      { k: 'text', title: 'Aussagen rückwärts prüfen', body: 'Lies erst die Aussage, dann suche **gezielt** die Stelle im Diagramm. Wer das Diagramm „komplett verstehen“ will, verliert Zeit.\n\nReihenfolge: Aussagen, die nur Ablesen verlangen, zuerst. Rechenaussagen zuletzt.' },
      { k: 'check', q: 'I erfordert Ablesen, II eine Rechnung, III eine Definition aus dem Text. Womit beginnst du?', opts: ['I oder III', 'II', 'Immer in der Reihenfolge I, II, III', 'Mit der längsten Aussage'], a: 0, ex: 'Schnelle Aussagen streichen oft schon so viele Antworten, dass du II gar nicht rechnen musst.' } ] },
  ],
  boss: { id: 'boss', title: 'Abschlusstest Diagramme', sub: '10 Aufgaben in 25 Minuten', skills: all, test: [1, 1, 2, 2, 2, 2, 3, 3, 3, 3], pass: .7 },
};
