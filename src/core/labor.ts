/** Teilchenlabor: die Gesetze hinter den drei Versuchen und die Aufträge dazu. Gezeichnet wird in components/labor.tsx. */
import { AUF_ERB, AUF_STROM, type ErbS, type StromS } from './labor2';
export type LaborId = 'gas' | 'osmose' | 'gleichgewicht' | 'strom' | 'erbgang';

/* Gas im Zylinder: p · V = n · R · T, in kPa, Liter, Mol und Kelvin */
export const R = 8.314;
export interface GasS { fest: 'V' | 'p'; p: number; V: number; T: number; n: number }
export const GAS: GasS = { fest: 'V', p: 100, V: 25, T: 300, n: 1 };
export const gas = (s: GasS) => (s.fest === 'V' ? { ...s, p: s.n * R * s.T / s.V } : { ...s, V: s.n * R * s.T / s.p });
/** Mittlere Geschwindigkeit der Teilchen im Vergleich zu 300 K */
export const tempo = (T: number) => Math.sqrt(T / 300);

/* Rotes Blutkörperchen in einer Lösung. Innen 300 mosmol/l, ein Teil des Volumens (Hämoglobin) kann nicht schrumpfen. */
export type Stoff = 'salz' | 'zucker' | 'harn';
export const STOFF: Record<Stoff, { n: string; teile: number; rein: boolean; satz: string }> = {
  salz: { n: 'Kochsalz', teile: 2, rein: false, satz: 'Zerfällt in Na^+^ und Cl^−^. Beide bleiben draußen.' },
  zucker: { n: 'Saccharose', teile: 1, rein: false, satz: 'Zerfällt nicht und kommt nicht durch die Membran.' },
  harn: { n: 'Harnstoff', teile: 1, rein: true, satz: 'Zerfällt nicht, geht aber durch die Membran hindurch.' },
};
export interface OsmS { stoff: Stoff; c: number }
export const OSM: OsmS = { stoff: 'salz', c: 150 }, INNEN = 300, REST = .4, PLATZT = 1.6;
export function osm(s: OsmS) {
  const m = STOFF[s.stoff], osmol = s.c * m.teile, wirkt = m.rein ? 0 : osmol, v = wirkt <= 0 ? 9 : REST + (1 - REST) * INNEN / wirkt;
  return { osmol, /** Nur was draußen bleibt, hält Wasser zurück */ wirkt, /** Volumen der Zelle, 1 = normal */ v, platzt: v > PLATZT, tonus: Math.abs(wirkt - INNEN) < 8 ? 'isoton' as const : wirkt > INNEN ? 'hyperton' as const : 'hypoton' as const };
}

/* Gleichgewicht N2O4 ⇌ 2 NO2: Hinreaktion nimmt 57,2 kJ/mol auf, Kp(298 K) = 0,148 bar */
export interface GgwS { T: number; V: number; kat: boolean; /** nachträglich zugegebenes NO2 in mol */ plus: number }
export const GGW: GgwS = { T: 300, V: 25, kat: false, plus: 0 }, N0 = 1;
/** Gleichgewichtskonstante Kc in mol/l */
export const Kc = (T: number) => .148 * Math.exp(57200 / R * (1 / 298 - 1 / T)) / (.08314 * T);
export function ggw(s: GgwS) {
  const K = Kc(s.T) * s.V, a = N0 + s.plus / 2; // alles als N2O4 gedacht
  const x = (-K + Math.sqrt(K * K + 16 * K * a)) / 8, dim = a - x, mono = 2 * x;
  return { K: Kc(s.T), dim, mono, p: (dim + mono) * R * s.T / s.V, /** Anteil der gespaltenen Moleküle */ teil: x / a };
}
/** Ein Zeitschritt der echten Geschwindigkeitsgleichung: hin = k · [N2O4], zurück = k/K · [NO2]² */
export function ggwSchritt(m: { dim: number; mono: number }, s: GgwS, dt: number) {
  const k = .3 * Math.exp(2600 * (1 / 300 - 1 / s.T)) * (s.kat ? 7 : 1), K = Kc(s.T); let { dim, mono } = m, hin = 0, her = 0;
  const n = Math.max(1, Math.ceil(dt / .003)); for (let i = 0; i < n; i++) { hin = k * dim; her = k / K * mono * mono / s.V; const d = Math.max(-mono / 2, Math.min(dim, (hin - her) * dt / n)); dim -= d; mono += 2 * d; }
  return { dim, mono, hin, her };
}

/* Aufträge: erst vorhersagen, dann läuft der Versuch, dann die Erklärung. Die erste Antwort ist richtig. */
export interface Auftrag<S> { von: S; zu: S; q: string; opts: [string, string, string, string]; ex: string }
const g = (o: Partial<GasS>): GasS => ({ ...GAS, ...o }), o = (stoff: Stoff, c: number): OsmS => ({ stoff, c }), k = (a: Partial<GgwS>): GgwS => ({ ...GGW, ...a });
export const AUFTRAEGE: { gas: Auftrag<GasS>[]; osmose: Auftrag<OsmS>[]; gleichgewicht: Auftrag<GgwS>[]; strom: Auftrag<StromS>[]; erbgang: Auftrag<ErbS>[] } = {
  strom: AUF_STROM, erbgang: AUF_ERB,
  gas: [
    { von: g({ T: 200 }), zu: g({ T: 400 }), q: 'Der Kolben sitzt fest. Du erwärmst von 200 K auf 400 K. Was macht der Druck?', opts: ['Er verdoppelt sich.', 'Er vervierfacht sich.', 'Er bleibt gleich.', 'Er halbiert sich.'], ex: 'Bei festem Volumen gilt p ~ T. Doppelte Temperatur in **Kelvin**, doppelter Druck.' },
    { von: g({ T: 300 }), zu: g({ T: 327 }), q: 'Der Kolben sitzt fest. Du erwärmst von 27 °C auf 54 °C. Um wie viel steigt der Druck?', opts: ['Um 9 %', 'Um 100 %', 'Um 27 %', 'Um 54 %'], ex: 'Die Gasgesetze rechnen in Kelvin: von 300 K auf 327 K sind es nur 9 % mehr. Wer in °C rechnet, tappt in die Falle.' },
    { von: g({ fest: 'p', p: 100 }), zu: g({ fest: 'p', p: 200 }), q: 'Jetzt ist der Kolben beweglich. Du verdoppelst das Gewicht, der Druck steigt von 100 auf 200 kPa. Was macht das Volumen?', opts: ['Es halbiert sich.', 'Es verdoppelt sich.', 'Es sinkt auf ein Viertel.', 'Es bleibt gleich.'], ex: 'Bei gleicher Temperatur ist p · V konstant. Doppelter Druck, halbes Volumen.' },
    { von: g({ V: 40, T: 200 }), zu: g({ V: 20, T: 400 }), q: 'Du halbierst das Volumen **und** verdoppelst die Temperatur in Kelvin. Was macht der Druck?', opts: ['Er vervierfacht sich.', 'Er verdoppelt sich.', 'Er bleibt gleich.', 'Er verachtfacht sich.'], ex: 'p = n · R · T : V. Oben Faktor 2, unten Faktor ½: zusammen Faktor 4.' },
    { von: g({ T: 200, n: 1 }), zu: g({ T: 400, n: .5 }), q: 'Die Hälfte der Teilchen entweicht, zugleich verdoppelst du die Temperatur in Kelvin. Der Kolben sitzt fest. Was macht der Druck?', opts: ['Er bleibt gleich.', 'Er halbiert sich.', 'Er verdoppelt sich.', 'Er vervierfacht sich.'], ex: 'Halb so viele Teilchen, aber jedes trifft öfter und härter auf die Wand. ½ · 2 = 1.' },
    { von: g({ T: 200 }), zu: g({ T: 400 }), q: 'Du verdoppelst die Temperatur von 200 K auf 400 K. Wie ändert sich die mittlere Geschwindigkeit der Teilchen?', opts: ['Sie steigt auf etwa das 1,4-Fache.', 'Sie verdoppelt sich.', 'Sie vervierfacht sich.', 'Sie bleibt gleich.'], ex: 'Die mittlere **Energie** verdoppelt sich. In ihr steckt v², also wächst v nur mit √2 ≈ 1,4.' },
  ],
  osmose: [
    { von: o('salz', 150), zu: o('salz', 300), q: 'Die Zelle liegt in 150 mmol/l Kochsalz. Du verdoppelst auf 300 mmol/l. Was macht die Zelle?', opts: ['Sie schrumpft.', 'Sie schwillt an.', 'Sie bleibt gleich groß.', 'Sie platzt.'], ex: 'Außen sind es jetzt 600 mosmol/l, innen 300. Wasser strömt dorthin, wo mehr Teilchen gelöst sind: hinaus.' },
    { von: o('salz', 150), zu: o('zucker', 200), q: 'Du tauschst 150 mmol/l Kochsalz gegen 200 mmol/l Saccharose. Was macht die Zelle?', opts: ['Sie schwillt an.', 'Sie schrumpft.', 'Sie bleibt gleich groß.', 'Sie schrumpft erst und schwillt dann an.'], ex: 'Kochsalz zerfällt in zwei Teilchen: 300 mosmol/l. Saccharose zerfällt nicht: nur 200 mosmol/l. Außen ist also **weniger** gelöst, Wasser strömt hinein.' },
    { von: o('salz', 150), zu: o('zucker', 300), q: 'Welche Saccharose-Lösung lässt die Zelle so groß wie 150 mmol/l Kochsalz?', opts: ['300 mmol/l', '150 mmol/l', '75 mmol/l', '600 mmol/l'], ex: 'Entscheidend ist die Zahl der Teilchen. 150 mmol/l Kochsalz sind 300 mosmol/l, dafür brauchst du 300 mmol/l Saccharose.' },
    { von: o('salz', 150), zu: o('harn', 300), q: 'Du legst die Zelle in 300 mmol/l Harnstoff. Das sind genau 300 mosmol/l, so viel wie innen. Was geschieht?', opts: ['Sie schwillt an und platzt.', 'Sie bleibt gleich groß.', 'Sie schrumpft.', 'Sie schwillt leicht an und bleibt dann stabil.'], ex: 'Harnstoff geht durch die Membran und verteilt sich innen und außen gleich. Außen hält nichts das Wasser zurück. Die Lösung ist gleich konzentriert, aber trotzdem **hypoton**.' },
    { von: o('salz', 300), zu: o('salz', 150), q: 'In 300 mmol/l Kochsalz ist die Zelle geschrumpft. Du senkst auf 150 mmol/l. Was macht sie?', opts: ['Sie nimmt Wasser auf, bis sie so groß ist wie anfangs.', 'Sie nimmt Wasser auf und platzt.', 'Sie bleibt geschrumpft.', 'Sie schrumpft weiter.'], ex: 'Die Zelle hat nur Wasser verloren, keine gelösten Teilchen. In isotoner Lösung kehrt sie zu ihrer alten Größe zurück.' },
  ],
  gleichgewicht: [
    { von: k({ T: 290 }), zu: k({ T: 350 }), q: 'N~2~O~4~ ist farblos, NO~2~ braun. Die Spaltung nimmt Wärme auf. Du erwärmst. Was passiert?', opts: ['Es wird brauner, mehr NO~2~ entsteht.', 'Es wird heller, mehr N~2~O~4~ entsteht.', 'Nichts, nur das Tempo steigt.', 'Alles N~2~O~4~ zerfällt.'], ex: 'Wärme wirkt wie ein Ausgangsstoff der Hinreaktion. Das Gleichgewicht weicht aus und verbraucht sie: mehr NO~2~.' },
    { von: k({ V: 45 }), zu: k({ V: 12 }), q: 'Du presst das Gas auf ein Viertel zusammen. Wohin verschiebt sich das Gleichgewicht?', opts: ['Zu N~2~O~4~, der Seite mit weniger Teilchen', 'Zu NO~2~, der Seite mit mehr Teilchen', 'Gar nicht, beide Seiten sind Gase', 'Erst zu NO~2~, dann zurück'], ex: 'Aus zwei Teilchen NO~2~ wird ein Teilchen N~2~O~4~. So weicht das System dem Druck aus. Direkt nach dem Pressen sieht es trotzdem dunkler aus, weil alles dichter liegt.' },
    { von: k({ T: 290, V: 40 }), zu: k({ T: 290, V: 40, kat: true }), q: 'Das Gemisch ist im Gleichgewicht. Du gibst einen Katalysator dazu. Was ändert sich an den Mengen?', opts: ['Nichts, nur Hin- und Rückreaktion laufen schneller.', 'Es entsteht mehr NO~2~.', 'Es entsteht mehr N~2~O~4~.', 'Die Gleichgewichtskonstante wächst.'], ex: 'Ein Katalysator beschleunigt **beide** Richtungen gleich. Das Gleichgewicht stellt sich schneller ein, liegt aber an derselben Stelle.' },
    { von: k({ T: 320 }), zu: k({ T: 320, plus: 1 }), q: 'Du gibst zusätzliches NO~2~ hinein. Was macht die Menge an NO~2~ danach?', opts: ['Sie sinkt wieder, bleibt aber über dem alten Wert.', 'Sie sinkt genau auf den alten Wert.', 'Sie bleibt auf dem neuen Wert stehen.', 'Sie steigt von selbst weiter.'], ex: 'Ein Teil des zugegebenen NO~2~ verbindet sich zu N~2~O~4~. Das mildert die Störung, hebt sie aber nicht ganz auf.' },
    { von: k({ V: 40 }), zu: k({ V: 15 }), q: 'Du drückst das Gas bei gleicher Temperatur zusammen. Was macht die Gleichgewichtskonstante K?', opts: ['Sie bleibt gleich.', 'Sie wächst.', 'Sie sinkt.', 'Sie sinkt erst und wächst dann.'], ex: 'K hängt nur von der **Temperatur** ab. Die Mengen verschieben sich gerade so, dass K wieder stimmt.' },
    { von: k({ T: 320 }), zu: k({ T: 320 }), q: 'Die Mengen ändern sich nicht mehr. Was geschieht auf der Ebene der Teilchen?', opts: ['Beide Reaktionen laufen weiter, gleich schnell.', 'Die Reaktion ist zu Ende, nichts reagiert mehr.', 'Nur die Hinreaktion läuft noch.', 'Nur die Rückreaktion läuft noch.'], ex: 'Das Gleichgewicht ist **dynamisch**. Pro Sekunde zerfallen so viele N~2~O~4~, wie neu entstehen. Sieh dir einzelne Teilchen an.' },
  ],
};
export const LABORE: { id: LaborId; n: string; title: string; sub: string; practice: string; label: string }[] = [
  { id: 'gas', n: 'Gas', title: 'Gas im Zylinder', sub: 'Druck, Volumen, Temperatur', practice: '/play/skill/natwi/phasen', label: 'Phasen und Lösungen üben' },
  { id: 'osmose', n: 'Osmose', title: 'Zelle in Lösung', sub: 'Isoton, hypoton, hyperton', practice: '/play/skill/natwi/zelle', label: 'Zellbiologie üben' },
  { id: 'gleichgewicht', n: 'Gleichgewicht', title: 'Chemisches Gleichgewicht', sub: 'Dem Zwang ausweichen', practice: '/play/skill/natwi/reaktion', label: 'Reaktionen üben' },
  { id: 'strom', n: 'Strom', title: 'Stromkreis', sub: 'Lampen in Reihe und parallel', practice: '/play/skill/natwi/elektro', label: 'Strom und Gase üben' },
  { id: 'erbgang', n: 'Erbgang', title: 'Erbgang', sub: 'Eltern wählen, Kinder vorhersagen', practice: '/play/skill/natwi/genetik', label: 'Genetik üben' },
];
