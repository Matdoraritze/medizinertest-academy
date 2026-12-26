import type { author } from '../../core/author';
import { numeric } from '../../core/author';
import { fmt } from '../../lib/format';
import type { Lesson } from '../../core/types';

type A = ReturnType<typeof author>;

export function mathePhysik(x: A): Record<string, Lesson> {
  /* ───────────── MATHE ───────────── */
  x.skill('mathe');
  x.gen('m-pot', 1, r => {
    const a = r.int(-6, 7) || 8, b = r.int(-5, 6) || 7, div = r.chance(.5);
    const e = div ? a - b : a + b;
    const s = (n: number) => `10^${n < 0 ? '−' + -n : n}^`;
    const alt = [...new Set([div ? a + b : a - b, e + 1, e - 1, a * b, -e, b - a, e + 2, e - 2])].filter(v => v !== e).slice(0, 4);
    return { q: `Vereinfache: ${s(a)} ${div ? ':' : '·'} ${s(b)}`, a: s(e),
      w: alt.map((v, i) => i === 0 ? [s(v), `Hier wurden die Exponenten ${div ? 'addiert' : 'subtrahiert'} statt ${div ? 'subtrahiert' : 'addiert'}.`, 'formel'] as [string, string, 'formel'] : s(v)),
      ex: `Bei gleicher Basis werden beim ${div ? 'Dividieren die Exponenten subtrahiert' : 'Multiplizieren die Exponenten addiert'}: ${fmt(a)} ${div ? '−' : '+'} ${b < 0 ? `(${fmt(b)})` : b} = ${fmt(e)}.` };
  }, 45);
  x.gen('m-log', 1, r => {
    const k = r.int(2, 6), neg = r.chance(.4);
    const v = neg ? '0,' + '0'.repeat(k - 1) + '1' : fmt(10 ** k);
    const res = neg ? -k : k;
    return { q: `Wie groß ist log~10~(${v})?`, a: fmt(res), w: [[fmt(-res), 'Vorzeichen: Zahlen kleiner als 1 haben einen negativen Logarithmus, größere einen positiven.', 'richtung'], fmt(res + 1), fmt(res - 1), neg ? fmt(-(k + 2)) : fmt(10 * k)],
      ex: `Der Zehnerlogarithmus fragt: „10 hoch wie viel ergibt die Zahl?“ ${v} = 10^${fmt(res)}^, also ist der Logarithmus ${fmt(res)}.` };
  }, 45);
  x.gen('m-prozentkette', 2, r => {
    const up = r.pick([10, 20, 25, 50]), dn = r.pick([10, 20, 25, 50]);
    const res = (1 + up / 100) * (1 - dn / 100) * 100 - 100;
    const say = (n: number) => Math.abs(n) < .005 ? 'unverändert' : `${fmt(Math.abs(n))} % ${n > 0 ? 'höher' : 'niedriger'}`;
    const naive = up - dn;
    const c = [say(naive), say(-res), say(res + 5), say(res - 5), say(res + 10), say(res - 10), say(15)].filter((t, i, z) => t !== say(res) && z.indexOf(t) === i).slice(0, 4);
    return { q: `Ein Messwert steigt zuerst um ${up} % und fällt danach um ${dn} %. Wie liegt er am Ende im Vergleich zum Ausgangswert?`, a: say(res),
      w: c.map(t => t === say(naive) ? [t, 'Prozente mit verschiedenem Grundwert darf man nicht einfach addieren.', 'prozentbasis'] as [string, string, 'prozentbasis'] : t),
      ex: `Mit Faktoren rechnen: ${fmt(1 + up / 100)} · ${fmt(1 - dn / 100)} = ${fmt((100 + res) / 100, 4)}. Das sind ${say(res)}. Der zweite Prozentsatz bezieht sich auf den bereits veränderten Wert.` };
  });
  x.gen('m-grundwert', 2, r => {
    const p = r.pick([10, 20, 25, 50]), up = r.chance(.5), g = r.pick([40, 60, 80, 120, 200, 240]), f = up ? 1 + p / 100 : 1 - p / 100, now = g * f;
    return { q: `Nach einer ${up ? 'Zunahme' : 'Abnahme'} um ${p} % beträgt ein Messwert ${fmt(now, 1)}. Wie groß war er vorher?`,
      ...numeric(r, g, [[now * (up ? 1 - p / 100 : 1 + p / 100), `Hier wurden ${p} % vom neuen Wert ${up ? 'abgezogen' : 'addiert'}. Die Prozente beziehen sich aber auf den alten Wert.`, 'prozentbasis'], [now * f, 'Es wurde noch einmal in dieselbe Richtung gerechnet.', 'richtung'], [now * p / 100, 'Das ist nur ein Prozentanteil des neuen Werts.', 'teilschritt']], n => fmt(n, 1)),
      ex: `Der neue Wert entspricht ${up ? 100 + p : 100 - p} % des alten: neu = alt · ${fmt(f)}.\nAlso alt = ${fmt(now, 1)} : ${fmt(f)} = ${g}.\nProbe: ${g} ${up ? '+' : '−'} ${p} % von ${g} = ${fmt(now, 1)}.` };
  });
  x.gen('m-punkte', 1, r => {
    const a = r.pick([4, 5, 8, 10, 20, 40]), b = a * r.pick([1.5, 2, 1.25]), rel = (b / a - 1) * 100, pp = b - a;
    return { q: `Der Anteil geimpfter Personen steigt von ${fmt(a)} % auf ${fmt(b)} %. Welche Beschreibung ist richtig?`, a: `ein Anstieg um ${fmt(pp)} Prozentpunkte, das sind ${fmt(rel)} %`,
      w: [[`ein Anstieg um ${fmt(pp)} %, das sind ${fmt(rel)} Prozentpunkte`, 'Genau vertauscht: Der Unterschied zweier Prozentwerte heißt Prozentpunkte.', 'begriff'], [`ein Anstieg um ${fmt(pp)} Prozentpunkte, das sind ebenfalls ${fmt(pp)} %`, 'Der relative Anstieg bezieht sich auf den Ausgangswert, nicht auf 100.', 'absolut'], [`ein Anstieg um ${fmt(rel)} Prozentpunkte, das sind ebenfalls ${fmt(rel)} %`, 'Prozentpunkte sind die einfache Differenz.', 'absolut'], [`ein Anstieg um ${fmt(b)} Prozentpunkte, das sind ${fmt(pp)} %`, `${fmt(b)} % ist der neue Anteil, nicht die Änderung.`, 'begriff']],
      ex: `Differenz: ${fmt(b)} − ${fmt(a)} = ${fmt(pp)} Prozentpunkte.\nRelativ zum Ausgangswert: ${fmt(pp)} : ${fmt(a)} = ${fmt(rel / 100)} = ${fmt(rel)} %.` };
  });
  x.gen('m-dreisatz', 1, r => {
    const [n, h, m] = r.pick([[6, 4, 8], [4, 6, 3], [5, 12, 6], [3, 10, 5], [8, 3, 4], [10, 6, 4]] as const), v = n * h / m;
    return { q: `${n} gleiche Pumpen leeren ein Becken in ${h} Stunden. Wie lange brauchen ${m} dieser Pumpen?`,
      ...numeric(r, v, [[h * m / n, 'Mehr Pumpen brauchen weniger Zeit. Hier wurde proportional statt umgekehrt proportional gerechnet.', 'umkehr'], [h + (n - m), 'Die Zeit ändert sich nicht um die Zahl der Pumpen, sondern im Verhältnis.', 'linear'], [n * h, 'So lange bräuchte eine einzige Pumpe.', 'teilschritt']], z => `${fmt(z, 1)} Stunden`),
      ex: `Umgekehrt proportional: Das Produkt bleibt gleich.\nEine Pumpe bräuchte ${n} · ${h} = ${n * h} Stunden.\n${m} Pumpen brauchen ${n * h} : ${m} = ${fmt(v, 1)} Stunden.` };
  });
  x.gen('m-wuerfel', 2, r => {
    const f = r.pick([2, 3, 4]), what = r.pick(['Volumen', 'Oberfläche']);
    const p = what === 'Volumen' ? 3 : 2, res = f ** p;
    return { q: `Der Radius einer kugelförmigen Zelle wächst auf das ${f}-Fache. Auf das Wievielfache steigt ${what === 'Volumen' ? 'ihr Volumen' : 'ihre Oberfläche'}?`, 
      ...numeric(r, res, [[f, 'Das wäre linear – gefragt ist aber eine Fläche bzw. ein Volumen.', 'linear'], [f ** (5 - p), what === 'Volumen' ? 'Das ist der Faktor für die Oberfläche (r²).' : 'Das ist der Faktor für das Volumen (r³).', 'formel'], [f * p, 'Exponent und Faktor wurden multipliziert statt potenziert.', 'formel'], [f ** 4, undefined as unknown as string]], n => `auf das ${fmt(n)}-Fache`, [1.5, 2, 3, .75, 5]),
      ex: `${what === 'Volumen' ? 'V = 4/3 · π · r³' : 'A = 4 · π · r²'}. Der Radius geht mit der Potenz ${p} ein: ${f}^${p}^ = ${res}. Deshalb haben große Zellen ein ungünstiges Verhältnis von Oberfläche zu Volumen.` };
  });
  x.gen('m-komb', 2, r => {
    const n = r.int(5, 9), k = r.int(2, 3);
    let v = 1; for (let i = 0; i < k; i++) v *= n - i;
    const f = k === 2 ? 2 : 6, res = v / f;
    return { q: `Aus ${n} Studierenden wird eine Gruppe von ${k} Personen ausgewählt. Wie viele verschiedene Gruppen sind möglich?`,
      ...numeric(r, res, [[v, 'Hier wurde die Reihenfolge mitgezählt – bei Gruppen spielt sie keine Rolle.', 'formel'], [n ** k, 'Das wäre mit Zurücklegen und Reihenfolge.', 'formel'], [n * k, 'n · k zählt keine Kombinationen.', 'formel']], n => fmt(n, 0), [.5, 1.5, 2, .8, 1.2, 3, 4]),
      ex: `Reihenfolge egal, ohne Zurücklegen: „${n} über ${k}“ = (${Array.from({ length: k }, (_, i) => n - i).join(' · ')}) : ${f} = ${v} : ${f} = ${res}.` };
  });
  x.gen('m-wkt', 2, r => {
    const n = r.int(2, 3), p = r.pick([.1, .2, .5]);
    const res = 1 - (1 - p) ** n;
    return { q: `Ein Test zeigt bei jeder Durchführung unabhängig mit einer Wahrscheinlichkeit von ${fmt(p * 100)} % einen Fehler. Wie wahrscheinlich ist **mindestens ein** Fehler bei ${n} Durchführungen?`,
      ...numeric(r, res * 100, [[p * n * 100, 'Wahrscheinlichkeiten für „mindestens einmal“ darf man nicht addieren.', 'linear'], [p ** n * 100, 'Das ist die Wahrscheinlichkeit, dass alle Durchführungen fehlerhaft sind.', 'umkehr'], [(1 - p) ** n * 100, 'Das ist die Wahrscheinlichkeit für gar keinen Fehler.', 'umkehr']], v => `${fmt(v, 1)} %`, [.5, .7, .8, .9, 1.1, 1.2, 1.3, .6, .4, 1.4], { max: 99 }),
      ex: `Über das Gegenereignis: Kein Fehler hat die Wahrscheinlichkeit ${fmt(1 - p)}^${n}^ = ${fmt((1 - p) ** n, 4)}. Mindestens ein Fehler: 1 − ${fmt((1 - p) ** n, 4)} = ${fmt(res, 4)} = ${fmt(res * 100, 1)} %.` };
  });
  x.mc('m-median', 1, 'Fünf Personen haben Ruhepulse von 58, 62, 62, 70 und 98 Schlägen pro Minute. Welche Aussage trifft zu?', 'Der Mittelwert ist größer als der Median.', [['Median und Mittelwert sind gleich.', 'Mittelwert 70, Median 62.'], ['Der Median beträgt 70.', '70 ist der Mittelwert, der mittlere Wert der Reihe ist 62.', 'begriff'], ['Ohne den Wert 98 bliebe der Mittelwert gleich.', 'Der Ausreißer zieht den Mittelwert nach oben: ohne ihn wären es 63.'], ['Der Median reagiert stärker auf Ausreißer als der Mittelwert.', 'Genau umgekehrt: Der Median ist robust.', 'umkehr']], 'Mittelwert: (58 + 62 + 62 + 70 + 98) : 5 = 350 : 5 = 70. Median (mittlerer Wert der sortierten Reihe) = 62. Der Ausreißer 98 zieht nur den Mittelwert nach oben.');
  x.mc('m-logregel', 2, 'Welcher Ausdruck ist gleich log(a² · b)?', '2 · log a + log b', [['2 · log a · log b', 'Aus dem Produkt wird eine Summe, kein Produkt von Logarithmen.', 'formel'], ['log a² · log b', 'Aus dem Produkt wird eine Summe.', 'formel'], ['(log a + log b)²', 'Der Exponent 2 gehört nur zu a.', 'formel'], ['2 · (log a + log b)', 'Der Faktor 2 gilt nur für a, nicht für b.', 'detail']], 'log(x · y) = log x + log y und log(xⁿ) = n · log x. Also: log(a²) + log b = 2 · log a + log b.');
  x.mc('m-konzverh', 1, 'Ein Quader hat die Kantenlängen 2 cm, 5 cm und 10 cm. Wie groß ist sein Volumen in Litern?', '0,1 l', [['1 l', '100 cm³ sind 100 ml, nicht 1.000 ml.', 'einheit'], ['0,01 l', 'Eine Zehnerpotenz zu viel geteilt.', 'einheit'], ['10 l', 'Falsche Richtung beim Umrechnen.', 'einheit'], ['0,17 l', 'Hier wurden Kantenlängen addiert.', 'formel']], '2 · 5 · 10 = 100 cm³. 1 cm³ = 1 ml, also 100 ml = 0,1 l.');
  x.mc('m-std', 3, 'In einer Messreihe werden alle Werte um 10 erhöht. Was geschieht mit Mittelwert und Standardabweichung?', 'Der Mittelwert steigt um 10, die Standardabweichung bleibt gleich.', [['Beide steigen um 10.', 'Die Abstände der Werte zueinander ändern sich nicht.', 'begriff'], ['Beide bleiben gleich.', 'Der Mittelwert verschiebt sich mit.'], ['Der Mittelwert bleibt gleich, die Standardabweichung steigt um 10.', 'Genau vertauscht.', 'umkehr'], ['Der Mittelwert steigt um 10, die Standardabweichung um √10.', 'Eine Verschiebung ändert die Streuung nicht.', 'formel']], 'Die Standardabweichung misst die Streuung um den Mittelwert. Verschiebt man alle Werte um denselben Betrag, bleiben die Abstände zum Mittelwert gleich.');
  x.mc('m-halbwert', 2, 'Von einer radioaktiven Substanz sind nach 24 Stunden noch 12,5 % vorhanden. Wie groß ist die Halbwertszeit?', '8 Stunden', [['3 Stunden', '3 ist die Anzahl der Halbwertszeiten, nicht deren Dauer.', 'teilschritt'], ['12 Stunden', 'Nach zwei Halbwertszeiten wären noch 25 % vorhanden.'], ['6 Stunden', 'Vier Halbwertszeiten ergäben 6,25 %.'], ['2 Stunden']], '100 → 50 → 25 → 12,5 %: Das sind drei Halbwertszeiten. 24 h : 3 = 8 h.');
  x.mc('m-vektor', 3, 'Zwei Kräfte von 6 N und 8 N greifen im rechten Winkel am selben Punkt an. Wie groß ist die resultierende Kraft?', '10 N', [['14 N', 'Nur bei gleicher Richtung dürfen Beträge addiert werden.', 'formel'], ['2 N', 'Das gilt nur bei entgegengesetzter Richtung.', 'richtung'], ['7 N', 'Der Mittelwert hat hier keine Bedeutung.'], ['100 N', 'Die Wurzel fehlt noch.', 'teilschritt']], 'Satz des Pythagoras: √(6² + 8²) = √100 = 10 N.');

  /* ───────────── MECHANIK ───────────── */
  x.skill('mechanik');
  x.gen('p-prefix', 1, r => {
    const u = r.pick([['µm', 'mm', 1e-3], ['nm', 'µm', 1e-3], ['ms', 's', 1e-3], ['kPa', 'Pa', 1e3], ['µg', 'mg', 1e-3], ['MJ', 'kJ', 1e3], ['mm²', 'cm²', 1e-2], ['cm³', 'dm³', 1e-3], ['m²', 'cm²', 1e4]] as const);
    const v = r.pick([5, 12, 25, 40, 250, 750]);
    const res = v * u[2];
    const s = (n: number) => `${fmt(n, 9)} ${u[1]}`;
    return { q: `Rechne um: ${fmt(v)} ${u[0]} = ?`, a: s(res), w: [[s(v / u[2]), 'Falsche Richtung: Wird die Einheit größer, wird die Zahl kleiner.', 'richtung'], [s(res * 10), 'Um eine Zehnerpotenz verrutscht.', 'einheit'], [s(res / 10), 'Um eine Zehnerpotenz verrutscht.', 'einheit'], [s(res * 100), 'Um zwei Zehnerpotenzen verrutscht.', 'einheit']],
      ex: `1 ${u[0]} = ${fmt(u[2], 6)} ${u[1]}. Also ${fmt(v)} · ${fmt(u[2], 6)} = ${s(res)}.${u[0].endsWith('²') ? ' Achtung bei Flächen: Der Längenfaktor geht quadratisch ein.' : u[0].endsWith('³') ? ' Achtung bei Volumina: Der Längenfaktor geht mit der dritten Potenz ein.' : ''}` };
  }, 50);
  x.gen('p-ekin', 2, r => {
    const f = r.pick([2, 3]);
    return { q: `Ein Körper wird auf die ${f}-fache Geschwindigkeit beschleunigt. Wie verändern sich Impuls und kinetische Energie?`, a: `Impuls ${f}-fach, Energie ${f * f}-fach`, w: [[`Impuls ${f * f}-fach, Energie ${f}-fach`, 'Genau vertauscht: p ist linear in v, E quadratisch.', 'umkehr'], [`Beide ${f}-fach`, 'Die kinetische Energie hängt quadratisch von v ab.', 'linear'], [`Beide ${f * f}-fach`, 'Der Impuls hängt nur linear von v ab.', 'formel'], [`Impuls ${f}-fach, Energie ${f ** 3}-fach`, undefined, 'formel']],
      ex: `p = m · v wächst linear, E~kin~ = ½ · m · v² quadratisch: Faktor ${f} beim Impuls, ${f}² = ${f * f} bei der Energie.` };
  });
  x.gen('p-fall', 3, r => {
    const [h, v] = r.pick([[5, 10], [20, 20], [45, 30], [80, 40], [1.25, 5]] as const);
    return { q: `Ein Gegenstand fällt aus ${fmt(h)} m Höhe (g = 10 m/s², keine Reibung). Mit welcher Geschwindigkeit trifft er auf?`,
      ...numeric(r, v, [[v * v, 'Die Wurzel fehlt noch: v² = 2 · g · h.', 'teilschritt'], [Math.sqrt(10 * h), 'Der Faktor 2 wurde vergessen: v² = 2 · g · h.', 'formel'], [10 * h, 'g · h ist die Energie pro Masse, keine Geschwindigkeit.', 'formel']], n => `${fmt(n, 1)} m/s`),
      ex: `Energieerhaltung: m · g · h = ½ · m · v² → v = √(2 · g · h) = √(2 · 10 · ${fmt(h)}) = √${fmt(20 * h)} = ${fmt(v)} m/s. Die Masse kürzt sich heraus.` };
  });
  x.gen('p-hebel', 2, r => {
    const a = r.pick([4, 5, 6]), f = r.pick([5, 6, 7, 8]), F = r.pick([20, 30, 50]);
    const res = F * f;
    return { q: `Der Bizeps setzt ${a} cm vom Ellenbogengelenk entfernt an. In der Hand, ${a * f} cm vom Gelenk entfernt, wirkt eine Gewichtskraft von ${F} N. Welche Kraft muss der Bizeps senkrecht zum Unterarm aufbringen (Eigengewicht des Arms vernachlässigt)?`,
      ...numeric(r, res, [[F, 'Nur bei gleich langen Hebelarmen wären die Kräfte gleich.', 'formel'], [F / f, 'Der kürzere Hebelarm braucht die größere Kraft, nicht die kleinere.', 'kehrwert'], [F * (f - 1), undefined as unknown as string], [F * f * a, 'Das ist das Drehmoment in N·cm, nicht die Kraft.', 'teilschritt']], n => `${fmt(n, 1)} N`),
      ex: `Hebelgesetz: F~1~ · s~1~ = F~2~ · s~2~. ${F} N · ${a * f} cm = F · ${a} cm → F = ${F} · ${f} = ${res} N. Muskeln arbeiten oft an sehr kurzen Hebeln und müssen deshalb ein Vielfaches der Last aufbringen.` };
  });
  x.gen('p-druck', 2, r => {
    const h = r.pick([2, 3, 5, 8, 15]);
    return { q: `Welcher **zusätzliche** hydrostatische Druck wirkt in ${h} m Wassertiefe (ρ = 1.000 kg/m³, g = 10 m/s²)?`,
      ...numeric(r, h * 10, [[h, 'In Einheiten verrutscht: 1 m Wassersäule entspricht 10 kPa.', 'einheit'], [h * 100, 'In Einheiten verrutscht: 1 kPa = 1.000 Pa.', 'einheit'], [h * 10 + 100, 'Das ist der Gesamtdruck inklusive Luftdruck. Gefragt war nur der zusätzliche.', 'detail']], n => `${fmt(n)} kPa`),
      ex: `p = ρ · g · h = 1.000 · 10 · ${h} = ${fmt(h * 1e4)} Pa = ${h * 10} kPa. Faustregel: 10 m Wassertiefe ≈ 1 bar = 100 kPa.` };
  });
  x.gen('p-leistung', 2, r => {
    const m = r.pick([50, 60, 80]), h = r.pick([3, 6, 9, 12]), t = r.pick([10, 15, 20, 30]);
    const P = m * 10 * h / t;
    return { q: `Eine ${m} kg schwere Person steigt in ${t} s eine ${h} m hohe Treppe hinauf (g = 10 m/s²). Welche mittlere Leistung erbringt sie gegen die Schwerkraft?`,
      ...numeric(r, P, [[m * 10 * h, 'Das ist die Arbeit in Joule – sie muss noch durch die Zeit geteilt werden.', 'teilschritt'], [P / 10, 'Die Fallbeschleunigung g wurde vergessen.', 'formel'], [m * 10 * t / h, 'Höhe und Zeit wurden vertauscht.', 'kehrwert']], n => `${fmt(n, 1)} W`),
      ex: `Arbeit: W = m · g · h = ${m} · 10 · ${h} = ${fmt(m * 10 * h)} J. Leistung: P = W : t = ${fmt(m * 10 * h)} : ${t} = ${fmt(P, 1)} W.` };
  });
  x.mc('p-kraft', 1, 'Welche Einheit ist gleichbedeutend mit Newton (N)?', 'kg · m/s²', [['kg · m²/s²', 'Das ist Joule (Energie).', 'begriff'], ['kg · m/s', 'Das ist die Einheit des Impulses.', 'begriff'], ['kg/(m · s²)', 'Das ist Pascal (Druck).', 'begriff'], ['kg · m²/s³', 'Das ist Watt (Leistung).', 'begriff']], 'Aus F = m · a folgt [N] = kg · m/s². Mit dieser Einheitenprobe lassen sich viele Formeln rekonstruieren.');
  x.mc('p-traegheit', 1, 'Ein Rollstuhl bewegt sich reibungsfrei mit konstanter Geschwindigkeit geradeaus. Welche Aussage trifft zu?', 'Die Summe aller angreifenden Kräfte ist null.', [['Es muss ständig eine Kraft in Fahrtrichtung wirken.', 'Eine Kraft wäre nur nötig, um die Bewegung zu ändern.', 'begriff'], ['Seine Beschleunigung ist konstant und größer als null.', 'Konstante Geschwindigkeit heißt Beschleunigung null.', 'begriff'], ['Seine kinetische Energie nimmt gleichmäßig ab.', 'Ohne Reibung bleibt sie erhalten.'], ['Sein Impuls ist null.', 'p = m · v ist bei v > 0 nicht null.']], '1. Newtonsches Axiom (Trägheit): Ohne resultierende Kraft bleibt der Bewegungszustand erhalten.');
  x.mc('p-flaschenzug', 2, 'Mit einem idealen Flaschenzug mit 4 tragenden Seilen wird eine Last von 200 N um 1 m gehoben. Welche Aussage trifft zu?', 'Man zieht mit 50 N und muss 4 m Seil einholen.', [['Man zieht mit 50 N und muss 1 m Seil einholen.', 'Kraft gespart, Weg gleich – das würde die Energieerhaltung verletzen.', 'formel'], ['Man zieht mit 200 N und muss 4 m Seil einholen.', 'Dann wäre die Arbeit viermal zu groß.'], ['Man zieht mit 50 N und muss 0,25 m Seil einholen.', 'Der Weg wird länger, nicht kürzer.', 'kehrwert'], ['Man zieht mit 800 N und muss 0,25 m Seil einholen.', 'Kraft und Weg vertauscht.', 'kehrwert']], 'Goldene Regel der Mechanik: Was man an Kraft spart, muss man an Weg zusetzen. 200 N · 1 m = 50 N · 4 m = 200 J.');
  x.mc('p-auftrieb', 3, 'Ein Körper schwimmt in Wasser und taucht zu 80 % seines Volumens ein. Wie groß ist seine Dichte (ρ~Wasser~ = 1,0 g/cm³)?', '0,8 g/cm³', [['0,2 g/cm³', 'Das wäre der Anteil über Wasser.', 'umkehr'], ['1,25 g/cm³', 'Dann würde er untergehen.', 'kehrwert'], ['1,0 g/cm³', 'Dann würde er schweben, also vollständig eintauchen.'], ['1,8 g/cm³', 'Dann würde er untergehen.']], 'Beim Schwimmen ist die Gewichtskraft gleich der Auftriebskraft: ρ~K~ · V · g = ρ~W~ · 0,8 V · g → ρ~K~ = 0,8 · ρ~W~.');
  x.mc('p-winkel', 2, 'Eine Zentrifuge dreht sich mit konstanter Drehzahl. Wie ändert sich die Zentripetalbeschleunigung (a = ω² · r), wenn die Drehzahl verdoppelt wird?', 'Sie vervierfacht sich.', [['Sie verdoppelt sich.', 'ω geht quadratisch ein.', 'linear'], ['Sie bleibt gleich, da der Radius konstant ist.', 'Sie hängt auch von ω ab.'], ['Sie halbiert sich.', undefined, 'kehrwert'], ['Sie verachtfacht sich.', undefined, 'formel']], 'Doppelte Drehzahl bedeutet doppelte Winkelgeschwindigkeit ω. Da a = ω² · r ist, folgt Faktor 2² = 4. Deshalb steigern höhere Drehzahlen die Trennwirkung so stark.');
  x.mc('p-feder', 1, 'Eine Feder (Hookesches Gesetz) wird durch 4 N um 2 cm gedehnt. Welche Kraft dehnt sie um 5 cm?', '10 N', [['8 N'], ['20 N', '4 · 5 – die Federkonstante beträgt 2 N/cm, nicht 4 N/cm.', 'teilschritt'], ['1,6 N', undefined, 'kehrwert'], ['7 N', 'Hier wurde addiert statt proportional gerechnet.', 'linear']], 'F = D · s. D = 4 N : 2 cm = 2 N/cm. Bei 5 cm: 2 · 5 = 10 N.');

  /* ───────────── WÄRME & ELEKTRIZITÄT ───────────── */
  x.skill('elektro');
  x.gen('e-ohm', 1, r => {
    const R = r.pick([20, 50, 100, 200, 500]), I = r.pick([.1, .2, .5, 2]);
    const U = R * I;
    return { q: `An einem Widerstand liegt eine Spannung von ${fmt(U)} V, es fließt ein Strom von ${fmt(I * 1000)} mA. Wie groß ist der Widerstand?`,
      ...numeric(r, R, [[U / (I * 1000), 'mA wurden nicht in A umgerechnet.', 'einheit'], [U * I, 'U · I ist die Leistung in Watt.', 'formel'], [R * 10, undefined as unknown as string, 'einheit']], n => `${fmt(n, 3)} Ω`),
      ex: `R = U : I. Zuerst umrechnen: ${fmt(I * 1000)} mA = ${fmt(I)} A. R = ${fmt(U)} : ${fmt(I)} = ${R} Ω.` };
  });
  x.gen('e-parallel', 2, r => {
    const [a, b, p] = r.pick([[20, 30, 12], [60, 30, 20], [40, 40, 20], [10, 15, 6], [12, 6, 4], [100, 25, 20], [60, 40, 24]] as const);
    const ser = r.chance(.5), s = r.pick([10, 18, 30]);
    const res = ser ? p + s : p;
    return { q: ser ? `Zwei Widerstände von ${a} Ω und ${b} Ω sind parallel geschaltet, dahinter liegt ein dritter von ${s} Ω in Reihe. Wie groß ist der Gesamtwiderstand?` : `Zwei Widerstände von ${a} Ω und ${b} Ω sind parallel geschaltet. Wie groß ist der Gesamtwiderstand?`,
      fig: { k: 'draw', name: 'circuit', p: { a, b, s: ser ? s : 0 } },
      ...numeric(r, res, [[a + b + (ser ? s : 0), 'Das wäre reine Reihenschaltung.', 'formel'], [(a + b) / 2 + (ser ? s : 0), 'Der Mittelwert ist nicht der Parallelwiderstand.', 'formel'], ser ? [p, 'Der in Reihe liegende Widerstand fehlt noch.', 'teilschritt'] : [a - b || 5, undefined as unknown as string]], n => `${fmt(n, 1)} Ω`),
      ex: `Parallel: R = (${a} · ${b}) : (${a} + ${b}) = ${fmt(a * b)} : ${a + b} = ${p} Ω${ser ? `. In Reihe dazu: ${p} + ${s} = ${res} Ω` : ''}. Probe: Der Parallelwiderstand ist immer kleiner als der kleinste Einzelwiderstand.` };
  });
  x.gen('e-gas', 2, r => {
    const [t1, t2, f] = r.pick([[27, 327, 2], [-73, 127, 2], [27, 177, 1.5], [-23, 227, 2]] as const);
    const p = r.pick([1, 2, 3]);
    return { q: `Ein ideales Gas in einem starren, geschlossenen Behälter wird von ${fmt(t1)} °C auf ${fmt(t2)} °C erwärmt. Der Druck betrug anfangs ${p} bar. Wie groß ist er danach?`,
      ...numeric(r, p * f, [[p * Math.abs(t2 / t1), 'Die Temperatur muss in Kelvin eingesetzt werden.', 'einheit'], [p, 'Bei konstantem Volumen steigt der Druck mit der Temperatur.', 'begriff'], [p / f, 'Druck und Temperatur sind proportional, nicht antiproportional.', 'kehrwert']], n => `${fmt(n, 1)} bar`),
      ex: `In Kelvin: T~1~ = ${t1 + 273} K, T~2~ = ${t2 + 273} K. Bei konstantem Volumen ist p proportional zu T: p~2~ = ${p} · ${t2 + 273}/${t1 + 273} = ${fmt(p * f, 1)} bar.` };
  });
  x.gen('e-waerme', 2, r => {
    const m = r.pick([.5, 1, 2]), dT = r.pick([5, 10, 20, 50]);
    const Q = 4.2 * m * dT;
    return { q: `Wie viel Wärme wird benötigt, um ${fmt(m)} kg Wasser um ${dT} K zu erwärmen (c = 4,2 kJ/(kg · K))?`,
      ...numeric(r, Q, [[4.2 * dT / m, 'Mehr Masse braucht mehr Wärme – m gehört in den Zähler.', 'kehrwert'], [4.2 * m * (dT + 273), 'Temperaturdifferenzen sind in °C und K gleich groß – 273 darf nicht addiert werden.', 'einheit'], [Q * 1000, 'Das wäre der Wert in Joule.', 'einheit']], n => `${fmt(n, n > 500 ? 0 : 1)} kJ`),
      ex: `Q = c · m · ΔT = 4,2 · ${fmt(m)} · ${dT} = ${fmt(Q, 1)} kJ.` };
  });
  x.gen('e-leist', 2, r => {
    const f = r.pick([2, 3]);
    return { q: `Die Spannung an einem konstanten ohmschen Widerstand wird auf das ${f}-Fache erhöht. Wie ändert sich die elektrische Leistung?`, a: `Sie steigt auf das ${f * f}-Fache.`, w: [[`Sie steigt auf das ${f}-Fache.`, 'Mit der Spannung steigt auch der Strom – beide gehen ein.', 'linear'], ['Sie bleibt gleich.', undefined, 'begriff'], [`Sie sinkt auf 1/${f}.`, undefined, 'kehrwert'], [`Sie steigt auf das ${f ** 3}-Fache.`, undefined, 'formel']],
      ex: `P = U · I und I = U : R, also P = U² : R. Die Spannung geht quadratisch ein: ${f}² = ${f * f}.` };
  });
  x.mc('e-reihe', 1, 'Zwei gleiche Lampen sind in Reihe an eine Batterie angeschlossen. Eine brennt durch. Was geschieht mit der anderen?', 'Sie erlischt, da der Stromkreis unterbrochen ist.', [['Sie leuchtet heller, da sie die ganze Spannung erhält.', 'Ohne geschlossenen Stromkreis fließt gar kein Strom.', 'begriff'], ['Sie leuchtet unverändert weiter.', 'Das gilt für eine Parallelschaltung.', 'begriff'], ['Sie leuchtet halb so hell.'], ['Sie brennt ebenfalls durch.']], 'In einer Reihenschaltung gibt es nur einen Stromweg. Ist er unterbrochen, fließt nirgends Strom.');
  x.mc('e-coulomb', 2, 'Der Abstand zweier Punktladungen wird verdoppelt. Die Coulomb-Kraft zwischen ihnen …', 'sinkt auf ein Viertel.', [['sinkt auf die Hälfte.', 'Der Abstand geht quadratisch ein.', 'linear'], ['verdoppelt sich.', undefined, 'kehrwert'], ['bleibt gleich.'], ['sinkt auf ein Achtel.', undefined, 'formel']], 'F ist proportional zu Q~1~ · Q~2~ / r². Doppelter Abstand: 1/2² = 1/4.');
  x.mc('e-kondensator', 3, 'Ein geladener Plattenkondensator ist von der Spannungsquelle getrennt. Nun wird der Plattenabstand verdoppelt. Was geschieht?', 'Die Ladung bleibt gleich, die Spannung verdoppelt sich.', [['Die Ladung halbiert sich, die Spannung bleibt gleich.', 'Das gilt, wenn die Spannungsquelle angeschlossen bleibt.', 'detail'], ['Ladung und Spannung bleiben gleich.', 'Die Kapazität halbiert sich, also muss sich etwas ändern.'], ['Die Kapazität verdoppelt sich.', 'C ist umgekehrt proportional zum Abstand.', 'kehrwert'], ['Die Ladung verdoppelt sich, die Spannung halbiert sich.', undefined, 'umkehr']], 'C = ε · A/d halbiert sich bei doppeltem Abstand. Getrennt von der Quelle kann die Ladung nicht abfließen. Aus U = Q/C folgt die doppelte Spannung.');
  x.mc('e-entropie', 2, 'Ein heißer Metallblock liegt in kaltem Wasser. Warum gibt das Wasser nie von selbst Wärme an den heißeren Block ab?', 'Weil dabei die Gesamtentropie sinken würde.', [['Weil dabei Energie aus dem Nichts entstünde.', 'Die Energiebilanz ginge auf. Der erste Hauptsatz verbietet den Vorgang nicht.', 'begriff'], ['Weil Wasser keine Wärme speichern kann.', 'Wasser hat sogar eine besonders große Wärmekapazität.'], ['Weil Metall Wärme schlechter leitet als Wasser.', 'Metalle leiten Wärme viel besser.', 'umkehr'], ['Weil der Block dafür schmelzen müsste.', 'Mit einem Phasenübergang hat das nichts zu tun.']], 'Der zweite Hauptsatz gibt die Richtung vor: In einem abgeschlossenen System nimmt die Entropie nicht ab. Wärme fließt deshalb von selbst nur vom Heißen zum Kalten. Eine Wärmepumpe kann es umdrehen, braucht dafür aber zusätzliche Arbeit.');
  x.mc('e-hauptsatz', 1, 'Was besagt der erste Hauptsatz der Thermodynamik?', 'Die innere Energie eines Systems ändert sich nur durch Zufuhr oder Abgabe von Wärme und Arbeit.', [['Wärme fließt von selbst immer vom wärmeren zum kälteren Körper.', 'Das ist der zweite Hauptsatz.', 'begriff'], ['Die Entropie eines abgeschlossenen Systems nimmt nie ab.', 'Das ist der zweite Hauptsatz.', 'begriff'], ['Der absolute Nullpunkt ist nicht erreichbar.', 'Das ist der dritte Hauptsatz.', 'begriff'], ['Wärme lässt sich vollständig in Arbeit umwandeln.', 'In einer periodisch arbeitenden Maschine verbietet genau das der zweite Hauptsatz.', 'begriff']], 'Der erste Hauptsatz ist der Energieerhaltungssatz: ΔU = Q + W.');
  x.mc('e-boyle', 1, 'Beim Einatmen vergrößert sich das Volumen des Brustkorbs. Warum strömt Luft in die Lunge?', 'Weil der Druck in der Lunge unter den Außendruck sinkt.', [['Weil der Druck in der Lunge über den Außendruck steigt.', 'Dann würde Luft ausströmen.', 'richtung'], ['Weil die Temperatur in der Lunge sinkt.'], ['Weil sich die Luftteilchen gegenseitig anziehen.'], ['Weil die Stoffmenge in der Lunge vorher abnimmt.']], 'Bei konstanter Temperatur gilt p · V = konstant (Boyle-Mariotte): Wird das Volumen größer, sinkt der Druck – Luft strömt entlang des Druckgefälles ein.');
  x.mc('e-wechsel', 3, 'Eine Wechselspannung hat eine Frequenz von 50 Hz. Wie lange dauert eine volle Periode?', '20 ms', [['50 ms', undefined, 'begriff'], ['2 ms', undefined, 'einheit'], ['10 ms', 'Das ist nur eine Halbwelle.', 'teilschritt'], ['200 ms', undefined, 'einheit']], 'T = 1/f = 1/50 s = 0,02 s = 20 ms.');

  /* ───────────── WELLEN & OPTIK ───────────── */
  x.skill('wellen');
  x.gen('w-welle', 1, r => {
    const f = r.pick([2, 5, 10, 20]), M = 1e6, c = 1500;
    const lam = c / (f * M) * 1000;
    return { q: `Ultraschall breitet sich im Gewebe mit etwa 1.500 m/s aus. Welche Wellenlänge hat Ultraschall der Frequenz ${f} MHz?`,
      ...numeric(r, lam, [[lam * 10, undefined as unknown as string, 'einheit'], [lam / 10, undefined as unknown as string, 'einheit'], [f / 1.5, 'Frequenz und Geschwindigkeit wurden vertauscht.', 'kehrwert']], n => `${fmt(+n.toPrecision(2), 4)} mm`),
      ex: `λ = c : f = 1.500 m/s : ${fmt(f * M)} Hz = ${fmt(lam, 4)} · 10^−3^ m = ${fmt(lam, 4)} mm. Je höher die Frequenz, desto kleiner die Wellenlänge – und desto feiner die Auflösung.` };
  });
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  x.gen('w-linse', 3, r => {
    const [g, f, b] = r.pick([[30, 10, 15], [20, 10, 20], [60, 20, 30], [15, 10, 30], [12, 4, 6], [40, 8, 10]] as const);
    return { q: `Ein Gegenstand steht ${g} cm vor einer Sammellinse mit der Brennweite ${f} cm. In welchem Abstand hinter der Linse entsteht das scharfe Bild?`,
      fig: { k: 'draw', name: 'lens', p: { g, f, b } },
      ...numeric(r, b, [[g - f, 'Brenn- und Gegenstandsweite dürfen nicht einfach subtrahiert werden – es sind Kehrwerte.', 'formel'], [g * f / (g + f), 'Vorzeichenfehler: 1/b = 1/f − 1/g.', 'richtung'], [f, 'Im Brennpunkt läge das Bild nur bei unendlich fernem Gegenstand.', 'begriff']], n => `${fmt(n, 1)} cm`),
      ex: `Linsengleichung: 1/f = 1/g + 1/b → 1/b = 1/${f} − 1/${g} = ${(g - f) / gcd(g - f, g * f)}/${g * f / gcd(g - f, g * f)} → b = ${b} cm.` };
  });
  x.gen('w-db', 2, r => {
    const k = r.int(2, 4), d = k * 10;
    return { q: `Der Schallpegel steigt um ${d} dB. Auf das Wievielfache steigt die Schall**intensität**?`, a: `auf das ${fmt(10 ** k)}-Fache`, 
      w: [[`auf das ${fmt(d)}-Fache`, 'Die Dezibel-Skala ist logarithmisch, nicht linear.', 'linear'], [`auf das ${k}-Fache`, 'Das ist nur die Zahl der Zehnerpotenzen.', 'teilschritt'], [`auf das ${fmt(10 ** (k + 1))}-Fache`, 'Eine Zehnerpotenz zu viel.', 'einheit'], [k % 2 ? `auf das ${fmt(10 ** (k + 2))}-Fache` : `auf das ${fmt(10 ** (k / 2))}-Fache`, k % 2 ? undefined : 'Das ist der Faktor für den Schalldruck (20 dB pro Zehnerpotenz).', 'begriff']],
      ex: `L = 10 · log(I/I~0~). Je 10 dB verzehnfacht sich die Intensität: ${d} dB = ${k} Zehnerpotenz${k > 1 ? 'en' : ''} = Faktor ${fmt(10 ** k)}. Zum Vergleich: Eine Verzehnfachung des Schall**drucks** entspricht 20 dB.` };
  });
  x.gen('w-dpt', 2, r => {
    const D = r.pick([2, 4, 5, 10, 20, 50]);
    return { q: `Eine Sammellinse hat eine Brechkraft von ${D} dpt. Wie groß ist ihre Brennweite?`,
      ...numeric(r, 100 / D, [[D, 'Brechkraft und Brennweite sind Kehrwerte.', 'kehrwert'], [1000 / D, undefined as unknown as string, 'einheit'], [10 / D, undefined as unknown as string, 'einheit']], n => `${fmt(n, 1)} cm`),
      ex: `f = 1/D = 1/${D} m = ${fmt(1 / D, 3)} m = ${fmt(100 / D)} cm. Dioptrien sind der Kehrwert der Brennweite **in Metern**.` };
  });
  x.mc('w-brechung', 1, 'Licht tritt schräg aus Luft in Glas ein. Welche Aussage trifft zu?', 'Es wird zum Lot hin gebrochen, seine Frequenz bleibt gleich.', [['Es wird vom Lot weg gebrochen, seine Frequenz bleibt gleich.', 'Beim Übergang ins optisch dichtere Medium wird zum Lot hin gebrochen.', 'richtung'], ['Es wird zum Lot hin gebrochen, seine Wellenlänge bleibt gleich.', 'Geschwindigkeit und Wellenlänge sinken, die Frequenz bleibt.', 'begriff'], ['Es läuft ungebrochen weiter.', 'Das gilt nur bei senkrechtem Einfall.', 'detail'], ['Es wird immer totalreflektiert.', 'Totalreflexion gibt es nur vom dichteren ins dünnere Medium.', 'umkehr']], 'Glas ist optisch dichter: Licht wird langsamer und zum Lot hin gebrochen. Die Frequenz wird von der Quelle bestimmt und ändert sich nicht, daher sinkt die Wellenlänge.');
  x.mc('w-total', 2, 'Unter welcher Bedingung kann Totalreflexion auftreten – etwa im Lichtleiter eines Endoskops?', 'Beim Übergang vom optisch dichteren ins optisch dünnere Medium bei großem Einfallswinkel.', [['Beim Übergang vom optisch dünneren ins dichtere Medium bei großem Einfallswinkel.', 'Richtung vertauscht.', 'richtung'], ['Bei senkrechtem Einfall auf jede Grenzfläche.', 'Senkrecht einfallendes Licht tritt überwiegend hindurch.'], ['Nur bei verspiegelten Oberflächen.', 'Totalreflexion braucht keinen Spiegel.'], ['Beim Übergang vom dichteren ins dünnere Medium bei sehr kleinem Einfallswinkel.', 'Der Grenzwinkel muss überschritten werden.', 'umkehr']], 'Beim Übergang ins dünnere Medium wird vom Lot weg gebrochen. Ab dem Grenzwinkel gibt es keinen gebrochenen Strahl mehr – alles wird reflektiert. So bleibt das Licht in der Glasfaser.');
  x.mc('w-kurz', 2, 'Bei Kurzsichtigkeit (Myopie) entsteht das Bild weit entfernter Objekte vor der Netzhaut. Welche Korrektur hilft?', 'Eine Zerstreuungslinse mit negativer Dioptrienzahl', [['Eine Sammellinse mit positiver Dioptrienzahl', 'Sie würde das Bild noch weiter nach vorn verlagern.', 'richtung'], ['Eine Sammellinse mit negativer Dioptrienzahl', 'Sammellinsen haben positive Brechkraft.', 'begriff'], ['Eine Zylinderlinse', 'Sie korrigiert Astigmatismus.', 'begriff'], ['Eine Planscheibe ohne Brechkraft']], 'Das Licht wird zu stark gebündelt (oder der Augapfel ist zu lang). Eine Zerstreuungslinse verringert die Gesamtbrechkraft und verschiebt das Bild nach hinten auf die Netzhaut.');
  x.mc('w-interf', 2, 'Zwei gleiche Wellen überlagern sich mit einem Gangunterschied von einer halben Wellenlänge. Was passiert?', 'Sie löschen sich aus (destruktive Interferenz).', [['Sie verstärken sich maximal.', 'Das geschieht bei ganzzahligen Vielfachen der Wellenlänge.', 'umkehr'], ['Die Frequenz verdoppelt sich.'], ['Sie durchlaufen einander ohne jede Wirkung.'], ['Die Wellenlänge halbiert sich.']], 'Bei λ/2 trifft Wellenberg auf Wellental: Auslöschung. So funktioniert auch aktive Geräuschunterdrückung.');
  x.mc('w-spektrum', 1, 'Welche elektromagnetische Strahlung hat die höchste Energie pro Photon?', 'Röntgenstrahlung', ['Sichtbares Licht', 'Infrarotstrahlung', 'Mikrowellen', ['UV-Strahlung', 'Energiereicher als sichtbares Licht, aber schwächer als Röntgenstrahlung.']], 'E = h · f: Je höher die Frequenz (je kleiner die Wellenlänge), desto höher die Energie. Reihenfolge: Mikrowellen < Infrarot < sichtbar < UV < Röntgen.');
  x.mc('w-doppler', 2, 'Ein Rettungswagen mit Sirene fährt auf dich zu. Warum klingt der Ton höher als im Stand?', 'Die Wellenfronten treffen in kürzeren Abständen ein, die wahrgenommene Frequenz steigt.', [['Der Schall breitet sich in Fahrtrichtung schneller aus.', 'Die Schallgeschwindigkeit hängt vom Medium ab, nicht von der Quelle.', 'begriff'], ['Die Amplitude nimmt zu, dadurch steigt die Tonhöhe.', 'Amplitude bestimmt Lautstärke, nicht Tonhöhe.', 'begriff'], ['Die Wellenlänge wird größer.', 'Sie wird vor der Quelle kleiner.', 'richtung'], ['Die Sirene sendet beim Fahren eine höhere Frequenz aus als im Stand, der Ton wird deshalb höher.', 'Die ausgesandte Frequenz bleibt gleich.']], 'Doppler-Effekt: Bewegt sich die Quelle auf dich zu, werden die Wellen vor ihr gestaucht. Medizinisch genutzt wird das bei der Messung des Blutflusses.');
  x.mc('w-pendel', 1, 'Eine Schwingung hat eine Periodendauer von 0,25 s. Wie groß ist ihre Frequenz?', '4 Hz', [['0,25 Hz', undefined, 'kehrwert'], ['25 Hz', undefined, 'einheit'], ['40 Hz', undefined, 'einheit'], ['2,5 Hz', undefined, 'einheit']], 'f = 1/T = 1/0,25 s = 4 Hz.');
  x.mc('w-bild', 3, 'Ein Gegenstand befindet sich **innerhalb** der einfachen Brennweite einer Sammellinse. Welches Bild entsteht?', 'Ein aufrechtes, vergrößertes, virtuelles Bild', [['Ein umgekehrtes, vergrößertes, reelles Bild', 'Das gilt zwischen einfacher und doppelter Brennweite.', 'detail'], ['Ein umgekehrtes, verkleinertes, reelles Bild', 'Das gilt jenseits der doppelten Brennweite.', 'detail'], ['Ein aufrechtes, verkleinertes, virtuelles Bild', 'Das erzeugt eine Zerstreuungslinse.', 'begriff'], ['Es entsteht gar kein Bild.', 'Das gilt genau im Brennpunkt.', 'detail']], 'So funktioniert die Lupe: g < f → die Strahlen laufen hinter der Linse auseinander, das Auge sieht ein aufrechtes, vergrößertes, virtuelles Bild.');

  return {
    mathe: { id: 'mathe', title: 'Mathe-Werkzeuge', sub: 'Potenzen, Prozent, Logarithmen, Wahrscheinlichkeit', skills: ['mathe'], learn: [
      { k: 'text', title: 'Vier Werkzeuge, die überall auftauchen', body: 'Mathe ist im TMSnat kein abgeschlossenes Fach: Du brauchst sie in **Physik**, **Chemie**, **Genetik**, **Quanti** und **Arithmetik**. Wer hier sicher ist, gewinnt in fünf Bereichen gleichzeitig.\n\nWir holen vier Werkzeuge nach vorn:\n- Zehnerpotenzen\n- Prozente als Faktoren\n- Logarithmen\n- Wahrscheinlichkeiten über das Gegenereignis' },
      { k: 'steps', title: 'Zehnerpotenzen ohne Nachdenken', steps: [['Multiplizieren', 'Exponenten **addieren**: 10^3^ · 10^−5^ = 10^−2^'], ['Dividieren', 'Exponenten **subtrahieren**: 10^3^ : 10^−5^ = 10^8^. Achtung bei doppeltem Minus!'], ['Potenzieren', 'Exponenten **multiplizieren**: (10^3^)^2^ = 10^6^'], ['Zahl davor', 'Getrennt rechnen: 6 · 10^4^ : (2 · 10^−1^) = 3 · 10^5^']] },
      { k: 'check', q: 'Was ergibt 8 · 10^−3^ : (4 · 10^−6^)?', opts: ['2 · 10^3^', '2 · 10^−9^', '2 · 10^−3^', '32 · 10^3^'], a: 0, ex: '8 : 4 = 2. Exponenten: −3 − (−6) = +3. Also 2 · 10^3^.' },
      { k: 'text', title: 'Prozente sind Faktoren', body: '**+20 %** heißt „mal 1,2“. **−20 %** heißt „mal 0,8“.\n\nHintereinander ausgeführte Änderungen werden **multipliziert**, nie addiert:\n+20 % und dann −20 % ergibt 1,2 · 0,8 = 0,96 – also **4 % weniger** als am Anfang.\n\nDer Grund: Der zweite Prozentsatz bezieht sich auf einen anderen Grundwert.' },
      { k: 'widget', title: 'Probier es aus', body: 'Stell beide Änderungen ein und beobachte, warum Addieren schiefgeht.', w: 'percent' },
      { k: 'text', title: 'Logarithmus = die Frage nach dem Exponenten', body: 'log(1.000) fragt: „10 hoch **wie viel** ist 1.000?“ → 3.\n\n- log(a · b) = log a + log b\n- log(a : b) = log a − log b\n- log(a^n^) = n · log a\n\nDu brauchst ihn für den **pH-Wert** und für **Dezibel**.' },
      { k: 'example', title: '„Mindestens einmal“ – der Trick', q: 'Ein Impfstoff schützt jede Person mit 90 % Wahrscheinlichkeit. Drei Personen werden geimpft. Wie wahrscheinlich ist mindestens eine Person **nicht** geschützt?', steps: ['„Mindestens eine“ direkt zu berechnen ist mühsam. Nimm das **Gegenereignis**: alle drei sind geschützt.', '0,9 · 0,9 · 0,9 = 0,729', '1 − 0,729 = 0,271'], result: '27,1 %' },
      { k: 'check', q: 'Eine Münze wird viermal geworfen. Wie wahrscheinlich ist mindestens einmal Kopf?', opts: ['15/16', '1/16', '4/2 = 2', '1/2'], a: 0, ex: 'Gegenereignis „viermal Zahl“: (1/2)^4^ = 1/16. Also 1 − 1/16 = 15/16.' },
    ] },
    mechanik: { id: 'mechanik', title: 'Größen & Mechanik', sub: 'Einheiten, Kraft, Energie, Druck', skills: ['mechanik'], learn: [
      { k: 'text', title: 'Einheiten sind dein Geländer', body: 'Jede Formel lässt sich über ihre Einheiten überprüfen. Merke dir die Kette:\n\n- **Kraft** N = kg · m/s²\n- **Energie** J = N · m\n- **Leistung** W = J/s\n- **Druck** Pa = N/m²\n\nWenn am Ende die falsche Einheit steht, war der Ansatz falsch – auch wenn die Zahl schön aussieht.' },
      { k: 'steps', title: 'Umrechnen ohne Richtungsfehler', steps: [['Präfix als Zehnerpotenz', 'k = 10^3^ · M = 10^6^ · m = 10^−3^ · µ = 10^−6^ · n = 10^−9^'], ['Einsetzen statt schieben', '250 µm = 250 · 10^−6^ m = 0,25 mm'], ['Flächen und Volumina', 'Faktor potenzieren! 1 m = 100 cm, aber 1 m² = 10.000 cm² und 1 m³ = 1.000.000 cm³'], ['Plausibilität', 'Größere Einheit → kleinere Zahl. Immer.']] },
      { k: 'check', q: 'Wie viele mm² sind 3 cm²?', opts: ['300 mm²', '30 mm²', '3.000 mm²', '0,03 mm²'], a: 0, ex: '1 cm = 10 mm, also 1 cm² = 100 mm². 3 cm² = 300 mm².' },
      { k: 'text', title: 'Energie wandert, sie verschwindet nicht', body: 'Lageenergie: E = m · g · h\nBewegungsenergie: E = ½ · m · v²\nArbeit: W = F · s\nLeistung: P = W : t\n\nBeim freien Fall wird Lage- zu Bewegungsenergie. Gleichsetzen und die Masse kürzt sich weg: **v = √(2 · g · h)**.' },
      { k: 'widget', title: 'Linear oder quadratisch?', body: 'Verdopple Masse und Geschwindigkeit getrennt. Welche Größe treibt die Energie stärker?', w: 'ekin' },
      { k: 'example', title: 'Hebel im Körper', q: 'Der Bizeps greift 5 cm vor dem Ellenbogen an, die Last (40 N) hängt 35 cm davor. Welche Muskelkraft ist nötig?', steps: ['Hebelgesetz: Kraft · Kraftarm = Last · Lastarm', 'F · 5 cm = 40 N · 35 cm', 'F = 40 · 7'], result: '280 N – das Siebenfache der Last' },
      { k: 'widget', title: 'Dein Unterarm als Hebel', body: 'Verändere Last und Abstände. Warum muss der Muskel so viel stärker ziehen, als die Last wiegt?', w: 'lever' },
      { k: 'check', q: 'Zwei Kinder sitzen auf einer Wippe im Gleichgewicht. Kind A (20 kg) sitzt 3 m von der Mitte. Wo sitzt Kind B (30 kg)?', opts: ['2 m', '4,5 m', '3 m', '1,5 m'], a: 0, ex: '20 · 3 = 60 = 30 · s → s = 2 m. Wer schwerer ist, sitzt näher an der Mitte.' },
    ] },
    elektro: { id: 'elektro', title: 'Wärme & Elektrizität', sub: 'Gasgesetze, Stromkreise, Ohm', skills: ['elektro'], learn: [
      { k: 'text', title: 'Strom als Wasserkreislauf', body: '- **Spannung U** ist der Druckunterschied (Volt)\n- **Stromstärke I** ist die Wassermenge pro Zeit (Ampere)\n- **Widerstand R** ist die Engstelle (Ohm)\n\n**U = R · I** und **P = U · I**' },
      { k: 'widget', title: 'Ohmsches Gesetz zum Anfassen', body: 'Verändere Spannung und Widerstand. Achte darauf, wie stark die Leistung reagiert.', w: 'ohm' },
      { k: 'steps', title: 'Schaltungen vereinfachen', steps: [['Reihe', 'Ein Weg: gleicher Strom, Spannungen addieren sich. R = R~1~ + R~2~'], ['Parallel', 'Mehrere Wege: gleiche Spannung, Ströme addieren sich. R = (R~1~ · R~2~) : (R~1~ + R~2~)'], ['Von innen nach außen', 'Erst die Parallelgruppe zu einem Ersatzwiderstand zusammenfassen, dann in Reihe addieren.'], ['Kontrolle', 'Parallel ist immer **kleiner** als der kleinste Einzelwiderstand.']] },
      { k: 'widget', title: 'Reihe oder parallel?', body: 'Dreh eine Lampe heraus und vergleiche beide Schaltungen.', w: 'circuit' },
      { k: 'check', q: 'Drei gleiche Widerstände von je 30 Ω sind parallel geschaltet. Gesamtwiderstand?', opts: ['10 Ω', '90 Ω', '30 Ω', '15 Ω'], a: 0, ex: 'n gleiche Widerstände parallel: R/n = 30/3 = 10 Ω.' },
      { k: 'text', title: 'Gase: immer in Kelvin', body: '**p · V = n · R · T**\n\n- T konstant: p · V = konstant (doppeltes Volumen → halber Druck)\n- V konstant: p proportional zu T\n- p konstant: V proportional zu T\n\n**T in Kelvin = °C + 273.** Von 27 °C auf 327 °C verdoppelt sich die absolute Temperatur (300 K → 600 K) – nicht etwa das Zwölffache.' },
      { k: 'check', q: 'Ein Gas wird bei konstantem Druck von 300 K auf 450 K erwärmt. Das Volumen …', opts: ['steigt auf das 1,5-Fache', 'verdoppelt sich', 'bleibt gleich', 'sinkt auf 2/3'], a: 0, ex: 'V ist proportional zu T: 450/300 = 1,5.' },
    ] },
    wellen: { id: 'wellen', title: 'Wellen & Optik', sub: 'Linsen, Schall, Brechung', skills: ['wellen'], learn: [
      { k: 'text', title: 'Eine Formel für alle Wellen', body: '**c = λ · f** – Geschwindigkeit = Wellenlänge · Frequenz.\n\nBeim Wechsel des Mediums bleibt die **Frequenz** gleich. Geschwindigkeit und Wellenlänge ändern sich gemeinsam.' },
      { k: 'widget', title: 'Frequenz gegen Wellenlänge', body: 'Erhöhe die Frequenz und beobachte den Abstand der Wellenberge.', w: 'wave' },
      { k: 'steps', title: 'Brechung merken', steps: [['Ins dichtere Medium', 'Licht wird langsamer und **zum Lot hin** gebrochen (Luft → Wasser).'], ['Ins dünnere Medium', 'Licht wird schneller und **vom Lot weg** gebrochen.'], ['Totalreflexion', 'Nur vom dichteren ins dünnere Medium, ab dem Grenzwinkel. Prinzip des Endoskops.']] },
      { k: 'widget', title: 'Sammellinse', body: 'Schiebe den Gegenstand. Was passiert, wenn er die Brennweite unterschreitet?', w: 'lens' },
      { k: 'example', title: 'Linsengleichung rechnen', q: 'Gegenstandsweite g = 30 cm, Brennweite f = 10 cm. Wo liegt das Bild?', steps: ['1/b = 1/f − 1/g = 1/10 − 1/30', 'Auf einen Nenner: 3/30 − 1/30 = 2/30', 'Kehrwert nicht vergessen: b = 30/2'], result: 'b = 15 cm' },
      { k: 'text', title: 'Dezibel: Multiplizieren wird Addieren', body: 'Die Skala ist logarithmisch:\n- **+10 dB** = 10-fache Intensität\n- **+20 dB** = 100-fache Intensität\n- **+20 dB** = 10-facher Schall**druck**\n- etwa **+3 dB** = doppelte Intensität' },
      { k: 'check', q: 'Zwei gleich laute Geräte erzeugen je 60 dB. Wie laut sind sie zusammen ungefähr?', opts: ['63 dB', '120 dB', '60 dB', '70 dB'], a: 0, ex: 'Die Intensität verdoppelt sich, das sind etwa +3 dB. 120 dB wären eine Million Mal so intensiv wie 60 dB – so laut wie ein startendes Flugzeug.' },
    ] },
  };
}
