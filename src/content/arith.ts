import { author, numeric } from '../core/author';
import { fmt } from '../lib/format';
import type { AreaContent } from '../core/types';

const x = author('arith');
type W = [number, string, any?];
const none = undefined as unknown as string;
const ONE: Record<string, string> = { Stunden: 'Stunde', Tage: 'Tag', Minuten: 'Minute', Jahre: 'Jahr', Tabletten: 'Tablette', Personen: 'Person' };
const n0 = (u: string) => (n: number) => { const s = fmt(n, 1); return `${s}${u ? ' ' + (s === '1' ? ONE[u] ?? u : u) : ''}`; };

/* ── Raten, Zeit, Vorrat ── */
x.skill('rate');
x.gen('beutel', 1, r => {
  const rate = r.pick([40, 50, 60, 80]), run = r.pick([20, 30, 40]), p = r.pick([4, 5, 6]);
  const res = rate * run / 2;
  return { q: `Zwei gleich große Infusionsbeutel laufen nacheinander mit je ${rate} ml pro Minute ein. Der Beutelwechsel dauert ${p} Minuten, in denen nichts fließt. Nach insgesamt ${run + p} Minuten sind beide leer. Wie viel fasst ein Beutel?`,
    ...numeric(r, res, [[rate * (run + p) / 2, 'Die Pause wurde mitgerechnet.', 'uebersehen'], [rate * run, 'Das ist der Inhalt beider Beutel.', 'teilschritt'], [rate * (run + p), 'Pause und Aufteilung auf zwei Beutel fehlen.', 'teilschritt'], [rate * (run - p) / 2, none, 'richtung']] as W[], n0('ml')),
    ex: `Fließzeit: ${run + p} − ${p} = ${run} min. ${run} · ${rate} = ${fmt(run * rate)} ml für zwei Beutel → ${fmt(res)} ml pro Beutel.` };
});
x.gen('vorrat', 1, r => {
  const st = r.pick([240, 360, 480, 600]), p = r.pick([4, 6, 8]), d = r.pick([2, 3, 5]);
  const res = st / (p * d);
  return { q: `Auf einer Station gibt es ${st} Schutzmasken. ${p} Pflegekräfte verbrauchen je ${d} Masken pro Tag. Für wie viele Tage reicht der Vorrat?`,
    ...numeric(r, res, [[st / p, 'Der Verbrauch pro Kraft fehlt.', 'uebersehen'], [st / d, 'Die Zahl der Kräfte fehlt.', 'uebersehen'], [st / (p + d), 'Kräfte und Masken werden multipliziert, nicht addiert.', 'formel'], [st / (p * d) * 2, none]] as W[], n0('Tage')),
    ex: `Tagesverbrauch: ${p} · ${d} = ${p * d}. ${st} : ${p * d} = ${fmt(res, 1)} Tage.` };
});
x.gen('raten', 2, r => {
  const m = r.pick([12, 24, 36]), rt = r.pick([40, 50, 75, 80]), a = r.pick([200, 300, 500]), rab = r.pick([100, 150, 200]);
  const full = a + m * rt, bar = full - rab;
  return { q: `Ein Mikroskop kann mit ${a} € Anzahlung und ${m} Monatsraten zu je ${rt} € bezahlt werden. Bei Barzahlung kostet es ${rab} € weniger. Wie hoch ist der Barpreis?`,
    ...numeric(r, bar, [[full, 'Der Barzahlungsvorteil fehlt.', 'teilschritt'], [m * rt - rab, 'Die Anzahlung fehlt.', 'uebersehen'], [full + rab, 'Barzahlung ist günstiger, nicht teurer.', 'richtung'], [m * rt, none, 'teilschritt']] as W[], n0('€')),
    ex: `Raten: ${m} · ${rt} = ${fmt(m * rt)} €. Plus Anzahlung: ${fmt(full)} €. Minus ${rab} € = ${fmt(bar)} €.` };
});
x.gen('fahrt', 2, r => {
  const [v1, v2, t] = r.pick([[60, 90, 2], [80, 120, 1], [50, 70, 3], [90, 110, 2], [60, 100, 1.5]] as const);
  const res = (v1 + v2) * t;
  return { q: `Zwei Rettungswagen starten gleichzeitig in zwei Städten und fahren mit ${v1} km/h und ${v2} km/h aufeinander zu. Nach ${t === 1 ? 'einer Stunde' : `${fmt(t)} Stunden`} treffen sie sich. Wie weit sind die Städte voneinander entfernt?`,
    ...numeric(r, res, [[(v2 - v1) * t, 'Sie fahren **aufeinander zu** – die Geschwindigkeiten addieren sich.', 'richtung'], [(v1 + v2) / 2 * t, 'Die mittlere Geschwindigkeit ist hier nicht gefragt.', 'formel'], [v2 * t, 'Das ist nur die Strecke des schnelleren Wagens.', 'teilschritt'], [v1 * t, none, 'teilschritt']] as W[], n0('km')),
    ex: `Pro Stunde nähern sie sich um ${v1} + ${v2} = ${v1 + v2} km. In ${fmt(t)} h: ${fmt(res)} km.` };
});
x.gen('schnitt', 3, r => {
  const [a, b, m] = r.pick([[60, 40, 48], [30, 60, 40], [120, 60, 80], [90, 45, 60], [20, 30, 24], [12, 6, 8]] as const);
  return { q: `Eine Person fährt eine Strecke mit ${a} km/h hin und dieselbe Strecke mit ${b} km/h zurück. Wie hoch ist die Durchschnittsgeschwindigkeit für die gesamte Fahrt?`,
    ...numeric(r, m, [[(a + b) / 2, 'Das arithmetische Mittel stimmt nicht: Für den langsamen Teil braucht man länger.', 'formel'], [Math.abs(a - b), none, 'formel'], [a, none], [Math.sqrt(a * b), none, 'formel'], [b, none]] as W[], n0('km/h')),
    ex: `Nimm eine passende Strecke, z. B. ${fmt(a * b / 10)} km. Hin: ${fmt(b / 10)} h, zurück: ${fmt(a / 10)} h. Gesamt: ${fmt(a * b / 5)} km : ${fmt((a + b) / 10)} h = ${m} km/h.` };
});
x.gen('einhol', 3, r => {
  const [v1, v2, vor] = r.pick([[4, 6, 1], [5, 20, .75], [60, 80, .5], [15, 20, 1], [12, 18, .5]] as const);
  const t = v1 * vor / (v2 - v1) * 60;
  return { q: `Person A startet mit ${v1} km/h. ${fmt(vor * 60)} Minuten später folgt Person B auf derselben Strecke mit ${v2} km/h. Wie viele Minuten nach dem Start von B wird A eingeholt?`,
    ...numeric(r, t, [[v1 * vor / v2 * 60, 'A läuft weiter – entscheidend ist die **Differenz** der Geschwindigkeiten.', 'uebersehen'], [v1 * vor / (v1 + v2) * 60, 'Sie bewegen sich in dieselbe Richtung.', 'richtung'], [t + vor * 60, 'Das ist die Zeit seit dem Start von A.', 'detail'], [vor * 60, none]] as W[], n0('min')),
    ex: `Vorsprung: ${v1} · ${fmt(vor)} h = ${fmt(v1 * vor)} km. B holt pro Stunde ${v2 - v1} km auf. ${fmt(v1 * vor)} : ${v2 - v1} = ${fmt(t / 60, 3)} h = ${fmt(t, 1)} min.` };
});

/* ── Anteile und Brüche ── */
x.skill('anteil');
x.gen('rest', 1, r => {
  const [G, a, b, c, d] = r.pick([[60, 1, 3, 1, 4], [120, 2, 5, 1, 3], [80, 1, 4, 2, 5], [90, 1, 3, 2, 3], [200, 1, 5, 3, 8], [150, 2, 5, 1, 2]] as const);
  const r1 = G - G * a / b, res = r1 - r1 * c / d;
  return { q: `Von ${G} Betten einer Klinik sind ${a}/${b} mit Kindern belegt. Von den **übrigen** Betten sind ${c}/${d} mit Erwachsenen belegt. Wie viele Betten sind frei?`,
    ...numeric(r, res, [[G - G * a / b - G * c / d, 'Der zweite Bruch bezieht sich auf den **Rest**, nicht auf alle Betten.', 'prozentbasis'], [r1 * c / d, 'Das sind die mit Erwachsenen belegten Betten.', 'umkehr'], [r1, 'Der zweite Schritt fehlt noch.', 'teilschritt'], [G * a / b, none, 'teilschritt']] as W[], n => fmt(n, 0)),
    ex: `Kinder: ${G} · ${a}/${b} = ${fmt(G * a / b)}. Rest: ${fmt(r1)}. Davon ${c}/${d}: ${fmt(r1 * c / d)}. Frei: ${fmt(r1)} − ${fmt(r1 * c / d)} = ${fmt(res)}.` };
});
x.gen('ganzes', 2, r => {
  const [a, b, G] = r.pick([[1, 3, 72], [1, 4, 96], [2, 5, 60], [1, 6, 84], [3, 8, 120]] as const);
  const [c, d] = r.pick([[1, 6], [1, 4], [1, 3]] as const);
  const rest = G - G * a / b - G * c / d;
  if (!Number.isInteger(G * c / d) || rest <= 0) return x.list.find(t => t.id === 'arith/ganzes')!.make(r, 2);
  const gcd = (u: number, v: number): number => (v ? gcd(v, u % v) : u), z = b * d - a * d - c * b, g = gcd(z, b * d), anteil = `${z / g}/${b * d / g}`;
  return { q: `In einer Abteilung liegen ${a}/${b} der Personen auf Station 1 und ${c}/${d} auf Station 2. Die übrigen ${fmt(rest)} liegen auf Station 3. Wie viele Personen sind es insgesamt?`,
    ...numeric(r, G, [[rest / (a / b + c / d), 'Die Zahl gehört zum **Rest**, nicht zu den genannten Brüchen.', 'prozentbasis'], [rest * (1 + a / b + c / d), 'Von einem Anteil auf das Ganze kommt man durch Teilen.', 'prozentbasis'], [G - rest, 'Station 3 fehlt.', 'teilschritt'], [rest * 2, none]] as W[], n => fmt(n, 0)),
    ex: `Anteil von Station 3: 1 − ${a}/${b} − ${c}/${d} = ${anteil}. Ganzes: ${fmt(rest)} : ${anteil} = ${G}.` };
});
x.gen('verlust', 2, r => {
  const [G, p, q] = r.pick([[400, 25, 20], [500, 20, 10], [800, 50, 25], [1000, 10, 20], [600, 50, 10], [200, 25, 10]] as const);
  const res = G * (1 - p / 100) * (1 - q / 100);
  return { q: `Von ${fmt(G)} Personen, die sich für eine Studie bewerben, werden ${p} % ausgeschlossen. Von den Zugelassenen brechen ${q} % vorzeitig ab. Wie viele beenden die Studie?`,
    ...numeric(r, res, [[G * (1 - (p + q) / 100), 'Die Prozentsätze haben verschiedene Grundwerte und dürfen nicht addiert werden.', 'prozentbasis'], [G * (1 - p / 100), 'Die Abbrüche fehlen noch.', 'teilschritt'], [G * (1 - p / 100) * q / 100, 'Das ist die Zahl der Abbrüche.', 'umkehr'], [G * p / 100, none, 'umkehr']] as W[], n => fmt(n, 0)),
    ex: `Zugelassen: ${fmt(G)} · ${fmt(1 - p / 100)} = ${fmt(G * (1 - p / 100))}. Davon beenden ${100 - q} %: ${fmt(res)}.` };
});
x.gen('trocken', 3, r => {
  const [m, w1, w2] = r.pick([[100, 99, 98], [10, 90, 80], [20, 95, 90], [50, 80, 75], [12, 75, 70], [40, 90, 60]] as const);
  const dry = m * (100 - w1) / 100, res = dry / ((100 - w2) / 100);
  return { q: `${m} kg frische Heilpflanzen bestehen zu ${w1} % aus Wasser. Nach dem Trocknen beträgt der Wasseranteil noch ${w2} %. Wie schwer sind die Pflanzen jetzt?`,
    ...numeric(r, res, [[m * (1 - (w1 - w2) / 100), 'Der Wasseranteil bezieht sich auf die **neue** Gesamtmasse.', 'prozentbasis'], [dry, 'Das ist nur die Trockenmasse.', 'teilschritt'], [m * w2 / 100, none, 'prozentbasis'], [m * w2 / w1, none, 'linear']] as W[], n0('kg')),
    ex: `Die Trockenmasse bleibt gleich: ${100 - w1} % von ${m} kg = ${fmt(dry, 2)} kg. Danach macht sie ${100 - w2} % aus: ${fmt(dry, 2)} : ${fmt((100 - w2) / 100)} = ${fmt(res, 1)} kg.` };
});
x.gen('zurueck', 1, r => {
  const [N, p] = r.pick([[120, 20], [150, 25], [90, 50], [240, 20], [330, 10], [130, 30]] as const);
  const res = N / (1 + p / 100);
  return { q: `Nach einer Erhöhung um ${p} % werden täglich ${N} Personen behandelt. Wie viele waren es vorher?`,
    ...numeric(r, res, [[N * (1 - p / 100), 'Die ' + p + ' % beziehen sich auf den **alten** Wert.', 'prozentbasis'], [N - p, 'Prozent sind keine Personen.', 'prozentbasis'], [N * (1 + p / 100), 'Falsche Richtung.', 'richtung'], [N * p / 100, none, 'teilschritt']] as W[], n => fmt(n, 0)),
    ex: `${N} entsprechen ${100 + p} %. ${N} : ${fmt(1 + p / 100)} = ${fmt(res)}. Probe: ${fmt(res)} + ${p} % = ${N} ✓` };
});

/* ── Gemeinsame Arbeit ── */
x.skill('arbeit');
x.gen('zusammen', 2, r => {
  const [a, b, t] = r.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [20, 30, 12], [5, 20, 4], [12, 6, 4]] as const);
  return { q: `Eine Pflegekraft benötigt für das Richten der Medikamente ${a} Stunden, eine andere ${b} Stunden. Wie lange brauchen sie gemeinsam, wenn sie sich nicht behindern?`,
    ...numeric(r, t, [[(a + b) / 2, 'Der Mittelwert ist zu hoch: Zusammen geht es schneller als bei der schnelleren Person allein.', 'formel'], [a + b, 'Zeiten zu addieren hieße, nacheinander zu arbeiten.', 'richtung'], [Math.abs(a - b), none, 'formel'], [Math.min(a, b), none]] as W[], n0('Stunden')),
    ex: `Anteile pro Stunde addieren: 1/${a} + 1/${b} = ${a + b}/${a * b} = 1/${t}. Also ${t} Stunden. Schnellformel: (${a} · ${b}) : (${a} + ${b}).` };
});
x.gen('mannstunden', 1, r => {
  const [a, t, b] = r.pick([[6, 8, 4], [3, 10, 5], [4, 9, 6], [8, 3, 6], [5, 12, 4]] as const);
  const res = a * t / b;
  return { q: `${a} Personen bereiten in ${t} Stunden alle Proben eines Labors vor. Wie lange brauchen ${b} Personen bei gleichem Tempo?`,
    ...numeric(r, res, [[t * b / a, 'Mehr Personen brauchen **weniger** Zeit.', 'kehrwert'], [t, none], [t + (a - b), 'Die Differenz der Personen ist keine Zeit.', 'linear'], [a * t, 'Das sind die gesamten Arbeitsstunden.', 'teilschritt']] as W[], n0('Stunden')),
    ex: `Arbeitsmenge: ${a} · ${t} = ${a * t} Personenstunden. Geteilt durch ${b}: ${fmt(res, 1)} Stunden.` };
});
x.gen('dazu', 3, r => {
  const [a, T, t1, b] = r.pick([[2, 12, 4, 2], [3, 10, 4, 3], [4, 9, 3, 2], [2, 15, 6, 1], [5, 8, 2, 1]] as const);
  const rest = a * T - a * t1, res = t1 + rest / (a + b);
  return { q: `${a} Personen würden für eine Inventur ${T} Stunden brauchen. Nach ${t1} Stunden ${b === 1 ? 'kommt eine Person' : `kommen ${b} Personen`} hinzu. Wie viele Stunden dauert die Inventur insgesamt?`,
    ...numeric(r, res, [[rest / (a + b), `Das ist nur die Zeit ab dem Hinzukommen – die ersten ${t1} Stunden fehlen.`, 'teilschritt'], [a * T / (a + b), 'So wären alle von Anfang an dabei gewesen.', 'uebersehen'], [a * T / (a + b) + t1, 'Von der Arbeit ist nach den ersten Stunden schon ein Teil erledigt.', 'uebersehen'], [T - b, none, 'linear']] as W[], n0('Stunden')),
    ex: `Gesamtarbeit: ${a} · ${T} = ${a * T}. Erledigt: ${a} · ${t1} = ${a * t1}. Rest: ${rest}, verteilt auf ${a + b} Personen: ${fmt(rest / (a + b), 1)} h. Insgesamt ${t1} + ${fmt(rest / (a + b), 1)} = ${fmt(res, 1)} h.` };
});
x.gen('zulauf', 2, r => {
  const [f, l, t] = r.pick([[20, 30, 60], [10, 15, 30], [6, 12, 12], [12, 20, 30], [15, 60, 20], [4, 12, 6]] as const);
  return { q: `Eine Zuleitung füllt ein Becken in ${f} Minuten. Ein offener Abfluss leert das volle Becken in ${l} Minuten. Das Becken ist leer, beide sind geöffnet. Nach wie vielen Minuten ist es voll?`,
    ...numeric(r, t, [[f * l / (f + l), 'Der Abfluss arbeitet **gegen** den Zulauf – subtrahieren statt addieren.', 'richtung'], [l - f, 'Zeiten dürfen nicht direkt subtrahiert werden, nur Raten.', 'formel'], [f + l, none, 'formel'], [f, 'Der Abfluss wurde ignoriert.', 'uebersehen']] as W[], n0('min')),
    ex: `Pro Minute: 1/${f} − 1/${l} = ${l - f}/${f * l} = 1/${t} Becken. Also ${t} Minuten.` };
});
x.gen('maschinen', 1, r => {
  const n = r.pick([4, 5, 6, 8]), m = r.pick([20, 50, 100]);
  return { q: `${n} Analysegeräte untersuchen in ${n} Minuten ${n} Proben. Wie lange brauchen ${m} Geräte für ${m} Proben?`,
    ...numeric(r, n, [[m, 'Der Sog der Symmetrie: ' + n + '-' + n + '-' + n + ' heißt nicht ' + m + '-' + m + '-' + m + '.', 'linear'], [1, none], [m / n, none, 'linear'], [m * n, none, 'formel']] as W[], n0('min')),
    ex: `Ein Gerät braucht für **eine** Probe ${n} Minuten. ${m} Geräte schaffen in ${n} Minuten also ${m} Proben.` };
});

/* ── Verhältnisse und Mischungen ── */
x.skill('verh');
x.gen('teile', 1, r => {
  const [a, b] = r.pick([[2, 3], [1, 4], [3, 5], [1, 5], [3, 7], [2, 7]] as const), k = r.pick([20, 30, 50, 60]);
  const G = (a + b) * k;
  return { q: `Konzentrat und Wasser werden im Verhältnis ${a} : ${b} gemischt. Wie viel Konzentrat ist in ${G} ml der Mischung?`,
    ...numeric(r, a * k, [[G * a / b, `${a} : ${b} bedeutet ${a} ${a > 1 ? 'Teile' : 'Teil'} von insgesamt ${a + b}, nicht von ${b}.`, 'prozentbasis'], [b * k, 'Das ist die Wassermenge.', 'umkehr'], [G / (a + b), 'Das ist nur **ein** Teil.', 'teilschritt'], [G / b, none, 'prozentbasis']] as W[], n0('ml')),
    ex: `Insgesamt ${a + b} Teile. ${G} : ${a + b} = ${k} ml pro Teil. ${a > 1 ? `${a} Teile` : '1 Teil'} = ${a * k} ml.` };
});
x.gen('nachfuell', 2, r => {
  const [V, p, q] = r.pick([[200, 10, 5], [100, 30, 20], [300, 20, 15], [400, 25, 20], [500, 12, 10], [60, 50, 30]] as const);
  const res = V * p / q - V;
  return { q: `${V} ml einer ${p}-prozentigen Lösung sollen mit Wasser auf ${q} % verdünnt werden. Wie viel Wasser wird zugegeben?`,
    ...numeric(r, res, [[V * p / q, 'Das ist das **Endvolumen**, nicht die Wassermenge.', 'teilschritt'], [V * (p - q) / 100, none, 'formel'], [V * q / p, none, 'kehrwert'], [V * (p - q) / p, none, 'prozentbasis']] as W[], n0('ml')),
    ex: `Gelöster Stoff: ${V} · ${fmt(p / 100)} = ${fmt(V * p / 100)}. Endvolumen: ${fmt(V * p / 100)} : ${fmt(q / 100)} = ${fmt(V * p / q)} ml. Zugabe: ${fmt(res)} ml Wasser.` };
});
x.gen('alter', 2, r => {
  const [k, a] = r.pick([[3, 10], [3, 12], [3, 14], [4, 8], [4, 9], [4, 10], [5, 6], [5, 7], [5, 8], [6, 5], [6, 6]] as const);
  const later = r.pick([10, 5, 15]);
  const res = (k * a + later) + (a + later);
  return { q: `Eine Ärztin ist ${k}-mal so alt wie ihr Kind. Zusammen sind sie ${(k + 1) * a} Jahre alt. Wie alt sind sie **zusammen** in ${later} Jahren?`,
    ...numeric(r, res, [[(k + 1) * a + later, 'Beide werden älter – die Jahre zählen doppelt.', 'uebersehen'], [k * a + later, 'Das ist nur das Alter der Ärztin.', 'teilschritt'], [(k + 1) * a * 2, none, 'formel'], [(k + 1) * (a + later), none, 'linear']] as W[], n0('Jahre')),
    ex: `Beide altern um ${later} Jahre: ${(k + 1) * a} + 2 · ${later} = ${res}. Das Verhältnis der Alter wird für die Lösung gar nicht gebraucht.` };
});
x.gen('drei', 3, r => {
  const [a, b, c] = r.pick([[1, 2, 3], [2, 3, 5], [1, 3, 5], [3, 4, 5]] as const), k = r.pick([12, 15, 20, 25]);
  const diff = (c - a) * k;
  return { q: `Ein Etat wird auf die Bereiche A, B und C im Verhältnis ${a} : ${b} : ${c} verteilt. C erhält ${fmt(diff)}.000 € mehr als A. Wie viel erhält B?`,
    ...numeric(r, b * k, [[k, 'Das ist nur ein Teil.', 'teilschritt'], [(a + b + c) * k, 'Das ist der gesamte Etat.', 'umkehr'], [c * k, 'Das ist der Anteil von C.', 'umkehr'], [diff * b / (a + b + c), 'Die Differenz ist nicht der ganze Etat.', 'prozentbasis']] as W[], n => `${fmt(n * 1000, 0)} €`),
    ex: `C − A = ${c - a} Teile = ${fmt(diff)}.000 € → 1 Teil = ${k}.000 €. B hat ${b} Teile: ${fmt(b * k * 1000)} €.` };
});
x.gen('mix2', 2, r => {
  const [v1, p1, v2, p2] = r.pick([[200, 10, 300, 20], [100, 40, 300, 20], [150, 30, 50, 10], [400, 5, 100, 30], [250, 20, 250, 60]] as const);
  const res = (v1 * p1 + v2 * p2) / (v1 + v2);
  return { q: `${v1} ml einer ${p1}-prozentigen und ${v2} ml einer ${p2}-prozentigen Lösung werden gemischt. Welche Konzentration entsteht?`,
    ...numeric(r, res, [[(p1 + p2) / 2 === res ? p1 + p2 : (p1 + p2) / 2, 'Der einfache Mittelwert gilt nur bei gleichen Mengen.', 'formel'], [p1 + p2, 'Konzentrationen addieren sich nicht.', 'formel'], [(v1 * p2 + v2 * p1) / (v1 + v2), 'Mengen und Konzentrationen wurden über Kreuz zugeordnet.', 'umkehr'], [Math.abs(p1 - p2), none]] as W[], n => `${fmt(n, 1)} %`),
    ex: `Reiner Stoff: ${v1} · ${p1} % + ${v2} · ${p2} % = ${fmt(v1 * p1 / 100)} + ${fmt(v2 * p2 / 100)} = ${fmt((v1 * p1 + v2 * p2) / 100)}. Gesamtmenge: ${v1} + ${v2} = ${v1 + v2}. Anteil: ${fmt((v1 * p1 + v2 * p2) / 100)} : ${v1 + v2} = ${fmt(res, 1)} %.` };
});

/* ── Gleichungen ── */
x.skill('gleichung');
x.gen('zimmer', 2, r => {
  const z = r.int(10, 18), d = r.int(4, z - 3), e = z - d, B = 2 * d + 3 * e;
  return { q: `Eine Station hat ${z} Zimmer, teils mit 2, teils mit 3 Betten, insgesamt ${B} Betten. Wie viele **Dreibettzimmer** gibt es?`,
    ...numeric(r, e, [[d, 'Das ist die Zahl der Zweibettzimmer.', 'umkehr'], [B / 3, none, 'formel'], [z / 2, none], [e + 1, none], [e - 1, none]] as W[], n => fmt(n, 0)),
    ex: `Annahme: alle Zimmer hätten 2 Betten → ${2 * z}. Es fehlen ${B} − ${2 * z} = ${e} Betten, also ${e} Zimmer mit je einem Bett mehr.` };
});
x.gen('zahl', 1, r => {
  const a = r.pick([2, 3, 4, 5]), n = r.int(10, 30), b = r.int(4, Math.min(16, Math.floor(n * .8)));
  return { q: `An Tag 2 wurden ${a}-mal so viele Proben untersucht wie an Tag 1. ${b} davon waren fehlerhaft, brauchbar blieben ${a * n - b}. Wie viele Proben wurden an Tag 1 untersucht?`,
    ...numeric(r, n, [[(a * n - b) / a, 'Die fehlerhaften Proben müssen zuerst wieder addiert werden.', 'uebersehen'], [a * n, 'Das ist die Zahl an Tag 2.', 'teilschritt'], [(a * n - 2 * b) / a, 'Vorzeichenfehler beim Umkehren.', 'richtung'], [n + b, none]].filter(t => Number.isInteger(t[0])) as W[], v => fmt(v, 0)),
    ex: `Rückwärts rechnen: ${a * n - b} + ${b} = ${a * n} Proben an Tag 2. ${a * n} : ${a} = ${n}.` };
});
x.gen('differenz', 2, r => {
  const s = r.pick([80, 100, 120, 150, 90]), d = r.pick([10, 20, 30]);
  const res = (s - d) / 2;
  return { q: `Zwei Ampullen enthalten zusammen ${s} mg Wirkstoff. Die eine enthält ${d} mg mehr als die andere. Wie viel enthält die **kleinere**?`,
    ...numeric(r, res, [[s - d, 'Das wäre nur richtig, wenn die größere allein ' + d + ' mg enthielte.', 'teilschritt'], [s / 2 - d, 'Vom Mittelwert weicht jede Ampulle nur um die **halbe** Differenz ab.', 'formel'], [(s + d) / 2, 'Das ist die größere Ampulle.', 'umkehr'], [s / 2, none]] as W[], n0('mg')),
    ex: `x + (x + ${d}) = ${s} → 2x = ${s - d} → x = ${fmt(res)} mg. Probe: ${fmt(res)} + ${fmt(res + d)} = ${s} ✓` };
});
x.gen('ablauf', 3, r => {
  const A = r.pick([20, 30, 40, 24]);
  const k = r.pick([2, 3]), m = r.pick([5, 10]);
  const B = A * k, C = B - m, T = A + B + C;
  return { q: `Eine Untersuchung hat drei Abschnitte. B dauert ${k}-mal so lange wie A, C dauert ${m} Minuten kürzer als B. Insgesamt sind es ${T} Minuten. Wie lange dauert **C**?`,
    ...numeric(r, C, [[A, 'Das ist die Dauer von A.', 'teilschritt'], [B, 'Das ist die Dauer von B.', 'teilschritt'], [(T - m) / (2 * k + 1), 'Vorzeichenfehler beim Auflösen – und es wäre die Dauer von A.', 'richtung'], [T / 3, 'Die Abschnitte sind nicht gleich lang.', 'linear']] as W[], n0('min')),
    ex: `A = x, B = ${k}x, C = ${k}x − ${m}. Summe: ${2 * k + 1}x − ${m} = ${T} → x = ${A}. C = ${k} · ${A} − ${m} = ${C} min.` };
});
x.gen('eintritt', 2, r => {
  const e = r.pick([8, 10, 12]), k = r.pick([4, 5, 6]), a = r.int(20, 40), b = r.int(15, 45);
  const N = a + b, G = a * e + b * k;
  return { q: `Bei einer Impfaktion zahlen Erwachsene ${e} € und Kinder ${k} €. ${N} Personen zahlen zusammen ${G} €. Wie viele **Kinder** waren dabei?`,
    ...numeric(r, b, [[a, 'Das ist die Zahl der Erwachsenen.', 'umkehr'], [G / (e + k), none, 'formel'], [N / 2, none], [b + e - k, none], [b - 5, none]] as W[], n => fmt(n, 0)),
    ex: `Zahlten alle ${e} €, wären es ${N * e} €. Es fehlen ${N * e - G} €. Pro Kind sind es ${e - k} € weniger: ${N * e - G} : ${e - k} = ${b} Kinder.` };
});

/* ── Zählen ── */
x.skill('zaehlen');
x.gen('reihe', 1, r => {
  const n = r.pick([4, 5]); const f = n === 4 ? 24 : 120;
  return { q: `${n} Operationen sollen an einem Tag nacheinander stattfinden. Wie viele verschiedene Reihenfolgen sind möglich?`,
    ...numeric(r, f, [[n * n, none, 'formel'], [n * (n + 1) / 2, 'Hier wurde addiert statt multipliziert.', 'formel'], [n ** (n - 1), none, 'formel'], [2 ** n, none, 'formel'], [f / 2, none]] as W[], v => fmt(v, 0), [.5, 2, .75, 1.5, 3]),
    ex: `Für die erste Position ${n} Möglichkeiten, dann ${n - 1} …: ${Array.from({ length: n }, (_, i) => n - i).join(' · ')} = ${f}.` };
});
x.gen('haende', 1, r => {
  const n = r.pick([6, 7, 8, 10, 12]), f = n * (n - 1) / 2;
  return { q: `Bei einer Visite begrüßen sich ${n} Personen, jede gibt jeder anderen genau einmal die Hand. Wie oft werden Hände geschüttelt?`,
    ...numeric(r, f, [[n * (n - 1), 'Jeder Händedruck wurde doppelt gezählt.', 'formel'], [n * n, none, 'formel'], [n * (n + 1) / 2, 'Niemand gibt sich selbst die Hand.', 'detail'], [n - 1, none, 'teilschritt']] as W[], v => fmt(v, 0)),
    ex: `Jede der ${n} Personen begrüßt ${n - 1} andere: ${n * (n - 1)}. Jeder Händedruck wird dabei doppelt gezählt: ${n * (n - 1)} : 2 = ${f}.` };
});
x.gen('ungunst', 3, r => {
  const [a, b, c] = r.pick([[8, 6, 4], [10, 7, 3], [5, 9, 6], [12, 8, 5]] as const);
  const cols = [['blaue', a], ['gelbe', b], ['rote', c]] as const, t = r.pick(cols);
  const res = a + b + c - t[1] + 2;
  return { q: `In einer dunklen Schublade liegen ${a} blaue, ${b} gelbe und ${c} rote Verschlusskappen. Wie viele muss man mindestens herausnehmen, um **sicher zwei ${t[0]}** zu haben?`,
    ...numeric(r, res, [[4, 'Damit hat man sicher zwei **gleiche**, aber nicht sicher zwei ' + t[0] + '.', 'detail'], [res - 1, 'Damit ist nur eine sicher.', 'detail'], [a + b + c, none, 'zuviel'], [t[1] + 2, 'Ungünstigster Fall: Zuerst kommen alle **anderen**.', 'umkehr'], [2, 'Das wäre der günstigste Fall.', 'umkehr']] as W[], v => fmt(v, 0)),
    ex: `Ungünstigster Fall: Zuerst alle ${a + b + c - t[1]} anderen, dann die zwei gesuchten: ${a + b + c - t[1]} + 2 = ${res}.` };
});
x.gen('ziehen', 2, r => {
  const [m, w] = r.pick([[4, 2], [3, 3], [5, 3], [4, 6], [6, 4]] as const), n = m + w;
  const res = m * (m - 1) / (n * (n - 1));
  const g = (a: number, b: number): number => b ? g(b, a % b) : a;
  const f = (a: number, b: number) => { const d = g(a, b); return `${a / d}/${b / d}`; };
  const right = f(m * (m - 1), n * (n - 1));
  const w0: [string, string, any][] = [[f(m * m, n * n), 'Ohne Zurücklegen: Nach der ersten Person ändern sich die Zahlen.', 'uebersehen'], [f(m, n), 'Das gilt nur für die erste Person.', 'teilschritt'], [f(w * (w - 1) || 1, n * (n - 1)), 'Das ist die andere Gruppe.', 'umkehr'], [f(2, n), none, 'formel'], [f(m, n * 2), none, 'formel'], [f(1, m), none, 'formel'], [f(m - 1, n), none, 'formel'], [f(w, n - 1), none, 'formel'], [f(m - 1, n * 3), none, 'formel']];
  const uniq = w0.filter((x1, i, z) => x1[0] !== right && z.findIndex(y => y[0] === x1[0]) === i).slice(0, 4);
  const val = (t: string) => { const [a, b] = t.split('/').map(Number); return a / b; };
  return { q: `${n} Personen – ${m} Frauen und ${w} Männer – werden in zufälliger Reihenfolge untersucht. Wie wahrscheinlich sind die ersten beiden Personen **beide Frauen**?`, a: right, w: uniq, keep: [right, ...uniq.map(u => u[0])].sort((a, b) => val(a) - val(b)),
    ex: `Erste Person: ${m}/${n}. Zweite Person: ${m - 1}/${n - 1}. Produkt: ${m * (m - 1)}/${n * (n - 1)} = ${right} (≈ ${fmt(res * 100, 0)} %).` };
});
x.gen('komb2', 2, r => {
  const [a, b] = r.pick([[4, 5], [6, 3], [5, 6], [7, 4], [3, 8]] as const);
  const res = a * b;
  return { q: `Ein Team soll aus einer von ${a} Ärztinnen und einem von ${b} Pflegern bestehen. Wie viele verschiedene Teams sind möglich?`,
    ...numeric(r, res, [[a + b, 'Unabhängige Auswahlen werden multipliziert, nicht addiert.', 'formel'], [(a + b) * (a + b - 1) / 2, 'So könnten auch zwei Personen derselben Gruppe gewählt werden.', 'uebersehen'], [2 * a * b, 'Die Reihenfolge spielt keine Rolle.', 'formel'], [a * a, none]] as W[], v => fmt(v, 0)),
    ex: `Zu jeder der ${a} Ärztinnen passen ${b} Pfleger: ${a} · ${b} = ${res}.` };
});

const all = ['rate', 'anteil', 'arbeit', 'verh', 'gleichung', 'zaehlen'];
/* ── Schwer, aus Version 5: mehrere Schritte, jede falsche Antwort ein bestimmter Denkfehler ── */
x.skill('rate');
x.gen('treff', 3, r => {
  const [D, a, b, t] = r.pick([[120, 60, 90, 20], [80, 60, 90, 20], [120, 80, 120, 15], [100, 60, 120, 10], [130, 60, 120, 10], [90, 60, 80, 20], [90, 40, 80, 15]] as const), m = (D - a * t / 60) / (a + b) * 60, res = m + t;
  return { q: `Zwei Rettungswagen fahren aufeinander zu, ihre Wachen liegen ${D} km auseinander. Der erste fährt ${a} km/h. Der zweite startet ${t} Minuten später und fährt ${b} km/h. Wie viele Minuten nach der Abfahrt des **ersten** treffen sie sich?`,
    ...numeric(r, res, [[D / (a + b) * 60, 'Hier wären beide gleichzeitig losgefahren.', 'uebersehen'], [m, 'Das ist die Zeit ab der Abfahrt des **zweiten**.', 'teilschritt'], [D / (a + b) * 60 + t, 'Die Strecke, die der erste in seinem Vorsprung schafft, muss vorher abgezogen werden.', 'teilschritt'], [m * 2 + t, 'Beide fahren aufeinander zu: Die Geschwindigkeiten werden addiert, nicht gemittelt.', 'formel']] as W[], n0('Minuten')),
    ex: `In ${t} Minuten schafft der erste ${fmt(a * t / 60)} km. Es bleiben ${fmt(D - a * t / 60)} km. Zusammen kommen sie sich mit ${a + b} km/h näher: ${fmt(D - a * t / 60)} : ${a + b} · 60 = ${fmt(m)} Minuten. Mit dem Vorsprung sind das ${fmt(res)} Minuten.` };
});
x.skill('anteil');
x.gen('zuwachs', 3, r => {
  const [n, p, q] = r.pick([[12, 40, 50], [12, 25, 40], [10, 60, 70], [14, 30, 50], [15, 20, 40], [9, 40, 55], [8, 50, 60]] as const), res = n * (100 - q) / (q - p);
  return { q: `In einer Lerngruppe sind ${p} % Frauen. Nachdem ${n} weitere Frauen dazugekommen sind, sind es ${q} %. Wie viele Personen waren vorher in der Gruppe?`,
    ...numeric(r, res, [[n / (q - p) * 100, 'Die Gruppe selbst wächst mit. Der neue Anteil bezieht sich auf die **neue** Gesamtzahl.', 'prozentbasis'], [res + n, 'So viele Personen sind es **danach**.', 'teilschritt'], [res * p / 100, 'Das sind nur die Frauen, die vorher da waren.', 'teilschritt'], [n * 100 / q, `Die ${n} neuen Frauen allein sind nicht ${q} % der Gruppe.`, 'begriff']] as W[], n0('Personen'), undefined, { min: 1 }),
    ex: `Vorher x Personen, davon ${fmt(p / 100)} · x Frauen. Nachher: ${fmt(p / 100)} · x + ${n} = ${fmt(q / 100)} · (x + ${n}). Also ${fmt((q - p) / 100)} · x = ${fmt(n * (100 - q) / 100, 2)} und x = ${fmt(res)}.` };
});
x.skill('arbeit');
x.gen('wechsel', 3, r => {
  const [a, b, t] = r.pick([[6, 12, 2], [10, 15, 3], [8, 24, 3], [6, 9, 2], [10, 15, 4], [12, 6, 3], [4, 12, 2]] as const), rest = 1 - t * (1 / a + 1 / b), res = rest * b;
  return { q: `Laborgerät A arbeitet einen Stapel Proben allein in ${a} Stunden ab, Gerät B in ${b} Stunden. Beide starten gemeinsam. Nach ${t} Stunden fällt A aus. Wie viele Stunden braucht B **danach** noch für den Rest?`,
    ...numeric(r, res, [[b - t, `So hätte A in den ${t} Stunden nichts geschafft.`, 'uebersehen'], [rest * a, 'So lange bräuchte Gerät A für den Rest. A ist aber ausgefallen.', 'umkehr'], [res + t, 'Das ist die gesamte Dauer ab dem Start.', 'teilschritt'], [a * b / (a + b) - t, 'So wäre es, wenn A weiterlaufen würde.', 'detail']] as W[], n0('Stunden')),
    ex: `In einer Stunde schaffen beide zusammen 1/${a} + 1/${b} des Stapels, in ${t} Stunden ${fmt((1 - rest) * 100, 1)} %. Es bleiben ${fmt(rest * 100, 1)} %. B braucht dafür ${fmt(rest * 100, 1)} % von ${b} Stunden = ${fmt(res, 1)} Stunden.` };
});
x.skill('zaehlen');
x.gen('gemischt', 3, r => {
  const [f, m] = r.pick([[5, 4], [4, 3], [6, 4], [5, 5], [6, 3], [5, 3]] as const), c3 = (n: number) => n * (n - 1) * (n - 2) / 6, n = f + m, res = c3(n) - c3(f) - c3(m);
  return { q: `Aus ${f} Ärztinnen und ${m} Ärzten wird ein Team aus drei Personen gebildet. Es sollen mindestens eine Ärztin und mindestens ein Arzt dabei sein. Wie viele verschiedene Teams sind möglich?`,
    ...numeric(r, res, [[c3(n), 'Darin stecken auch Teams nur aus Ärztinnen oder nur aus Ärzten.', 'uebersehen'], [c3(n) - c3(m), 'Auch die Teams nur aus **Ärztinnen** müssen weg.', 'teilschritt'], [f * m * (n - 2), 'So wird jedes Team zweimal gezählt: Die dritte Person könnte auch zuerst gewählt worden sein.', 'formel'], [res * 6, 'In einem Team spielt die Reihenfolge keine Rolle.', 'begriff']] as W[], v => `${fmt(v)}`),
    ex: `Alle Teams: ${n} · ${n - 1} · ${n - 2} : 6 = ${c3(n)}. Nur Ärztinnen: ${c3(f)}. Nur Ärzte: ${c3(m)}. Bleiben ${c3(n)} − ${c3(f)} − ${c3(m)} = ${res}.` };
});

export const arith: AreaContent = {
  templates: x.list,
  skills: { rate: 'Raten, Zeit & Vorrat', anteil: 'Anteile & Brüche', arbeit: 'Gemeinsame Arbeit', verh: 'Verhältnisse & Mischungen', gleichung: 'Gleichungen aufstellen', zaehlen: 'Zählen & Kombinatorik' },
  lessons: [
    { id: 'rate', title: 'Raten & Vorräte', sub: 'Pro Minute, pro Tag, pro Person', skills: ['rate'], learn: [
      { k: 'text', title: '94 Sekunden pro Aufgabe', body: 'Arithmetisches Problemlösen steht **ganz am Ende** des Testtags: 16 Aufgaben in 25 Minuten. Die Rechnungen sind leicht, die Texte nicht.\n\nDein Vorgehen: **Frage zuerst** lesen, dann Zahlen sammeln, dann rechnen. Oft stehen Zahlen im Text, die du gar nicht brauchst.' },
      { k: 'steps', title: 'Drei Fragen an jeden Text', steps: [['Was ist gesucht?', 'Welche Größe, welche Einheit, für wen?'], ['Was bleibt gleich?', 'Gesamtmenge? Tempo? Summe?'], ['Was stört?', 'Pause, Rabatt, Vorsprung – die Falle steckt oft im Nebensatz.']] },
      { k: 'example', title: 'Die Pause im Nebensatz', q: 'Eine Pumpe fördert 30 ml/min. Nach 10 Minuten steht sie 5 Minuten still, dann läuft sie weiter. Wie viel hat sie nach 25 Minuten gefördert?', steps: ['Laufzeit: 25 − 5 = 20 min', '20 · 30'], result: '600 ml (nicht 750)' },
      { k: 'check', q: '5 Personen verbrauchen in 4 Tagen 60 Liter. Wie viel verbraucht eine Person pro Tag?', opts: ['3 Liter', '12 Liter', '15 Liter', '48 Liter'], a: 0, ex: '60 : (5 · 4) = 60 : 20 = 3.' },
      { k: 'check', q: 'Hin mit 20 km/h, zurück mit 60 km/h. Durchschnitt?', opts: ['30 km/h', '40 km/h', '45 km/h', '35 km/h'], a: 0, ex: 'Strecke 60 km: hin 3 h, zurück 1 h. 120 km : 4 h = 30 km/h. Der langsame Teil dauert länger und zählt mehr.' } ] },
    { id: 'anteil', title: 'Anteile & Brüche', sub: 'Vom Rest, vom Ganzen, vom Alten', skills: ['anteil'], learn: [
      { k: 'text', title: '„Von den übrigen …“', body: 'Dieses Wort entscheidet. Nach dem ersten Schritt gibt es einen **neuen Grundwert**.\n\n60 Betten, 1/3 belegt, von den **übrigen** 1/4 reserviert:\n60 → 40 übrig → 10 reserviert → **30 frei**' },
      { k: 'widget', title: 'Balkenmodell', body: 'Teile den Balken in zwei Schritten. So siehst du, worauf sich der zweite Bruch bezieht.', w: 'bar' },
      { k: 'text', title: 'Rückwärts zum Ganzen', body: '„Nach +25 % sind es 150“ heißt: 150 sind **125 %**.\n\nAlso 150 : 1,25 = 120. **Nicht** 150 − 25 % = 112,5.\n\nImmer fragen: Ist die Zahl vor oder nach der Änderung?' },
      { k: 'check', q: 'Nach 20 % Rabatt kostet ein Stethoskop 80 €. Ursprünglicher Preis?', opts: ['100 €', '96 €', '104 €', '64 €'], a: 0, ex: '80 € sind 80 %. 80 : 0,8 = 100 €.' },
      { k: 'check', q: 'Welche Größe bleibt gleich, wenn Obst trocknet?', opts: ['Die Trockenmasse', 'Der Wasseranteil', 'Die Gesamtmasse', 'Der Anteil der Trockenmasse'], a: 0, ex: 'Nur Wasser geht verloren. Rechne deshalb immer mit der Trockenmasse.' } ] },
    { id: 'arbeit', title: 'Gemeinsam arbeiten', sub: 'Teams, Pumpen, Zu- und Abfluss', skills: ['arbeit'], learn: [
      { k: 'text', title: 'Zeiten nie addieren – Raten schon', body: 'A braucht 3 h, B braucht 6 h. Zusammen?\n\nPro Stunde schafft A 1/3, B 1/6. Zusammen 1/3 + 1/6 = **1/2 pro Stunde** → 2 Stunden.\n\nSchnellformel für zwei: **(a · b) : (a + b)** – dieselbe wie bei parallelen Widerständen.' },
      { k: 'text', title: 'Personenstunden', body: 'Arbeiten alle gleich schnell, rechne in **Personenstunden**:\n\n6 Personen · 8 h = 48 Personenstunden.\nMit 4 Personen: 48 : 4 = 12 h.\n\nKommt jemand dazu: erst abziehen, was schon erledigt ist.' },
      { k: 'example', title: 'Jemand kommt dazu', q: '3 Personen bräuchten 8 h. Nach 4 h kommt eine vierte hinzu. Gesamtdauer?', steps: ['Gesamt: 3 · 8 = 24', 'Erledigt nach 4 h: 12, Rest: 12', '12 : 4 Personen = 3 h', '4 h + 3 h'], result: '7 Stunden' },
      { k: 'check', q: 'A füllt ein Becken in 4 h, B in 4 h. Zusammen brauchen sie …', opts: ['2 h', '4 h', '8 h', '1 h'], a: 0, ex: 'Doppelte Rate, halbe Zeit. Das Ergebnis muss immer kleiner sein als die schnellste Einzelzeit.' } ] },
    { id: 'verh', title: 'Verhältnisse & Mischungen', sub: 'Teile zählen, Bilanzen ziehen', skills: ['verh'], learn: [
      { k: 'text', title: 'Teile zählen', body: '**2 : 3** heißt: 2 Teile und 3 Teile, zusammen **5** Teile.\n\nGesamtmenge durch 5 teilen → Größe eines Teils → multiplizieren.\n\nAchtung: „1 : 4 gemischt“ ist 1/5 der Mischung. „Auf 1 : 4 verdünnt“ meint in Laboren oft 1 Teil im Gesamtvolumen von 4 – der Text sagt dir, was gilt.' },
      { k: 'check', q: 'Eine Salbe enthält Wirkstoff und Grundlage im Verhältnis 1 : 9. Wie viel Prozent Wirkstoff?', opts: ['10 %', '11,1 %', '9 %', '90 %'], a: 0, ex: '1 von 10 Teilen = 10 %.' },
      { k: 'example', title: 'Verdünnen mit Wasser', q: '300 ml einer 12-%-Lösung sollen 9-prozentig werden.', steps: ['Gelöst: 300 · 0,12 = 36', 'Endvolumen: 36 : 0,09 = 400 ml', 'Zugabe: 400 − 300'], result: '100 ml Wasser' },
      { k: 'check', q: 'Gleiche Mengen 10-%- und 30-%-Lösung werden gemischt, dann wird mit Wasser auf das doppelte Volumen aufgefüllt. Ergebnis?', opts: ['10 %', '20 %', '40 %', '5 %'], a: 0, ex: 'Gleiche Mengen: Mittelwert 20 %. Doppeltes Volumen: 10 %.' } ] },
    { id: 'gleichung', title: 'Gleichungen aufstellen', sub: 'Vom Text zur Rechnung', skills: ['gleichung'], learn: [
      { k: 'text', title: 'Text in Mathe übersetzen', body: '- „doppelt so viel wie A“ → 2 · A\n- „5 mehr als A“ → A + 5\n- „5 weniger als A“ → A − 5\n- „zusammen“ → Summe\n- „je“ → multiplizieren\n\nWähle x für das, worauf sich alles bezieht – meist die **kleinste** Größe.' },
      { k: 'example', title: 'Die Annahme-Methode', q: '12 Zimmer mit 2 oder 3 Betten, 31 Betten. Wie viele Dreibettzimmer?', steps: ['Annahme: alle haben 2 Betten → 24', 'Es fehlen 31 − 24 = 7 Betten', 'Jedes Dreibettzimmer liefert eines mehr'], result: '7 Dreibettzimmer' },
      { k: 'check', q: 'A und B wiegen zusammen 110 g. A wiegt 100 g mehr als B. Wie schwer ist B?', opts: ['5 g', '10 g', '55 g', '15 g'], a: 0, ex: 'B + (B + 100) = 110 → 2B = 10 → B = 5. Der Reflex „10“ wäre falsch: 10 und 110 ergäben 120.' },
      { k: 'text', title: 'Die Probe kostet 5 Sekunden', body: 'Setz das Ergebnis in den **Text** ein, nicht in deine Gleichung. So findest du auch Übersetzungsfehler.\n\nNoch schneller: **Antworten einsetzen.** Beginne mit der mittleren – dann weißt du, ob es mehr oder weniger sein muss.' },
      { k: 'check', q: '3-mal so viele Ärztinnen wie Ärzte, zusammen 48. Wie viele Ärztinnen?', opts: ['36', '12', '16', '32'], a: 0, ex: 'x + 3x = 48 → x = 12 Ärzte, 36 Ärztinnen. Gefragt war nach den Ärztinnen!' } ] },
    { id: 'zaehlen', title: 'Zählen & Kombinatorik', sub: 'Reihenfolgen, Gruppen, ungünstigster Fall', skills: ['zaehlen'], learn: [
      { k: 'text', title: 'Zwei Fragen, vier Fälle', body: '1. Spielt die **Reihenfolge** eine Rolle?\n2. Darf etwas **mehrfach** vorkommen?\n\n- Alle anordnen: n! (4 Personen → 4 · 3 · 2 · 1 = 24)\n- Paare ohne Reihenfolge: n · (n − 1) : 2\n- Aus jeder Gruppe eins: multiplizieren' },
      { k: 'check', q: 'Wie viele dreistellige Codes gibt es aus den Ziffern 1, 2, 3, 4, wenn keine Ziffer doppelt vorkommen darf?', opts: ['24', '64', '12', '4'], a: 0, ex: '4 · 3 · 2 = 24. Mit Wiederholung wären es 4³ = 64.' },
      { k: 'text', title: 'Der ungünstigste Fall', body: '„Wie viele muss man **mindestens** ziehen, um **sicher** …?“\n\nStell dir vor, du hast maximales Pech: Zuerst kommen alle falschen. Dann noch so viele, wie du brauchst.' },
      { k: 'check', q: '10 schwarze und 10 weiße Handschuhe (alle gleich geformt) im Dunkeln. Wie viele ziehen, um sicher zwei gleichfarbige zu haben?', opts: ['3', '11', '2', '12'], a: 0, ex: 'Schlimmstenfalls sind die ersten beiden verschieden. Der dritte passt immer.' } ] },
    { id: 'experte', title: 'Endspurt-Modus', sub: 'Alles gemischt unter Zeitdruck', skills: all, practice: [2, 2, 2, 3, 3, 3, 3], test: [1, 2, 2, 2, 3, 3, 3, 3], pass: .6, pace: .9, learn: [
      { k: 'text', title: 'Müde, aber methodisch', body: 'Dieser Teil kommt nach fast sechs Stunden im Testraum. Verlass dich nicht auf Geistesblitze, sondern auf Routine:\n\n- nach **6 min** 4 Aufgaben\n- nach **12 min** 8 Aufgaben\n- nach **18 min** 12 Aufgaben\n- die letzten Minuten für Markiertes' },
      { k: 'steps', title: 'Wenn du festhängst', steps: [['Antworten einsetzen', 'Starte mit dem mittleren Wert.'], ['Unmögliches streichen', 'Zu groß? Zu klein? Falsche Einheit?'], ['Raten und markieren', 'Nach 90 Sekunden weiterziehen.']] },
      { k: 'check', q: 'Zusammen brauchen zwei Personen 4 h. Welche Einzelzeiten sind **unmöglich**?', opts: ['3 h und 12 h', '6 h und 12 h', '8 h und 8 h', '5 h und 20 h'], a: 0, ex: 'Zusammen muss es schneller gehen als bei der schnelleren Person allein. 3 h < 4 h – unmöglich.' } ] },
  ],
  boss: { id: 'boss', title: 'Abschlusstest Arithmetik', sub: '16 Aufgaben in 25 Minuten – wie im Original', skills: all, test: [1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3], pass: .7 },
};
