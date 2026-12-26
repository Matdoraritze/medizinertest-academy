import { author, numeric } from '../core/author';
import { fmt } from '../lib/format';
import type { AreaContent } from '../core/types';

const x = author('quanti');
type W = [number, string, any?];
const none = undefined as unknown as string;

/* ── Einheiten ── */
x.skill('einheiten');
x.gen('tropf', 1, r => {
  const V = r.pick([250, 500, 1000]), h = r.pick([2, 4, 5, 8]);
  const res = V * 20 / (h * 60);
  return { q: `Eine Infusion von ${fmt(V)} ml soll gleichmäßig in ${h} Stunden einlaufen. Ein Milliliter entspricht 20 Tropfen.\n\nWelche Tropfgeschwindigkeit muss ungefähr eingestellt werden?`,
    ...numeric(r, res, [[V / (h * 60), 'Das sind Milliliter pro Minute – die 20 Tropfen je ml fehlen.', 'teilschritt'], [V * 20 / h, 'Das sind Tropfen pro Stunde, nicht pro Minute.', 'einheit'], [V / h, 'Das sind Milliliter pro Stunde.', 'einheit'], [V / (h * 60) / 20, 'Hier wurde durch 20 geteilt statt multipliziert.', 'kehrwert']] as W[], n => `${n < 10 ? fmt(n, 1) : fmt(n, 0)} Tropfen/min`),
    ex: `Volumen in Tropfen: ${fmt(V)} · 20 = ${fmt(V * 20)}. Zeit in Minuten: ${h} · 60 = ${h * 60}. ${fmt(V * 20)} : ${h * 60} ≈ ${fmt(res, res < 10 ? 1 : 0)} Tropfen pro Minute.` };
});
x.gen('fluss', 2, r => {
  const hzv = r.pick([5, 6, 4.5, 7.5]), bv = r.pick([5, 4.5, 6]);
  const s = bv / hzv * 60;
  return { q: `Das Herz einer Person pumpt ${fmt(hzv)} l Blut pro Minute. Das gesamte Blutvolumen beträgt ${fmt(bv)} l.\n\nWie lange braucht das Herz im Mittel, um das gesamte Blutvolumen einmal umzuwälzen?`,
    ...numeric(r, s, [[hzv / bv * 60, 'Volumen und Fluss wurden vertauscht.', 'kehrwert'], [bv * hzv, 'Volumen · Fluss ergibt keine Zeit.', 'formel'], [s / 60, 'Das ist der Wert in Minuten, nicht in Sekunden.', 'einheit'], [bv * 60, none]] as W[], n => `${fmt(n, 1)} s`),
    ex: `Zeit = Volumen : Fluss = ${fmt(bv)} l : ${fmt(hzv)} l/min = ${fmt(bv / hzv, 3)} min = ${fmt(s, 1)} s.` };
});
x.gen('einheit-konz', 2, r => {
  const c = r.pick([0.9, 5, 10, 20, 2]), V = r.pick([5, 20, 50, 250]);
  const g = c / 100 * V;
  return { q: `Eine Lösung ist ${fmt(c)}-prozentig (Gramm Wirkstoff pro 100 ml). Wie viel Milligramm Wirkstoff enthalten ${V} ml?`,
    ...numeric(r, g * 1000, [[g, 'Das sind Gramm, nicht Milligramm.', 'einheit'], [g * 100, 'Um eine Zehnerpotenz verrutscht: 1 g = 1.000 mg.', 'einheit'], [g * 10000, 'Um eine Zehnerpotenz verrutscht.', 'einheit'], [c * V * 1000, 'Die 100 ml Bezugsgröße wurde vergessen.', 'prozentbasis']] as W[], n => `${fmt(n, 1)} mg`),
    ex: `Pro Milliliter: ${fmt(c)} g : 100 ml = ${fmt(c / 100, 4)} g. In ${V} ml: ${fmt(c / 100, 4)} · ${V} = ${fmt(g, 3)} g = ${fmt(g * 1000)} mg.` };
});
x.gen('zellen', 3, r => {
  const n = r.pick([4.5, 5, 6]), V = r.pick([5, 4, 6]);
  const res = n * V;
  return { q: `Ein Mikroliter (µl) Blut enthält ${fmt(n)} Millionen Erythrozyten. Eine Person hat ${V} l Blut.\n\nWie viele Erythrozyten besitzt sie insgesamt?`,
    ...(() => { const s = (e: number) => `${fmt(res, 1)} · 10^${e}^`; return { a: s(12), w: [[s(9), '1 l sind 10^6^ µl, nicht 10^3^.', 'einheit'], [s(15), 'Um drei Zehnerpotenzen zu viel.', 'einheit'], [s(6), 'Die Umrechnung von Liter in Mikroliter fehlt.', 'einheit'], [s(18), none, 'einheit']] as [string, string, any][], keep: [6, 9, 12, 15, 18].map(s) }; })(),
    ex: `1 l = 10^6^ µl. ${fmt(n)} · 10^6^ pro µl · ${V} · 10^6^ µl = ${fmt(res, 1)} · 10^12^.` };
});
x.gen('geschw', 1, r => {
  const v = r.pick([60, 90, 100, 120, 80]), cm = r.pick([90, 100, 120, 150]);
  const ms = cm / 100 / v * 1000;
  return { q: `Eine Nervenfaser leitet Erregungen mit ${v} m/s. Wie lange braucht ein Aktionspotenzial für eine Strecke von ${cm} cm?`,
    ...numeric(r, ms, [[v / (cm / 100), 'Geschwindigkeit durch Strecke geteilt – umgekehrt wäre richtig.', 'kehrwert'], [ms * 10, none, 'einheit'], [ms / 10, none, 'einheit'], [cm / v * 1000, 'Zentimeter wurden nicht in Meter umgerechnet.', 'einheit']] as W[], n => `${fmt(n, 1)} ms`),
    ex: `t = s : v = ${fmt(cm / 100)} m : ${v} m/s = ${fmt(ms / 1000, 5)} s = ${fmt(ms, 1)} ms.` };
});
x.gen('einheit-formel', 2, r => {
  const it = r.pick([
    ['Die Diffusionsstromstärke J (mol/s) berechnet sich aus J = D · A · Δc/d mit A in m², Δc in mol/m³ und d in m.\n\nWelche Einheit hat der Diffusionskoeffizient D?', 'm²/s', ['m/s', 'mol/(m · s)', '1/s', 'm³/s'], 'D = J · d/(A · Δc). Einheiten: (mol/s) · m : (m² · mol/m³) = (mol · m/s) : (mol/m) = m²/s.'],
    ['Der Strömungswiderstand R ist als Druckdifferenz (Pa) geteilt durch Volumenstromstärke (m³/s) definiert.\n\nWelche Einheit hat R?', 'Pa · s/m³', ['Pa · m³/s', 'Pa/(m³ · s)', 'm³/(Pa · s)', 'Pa/m³'], 'Durch einen Bruch teilen heißt mit dem Kehrwert malnehmen: Pa : (m³/s) = Pa · s/m³.'],
    ['Die Compliance C der Lunge beschreibt, um welches Volumen ΔV (l) sie sich pro Druckänderung Δp (kPa) dehnt. Der elastische Widerstand E ist ihr Kehrwert.\n\nWelche Einheit hat E?', 'kPa/l', ['l/kPa', 'kPa · l', '1/(kPa · l)', 'kPa/l²'], 'C = ΔV/Δp hat die Einheit l/kPa. Der Kehrwert ist kPa/l.'],
    ['Die Clearance Cl ist definiert als Cl = U · V : P. U und P sind Konzentrationen (mg/ml), V ist das Harnzeitvolumen (ml/min).\n\nWelche Einheit hat Cl?', 'ml/min', ['mg/min', 'mg/ml', '1/min', 'ml²/min'], 'Die Konzentrationseinheiten kürzen sich weg: (mg/ml) · (ml/min) : (mg/ml) = ml/min.'],
  ] as const);
  return { q: it[0], a: it[1], w: it[2].map(t => [t, 'Setze die Einheiten Schritt für Schritt ein und kürze.', 'einheit'] as [string, string, 'einheit']), ex: it[3] };
});

/* ── Proportionalität ── */
x.skill('verhaeltnis');
x.gen('poiseuille', 2, r => {
  const f = r.pick([[2, 'verdoppelt', 16], [.5, 'halbiert', 1 / 16]] as const), up = f[0] > 1;
  const l = r.chance(.5);
  const res = l ? (up ? 8 : 1 / 32) : f[2];
  const s = (n: number) => n >= 1 ? `${fmt(n)}-fach` : `1/${fmt(1 / n)}-fach`;
  const opts = [...new Set([res, up ? 2 : 1 / 2, up ? 4 : 1 / 4, up ? 16 : 1 / 16, up ? 32 : 1 / 32, up ? 8 : 1 / 8])];
  const w = opts.filter(o => o !== res).slice(0, 4);
  return { q: `Die Volumenstromstärke in einem Blutgefäß ist nach Hagen-Poiseuille\n\nI = π · r⁴ · Δp : (8 · η · l)\n\nDer Radius r wird ${f[1]}${l ? ' und gleichzeitig wird die Gefäßlänge l verdoppelt' : ''}, alles andere bleibt gleich. Wie ändert sich die Stromstärke I?`,
    a: s(res), w: w.map(o => o === f[0] ? [s(o), 'Der Radius geht mit der 4. Potenz ein, nicht linear.', 'linear'] as [string, string, 'linear'] : l && o === f[2] ? [s(o), 'Die doppelte Länge wurde nicht berücksichtigt.', 'uebersehen'] as [string, string, 'uebersehen'] : s(o)), keep: [res, ...w].sort((a, b) => a - b).map(s),
    ex: `r⁴: (${up ? '2' : '1/2'})⁴ = ${up ? '16' : '1/16'}.${l ? ` Die Länge steht im Nenner, doppelte Länge halbiert also: ${up ? '16 : 2 = 8' : '1/16 : 2 = 1/32'}.` : ''} Deshalb regelt der Körper die Durchblutung vor allem über den Gefäßradius.` };
});
x.gen('skalen', 1, r => {
  const it = r.pick([
    ['Die Diffusionsrate ist proportional zur Austauschfläche A und umgekehrt proportional zur Schichtdicke d. Bei einer Lungenerkrankung halbiert sich A und d verdoppelt sich.', 'Diffusionsrate', .25, [.5, 1, 2, 4], 'A halbiert → · 1/2. d verdoppelt → · 1/2. Zusammen 1/4.'],
    ['Die Wandspannung eines Gefäßes ist K = p · r : (2 · d) mit Druck p, Radius r und Wanddicke d. Druck und Radius verdoppeln sich, die Wanddicke bleibt gleich.', 'Wandspannung', 4, [1, 2, .5, 8], '2 · 2 = 4. So reißen weite, dünnwandige Aneurysmen leichter ein.'],
    ['Die Intensität einer Strahlung nimmt mit dem Quadrat des Abstands ab. Der Abstand zur Quelle wird verdoppelt.', 'Intensität', .25, [.5, 2, 4, .125], '1/2² = 1/4. Abstand ist im Strahlenschutz sehr wirksam.'],
    ['Die Filtrationsrate ist proportional zur Druckdifferenz und zur Filterfläche. Die Druckdifferenz sinkt auf die Hälfte, die Fläche verdoppelt sich.', 'Filtrationsrate', 1, [.25, .5, 2, 4], '1/2 · 2 = 1 – beide Änderungen heben sich auf.'],
    ['Die kinetische Energie ist E = ½ · m · v². Die Masse halbiert sich, die Geschwindigkeit verdoppelt sich.', 'kinetische Energie', 2, [1, 4, .5, 8], '1/2 · 2² = 2.'],
  ] as const);
  const s = (n: number) => n === 1 ? 'Sie bleibt gleich.' : n > 1 ? `Sie steigt auf das ${fmt(n)}-Fache.` : `Sie sinkt auf 1/${fmt(1 / n)}.`;
  return { q: `${it[0]}\n\nWie ändert sich die ${it[1]}?`, a: s(it[2]), w: it[3].map(n => [s(n), 'Verfolge jede Größe einzeln als Faktor und multipliziere am Ende.', 'formel'] as [string, string, 'formel']), keep: [it[2], ...it[3]].sort((a, b) => a - b).map(s), ex: it[4] };
});
x.gen('dreisatz-anti', 1, r => {
  const [a, t, b] = r.pick([[6, 20, 8], [4, 30, 5], [3, 24, 4], [5, 18, 6], [10, 12, 8]] as const);
  const res = a * t / b;
  return { q: `Der Sauerstoffvorrat einer Station reicht bei ${a} beatmeten Personen für ${t} Stunden. Es werden nun ${b} Personen mit gleichem Verbrauch beatmet. Wie lange reicht der Vorrat?`,
    ...numeric(r, res, [[t * b / a, 'Mehr Personen verbrauchen schneller – das Verhältnis ist umgekehrt proportional.', 'kehrwert'], [t - (b - a), 'Differenzen helfen hier nicht, es geht um Verhältnisse.', 'linear'], [t, none], [a * t / (a + b), none, 'formel']] as W[], n => `${fmt(n, 1)} Stunden`),
    ex: `Der Vorrat ist konstant: ${a} · ${t} = ${a * t} Personenstunden. Geteilt durch ${b} Personen: ${fmt(res, 1)} Stunden.` };
});
x.gen('allometrie', 3, r => {
  const k = r.pick([2, 3]);
  const f = k * k;
  return { q: `Körperoberfläche und Körpervolumen zweier geometrisch ähnlicher Tiere: Tier B ist in allen Längen ${k}-mal so groß wie Tier A. Die Wärmeabgabe ist proportional zur Oberfläche, die Wärmeproduktion pro Gramm Gewebe bei beiden gleich (gleiche Dichte).\n\nWie verhält sich das Verhältnis **Wärmeproduktion : Wärmeabgabe** von B zu dem von A?`,
    a: `${k}-mal so groß`, w: [[`1/${k}-mal so groß`, 'Das gilt für Abgabe : Produktion.', 'kehrwert'], [`${f}-mal so groß`, 'Das ist nur das Verhältnis der Oberflächen.', 'teilschritt'], [`${k ** 3}-mal so groß`, 'Das ist nur das Verhältnis der Volumina.', 'teilschritt'], ['gleich groß', 'Volumen und Oberfläche wachsen unterschiedlich schnell.', 'linear']],
    ex: `Produktion ∝ Volumen: ${k}³ = ${k ** 3}. Abgabe ∝ Oberfläche: ${k}² = ${f}. Verhältnis: ${k ** 3} : ${f} = ${k}. Große Tiere kühlen langsamer aus.` };
});
x.gen('formel-prop', 2, r => {
  const it = r.pick([
    ['Für die Größe Z gilt: Z ist proportional zu a, umgekehrt proportional zum Quadrat von b und proportional zur Wurzel aus c.', 'Z = k · a · √c : b²', ['Z = k · a · b² : √c', 'Z = k · a · c² : √b', 'Z = k · √(a · c) : b²', 'Z = k · b² : (a · √c)'], 'Proportional → Zähler, umgekehrt proportional → Nenner. Nur c steht unter der Wurzel, nur b wird quadriert.'],
    ['Der Wirkstoffspiegel S steigt proportional zur Dosis D, sinkt umgekehrt proportional zum Verteilungsvolumen V und ist proportional zur Bioverfügbarkeit F.', 'S = D · F : V', ['S = D · V : F', 'S = F : (D · V)', 'S = D : (F · V)', 'S = V : (D · F)'], 'D und F stehen im Zähler, V im Nenner. Einheitenprobe: mg · 1 : l = mg/l.'],
    ['Verdoppelt man a, vervierfacht sich Y. Verdoppelt man b, halbiert sich Y. Beide wirken unabhängig voneinander.', 'Y = k · a² : b', ['Y = k · 2a : b', 'Y = k · a² · b', 'Y = k · 4a : b', 'Y = k · a : b²'], 'Vervierfachung bei Verdopplung → a². Halbierung bei Verdopplung → b im Nenner.'],
  ] as const);
  return { q: `${it[0]}\n\nWelche Formel beschreibt den Zusammenhang?`, a: it[1], w: it[2].map(t => [t, 'Prüfe jede Größe einzeln: Zähler oder Nenner, und mit welcher Potenz?', 'formel'] as [string, string, 'formel']), ex: it[3] };
});

/* ── Dosis und Konzentration ── */
x.skill('dosis');
x.gen('dosis-kg', 1, r => {
  const d = r.pick([.1, .5, 2, 5, 15]), kg = r.pick([20, 40, 60, 70, 80]), c = r.pick([2, 5, 10, 20, 50]);
  const res = d * kg / c;
  return { q: `Ein Medikament wird mit ${fmt(d)} mg pro kg Körpergewicht dosiert. Die Ampullen enthalten ${c} mg/ml. Wie viel Milliliter erhält eine ${kg} kg schwere Person?`,
    ...numeric(r, res, [[d * kg, 'Das ist die Dosis in Milligramm, nicht das Volumen.', 'teilschritt'], [d * kg * c, 'Durch die Konzentration muss geteilt werden.', 'kehrwert'], [kg / (d * c), 'Die Dosis pro kg gehört in den Zähler.', 'kehrwert'], [res * 10, none, 'einheit']] as W[], n => `${fmt(n, 3)} ml`),
    ex: `Dosis: ${fmt(d)} · ${kg} = ${fmt(d * kg)} mg. Volumen: ${fmt(d * kg)} mg : ${c} mg/ml = ${fmt(res, 3)} ml.` };
});
x.gen('perfusor', 2, r => {
  const mg = r.pick([5, 10, 50]), ml = 50, rate = r.pick([2, 3, 4, 6]);
  const c = mg / ml * 1000;
  const res = c * rate / 60;
  return { q: `In einer 50-ml-Spritze sind ${mg} mg eines Wirkstoffs gelöst. Eine Pumpe verabreicht ${rate} ml pro Stunde. Wie viel Mikrogramm Wirkstoff erhält die Person pro Minute?`,
    ...numeric(r, res, [[c * rate, 'Das ist die Menge pro Stunde.', 'einheit'], [res / 1000, 'Das ist der Wert in Milligramm.', 'einheit'], [mg * rate / 60, 'Die Konzentration (mg pro ml) wurde nicht gebildet.', 'uebersehen'], [c / rate, none, 'kehrwert'], [res * 10, none, 'einheit']] as W[], n => `${fmt(n, 2)} µg/min`),
    ex: `Konzentration: ${mg} mg : 50 ml = ${fmt(mg / 50)} mg/ml = ${fmt(c)} µg/ml. Pro Stunde: ${fmt(c)} · ${rate} = ${fmt(c * rate)} µg. Pro Minute: ${fmt(c * rate)} : 60 = ${fmt(res, 2)} µg.` };
});
x.gen('verteil', 2, r => {
  const D = r.pick([100, 200, 300, 500]), V = r.pick([10, 20, 40, 50]), F = r.pick([50, 80, 100]);
  const res = D * F / 100 / V;
  return { q: `Von ${D} mg eines geschluckten Wirkstoffs gelangen ${F} % ins Blut. Der Wirkstoff verteilt sich auf ein Volumen von ${V} l.\n\nWelche Konzentration stellt sich ein, wenn noch nichts abgebaut wurde?`,
    ...numeric(r, res, [[D / V, F < 100 ? 'Der nicht aufgenommene Anteil wurde nicht abgezogen.' : none, 'uebersehen'], [D * F / 100, 'Das ist die aufgenommene Menge, keine Konzentration.', 'teilschritt'], [V / (D * F / 100), none, 'kehrwert'], [D * (1 - F / 100) / V, 'Hier wurde mit dem nicht aufgenommenen Anteil gerechnet.', 'umkehr']] as W[], n => `${fmt(n, 2)} mg/l`),
    ex: `Aufgenommen: ${D} · ${fmt(F / 100)} = ${fmt(D * F / 100)} mg. Konzentration: ${fmt(D * F / 100)} : ${V} = ${fmt(res, 2)} mg/l.` };
});
x.gen('mischkreuz', 3, r => {
  const [a, b, z] = r.pick([[70, 0, 35], [90, 30, 60], [80, 20, 50], [96, 0, 24], [40, 10, 20], [50, 5, 20], [90, 40, 50]] as const);
  const tot = r.pick([300, 600, 900]);
  const res = tot * (z - b) / (a - b);
  return { q: `Aus ${a}-prozentigem ${b ? `und ${b}-prozentigem Alkohol` : 'Alkohol und reinem Wasser'} sollen ${tot} ml einer ${z}-prozentigen Lösung gemischt werden (Volumenänderungen vernachlässigt).\n\nWie viel ${a}-prozentiger Alkohol wird benötigt?`,
    ...numeric(r, res, [[tot - res, 'Das ist die Menge der anderen Flüssigkeit.', 'umkehr'], [tot * z / 100, 'Das ist die Menge reinen Alkohols, nicht der Ausgangslösung.', 'teilschritt'], [tot * z / a, b ? `Der Anteil aus der ${b}-prozentigen Lösung wurde vergessen.` : none, 'uebersehen'], [tot / 2, none]] as W[], n => `${fmt(n, 0)} ml`),
    ex: `Bilanz des reinen Alkohols mit x ml der stärkeren Lösung: ${a} · x + ${b} · (${tot} − x) = ${z} · ${tot} → x = ${tot} · (${z} − ${b}) : (${a} − ${b}) = ${fmt(res, 0)} ml.` };
});
x.gen('bilanz', 3, r => {
  const O2a = r.pick([200, 190]), O2v = r.pick([150, 140, 145]), vo2 = r.pick([250, 300, 240]);
  const res = vo2 / (O2a - O2v);
  return { q: `Nach dem Fickschen Prinzip gilt: Sauerstoffaufnahme = Herzzeitvolumen · (arterieller − venöser O~2~-Gehalt).\n\nEine Person nimmt ${vo2} ml O~2~ pro Minute auf. Arterielles Blut enthält ${O2a} ml O~2~ pro Liter, venöses ${O2v} ml pro Liter. Wie groß ist das Herzzeitvolumen?`,
    ...numeric(r, res, [[vo2 / O2a, 'Es zählt die **Differenz** der Gehalte.', 'uebersehen'], [vo2 / O2v, 'Es zählt die **Differenz** der Gehalte.', 'uebersehen'], [(O2a - O2v) / vo2 * 10, none, 'kehrwert'], [vo2 / (O2a + O2v) * 10, none, 'formel']] as W[], n => `${fmt(n, 1)} l/min`),
    ex: `Jeder Liter Blut gibt ab: ${O2a} − ${O2v} = ${O2a - O2v} ml O~2~. Gebraucht werden ${vo2} ml pro Minute: ${vo2} : ${O2a - O2v} = ${fmt(res, 1)} l/min.` };
});

/* ── Anteile ── */
x.skill('anteile');
x.gen('ppv', 3, r => {
  const prev = r.pick([1, 2, 5, 10]), se = r.pick([80, 90]), sp = r.pick([90, 95]);
  const N = 10000, k = N * prev / 100, tp = k * se / 100, fp = (N - k) * (100 - sp) / 100;
  const res = tp / (tp + fp) * 100;
  return { q: `Eine Krankheit betrifft ${prev} % einer Bevölkerung. Ein Test erkennt ${se} % der Erkrankten und liefert bei ${sp} % der Gesunden korrekt ein negatives Ergebnis.\n\nWie wahrscheinlich ist eine zufällig ausgewählte Person mit **positivem** Test tatsächlich erkrankt (gerundet)?`,
    ...numeric(r, res, [[se, 'Das ist die Wahrscheinlichkeit für einen positiven Test **bei Erkrankten** – umgekehrte Bedingung.', 'umkehr'], [sp, none, 'umkehr'], [se * prev / 100, 'Das ist der Anteil richtig Positiver an allen, nicht an den Positiven.', 'prozentbasis'], [100 - sp, none, 'umkehr']] as W[], n => `${fmt(n, n < 3 ? 1 : 0)} %`),
    ex: `Auf ${fmt(N)} Personen rechnen: ${fmt(k)} krank → ${fmt(tp)} richtig positiv. ${fmt(N - k)} gesund → ${fmt(fp)} falsch positiv. Anteil: ${fmt(tp)} : (${fmt(tp)} + ${fmt(fp)}) ≈ ${fmt(res, 0)} %. Bei seltenen Krankheiten sind viele positive Ergebnisse falsch.` };
});
x.gen('grundwert', 1, r => {
  const p = r.pick([5, 8, 12, 15, 20, 25]), G = r.pick([200, 400, 600, 800, 1200]);
  const W1 = G * p / 100;
  return { q: `${fmt(W1)} Teilnehmende einer Studie berichten über Nebenwirkungen. Das sind ${p} % aller Teilnehmenden. Wie viele Personen haben **keine** Nebenwirkungen berichtet?`,
    ...numeric(r, G - W1, [[G, 'Das ist die Gesamtzahl – die Betroffenen müssen noch abgezogen werden.', 'teilschritt'], [W1 * (100 - p) / 100, 'Hier wurde der Prozentsatz auf den falschen Grundwert bezogen.', 'prozentbasis'], [W1 * p, none, 'prozentbasis'], [G + W1, none, 'richtung']] as W[], n => fmt(n, 0)),
    ex: `1 % entspricht ${fmt(W1)} : ${p} = ${fmt(W1 / p, 2)}. 100 % = ${fmt(G)}. Ohne Nebenwirkungen: ${fmt(G)} − ${fmt(W1)} = ${fmt(G - W1)}.` };
});
x.gen('nnt', 2, r => {
  const [c, t] = r.pick([[10, 6], [20, 15], [8, 6], [5, 4], [12, 8], [4, 2]] as const);
  const arr = c - t, res = 100 / arr;
  return { q: `In einer Studie erleiden ${c} % der unbehandelten und ${t} % der behandelten Personen einen Herzinfarkt.\n\nWie viele Personen müssen behandelt werden, um **einen** Herzinfarkt zu verhindern?`,
    ...numeric(r, res, [[100 / ((c - t) / c * 100), 'Hier wurde mit der relativen statt der absoluten Risikoreduktion gerechnet.', 'absolut'], [arr, 'Das ist die absolute Risikoreduktion in Prozentpunkten.', 'teilschritt'], [100 / c, none, 'formel'], [100 / t, 'Es zählt der Unterschied zwischen den Gruppen.', 'uebersehen']] as W[], n => fmt(n, 1)),
    ex: `Absolute Risikoreduktion: ${c} % − ${t} % = ${arr} Prozentpunkte. Von 100 Behandelten profitieren ${arr}, also muss man 100 : ${arr} = ${fmt(res, 1)} Personen behandeln (Number Needed to Treat).` };
});
x.gen('relabs', 1, r => {
  const [a, b] = r.pick([[4, 5], [2, 3], [10, 12], [20, 25], [8, 10], [40, 50]] as const);
  const rel = (b - a) / a * 100;
  return { q: `Der Anteil der Betroffenen steigt von ${a} % auf ${b} %. Welche Aussage ist korrekt?`, a: `Er steigt um ${b - a} Prozentpunkt${b - a > 1 ? 'e' : ''} bzw. relativ um ${fmt(rel, 0)} %.`,
    w: [[`Er steigt um ${b - a} % bzw. um ${fmt(rel, 0)} Prozentpunkte.`, 'Prozent und Prozentpunkte vertauscht.', 'absolut'], [`Er steigt um ${b - a} Prozentpunkt${b - a > 1 ? 'e' : ''} bzw. relativ um ${b - a} %.`, 'Relativ heißt: bezogen auf den Ausgangswert.', 'absolut'], [`Er steigt um ${b - a} Prozentpunkt${b - a > 1 ? 'e' : ''} bzw. relativ um ${fmt((b - a) / b * 100, 1)} %.`, 'Der Grundwert ist der Ausgangswert, nicht der Endwert.', 'prozentbasis'], [`Er steigt um ${fmt(b / a * 100, 0)} %.`, 'Das ist der Endwert in Prozent des Anfangswerts.', 'prozentbasis']],
    ex: `Differenz: ${b} − ${a} = ${b - a} Prozentpunkt${b - a > 1 ? 'e' : ''}. Relativ: ${b - a} : ${a} = ${fmt(rel, 0)} %.` };
});
x.gen('haem', 2, r => {
  const bv = r.pick([4, 5, 6]), hkt = r.pick([40, 45, 50]), p = r.pick([500, 1000]);
  const res = (bv * 1000) * hkt / 100 / (bv * 1000 + p) * 100;
  return { q: `Eine Person hat ${bv} l Blut, davon sind ${hkt} % Zellvolumen (Hämatokrit). Sie erhält rasch ${fmt(p / 1000)} l zellfreie Flüssigkeit, die vollständig im Gefäßsystem bleibt.\n\nWie hoch ist der Hämatokrit danach (gerundet)?`,
    ...numeric(r, res, [[hkt - p / (bv * 1000) * 100, 'Prozentzahlen einfach zu subtrahieren führt hier nicht zum Ziel.', 'linear'], [hkt, 'Das Zellvolumen bleibt gleich, das Gesamtvolumen steigt.', 'begriff'], [100 - res, 'Das ist der Plasmaanteil.', 'umkehr'], [hkt * (bv * 1000 + p) / (bv * 1000), 'Der Hämatokrit muss sinken, nicht steigen.', 'richtung']] as W[], n => `${fmt(n, 0)} %`, [.5, .75, .9, 1.1, 1.25, 1.4, .6]),
    ex: `Zellvolumen: ${bv} l · ${fmt(hkt / 100)} = ${fmt(bv * hkt / 100)} l (unverändert). Neues Gesamtvolumen: ${fmt(bv + p / 1000)} l. ${fmt(bv * hkt / 100)} : ${fmt(bv + p / 1000)} ≈ ${fmt(res, 0)} %.` };
});

/* ── Formeln umstellen ── */
x.skill('formel');
x.gen('umstellen', 1, r => {
  const it = r.pick([
    ['BMI = m : h²', 'h', 'h = √(m : BMI)', ['h = m : BMI²', 'h = √(BMI : m)', 'h = (m : BMI)²', 'h = m · √BMI'], 'Mit h² multiplizieren, durch BMI teilen, dann Wurzel ziehen.'],
    ['1/R = 1/R~1~ + 1/R~2~', 'R~1~', 'R~1~ = R · R~2~ : (R~2~ − R)', ['R~1~ = R − R~2~', 'R~1~ = (R~2~ − R) : (R · R~2~)', 'R~1~ = R · R~2~ : (R~2~ + R)', 'R~1~ = R~2~ − R'], '1/R~1~ = 1/R − 1/R~2~ = (R~2~ − R)/(R · R~2~). Kehrwert bilden.'],
    ['Cl = U · V : P', 'P', 'P = U · V : Cl', ['P = Cl : (U · V)', 'P = U · V · Cl', 'P = Cl · U : V', 'P = V : (U · Cl)'], 'Mit P multiplizieren, durch Cl teilen.'],
    ['p = 2 · T : r', 'r', 'r = 2 · T : p', ['r = p : (2 · T)', 'r = 2 · T · p', 'r = T : (2 · p)', 'r = p · T : 2'], 'Mit r multiplizieren, durch p teilen.'],
    ['a = (v~2~ − v~1~) : t', 'v~1~', 'v~1~ = v~2~ − a · t', ['v~1~ = a · t − v~2~', 'v~1~ = v~2~ + a · t', 'v~1~ = v~2~ − a : t', 'v~1~ = (v~2~ − a) : t'], 'a · t = v~2~ − v~1~ → v~1~ = v~2~ − a · t. Achte auf das Vorzeichen.'],
  ] as const);
  return { q: `Gegeben ist ${it[0]}. Löse nach **${it[1]}** auf.`, a: it[2], w: it[3].map(t => [t, 'Mach die Probe: Setze einfache Zahlen ein.', 'formel'] as [string, string, 'formel']), ex: it[4] };
});
x.gen('bmi', 1, r => {
  const h = r.pick([1.5, 1.6, 1.8, 2]), b = r.pick([20, 25, 30]);
  const m = b * h * h;
  return { q: `Der Body-Mass-Index ist BMI = Körpergewicht (kg) : Körpergröße² (m²). Bei welchem Gewicht hat eine ${fmt(h)} m große Person einen BMI von ${b}?`,
    ...numeric(r, m, [[b * h, 'Die Größe muss quadriert werden.', 'formel'], [b / (h * h), 'Es muss multipliziert werden.', 'kehrwert'], [b * h * 2, 'Quadrieren ist nicht verdoppeln.', 'formel'], [b * h ** 3, none, 'formel']] as W[], n => `${fmt(n, 1)} kg`),
    ex: `m = BMI · h² = ${b} · ${fmt(h * h)} = ${fmt(m, 1)} kg.` };
});
x.gen('clearance', 2, r => {
  const U = r.pick([60, 100, 120, 90]), V = r.pick([1, 1.5, 2]), P = r.pick([1, 1.2, 1.5, 2]);
  const res = U * V / P;
  return { q: `Die Kreatinin-Clearance berechnet sich nach Cl = U · V : P.\n\nU = ${U} mg/100 ml (Konzentration im Harn), V = ${fmt(V)} ml/min (Harnzeitvolumen), P = ${fmt(P)} mg/100 ml (Konzentration im Plasma).\n\nWie groß ist die Clearance?`,
    ...numeric(r, res, [[P * V / U * 1000, 'U und P wurden vertauscht.', 'kehrwert'], [res / 100, 'Die 100 ml kürzen sich heraus – sie stehen in Zähler und Nenner.', 'einheit'], [U * V, 'Die Division durch P fehlt.', 'teilschritt'], [U / (V * P), 'V gehört in den Zähler.', 'formel']] as W[], n => `${fmt(n, 1)} ml/min`),
    ex: `Ausgeschieden pro Minute: ${U} · ${fmt(V)} = ${fmt(U * V)}. Geteilt durch die Plasmakonzentration: ${fmt(U * V)} : ${fmt(P)} = ${fmt(res, 1)} ml/min. Merke: Die Konzentrationseinheit kürzt sich weg, übrig bleibt ein Volumen pro Zeit.` };
});
x.gen('anion', 2, r => {
  const f = r.int(1, 2);
  if (f === 1) {
    const c = r.pick([200, 240, 180]), h = r.pick([40, 50, 60]), t = r.pick([100, 150, 200]);
    const res = c - h - t / 5;
    return { q: `Nach der Friedewald-Formel gilt: LDL = Gesamtcholesterin − HDL − Triglyceride : 5 (alle in mg/dl).\n\nGesamtcholesterin ${c}, HDL ${h}, Triglyceride ${t}. Wie hoch ist das LDL?`,
      ...numeric(r, res, [[(c - h - t) / 5, 'Nur die Triglyceride werden durch 5 geteilt.', 'formel'], [c - h + t / 5, 'Vorzeichenfehler.', 'richtung'], [c - h - t, 'Die Division durch 5 fehlt.', 'uebersehen'], [c - h, 'Der Triglyceridanteil fehlt.', 'uebersehen']] as W[], n => `${fmt(n, 0)} mg/dl`),
      ex: `Punkt vor Strich: ${t} : 5 = ${t / 5}. Einsetzen: ${c} − ${h} − ${t / 5} = ${res} mg/dl.` };
  }
  const s = r.pick([120, 130, 150]), d = r.pick([60, 75, 90]);
  const res = d + (s - d) / 3;
  return { q: `Der mittlere arterielle Druck (MAD) wird abgeschätzt mit: MAD = diastolischer Druck + ⅓ · (systolischer − diastolischer Druck).\n\nWie groß ist der MAD bei ${s}/${d} mmHg?`,
    ...numeric(r, res, [[(s + d) / 2, 'Das arithmetische Mittel ist hier nicht gemeint – die Diastole dauert länger.', 'formel'], [(d + s - d) / 3, 'Nur die Differenz wird gedrittelt.', 'formel'], [s - (s - d) / 3, 'Zum **diastolischen** Druck wird addiert.', 'umkehr'], [(s - d) / 3, 'Der diastolische Druck muss noch addiert werden.', 'teilschritt']] as W[], n => `${fmt(n, 0)} mmHg`),
    ex: `Differenz: ${s} − ${d} = ${s - d}. Ein Drittel: ${fmt((s - d) / 3, 1)}. ${d} + ${fmt((s - d) / 3, 1)} ≈ ${fmt(res, 0)} mmHg.` };
});
x.gen('system', 3, r => {
  const [p, q] = r.pick([[4, 6], [3, 8], [5, 10], [2, 9], [6, 14]] as const);
  const a = r.int(2, 4), b = r.int(1, 3);
  const s1 = a * p + b * q, s2 = p + q;
  return { q: `Es gibt zwei Tablettensorten P und Q. ${a} Tabletten P und ${b} Tablette${b > 1 ? 'n' : ''} Q enthalten zusammen ${s1} mg Eisen. Eine Tablette P und eine Tablette Q enthalten zusammen ${s2} mg.\n\nWie viel Eisen enthält eine Tablette Q?`,
    ...(a === b ? { a: '', w: [] } : numeric(r, q, [[p, 'Das ist der Gehalt von P – gefragt war Q.', 'umkehr'], [s2, none, 'teilschritt'], [s2 / 2, 'Die Sorten enthalten nicht gleich viel.', 'linear'], [q - p, none, 'teilschritt'], [q + 2, none]] as W[], n => `${fmt(n, 1)} mg`)),
    ex: `P + Q = ${s2} → P = ${s2} − Q. Einsetzen: ${a} · (${s2} − Q) + ${b} · Q = ${s1} → ${a * s2} ${a > b ? '−' : '+'} ${Math.abs(a - b) > 1 ? `${Math.abs(a - b)} · ` : ''}Q = ${s1} → Q = ${fmt(q)} mg.` };
});

/* ── Wachstum und Zerfall ── */
x.skill('exponentiell');
x.gen('halbwert', 1, r => {
  const T = r.pick([2, 3, 4, 6, 8]), n = r.int(2, 5), C = r.pick([160, 320, 480, 80]);
  const res = C / 2 ** n;
  return { q: `Ein Medikament hat eine Halbwertszeit von ${T} Stunden. Die Plasmakonzentration beträgt anfangs ${C} µg/l. Wie hoch ist sie nach ${T * n} Stunden?`,
    ...numeric(r, res, [[C / n, 'Linear gedacht: Es bleibt jeweils die Hälfte des **Rests**.', 'linear'], [C - C / 2 ** n, 'Das ist die bereits abgebaute Menge.', 'umkehr'], [C / 2 ** (n + 1), 'Eine Halbwertszeit zu viel.', 'teilschritt'], [C / 2 ** (n - 1), 'Eine Halbwertszeit zu wenig.', 'teilschritt']] as W[], v => `${fmt(v, 2)} µg/l`),
    ex: `${T * n} : ${T} = ${n} Halbwertszeiten → ${C} : 2^${n}^ = ${C} : ${2 ** n} = ${fmt(res, 2)} µg/l.` };
});
x.gen('wachstum', 2, r => {
  const t = r.pick([20, 30, 40]), n = r.int(5, 9), N = r.pick([100, 500, 1000]);
  const T = t * n, h = Math.floor(T / 60), m = T % 60;
  const zeit = `${h ? `${h} Stunde${h > 1 ? 'n' : ''}` : ''}${h && m ? ' und ' : ''}${m ? `${m} Minuten` : ''}`;
  return { q: `Bakterien verdoppeln ihre Zahl alle ${t} Minuten. Zu Beginn sind es ${fmt(N)}. Wie viele sind es nach ${zeit}?`,
    ...numeric(r, N * 2 ** n, [[N * 2 * n, 'Lineares statt exponentielles Wachstum.', 'linear'], [N * 2 ** (n - 1), 'Eine Verdopplung vergessen.', 'teilschritt'], [N * n * n, none, 'formel'], [N * 2 ** (n + 1), 'Eine Verdopplung zu viel.', 'teilschritt']] as W[], v => fmt(v, 0)),
    ex: `${T} min : ${t} min = ${n} Verdopplungen. ${fmt(N)} · 2^${n}^ = ${fmt(N)} · ${2 ** n} = ${fmt(N * 2 ** n)}.` };
});
x.gen('rueckwaerts', 2, r => {
  const T = r.pick([20, 30, 2, 5]), u = T >= 20 ? 'Minuten' : 'Tage', k = r.pick([[4, 2], [8, 3], [16, 4]] as const);
  const full = T * (k[1] + r.int(3, 6));
  const viele = u === 'Tage' ? 'Tagen' : u;
  return { q: `Eine Zellkultur verdoppelt ihre bedeckte Fläche alle ${T} ${u}. Nach ${full} ${viele} ist die Schale vollständig bedeckt. Wann war sie zu 1/${k[0]} bedeckt?`,
    ...numeric(r, full - T * k[1], [[full / k[0], 'Linear zurückgerechnet – das Wachstum ist aber exponentiell.', 'linear'], [full - T, `Eine Verdopplung vorher war sie halb bedeckt.`, 'teilschritt'], [T * k[1], 'Das ist die Zeit **bis** zur vollständigen Bedeckung.', 'umkehr'], [full - T * k[0], 'Von 1/' + k[0] + ' bis voll sind es ' + k[1] + ' Verdopplungen, nicht ' + k[0] + '.', 'formel']] as W[], v => `nach ${fmt(v, 1)} ${viele}`),
    ex: `Rückwärts halbieren: Von voll auf 1/${k[0]} sind es ${k[1]} Halbierungen (2^${k[1]}^ = ${k[0]}). ${full} − ${k[1]} · ${T} = ${full - T * k[1]}.` };
});
x.gen('kumul', 3, r => {
  const D = r.pick([100, 200, 400]);
  const res = D + D / 2 + D / 4;
  return { q: `Eine Person erhält alle 12 Stunden ${D} mg eines Wirkstoffs direkt in die Vene. Die Halbwertszeit beträgt 12 Stunden.\n\nWie viel Wirkstoff befindet sich **unmittelbar nach der dritten Gabe** im Körper?`,
    ...numeric(r, res, [[3 * D, 'Zwischen den Gaben wird Wirkstoff abgebaut.', 'uebersehen'], [D * 1.5, 'Das ist der Stand nach der zweiten Gabe.', 'teilschritt'], [res - D, 'Das ist der Stand unmittelbar **vor** der dritten Gabe.', 'detail'], [D * 2, 'Diesem Wert nähert sich der Spiegel nach vielen Gaben.', 'zuviel']] as W[], v => `${fmt(v, 0)} mg`),
    ex: `Nach Gabe eins sind es ${D} mg. Bis zur zweiten Gabe halbiert, dann neu dazu: ${D / 2} + ${D} = ${D * 1.5} mg. Bis zur dritten Gabe wieder halbiert, dann neu dazu: ${D * .75} + ${D} = ${res} mg. Der Spiegel nähert sich ${2 * D} mg an (Steady State).` };
});
x.gen('schwaech', 2, r => {
  const d = r.pick([2, 3, 5]), n = r.int(2, 4);
  return { q: `Eine Bleischicht von ${d} mm Dicke halbiert die Intensität einer Strahlung. Welche Dicke ist nötig, um die Intensität auf ${fmt(100 / 2 ** n, 2)} % zu senken?`,
    ...numeric(r, d * n, [[d * 2 ** n, 'Die Dicke wächst mit der **Zahl** der Halbierungen, nicht mit dem Faktor.', 'formel'], [d * (n + 1), none, 'teilschritt'], [d * (n - 1), none, 'teilschritt'], [d * (100 - 100 / 2 ** n) / 50, 'Linear gerechnet.', 'linear']] as W[], v => `${fmt(v, 1)} mm`),
    ex: `100 % → ${Array.from({ length: n }, (_, i) => fmt(100 / 2 ** (i + 1), 2) + ' %').join(' → ')}: ${n} Halbwertsdicken. ${n} · ${d} mm = ${n * d} mm.` };
});
x.gen('logskala', 3, r => {
  const [p1, p2] = r.pick([[7.4, 7.1], [7.4, 7.7], [7.1, 6.8]] as const);
  const up = p2 < p1;
  return { q: `Der pH-Wert ist der negative Zehnerlogarithmus der H^+^-Konzentration. Es gilt log 2 ≈ 0,3.\n\nDer pH-Wert ändert sich von ${fmt(p1)} auf ${fmt(p2)}. Wie verändert sich die H^+^-Konzentration?`,
    a: up ? 'Sie verdoppelt sich.' : 'Sie halbiert sich.', w: [[up ? 'Sie halbiert sich.' : 'Sie verdoppelt sich.', 'Negativer Logarithmus: Sinkt der pH, **steigt** die Konzentration.', 'richtung'], [up ? 'Sie steigt um 30 %.' : 'Sie sinkt um 30 %.', '0,3 pH-Einheiten sind kein Prozentwert.', 'linear'], [up ? 'Sie steigt auf das 3-Fache.' : 'Sie sinkt auf ein Drittel.', none, 'formel'], [up ? 'Sie steigt um etwa 4 %.' : 'Sie sinkt um etwa 4 %.', 'Der prozentuale Unterschied der pH-Werte sagt nichts über die Konzentration.', 'linear']],
    ex: `Differenz 0,3 = log 2, also Faktor 2. Der pH ${up ? 'sinkt, die Konzentration steigt' : 'steigt, die Konzentration sinkt'}. Kleine pH-Änderungen sind große Konzentrationsänderungen.` };
});

/* ── Schwer, aus Version 5: mehrere Schritte, jede falsche Antwort ein bestimmter Denkfehler ── */
x.skill('einheiten');
x.gen('aorta', 3, r => {
  const q = r.pick([3, 4.8, 5.4, 6, 7.2]), A = r.pick([2.5, 4, 5]), res = q * 1000 / 60 / A;
  return { q: `Durch die Aorta fließen ${fmt(q)} l Blut pro Minute. Ihre Querschnittsfläche beträgt ${fmt(A)} cm². Wie schnell strömt das Blut im Mittel?`,
    ...numeric(r, res, [[res * 60, 'Das ist der Weg pro **Minute**.', 'einheit'], [q * 1000 / 60 * A, 'Der Fluss wird durch die Fläche **geteilt**: Je enger das Rohr, desto schneller.', 'umkehr'], [res / 10, '1 l sind 1.000 cm³, nicht 100 cm³.', 'einheit'], [q * 1000 / 60, 'Das ist der Fluss in cm³ pro Sekunde. Die Fläche fehlt noch.', 'teilschritt']] as W[], n => `${fmt(n, 1)} cm/s`),
    ex: `${fmt(q)} l/min = ${fmt(q * 1000)} cm³ in 60 s = ${fmt(q * 1000 / 60)} cm³/s. Geschwindigkeit = Fluss : Fläche = ${fmt(q * 1000 / 60)} : ${fmt(A)} = ${fmt(res, 1)} cm/s.` };
});
x.skill('verhaeltnis');
x.gen('stenose', 3, r => {
  const p = r.pick([10, 20, 30, 40]), k = 1 - p / 100, res = (1 - k ** 4) * 100;
  return { q: `Bei gleicher Druckdifferenz ist die Stromstärke in einem Gefäß proportional zur vierten Potenz des Radius. Eine Verengung verkleinert den Radius um ${p} %. Um wie viel Prozent sinkt die Stromstärke?`,
    ...numeric(r, res, [[k ** 4 * 100, 'So viel fließt **noch**. Gefragt ist, wie viel fehlt.', 'umkehr'], [(1 - k ** 2) * 100, 'Das wäre die Abnahme der Querschnittsfläche (r²).', 'formel'], [p, 'So wäre es bei einfacher Proportionalität.', 'linear'], [(1 - k ** 3) * 100, 'Hier steht nur die dritte Potenz.', 'detail'], [p * 4, 'Hoch 4 ist etwas anderes als mal 4.', 'linear']] as W[], n => `${fmt(n, 0)} %`, undefined, { max: 99 }),
    ex: `Der Radius beträgt noch ${fmt(k)} vom Ausgangswert. ${fmt(k)}^4^ = ${fmt(k ** 4, 2)}, es fließen also noch ${fmt(k ** 4 * 100, 0)} %. Die Stromstärke sinkt um ${fmt(res, 0)} %.` };
});
x.skill('dosis');
x.gen('nachladen', 3, r => {
  const [kg, v, z, i, F] = r.pick([[60, .5, 12, 4, 80], [80, .5, 10, 4, 60], [70, .6, 15, 5, 70], [50, .8, 9, 3, 75], [75, .4, 20, 8, 90]] as const), V = kg * v, res = (z - i) * V / F * 100;
  return { q: `Ein Medikament verteilt sich in ${fmt(v)} l pro Kilogramm Körpergewicht. Eine Person wiegt ${kg} kg und hat noch einen Blutspiegel von ${i} mg/l. Er soll auf ${z} mg/l steigen. Von einer Tablette gelangen ${F} % des Wirkstoffs ins Blut. Welche Dosis muss sie einnehmen?`,
    ...numeric(r, res, [[z * V / F * 100, `Es sind noch ${i} mg/l im Blut. Nur die Differenz fehlt.`, 'uebersehen'], [(z - i) * V, `Diese Menge muss im Blut **ankommen**. Von der Tablette kommen nur ${F} % an.`, 'teilschritt'], [(z - i) * V * F / 100, `Durch ${fmt(F / 100)} muss geteilt werden, nicht malgenommen.`, 'kehrwert'], [i * V / F * 100, 'Das entspricht dem Spiegel, der schon da ist.', 'detail']] as W[], n => `${fmt(n, 0)} mg`),
    ex: `Verteilungsraum: ${kg} · ${fmt(v)} = ${fmt(V)} l. Es fehlen ${z} − ${i} = ${z - i} mg/l, also ${z - i} · ${fmt(V)} = ${fmt((z - i) * V)} mg im Blut. Eingenommen werden müssen ${fmt((z - i) * V)} : ${fmt(F / 100)} = ${fmt(res)} mg.` };
}, 130);
x.skill('anteile');
x.gen('nnt-rel', 3, r => {
  const [b, s] = r.pick([[8, 25], [5, 40], [10, 20], [4, 50], [8, 50], [5, 20], [10, 40], [16, 25]] as const), arr = b * s / 100, res = 100 / arr;
  return { q: `Ohne Behandlung bekommen ${b} % einer Gruppe innerhalb von 5 Jahren einen Schlaganfall. Ein Medikament senkt dieses Risiko **relativ** um ${s} %. Wie viele Personen müssen es 5 Jahre lang nehmen, damit ein Schlaganfall verhindert wird?`,
    ...numeric(r, res, [[100 / s, 'Hier wurde mit der **relativen** Senkung gerechnet. Es zählt die absolute.', 'absolut'], [100 / b, 'So viele Personen kommen ohne Behandlung auf einen Schlaganfall.', 'detail'], [100 / (b - arr), 'So viele Personen kommen **mit** Behandlung auf einen Schlaganfall.', 'detail'], [arr, 'Das ist die absolute Senkung in Prozentpunkten. Der Kehrwert fehlt noch.', 'teilschritt']] as W[], n => `etwa ${fmt(n, 0)}`),
    ex: `${s} % von ${b} % sind ${fmt(arr)} Prozentpunkte. Von 100 Behandelten bleibt also ${arr === 1 ? 'eine Person' : `${fmt(arr)} Personen`} verschont. 100 : ${fmt(arr)} = ${fmt(res)} Personen für einen verhinderten Schlaganfall.` };
});
x.skill('formel');
x.gen('hoehe', 3, r => {
  const pB = r.pick([447, 547, 647]), co = r.pick([40, 32, 24]), z = 100, D = pB - 47, res = (z + co / .8) / D * 100;
  return { q: `Für den Sauerstoffdruck in den Lungenbläschen gilt: pO~2~ = F · (pB − 47) − pCO~2~ : 0,8. F ist der Sauerstoffanteil der Atemluft, alle Drücke stehen in mmHg. Auf einem Berg ist der Luftdruck pB = ${pB}, pCO~2~ beträgt ${co}. Welcher Sauerstoffanteil ist nötig, damit pO~2~ ${z} erreicht?`,
    ...numeric(r, res, [[z / D * 100, 'Das Kohlendioxid wurde weggelassen.', 'uebersehen'], [(z - co / .8) / D * 100, 'Beim Umstellen wird der CO~2~-Anteil **addiert**.', 'umkehr'], [(z + co / .8) / pB * 100, 'Vom Luftdruck müssen zuerst 47 abgezogen werden (Wasserdampf).', 'teilschritt'], [(z + co * .8) / D * 100, 'pCO~2~ wird durch 0,8 geteilt, nicht malgenommen.', 'kehrwert']] as W[], n => `${fmt(n, 1)} %`),
    ex: `Umstellen: F = (pO~2~ + pCO~2~ : 0,8) : (pB − 47) = (${z} + ${fmt(co / .8)}) : ${D} = ${fmt(res / 100, 3)}. Das sind ${fmt(res, 1)} %. Normale Luft hat 21 %.` };
}, 130);
x.skill('exponentiell');
x.gen('gleichstand', 3, r => {
  const [h, g, k] = r.pick([[2, 3, 2], [2, 6, 2], [4, 12, 2], [4, 6, 1], [2, 3, 3], [3, 4, 1], [2, 6, 3]] as const), B = r.pick([50, 100, 200]), A = B * 2 ** k, res = k * h * g / (g - h);
  return { q: `Wirkstoff A hat eine Halbwertszeit von ${h} Stunden, Wirkstoff B von ${g} Stunden. Zu Beginn sind ${fmt(A)} mg A und ${B} mg B im Körper. Nach wie vielen Stunden ist von beiden gleich viel vorhanden?`,
    ...numeric(r, res, [[k * h, 'So lange braucht A bis zur Anfangsmenge von B. In dieser Zeit wird aber auch B weniger.', 'uebersehen'], [k * g, `Hier wurde A mit der Halbwertszeit von B gerechnet.`, 'detail'], [k * h * g / (g + h), 'Beide werden weniger. Es zählt der **Unterschied** im Tempo, nicht die Summe.', 'richtung'], [k * (g - h), 'Halbwertszeiten darf man nicht voneinander abziehen. Verglichen werden Halbierungen pro Stunde.', 'formel']] as W[], n => { const s = fmt(n, 1); return `${s} ${s === '1' ? 'Stunde' : 'Stunden'}`; }),
    ex: `A hat ${fmt(2 ** k)}-mal so viel, das sind ${k === 1 ? 'eine Halbierung' : `${k} Halbierungen`} Vorsprung. In ${fmt(res)} Stunden halbiert sich A ${fmt(res / h, 2)}-mal und B ${fmt(res / g, 2)}-mal. Der Unterschied ist genau ${k}.` };
}, 130);


/** Koeffizienten müssen verschieden sein, sonst ist das Gleichungssystem nicht lösbar. */
const sys = x.list.find(t => t.id === 'quanti/system')!, orig = sys.make;
sys.make = (r, d) => { let o = orig(r, d); while (!o.w.length) o = orig(r, d); return o; };

const all = ['einheiten', 'verhaeltnis', 'dosis', 'anteile', 'formel', 'exponentiell'];
export const quanti: AreaContent = {
  templates: x.list,
  skills: { einheiten: 'Einheiten umrechnen', verhaeltnis: 'Proportional denken', dosis: 'Dosis & Konzentration', anteile: 'Anteile & Prozent', formel: 'Formeln umstellen', exponentiell: 'Wachstum & Zerfall' },
  lessons: [
    { id: 'einheiten', title: 'Einheiten im Griff', sub: 'Die häufigste Fehlerquelle zuerst', skills: ['einheiten'], learn: [
      { k: 'text', title: 'Warum Einheiten zuerst kommen', body: 'In Quanti steht alles Fachwissen im Text. Was Punkte kostet, sind **Einheiten und Richtungsfehler**.\n\nDie Methode: Schreib die Einheiten mit und kürze sie wie Zahlen. Bleibt die gesuchte Einheit übrig, stimmt der Ansatz.' },
      { k: 'example', title: 'Einheiten kürzen', q: '500 ml sollen in 4 h einlaufen, 1 ml = 20 Tropfen. Tropfen pro Minute?', steps: ['500 ml · 20 Tropfen/ml = 10.000 Tropfen → ml gekürzt ✓', '4 h · 60 min/h = 240 min → h gekürzt ✓', '10.000 Tropfen : 240 min'], result: '≈ 42 Tropfen/min' },
      { k: 'check', q: 'Welche Rechnung ergibt mg pro Stunde? Gegeben: 5 mg/ml und 2 ml/min.', opts: ['5 · 2 · 60', '5 · 2 : 60', '5 : 2 · 60', '5 : (2 · 60)'], a: 0, ex: 'mg/ml · ml/min = mg/min. Mal 60 min/h = mg/h → 600 mg/h.' },
      { k: 'steps', title: 'Drei Fallen, die immer wiederkommen', steps: [['Stunde ↔ Minute ↔ Sekunde', 'Faktor 60, nicht 100'], ['1 l = 10^6^ µl', 'Milli → Mikro ist noch einmal Faktor 1.000'], ['Prozentige Lösung', 'g pro **100 ml**, also 0,9 % = 9 g/l']] },
      { k: 'check', q: '0,25 g sind …', opts: ['250 mg = 250.000 µg', '25 mg = 25.000 µg', '250 mg = 2.500 µg', '2.500 mg = 250.000 µg'], a: 0, ex: 'Jede Stufe Faktor 1.000: 0,25 g → 250 mg → 250.000 µg.' } ] },
    { id: 'verhaeltnis', title: 'Proportional denken', sub: 'Was passiert, wenn sich etwas verdoppelt?', skills: ['verhaeltnis'], learn: [
      { k: 'text', title: 'Faktoren statt Zahlen', body: 'Viele Aufgaben geben gar keine Zahlen, sondern fragen: „Wie ändert sich …?“\n\nVerfolge jede Größe als **Faktor**:\n- im Zähler: Faktor übernehmen\n- im Nenner: Kehrwert\n- mit Exponent: Faktor hoch Exponent\n\nAm Ende alle Faktoren multiplizieren.' },
      { k: 'widget', title: 'Die Macht der 4. Potenz', body: 'Verändere den Gefäßradius um wenige Prozent und beobachte den Blutfluss.', w: 'poiseuille' },
      { k: 'example', title: 'Faktoren verfolgen', q: 'F = k · a² · b : c. a verdoppelt sich, b halbiert sich, c vervierfacht sich.', steps: ['a²: 2² = 4', 'b: 1/2', 'c im Nenner: 1/4', '4 · 1/2 · 1/4 = 1/2'], result: 'F halbiert sich' },
      { k: 'check', q: 'E = m · v² : 2. Die Geschwindigkeit steigt um 50 %. Die Energie steigt um …', opts: ['125 %', '50 %', '100 %', '225 %'], a: 0, ex: '1,5² = 2,25. Also 2,25-fach – das ist eine Steigerung **um** 125 %. 225 % wäre „auf“.' },
      { k: 'text', title: 'Proportional oder umgekehrt?', body: 'Frag dich: **Mehr davon – mehr hiervon?**\n\n- mehr Personen → mehr Verbrauch: proportional\n- mehr Personen → Vorrat reicht kürzer: umgekehrt proportional\n\nBei umgekehrter Proportionalität bleibt das **Produkt** gleich.' } ] },
    { id: 'dosis', title: 'Dosis & Konzentration', sub: 'Tabletten, Ampullen, Perfusoren', skills: ['dosis'], learn: [
      { k: 'text', title: 'Eine Formel, drei Gesichter', body: '**Konzentration = Menge : Volumen**\n\n- Menge = Konzentration · Volumen\n- Volumen = Menge : Konzentration\n\nFast jede Dosisaufgabe besteht aus zwei Schritten: erst die **Menge** bestimmen, dann ins **Volumen** umrechnen.' },
      { k: 'example', title: 'Zwei Schritte', q: '3 mg/kg für 70 kg, Ampulle mit 50 mg/ml. Volumen?', steps: ['Menge: 3 · 70 = 210 mg', 'Volumen: 210 mg : 50 mg/ml'], result: '4,2 ml' },
      { k: 'check', q: '40 ml einer 5-mg/ml-Lösung werden auf 200 ml aufgefüllt. Neue Konzentration?', opts: ['1 mg/ml', '25 mg/ml', '0,2 mg/ml', '5 mg/ml'], a: 0, ex: 'Die Menge bleibt: 40 · 5 = 200 mg. 200 mg : 200 ml = 1 mg/ml.' },
      { k: 'text', title: 'Mischungen über die Bilanz', body: 'Bei jeder Mischung bleibt die **Menge des gelösten Stoffs** erhalten:\n\nc~1~ · V~1~ + c~2~ · V~2~ = c~neu~ · (V~1~ + V~2~)\n\nSchnelltest: Die neue Konzentration muss **zwischen** den Ausgangswerten liegen – und näher an dem, wovon mehr drin ist.' },
      { k: 'check', q: '100 ml einer 20-%-Lösung und 300 ml einer 40-%-Lösung werden gemischt. Ergebnis?', opts: ['35 %', '30 %', '25 %', '60 %'], a: 0, ex: '(100 · 20 + 300 · 40) : 400 = 14.000 : 400 = 35 %. Näher an 40 %, weil davon mehr drin ist.' } ] },
    { id: 'anteile', title: 'Anteile & Prozent', sub: 'Risiken, Tests und der richtige Grundwert', skills: ['anteile'], learn: [
      { k: 'text', title: 'Prozent – wovon?', body: 'Die wichtigste Frage bei jeder Prozentangabe: **Was ist der Grundwert?**\n\n„Das Risiko sinkt von 4 % auf 3 %“ bedeutet:\n- **absolut**: 1 Prozentpunkt weniger\n- **relativ**: 25 % weniger (1 von 4)\n\nBeides stimmt, klingt aber sehr verschieden.' },
      { k: 'check', q: 'Ein Medikament senkt das Risiko von 2 % auf 1 %. Welche Aussage ist falsch?', opts: ['Es senkt das Risiko um 50 Prozentpunkte.', 'Es senkt das Risiko relativ um 50 %.', 'Es senkt das Risiko um 1 Prozentpunkt.', 'Man muss 100 Personen behandeln, um ein Ereignis zu verhindern.'], a: 0, ex: 'Absolut ist es nur 1 Prozentpunkt.' },
      { k: 'text', title: 'Der 10.000-Personen-Trick', body: 'Bei Testaufgaben nie mit Prozenten jonglieren. Stell dir **10.000 echte Menschen** vor:\n\n1. Wie viele sind krank, wie viele gesund?\n2. Wie viele Kranke testen positiv?\n3. Wie viele Gesunde testen **auch** positiv?\n4. Kranke Positive : alle Positiven' },
      { k: 'widget', title: 'Warum positive Tests oft falsch sind', body: 'Senke die Häufigkeit der Krankheit und beobachte, wie der Anteil echter Treffer einbricht.', w: 'ppv' },
      { k: 'check', q: '1 % der Menschen sind krank. Test: 100 % der Kranken positiv, 10 % der Gesunden falsch positiv. Wie viele der Positiven sind wirklich krank?', opts: ['etwa 9 %', '90 %', '99 %', '10 %'], a: 0, ex: '10.000 Menschen: 100 krank → 100 positiv. 9.900 gesund → 990 falsch positiv. 100 : 1.090 ≈ 9 %.' } ] },
    { id: 'formel', title: 'Formeln umstellen', sub: 'Einsetzen, auflösen, prüfen', skills: ['formel'], learn: [
      { k: 'text', title: 'Unbekannte Formel? Kein Problem.', body: 'Im Test stehen Formeln, die du noch nie gesehen hast. Das ist Absicht. Du brauchst nur:\n\n1. Größen und Einheiten zuordnen\n2. Nach der gesuchten Größe auflösen\n3. Einsetzen und überschlagen\n\nErst umstellen, **dann** Zahlen einsetzen – das spart Schreibarbeit und Fehler.' },
      { k: 'steps', title: 'Umstellen wie Auspacken', steps: [['Außen anfangen', 'Was wurde zuletzt mit der gesuchten Größe gemacht? Das zuerst rückgängig machen.'], ['Beide Seiten gleich behandeln', '+ ↔ −, · ↔ :, ² ↔ √'], ['Gesuchte Größe im Nenner?', 'Erst mit ihr multiplizieren, dann teilen.'], ['Zahlenprobe', 'Setz kleine Zahlen ein. Stimmen beide Formen überein, ist die Umstellung richtig.']] },
      { k: 'check', q: 'y = (a − b) : c. Wie lautet b?', opts: ['b = a − y · c', 'b = y · c − a', 'b = a + y · c', 'b = (a − y) : c'], a: 0, ex: 'y · c = a − b → b = a − y · c. Probe: a = 10, b = 4, c = 2 → y = 3 → 10 − 6 = 4 ✓' },
      { k: 'text', title: 'Antworten als Werkzeug', body: 'Fünf Antworten verraten viel:\n- **Weit auseinander?** Überschlag genügt.\n- **Nur Zehnerpotenzen verschieden?** Es geht um Einheiten.\n- **Kehrwert dabei?** Prüfe die Richtung.\n\nRunde mutig: 1,2 · 98 : 1,9 ≈ 120 : 2 = 60.' },
      { k: 'check', q: 'Überschlage: 0,48 · 602 : 2,9', opts: ['≈ 100', '≈ 10', '≈ 1.000', '≈ 300'], a: 0, ex: '0,5 · 600 = 300, geteilt durch 3 = 100.' } ] },
    { id: 'exponentiell', title: 'Wachstum & Zerfall', sub: 'Verdopplung, Halbwertszeit, Logarithmus', skills: ['exponentiell'], learn: [
      { k: 'text', title: 'Gleiche Zeit, gleicher Faktor', body: '- **Linear**: pro Zeit kommt immer gleich **viel** dazu\n- **Exponentiell**: pro Zeit ändert sich der Bestand um den gleichen **Faktor**\n\nBei Halbwertszeiten zählst du nur Schritte: 100 → 50 → 25 → 12,5 → 6,25 %' },
      { k: 'widget', title: 'Halbwertszeit', body: 'Wie viel ist nach 4 Halbwertszeiten übrig? Verschiebe den Regler.', w: 'halflife' },
      { k: 'example', title: 'Rückwärts denken', q: 'Seerosen verdoppeln täglich ihre Fläche. Nach 30 Tagen ist der See voll. Wann war er zu einem Viertel bedeckt?', steps: ['Voll → Hälfte: 1 Tag zurück', 'Hälfte → Viertel: noch 1 Tag zurück'], result: 'Tag 28 – nicht Tag 7,5' },
      { k: 'check', q: 'Wie viele Halbwertszeiten dauert es, bis weniger als 1 % übrig ist?', opts: ['7', '5', '10', '100'], a: 0, ex: '2^6^ = 64 → 1,56 %. 2^7^ = 128 → 0,78 %.' },
      { k: 'text', title: 'Zahlen zum Merken', body: '2^3^ = 8 · 2^4^ = 16 · 2^5^ = 32\n2^10^ ≈ 1.000\nlog 2 ≈ 0,3 · log 3 ≈ 0,5\n\nNach **5 Halbwertszeiten** sind noch etwa 3 % da – ein Medikament gilt dann als ausgeschieden.' } ] },
    { id: 'experte', title: 'Expertenmodus', sub: 'Alles gemischt, mehrere Schritte, Testtempo', skills: all, practice: [2, 2, 2, 3, 3, 3, 3], test: [2, 2, 3, 3, 3, 3, 3], pass: .6, learn: [
      { k: 'text', title: '2 Minuten 30 pro Aufgabe', body: 'So teilst du sie auf:\n\n- **30 s** lesen und die Frage unterstreichen\n- **30 s** Weg festlegen, Einheiten notieren\n- **60 s** rechnen\n- **30 s** plausibel? richtige Größe?\n\nKein Weg nach einer Minute? **Markieren, raten, weiter.** Falsche Antworten kosten nichts.' },
      { k: 'steps', title: 'Reihenfolge am Testtag', steps: [['Runde 1', 'Alles, was sofort klar ist – etwa 12 von 20 Aufgaben'], ['Runde 2', 'Aufgaben mit erkennbarem Weg, aber mehr Rechnung'], ['Runde 3', 'Letzte 3 Minuten: jede offene Aufgabe ankreuzen']] },
      { k: 'check', q: 'Du hast noch 2 Minuten und 3 offene Aufgaben. Was tust du?', opts: ['Bei allen dreien die plausibelste Antwort ankreuzen', 'Eine sauber rechnen, zwei leer lassen', 'Alle leer lassen', 'Fertige Aufgaben noch einmal prüfen'], a: 0, ex: 'Es gibt keine Minuspunkte. Leer lassen ist immer die schlechteste Wahl.' } ] },
  ],
  boss: { id: 'boss', title: 'Abschlusstest Quanti', sub: '12 Aufgaben im Prüfungstempo', skills: all, test: [1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3], pass: .7 },
};
