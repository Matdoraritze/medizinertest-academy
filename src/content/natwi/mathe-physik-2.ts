import type { author } from '../../core/author';
import { numeric } from '../../core/author';
import { fmt } from '../../lib/format';
import type { Lesson, Trap } from '../../core/types';

type A = ReturnType<typeof author>;
const no = undefined as unknown as string;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const frac = (a: number, b: number) => { const g = gcd(a, b); return `${a / g}/${b / g}`; };

/** Zweite Runde Mathematik und Physik: Geometrie, Statistik, Bewegung, Impuls, Drehung */
export function mathePhysik2(x: A): Record<string, Lesson> {
  /* ───────────── GEOMETRIE & STATISTIK ───────────── */
  x.skill('geometrie');
  x.gen('gm-pyth', 1, r => {
    const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as const), k = r.pick([1, 2] as const), h = a * k, s = b * k, l = c * k;
    return { q: `Eine schräge Rampe überwindet ${h} dm Höhe auf ${s} dm waagerechter Strecke. Wie lang ist die Rampe?`,
      ...numeric(r, l, [[h + s, 'Die Seiten dürfen nicht einfach addiert werden: Der schräge Weg ist kürzer.', 'formel'], [s - h, 'Hier wurde subtrahiert.', 'formel'], [h * s / 2, 'Das ist die Fläche des Dreiecks, keine Länge.', 'begriff'], [s, 'Die Rampe ist als Hypotenuse immer länger als jede Kathete.', 'detail']], n => `${fmt(n, 1)} dm`),
      ex: `Rechtwinkliges Dreieck, also Satz des Pythagoras: c² = ${h}² + ${s}² = ${h * h} + ${s * s} = ${fmt(l * l)}.\nc = √${fmt(l * l)} = ${l} dm.` };
  });
  x.gen('gm-zyl', 2, r => {
    const d = r.pick([2, 4, 6, 10]), h = r.pick([5, 10, 20]), R = d / 2, v = 3 * R * R * h;
    return { q: `Ein zylindrisches Gefäß hat einen Innen**durchmesser** von ${d} cm und ist ${h} cm hoch. Wie viel Flüssigkeit passt hinein? Rechne mit π ≈ 3.`,
      ...numeric(r, v, [[3 * d * d * h, 'Hier wurde der Durchmesser statt des Radius eingesetzt.', 'begriff'], [6 * R * h, 'Das ist die Mantelfläche 2πrh.', 'formel'], [R * R * h, 'Der Faktor π fehlt.', 'formel'], [3 * R * R, 'Das ist nur die Grundfläche.', 'teilschritt']], n => `${fmt(n)} ml`),
      ex: `Radius: ${d} : 2 = ${R} cm.\nGrundfläche: π · r² ≈ 3 · ${R * R} = ${3 * R * R} cm².\nVolumen: ${3 * R * R} cm² · ${h} cm = ${fmt(v)} cm³ = ${fmt(v)} ml.` };
  });
  x.gen('gm-kugel', 3, r => {
    const d = r.pick([2, 4, 6, 10]), R = d / 2, v = 4 * R ** 3;
    return { q: `Eine Zyste ist annähernd kugelförmig und hat einen **Durchmesser** von ${d} cm. Wie groß ist ihr Volumen etwa? Rechne mit π ≈ 3.`,
      ...numeric(r, v, [[4 * d ** 3, 'Hier wurde der Durchmesser statt des Radius eingesetzt: achtmal zu groß.', 'begriff'], [12 * R * R, 'Das ist die Oberfläche 4πr².', 'formel'], [3 * R ** 3, 'Der Faktor 4/3 fehlt.', 'formel'], [d ** 3, 'Das ist der Würfel, der die Kugel gerade umschließt.', 'formel']], n => `${fmt(n)} cm³`),
      ex: `Radius: ${d} : 2 = ${R} cm.\nFormel: V = 4/3 · π · r³ ≈ 4/3 · 3 · r³ = 4 · r³.\nEinsetzen: 4 · ${R}³ = 4 · ${R ** 3} = ${v} cm³.` };
  });
  x.gen('gm-ov', 2, r => {
    const k = r.pick([2, 3, 4, 5, 10]);
    return { q: `Eine würfelförmige Zelle wächst: Ihre Kantenlänge steigt auf das ${k}-Fache. Wie verändert sich das Verhältnis von Oberfläche zu Volumen?`, a: `Es sinkt auf 1/${k}.`,
      w: [[`Es sinkt auf 1/${k * k}.`, 'Die Oberfläche wächst mit dem Quadrat, das Volumen mit der dritten Potenz. Übrig bleibt eine Potenz.', 'teilschritt'], [`Es steigt auf das ${k}-Fache.`, 'Das Volumen wächst schneller als die Oberfläche, das Verhältnis sinkt.', 'umkehr'], ['Es bleibt gleich.', 'Das gälte nur, wenn beide gleich schnell wüchsen.', 'linear'], [`Es steigt auf das ${k * k}-Fache.`, 'Das ist nur der Faktor der Oberfläche.', 'teilschritt']],
      ex: `Oberfläche: ${k}² = ${k * k}-fach.\nVolumen: ${k}³ = ${k ** 3}-fach.\nVerhältnis: ${k * k} : ${k ** 3} = 1/${k}. Große Zellen haben also verhältnismäßig wenig Oberfläche für den Stoffaustausch.` };
  });
  x.gen('gm-winkel', 1, r => {
    const a = r.int(4, 11) * 5, b = r.int(5, 13) * 5, c = 180 - a - b;
    return { q: `In einem Dreieck betragen zwei Winkel ${a}° und ${b}°. Wie groß ist der dritte?`,
      ...numeric(r, c, [[a + b, 'Das ist die Summe der beiden bekannten Winkel.', 'teilschritt'], [360 - a - b, 'Die Winkelsumme von 360° gilt im Viereck.', 'begriff'], [Math.abs(90 - a), 'Das gälte nur in einem rechtwinkligen Dreieck.', 'begriff'], [180 - a, 'Der zweite Winkel wurde vergessen.', 'uebersehen']], n => `${fmt(n)}°`),
      ex: `Winkelsumme im Dreieck: 180°.\nDritter Winkel: 180° − ${a}° − ${b}° = ${c}°.` };
  });
  x.gen('gm-bogen', 2, r => {
    const T: [number, string][] = [[30, 'π/6'], [45, 'π/4'], [60, 'π/3'], [90, 'π/2'], [120, '2π/3'], [180, 'π'], [270, '3π/2']], [g, b] = r.pick(T);
    return { q: `Welcher Winkel im Bogenmaß entspricht ${g}°?`, a: b, w: r.sample(T.filter(t => t[0] !== g), 4).map(t => [t[1], `Das entspricht ${t[0]}°.`, 'detail'] as [string, string, Trap]), ex: `Der Vollkreis hat 360° oder 2π, also gilt 180° = π.\n${g}° : 180° = ${frac(g, 180)}, also ${b}.` };
  });
  x.gen('gm-mittel', 2, r => {
    const n = r.pick([4, 5, 9]), m = r.pick([60, 70, 80]), up = r.int(2, 5), z = m + up * (n + 1), neu = m + up;
    return { q: `${n} Personen haben im Mittel einen Ruhepuls von ${m}/min. Eine weitere Person mit ${z}/min kommt hinzu. Wie hoch ist der neue Mittelwert?`,
      ...numeric(r, neu, [[(m + z) / 2, 'Der alte Mittelwert steht für mehrere Personen und zählt deshalb mehrfach.', 'formel'], [m, 'Ein höherer Wert hebt den Mittelwert an.', 'uebersehen'], [Math.round((n * m + z) / n), 'Geteilt werden muss durch die neue Personenzahl.', 'prozentbasis']], v => `${fmt(v, 1)}/min`),
      ex: `Summe bisher: ${n} · ${m} = ${n * m}.\nNeue Summe: ${n * m} + ${z} = ${n * m + z}.\nNeuer Mittelwert: ${n * m + z} : ${n + 1} = ${neu}/min.` };
  });
  x.gen('gm-median', 1, r => {
    const b = r.int(4, 7), vs = [b - 2, b - 1, b, b + 1, b + 3, b + 6, b + 14], o = r.shuffle(vs), med = b + 1, mean = vs.reduce((s, v) => s + v, 0) / 7;
    return { q: `Sieben Patienten bleiben ${o.slice(0, 6).join(', ')} und ${o[6]} Tage im Krankenhaus. Wie groß ist der **Median** der Liegedauer?`,
      ...numeric(r, med, [[mean, 'Das ist der Mittelwert.', 'begriff'], [o[3] === med ? b : o[3], 'Der mittlere Wert zählt erst nach dem Sortieren.', 'detail'], [(b - 2 + b + 14) / 2, 'Das ist die Mitte zwischen kleinstem und größtem Wert.', 'begriff'], [b, 'Um eine Stelle verrutscht.', 'ablesen']], n => `${fmt(n, 1)} Tage`),
      ex: `Sortieren: ${vs.join(', ')}.\nMitte ablesen: Bei sieben Werten ist der vierte der Median, hier ${med} Tage. Der Ausreißer von ${b + 14} Tagen zieht nur den Mittelwert nach oben (${fmt(mean, 1)} Tage).` };
  });
  x.gen('gm-normal', 2, r => {
    const [t, m, s, u] = r.pick([['Die Körpergröße', 170, 8, 'cm'], ['Der Hämoglobinwert', 15, 1, 'g/dl'], ['Die Tragezeit', 280, 10, 'Tage'], ['Der Testwert', 100, 15, 'Punkte']] as const), k = r.pick([1, 2] as const), f = (a: number, b: number) => `${m + a * s} bis ${m + b * s} ${u}`;
    return { q: `${t} ist in einer Gruppe normalverteilt mit dem Mittelwert ${m} ${u} und der Standardabweichung ${s} ${u}. In welchem Bereich liegen etwa ${k === 1 ? '68' : '95'} % der Werte?`, a: f(-k, k),
      w: [[f(-(3 - k), 3 - k), `Das ist der Bereich für etwa ${k === 1 ? '95' : '68'} %.`, 'begriff'], [f(-3, 3), 'Darin liegen etwa 99,7 %.', 'begriff'], [f(0, k), 'Die Werte streuen nach beiden Seiten.', 'uebersehen'], [f(-k, 0), 'Die Werte streuen nach beiden Seiten.', 'uebersehen']],
      ex: `Faustregel: ±1 Standardabweichung umfasst etwa 68 %, ±2 etwa 95 %, ±3 etwa 99,7 %.\nHier ±${k}: ${m} − ${k * s} = ${m - k * s} und ${m} + ${k * s} = ${m + k * s} ${u}.` };
  });
  x.gen('gm-ziehen', 2, r => {
    const a = r.int(3, 6), b = r.int(3, 6), n = a + b;
    const R = frac(a * (a - 1), n * (n - 1)), c: [string, string, Trap][] = [[frac(a * a, n * n), 'So wäre es mit Zurücklegen.', 'uebersehen'], [frac(a, n), 'Das gilt nur für den ersten Zug.', 'teilschritt'], [frac(a - 1, n - 1), 'Das gilt nur für den zweiten Zug.', 'teilschritt'], [frac(a * b, n * (n - 1)), 'Das wäre erst rot, dann blau.', 'detail'], [frac(2 * a, 2 * n + 1), no, 'formel'], [frac(1, n), no, 'raten']];
    const w = c.filter((y, i) => y[0] !== R && c.findIndex(z => z[0] === y[0]) === i).slice(0, 4);
    return { q: `In einem Beutel liegen ${a} rote und ${b} blaue Kugeln. Zwei werden nacheinander **ohne Zurücklegen** gezogen. Wie wahrscheinlich sind beide rot?`, a: R, w,
      ex: `Erster Zug: ${a} von ${n} Kugeln sind rot, also ${a}/${n}.\nZweiter Zug: Es bleiben ${a - 1} rote von ${n - 1}, also ${a - 1}/${n - 1}.\nPfad multiplizieren: ${a}/${n} · ${a - 1}/${n - 1} = ${R}.` };
  });
  x.gen('gm-perm', 1, r => {
    const n = r.pick([3, 4, 5, 6]), f = [1, 1, 2, 6, 24, 120, 720][n];
    return { q: `${n} Personen warten in einer Praxis. In wie vielen verschiedenen Reihenfolgen können sie aufgerufen werden?`,
      ...numeric(r, f, [[n * n, 'Mit jeder aufgerufenen Person wird die Auswahl kleiner.', 'formel'], [n * (n - 1), 'Das zählt nur die ersten beiden Plätze.', 'teilschritt'], [2 ** n, 'Das zählt Ja-Nein-Entscheidungen, keine Reihenfolgen.', 'formel'], [n * (n + 1) / 2, 'Hier wurde addiert statt multipliziert.', 'formel']], v => fmt(v)),
      ex: `Für den ersten Platz gibt es ${n} Möglichkeiten, für jeden weiteren eine weniger.\nReihenfolgen: ${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' · ')} = ${f}.` };
  });
  x.mc('gm-sd', 2, 'Messreihe A: 4, 5, 6. Messreihe B: 1, 5, 9. Welche Aussage trifft zu?', 'Die Mittelwerte sind gleich, die Standardabweichung von B ist größer.', [['Mittelwert und Standardabweichung sind bei beiden Reihen gleich.', 'Die Werte von B liegen weiter vom Mittelwert entfernt.', 'uebersehen'], ['Der Mittelwert von B ist größer, die Standardabweichung gleich.', 'Beide Mittelwerte sind 5.', 'begriff'], ['Die Mittelwerte sind gleich, die Standardabweichung von A ist größer.', 'A streut enger um den Mittelwert.', 'umkehr'], ['Der Median von B ist größer als der von A.', 'Beide Mediane sind 5.', 'begriff']], 'Beide Reihen haben den Mittelwert 5. Die Standardabweichung misst, wie weit die Werte im Schnitt vom Mittelwert entfernt sind: A liegt höchstens 1 daneben, B bis zu 4.');
  x.st('gm-lage', 3, 'In einer Gruppe verdienen neun Personen je 2.000 € und eine Person 20.000 € im Monat. Prüfe die Aussagen.', [['Der Median beträgt 2.000 €.', true, 'Der fünfte und der sechste Wert der sortierten Reihe sind beide 2.000 €.'], ['Der Mittelwert beträgt 3.800 €.', true, '(9 · 2.000 + 20.000) : 10 = 38.000 : 10 = 3.800 €.'], ['Mehr als die Hälfte der Personen verdient mindestens so viel wie der Mittelwert.', false, 'Neun von zehn liegen unter dem Mittelwert von 3.800 €.']], '', { ask: 'Welche der Aussagen treffen zu?' });

  /* ───────────── BEWEGUNG ───────────── */
  x.skill('bewegung');
  x.gen('bw-kmh', 1, r => {
    const v = r.pick([18, 36, 54, 72, 90, 108]), toMs = r.chance(.5), ms = v / 3.6;
    return toMs ? { q: `Ein Rettungswagen fährt ${v} km/h. Wie viel ist das in m/s?`, ...numeric(r, ms, [[v * 3.6, 'Hier wurde multipliziert statt geteilt.', 'umkehr'], [v / 60, 'Das ist die Strecke in Kilometern pro Minute.', 'einheit'], [v / 6, no, 'einheit'], [v / 10, no, 'einheit']], n => `${fmt(n, 1)} m/s`), ex: `1 km/h = 1.000 m : 3.600 s, also durch 3,6 teilen.\n${v} : 3,6 = ${fmt(ms)} m/s.` }
      : { q: `Eine Person bewegt sich mit ${fmt(ms / 5, 1)} m/s. Wie viel ist das in km/h?`, ...numeric(r, v / 5, [[ms / 5 / 3.6, 'Hier wurde geteilt statt multipliziert.', 'umkehr'], [ms / 5 * 6, no, 'einheit'], [ms / 5 * 10, no, 'einheit'], [ms / 5 * 2.4, no, 'einheit']], n => `${fmt(n, 1)} km/h`), ex: `1 m/s = 3.600 m in der Stunde = 3,6 km/h, also mal 3,6.\n${fmt(ms / 5, 1)} · 3,6 = ${fmt(v / 5, 1)} km/h.` };
  });
  x.gen('bw-weg', 2, r => {
    const a = r.pick([2, 3, 4]), t = r.pick([3, 4, 5, 6, 10]), s = a * t * t / 2;
    return { q: `Ein Fahrzeug beschleunigt aus dem Stand gleichmäßig mit ${a} m/s². Welche Strecke legt es in ${t} s zurück?`,
      ...numeric(r, s, [[a * t * t, 'Der Faktor ½ fehlt: Am Anfang ist das Fahrzeug noch langsam.', 'formel'], [a * t, 'Das ist die Endgeschwindigkeit in m/s.', 'begriff'], [a * t / 2, 'Das ist die mittlere Geschwindigkeit. Sie muss noch mit der Zeit multipliziert werden.', 'teilschritt'], [a * a * t / 2, 'Das Quadrat gehört zur Zeit, nicht zur Beschleunigung.', 'formel']], n => `${fmt(n, 1)} m`),
      ex: `Formel: s = ½ · a · t².\nEinsetzen: ½ · ${a} · ${t}² = ½ · ${a} · ${t * t} = ${fmt(s, 1)} m.` };
  });
  x.gen('bw-brems', 1, r => {
    const k = r.pick([2, 3, 4]);
    return { q: `Ein Auto fährt ${k}-mal so schnell wie vorher. Wie verändert sich bei gleicher Bremskraft der reine Bremsweg (ohne Reaktionsweg)?`, a: `auf das ${k * k}-Fache`,
      w: [[`auf das ${k}-Fache`, 'So wächst der Reaktionsweg. Der Bremsweg hängt vom Quadrat der Geschwindigkeit ab.', 'linear'], [`auf das ${k ** 3}-Fache`, 'Die dritte Potenz kommt hier nicht vor.', 'formel'], [`auf das ${2 * k + (k === 2 ? 2 : 0)}-Fache`, no, 'formel'], ['Er bleibt gleich.', 'Mehr Bewegungsenergie muss abgebaut werden.', 'uebersehen']],
      ex: `Die Bremsarbeit F · s muss die Bewegungsenergie ½ · m · v² aufnehmen.\nBei gleicher Kraft gilt s ~ v²: ${k}² = ${k * k}-fach.` };
  });
  x.gen('bw-schnitt', 3, r => {
    const [a, b, v] = r.pick([[60, 40, 48], [30, 60, 40], [20, 30, 24], [90, 45, 60], [120, 60, 80]] as const);
    return { q: `Ein Krankentransport fährt eine Strecke hin mit ${a} km/h und auf demselben Weg zurück mit ${b} km/h. Wie hoch ist die Durchschnittsgeschwindigkeit der gesamten Fahrt?`,
      ...numeric(r, v, [[(a + b) / 2, 'Der langsame Teil dauert länger und zählt deshalb stärker.', 'formel'], [Math.min(a, b), no, 'raten'], [a + b, no, 'formel'], [Math.sqrt(a * b), no, 'formel']], n => `${fmt(n, 1)} km/h`),
      ex: `Beispielstrecke wählen: ${a * b / gcd(a, b)} km je Richtung.\nHinfahrt: ${b / gcd(a, b)} h, Rückfahrt: ${a / gcd(a, b)} h, zusammen ${(a + b) / gcd(a, b)} h.\nDurchschnitt: ${2 * a * b / gcd(a, b)} km : ${(a + b) / gcd(a, b)} h = ${v} km/h.` };
  });
  x.gen('bw-stoss', 2, r => {
    const [m, v, M] = r.pick([[1, 6, 2], [2, 6, 1], [2, 10, 3], [3, 8, 1], [1, 12, 3], [4, 5, 1], [60, 4, 20]] as const), u = m * v / (m + M);
    return { q: `Ein Körper der Masse ${m} kg bewegt sich mit ${v} m/s und trifft auf einen ruhenden Körper der Masse ${M} kg. Beide bleiben aneinander haften. Wie schnell bewegen sie sich danach gemeinsam?`,
      ...numeric(r, u, [[v, 'Die bewegte Masse ist größer geworden, also muss die Geschwindigkeit sinken.', 'uebersehen'], [v / 2, 'Das gilt nur bei gleichen Massen.', 'detail'], [m * v / M, 'Bewegt wird die Summe beider Massen.', 'teilschritt'], [M * v / (m + M), 'Massen vertauscht.', 'umkehr']], n => `${fmt(n, 1)} m/s`),
      ex: `Der Gesamtimpuls bleibt erhalten.\nVorher: ${m} kg · ${v} m/s = ${m * v} kg · m/s.\nNachher: ${m * v} : (${m} + ${M}) kg = ${fmt(u, 1)} m/s.` };
  });
  x.skill('mechanik');
  x.gen('p-presse', 2, r => {
    const a = r.pick([2, 4, 5]), k = r.pick([10, 20, 25, 50]), f = r.pick([20, 40, 50, 60]), A = a * k, F = f * k;
    return { q: `Bei einer hydraulischen Hebebühne drückt man mit ${f} N auf einen Kolben mit ${a} cm² Fläche. Der große Kolben hat ${A} cm². Welche Kraft wirkt dort?`,
      ...numeric(r, F, [[f, 'Gleich ist der Druck, nicht die Kraft.', 'begriff'], [f * A, 'Hier fehlt das Teilen durch die Fläche des kleinen Kolbens.', 'teilschritt'], [f / k, 'Die größere Fläche erfährt die größere Kraft.', 'umkehr']], n => `${fmt(n, 2)} N`),
      ex: `Der Druck ist überall gleich: p = ${f} N : ${a} cm² = ${fmt(f / a, 2)} N/cm².\nAm großen Kolben: F = p · A = ${fmt(f / a, 2)} · ${A} = ${F} N.\nEnergie wird dabei nicht gewonnen: Der große Kolben bewegt sich nur 1/${k} so weit.` };
  });
  x.skill('bewegung');
  x.gen('bw-moment', 1, r => {
    const F = r.pick([20, 40, 50, 100, 200]), l = r.pick([5, 10, 20, 30, 40]), M = F * l / 100;
    return { q: `Am Ende eines ${l} cm langen Hebelarms greift senkrecht eine Kraft von ${F} N an. Wie groß ist das Drehmoment?`,
      ...numeric(r, M, [[F * l, 'Der Hebelarm muss in Metern eingesetzt werden.', 'einheit'], [F / l, 'Kraft und Hebelarm werden multipliziert.', 'formel'], [F * l / 10, 'Bei der Umrechnung in Meter fehlt eine Stelle.', 'einheit'], [F * l / 1000, 'Eine Stelle zu viel umgerechnet.', 'einheit']], n => `${fmt(n, 2)} N · m`),
      ex: `Hebelarm: ${l} cm = ${fmt(l / 100, 2)} m.\nDrehmoment: M = F · r = ${F} N · ${fmt(l / 100, 2)} m = ${fmt(M, 1)} N · m.` };
  });
  x.gen('bw-omega', 2, r => {
    const f = r.pick([5, 10, 20, 50, 100]), n = f * 60;
    return { q: `Eine Zentrifuge dreht sich ${fmt(n)}-mal pro Minute. Wie groß ist ihre Winkelgeschwindigkeit?`, a: `${2 * f}π pro Sekunde`,
      w: [[`${f}π pro Sekunde`, 'Eine volle Umdrehung entspricht 2π, nicht π.', 'formel'], [`${fmt(2 * n)}π pro Sekunde`, 'Die Drehzahl gilt pro Minute und muss durch 60 geteilt werden.', 'einheit'], [`${f} pro Sekunde`, 'Das ist die Frequenz, nicht die Winkelgeschwindigkeit.', 'teilschritt'], [`${fmt(n)}π pro Sekunde`, no, 'einheit']],
      ex: `Frequenz: ${fmt(n)} : 60 s = ${f} Umdrehungen pro Sekunde.\nWinkelgeschwindigkeit: ω = 2π · f = 2π · ${f} = ${2 * f}π pro Sekunde.` };
  });
  x.gen('bw-arbeit', 2, r => {
    const F = r.pick([40, 100, 200, 300]), s = r.pick([5, 10, 20]), W = F * s / 2;
    return { q: `Ein Rollstuhl wird mit ${F} N über ${s} m gezogen. Das Seil bildet mit der Fahrtrichtung einen Winkel von 60° (cos 60° = 0,5; sin 60° ≈ 0,87). Welche Arbeit wird verrichtet?`,
      ...numeric(r, W, [[F * s, 'Nur der Kraftanteil in Bewegungsrichtung verrichtet Arbeit.', 'uebersehen'], [F * s * .87, 'Mit dem Sinus erhält man den Anteil quer zur Bewegung.', 'formel'], [F / s, 'Kraft und Weg werden multipliziert.', 'formel'], [F * s * 2, 'Durch den Kosinus geteilt statt multipliziert.', 'umkehr']], n => `${fmt(n)} J`),
      ex: `Kraftanteil in Fahrtrichtung: ${F} N · cos 60° = ${F / 2} N.\nArbeit: ${F / 2} N · ${s} m = ${fmt(W)} J.` };
  });
  x.gen('bw-graph', 2, r => {
    const v = r.pick([6, 8, 10, 12]), a = r.pick([2, 4]), b = a + r.pick([4, 6]), s = v * a / 2 + v * (b - a);
    return { q: 'Das Diagramm zeigt die Geschwindigkeit einer Läuferin. Welche Strecke legt sie insgesamt zurück?', fig: { k: 'line', x: { label: 'Zeit (s)', min: 0, max: b, ticks: Array.from({ length: b / 2 + 1 }, (_, i) => i * 2) }, y: { label: 'Geschwindigkeit (m/s)', min: 0, max: v + 2, ticks: Array.from({ length: v / 2 + 2 }, (_, i) => i * 2) }, series: [{ name: 'Läuferin', pts: [[0, 0], [a, v], [b, v]] }] },
      ...numeric(r, s, [[v * b, 'Während der Beschleunigung war sie noch langsamer.', 'uebersehen'], [v * (b - a), 'Die Beschleunigungsphase fehlt.', 'uebersehen'], [v * b / 2, 'Das gälte, wenn sie bis zum Schluss beschleunigte.', 'formel'], [v / a * b, no, 'formel']], n => `${fmt(n, 1)} m`),
      ex: `Die Strecke ist die Fläche unter der Kurve.\nDreieck: ½ · ${a} s · ${v} m/s = ${v * a / 2} m.\nRechteck: ${b - a} s · ${v} m/s = ${v * (b - a)} m.\nZusammen: ${s} m.`,
      look: { steps: [{ head: 'Beschleunigen', t: `Dreieck: ½ · ${a} s · ${v} m/s = ${v * a / 2} m`, marks: [{ m: 'area', s: 0, a: 0, b: a, t: `${v * a / 2} m` }] }, { head: 'Gleiches Tempo', t: `Rechteck: ${b - a} s · ${v} m/s = ${v * (b - a)} m`, marks: [{ m: 'area', s: 0, a, b, t: `${v * (b - a)} m` }] }, { head: 'Zusammen', t: `Die Strecke ist die ganze **Fläche** unter der Kurve: **${s} m**`, marks: [{ m: 'area', s: 0, a: 0, b, t: `${s} m` }] }, { head: 'Falle', trap: true, t: `Tempo mal ganze Zeit (${v} · ${b} = ${v * b} m) zählt die Ecke links oben mit. Dort war sie noch langsamer.`, marks: [{ m: 'ln', x: 0, y: v, x2: a, y2: v, t: 'fehlt' }, { m: 'area', s: 0, a: 0, b: a }] }] } };
  });
  x.gen('bw-eta', 2, r => {
    const e = r.pick([20, 25, 40]), w = r.pick([50, 80, 100, 200]), zu = w * 100 / e;
    return { q: `Beim Radfahren gibt eine Person ${w} W mechanische Leistung ab. Der Wirkungsgrad der Muskulatur beträgt ${e} %. Welche Leistung setzt der Körper dafür insgesamt um?`,
      ...numeric(r, zu, [[w * e / 100, 'Die umgesetzte Leistung muss größer sein als die abgegebene.', 'umkehr'], [zu - w, 'Das ist nur der Anteil, der als Wärme verloren geht.', 'teilschritt'], [w * (1 + e / 100), no, 'prozentbasis'], [w * 100 / (100 - e), 'Der Grundwert gehört zum Wirkungsgrad, nicht zum Verlust.', 'prozentbasis']], n => `${fmt(n)} W`),
      ex: `Wirkungsgrad: η = abgegebene : zugeführte Leistung.\nUmstellen: ${w} W : ${fmt(e / 100, 2)} = ${fmt(zu)} W. Der Rest von ${fmt(zu - w)} W wird zu Wärme.` };
  });
  x.mc('bw-wurf', 2, 'Kugel A wird fallen gelassen, Kugel B im selben Moment aus gleicher Höhe waagerecht weggeschleudert. Welche Kugel kommt zuerst am Boden an (ohne Luftwiderstand)?', 'Beide gleichzeitig', [['Kugel A', 'Der längere Weg von B entsteht nur durch die zusätzliche waagerechte Bewegung.', 'uebersehen'], ['Kugel B', 'Die waagerechte Geschwindigkeit beschleunigt den Fall nicht.', 'begriff'], ['Immer die schwerere Kugel', 'Ohne Luftwiderstand fallen alle Körper gleich schnell.', 'begriff'], ['Das hängt von der Abwurfgeschwindigkeit ab.', 'Sie bestimmt nur, wie weit B fliegt.', 'begriff']], 'Waagerechte und senkrechte Bewegung überlagern sich, ohne sich zu stören. Senkrecht fallen beide mit derselben Beschleunigung aus derselben Höhe.');
  x.mc('bw-airbag', 1, 'Warum verringert ein Airbag die Verletzungsgefahr bei einem Aufprall?', 'Er verlängert die Bremszeit, dadurch sinkt die wirkende Kraft.', [['Er verringert den Impuls, den der Körper beim Aufprall insgesamt verliert.', 'Der Körper kommt in jedem Fall von derselben Geschwindigkeit zum Stillstand.', 'begriff'], ['Er verkürzt die Bremszeit.', 'Das würde die Kraft erhöhen.', 'umkehr'], ['Er erhöht die Masse des Körpers.'], ['Er wandelt die Bewegungsenergie in Impuls um.', 'Impuls ist keine Energieform.', 'begriff']], 'Kraft mal Zeit ergibt die Impulsänderung: F · Δt = m · Δv. Die Impulsänderung liegt fest. Verteilt sie sich auf eine längere Zeit, wird die Kraft kleiner.');
  x.mc('bw-pirouette', 2, 'Eine Eiskunstläuferin zieht während einer Pirouette die Arme an den Körper. Was geschieht?', 'Sie dreht sich schneller, ihr Drehimpuls bleibt gleich.', [['Sie dreht sich langsamer, ihr Drehimpuls bleibt gleich.', 'Das passiert beim Ausstrecken der Arme.', 'umkehr'], ['Sie dreht sich schneller, weil ihr Drehimpuls zunimmt.', 'Ohne äußeres Drehmoment kann er sich nicht ändern.', 'begriff'], ['Ihre Drehzahl ändert sich nicht.', 'Das Trägheitsmoment sinkt.', 'uebersehen'], ['Ihr Trägheitsmoment nimmt zu.', 'Masse näher an der Achse verringert es.', 'umkehr']], 'Ohne äußeres Drehmoment bleibt der Drehimpuls L = J · ω erhalten. Rückt Masse an die Achse, sinkt das Trägheitsmoment J, also steigt ω.');
  x.mc('bw-lift', 3, 'Eine Person mit 60 kg steht im Fahrstuhl auf einer Waage. Der Fahrstuhl fährt mit 2 m/s² nach oben an (g = 10 m/s²). Welche Kraft zeigt die Waage?', '720 N', [['600 N', 'Das gilt in Ruhe oder bei gleichmäßiger Fahrt.', 'uebersehen'], ['480 N', 'Das gilt beim Anfahren nach unten.', 'richtung'], ['120 N', 'Das ist nur die Kraft für die Beschleunigung.', 'teilschritt'], ['1.200 N', no, 'formel']], 'Die Waage muss die Person tragen und zusätzlich beschleunigen: F = m · (g + a) = 60 kg · 12 m/s² = 720 N.');

  return {
    geometrie: { id: 'geometrie', title: 'Flächen, Körper & Statistik', sub: 'Volumen, Oberfläche, Mittelwert, Streuung', skills: ['geometrie'], learn: [
      { k: 'steps', title: 'Die Formeln, die du brauchst', body: 'Mehr Geometrie kommt selten vor. Diese vier solltest du auswendig können:', steps: [['Kreis', 'Umfang 2 · π · r, Fläche π · r²'], ['Zylinder', 'Volumen = Grundfläche mal Höhe: π · r² · h. So rechnest du Gefäße, Spritzen und Adern.'], ['Kugel', 'Volumen 4/3 · π · r³, Oberfläche 4 · π · r²'], ['Rechtwinkliges Dreieck', 'Pythagoras: a² + b² = c². Die lange Seite c liegt dem rechten Winkel gegenüber.']] },
      { k: 'text', title: 'Die häufigste Falle: Durchmesser', body: 'Aufgaben nennen gern den **Durchmesser**. In allen Formeln steht aber der **Radius**.\n\nWer das übersieht, erhält beim Kreis das 4-Fache und bei der Kugel das 8-Fache. Genau diese Zahlen stehen dann unter den falschen Antworten.' },
      { k: 'widget', title: 'Größer heißt nicht nur größer', body: 'Verändere die Kantenlänge und vergleiche Oberfläche und Volumen.', w: 'geo' },
      { k: 'check', q: 'Ein Würfel mit 1 cm Kantenlänge wird in 1.000 Würfel mit 1 mm Kantenlänge zerteilt. Wie ändert sich die Gesamtoberfläche?', opts: ['Sie steigt auf das 10-Fache.', 'Sie bleibt gleich.', 'Sie steigt auf das 1.000-Fache.', 'Sie sinkt auf ein Zehntel.'], a: 0, ex: 'Vorher 6 cm² = 600 mm². Nachher 1.000 · 6 mm² = 6.000 mm². So vergrößert der Körper seine Austauschflächen, etwa mit Lungenbläschen.' },
      { k: 'widget', title: 'Mittelwert gegen Median', body: 'Der **Mittelwert** ist die Summe geteilt durch die Anzahl. Der **Median** ist der mittlere Wert der sortierten Reihe. Verschiebe den größten Wert.', w: 'dist' },
      { k: 'text', title: 'Streuung in einem Satz', body: 'Die **Standardabweichung** sagt, wie weit die Werte typischerweise vom Mittelwert entfernt liegen.\n\nBei normalverteilten Werten gilt:\n- ±1 Standardabweichung: etwa **68 %** aller Werte\n- ±2 Standardabweichungen: etwa **95 %**\n- ±3 Standardabweichungen: etwa **99,7 %**\n\nAddierst du zu allen Werten dieselbe Zahl, verschiebt sich der Mittelwert. Die Streuung bleibt gleich.' },
      { k: 'example', title: 'Neuer Mittelwert', q: 'Vier Proben haben im Mittel 50 mg/l. Eine fünfte hat 100 mg/l. Wie hoch ist der neue Mittelwert?', steps: ['Rechne zurück auf die **Summe**: 4 · 50 = 200.', 'Nimm den neuen Wert dazu: 200 + 100 = 300.', 'Teile durch die **neue** Anzahl: 300 : 5 = 60.'], result: '60 mg/l' },
    ] },
    bewegung: { id: 'bewegung', title: 'Bewegung, Impuls & Drehung', sub: 'Geschwindigkeit, Beschleunigung, Stoß, Drehmoment', skills: ['bewegung'], learn: [
      { k: 'steps', title: 'Drei Größen, drei Fragen', steps: [['Geschwindigkeit v = s : t', 'Wie schnell ändert sich der **Ort**? Einheit m/s. Von km/h nach m/s: durch 3,6 teilen.'], ['Beschleunigung a = Δv : t', 'Wie schnell ändert sich die **Geschwindigkeit**? Einheit m/s².'], ['Strecke s = ½ · a · t²', 'Gilt aus dem Stand. Doppelte Zeit bedeutet vierfache Strecke.']] },
      { k: 'widget', title: 'Losfahren und zusehen', body: 'Stell Beschleunigung und Zeit ein. Die Fläche unter der Geschwindigkeitslinie ist die Strecke.', w: 'move' },
      { k: 'check', q: 'Ein Körper beschleunigt gleichmäßig aus dem Stand. Nach 1 s ist er 2 m weit. Wie weit ist er nach 3 s?', opts: ['18 m', '6 m', '9 m', '12 m'], a: 0, ex: 'Die Strecke wächst mit dem Quadrat der Zeit: dreifache Zeit, neunfache Strecke. 9 · 2 m = 18 m.' },
      { k: 'text', title: 'Impuls: Schwung bleibt erhalten', body: 'Der **Impuls** ist Masse mal Geschwindigkeit: p = m · v.\n\nWirkt keine Kraft von außen, bleibt die Summe aller Impulse gleich, auch beim Zusammenstoß. Die Bewegungsenergie kann dabei teilweise zu Wärme und Verformung werden, der Impuls nicht.\n\nKraft ist Impulsänderung pro Zeit: **F = Δp : Δt**. Längere Bremszeit, kleinere Kraft. So arbeiten Knautschzone, Helm und Airbag.' },
      { k: 'example', title: 'Zwei Körper bleiben aneinander haften', q: 'Ein Wagen (3 kg) fährt mit 4 m/s auf einen stehenden Wagen (1 kg). Beide rollen gemeinsam weiter. Wie schnell?', steps: ['Impuls vorher: 3 kg · 4 m/s = 12 kg · m/s.', 'Gemeinsame Masse nachher: 3 + 1 = 4 kg.', 'Geschwindigkeit: 12 : 4 = 3 m/s.'], result: '3 m/s' },
      { k: 'steps', title: 'Alles gilt auch im Kreis', body: 'Zu jeder Größe der geraden Bewegung gibt es ein Gegenstück bei der Drehung:', steps: [['Winkelgeschwindigkeit ω', 'ω = 2π · f. Eine Umdrehung sind 2π. Außen ist die Bahngeschwindigkeit größer: v = ω · r.'], ['Drehmoment M', 'M = F · r. Je länger der Hebelarm, desto stärker die Drehwirkung.'], ['Drehimpuls L', 'L = J · ω bleibt ohne äußeres Drehmoment erhalten. Arme an den Körper heißt schneller drehen.']] },
      { k: 'check', q: 'Zwei Punkte sitzen auf derselben sich drehenden Scheibe, einer innen, einer außen. Was ist bei beiden gleich?', opts: ['die Winkelgeschwindigkeit', 'die Bahngeschwindigkeit', 'die Zentripetalbeschleunigung', 'der zurückgelegte Weg'], a: 0, ex: 'Beide brauchen für eine Umdrehung gleich lang, also ist ω gleich. Der äußere Punkt legt dabei mehr Weg zurück: v = ω · r.' },
    ] },
  };
}
