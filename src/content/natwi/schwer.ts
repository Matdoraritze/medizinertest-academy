import { author, numeric } from '../../core/author';
import type { Trap } from '../../core/types';
import { fmt } from '../../lib/format';

type A = ReturnType<typeof author>;
type W = [number, string, Trap?];

/** Schwere Aufgaben aus Version 5: mehrere Schritte, und jede falsche Antwort ist ein bestimmter Denkfehler. */
export function natwiSchwer(x: A) {
  /* ───────────── PHYSIK ───────────── */
  x.skill('bewegung');
  x.gen('bw-hoch', 3, r => {
    const v = r.pick([10, 20, 30, 40, 60]), H = v * v / 20, res = H * .75;
    return { q: `Ein Ball wird mit ${v} m/s senkrecht nach oben geworfen (g = 10 m/s², ohne Luftwiderstand). In welcher Höhe ist er nur noch halb so schnell wie beim Abwurf?`,
      ...numeric(r, res, [[H / 2, 'Halbe Geschwindigkeit heißt nicht halbe Höhe: Die Bewegungsenergie hängt vom **Quadrat** der Geschwindigkeit ab.', 'linear'], [H / 4, 'Ein Viertel ist der Teil der Energie, der noch als Bewegung da ist. In Höhe umgewandelt sind drei Viertel.', 'umkehr'], [H, 'Das ist der höchste Punkt. Dort ist die Geschwindigkeit null.', 'teilschritt'], [H * 1.5, 'Hier fehlt der Faktor ½ in ½ · m · v².', 'formel']] as W[], n => `${fmt(n, 2)} m`),
      ex: `Bei halber Geschwindigkeit ist noch (½)² = ¼ der Bewegungsenergie da, ¾ stecken in der Höhe. Höchster Punkt: v² : (2 · g) = ${fmt(v * v)} : 20 = ${fmt(H)} m. Davon ¾ sind ${fmt(res, 2)} m.` };
  });
  x.skill('mechanik');
  x.gen('p-schwimm', 3, r => {
    const [k, f] = r.pick([[.6, .8], [.9, 1.2], [.72, .9], [.6, .75], [.84, 1.2], [.54, .9]] as const), res = (1 - k / f) * 100;
    return { q: `Ein Körper mit der Dichte ${fmt(k, 2)} g/cm³ schwimmt in einer Flüssigkeit mit der Dichte ${fmt(f, 2)} g/cm³. Welcher Anteil seines Volumens ragt heraus?`,
      ...numeric(r, res, [[100 - res, 'Das ist der Teil **unter** der Oberfläche.', 'umkehr'], [(1 - k) * 100, 'So wäre es in Wasser mit 1 g/cm³.', 'detail'], [(f - k) * 100, 'Der Unterschied der Dichten muss noch auf die Dichte der Flüssigkeit bezogen werden.', 'teilschritt'], [(f - k) / k * 100, 'Bezogen wurde auf den Körper statt auf die Flüssigkeit.', 'prozentbasis']] as W[], n => `${fmt(n, 0)} %`, undefined, { max: 99 }),
      ex: `Beim Schwimmen wiegt die verdrängte Flüssigkeit so viel wie der Körper. Eingetaucht ist deshalb der Anteil ${fmt(k, 2)} : ${fmt(f, 2)} = ${fmt(100 - res, 0)} %. Heraus ragen ${fmt(res, 0)} %.` };
  });
  x.skill('elektro');
  x.gen('e-netz', 3, r => {
    const [U, s, b, a, p] = r.pick([[12, 2, 6, 3, 2], [18, 3, 12, 4, 3], [24, 6, 15, 10, 6], [36, 6, 30, 20, 12], [28, 3, 20, 5, 4], [20, 6, 12, 6, 4]] as const), I = U / (s + p), res = I * p / a;
    return { q: `Zwei Widerstände von ${a} Ω und ${b} Ω sind parallel geschaltet, dahinter liegt ein dritter von ${s} Ω in Reihe. Die Schaltung hängt an ${U} V. Welcher Strom fließt durch den Widerstand mit ${a} Ω?`, fig: { k: 'draw', name: 'circuit', p: { a, b, s } },
      ...numeric(r, res, [[I, 'Das ist der gesamte Strom vor der Verzweigung.', 'teilschritt'], [I * p / b, `Das ist der Strom durch ${b} Ω. Durch den kleineren Widerstand fließt mehr.`, 'umkehr'], [U / a, `An ${a} Ω liegt nicht die volle Spannung, ein Teil fällt am dritten Widerstand ab.`, 'uebersehen'], [I / 2, 'Der Strom teilt sich nur dann gleich auf, wenn beide Widerstände gleich groß sind.', 'linear'], [U / (a + b + s), 'So wäre es, wenn alle drei in Reihe lägen.', 'formel']] as W[], n => `${fmt(n, 2)} A`),
      ex: `Parallel: ${a} · ${b} : (${a} + ${b}) = ${p} Ω. Gesamt: ${p} + ${s} = ${p + s} Ω, also I = ${U} V : ${p + s} Ω = ${fmt(I, 2)} A. An der Parallelschaltung liegen ${fmt(I, 2)} A · ${p} Ω = ${fmt(I * p, 2)} V. Durch ${a} Ω fließen ${fmt(I * p, 2)} V : ${a} Ω = ${fmt(res, 2)} A.` };
  });
  x.skill('wellen');
  x.gen('w-doppel', 3, r => {
    const [a, b] = r.pick([[25, 50], [20, 25], [10, 20], [12.5, 25], [20, 100], [10, 50]] as const), D = 100 / a - 100 / b, res = 100 / D;
    return { q: `Eine Sammellinse (Brennweite ${fmt(a)} cm) und eine Zerstreuungslinse (Brennweite −${b} cm) stehen dicht hintereinander. Welche Brennweite haben sie zusammen?`,
      ...numeric(r, res, [[100 / (100 / a + 100 / b), 'Die Zerstreuungslinse schwächt ab. Ihre Brechkraft zählt negativ.', 'umkehr'], [b - a, 'Brennweiten lassen sich nicht verrechnen, nur Brechkräfte.', 'formel'], [(a + b) / 2, 'Ein Mittelwert der Brennweiten hat hier keine Bedeutung.', 'begriff'], [D, 'Das ist die gesamte **Brechkraft** in Dioptrien, nicht die Brennweite.', 'teilschritt']] as W[], n => `${fmt(n, 1)} cm`),
      ex: `Brechkraft = 1 : Brennweite in Metern. ${fmt(100 / a, 1)} dpt − ${fmt(100 / b, 1)} dpt = ${fmt(D, 1)} dpt. Zusammen: 1 : ${fmt(D, 1)} = ${fmt(1 / D, 2)} m = ${fmt(res, 1)} cm.` };
  });

  /* ───────────── CHEMIE ───────────── */
  x.skill('atombau');
  x.mc('c-winkel', 3, 'Methan, Ammoniak und Wasser haben um das zentrale Atom je vier Elektronenpaare. Wie ordnen sich die Bindungswinkel?', 'H~2~O < NH~3~ < CH~4~', [['CH~4~ < NH~3~ < H~2~O', 'Freie Elektronenpaare drücken die Bindungen **zusammen**, sie spreizen sie nicht.', 'umkehr'], ['H~2~O = NH~3~ = CH~4~', 'Gleich ist nur die Zahl der Elektronenpaare. Freie Paare brauchen mehr Platz als bindende.', 'uebersehen'], ['NH~3~ < H~2~O < CH~4~', 'Wasser hat zwei freie Paare, Ammoniak nur eines. Im Wasser ist der Winkel also kleiner.', 'detail'], ['H~2~O < CH~4~ < NH~3~', 'Methan hat kein freies Paar und deshalb den vollen Tetraederwinkel.', 'begriff']], 'Methan: vier Bindungen, 109,5°. Ammoniak: ein freies Paar, etwa 107°. Wasser: zwei freie Paare, etwa 104,5°. Jedes freie Paar drückt die Bindungen etwas enger zusammen.');
  x.mc('c-schwefel', 3, 'Schwefelwasserstoff (H~2~S) siedet bei −60 °C, Wasser erst bei 100 °C. Dabei ist H~2~S das schwerere Molekül. Woran liegt das?', 'Zwischen Wassermolekülen wirken Wasserstoffbrücken.', [['Die O–H-Bindung im Molekül ist stärker als die S–H-Bindung.', 'Beim Sieden bricht keine Bindung **im** Molekül. Es lösen sich nur Moleküle voneinander.', 'begriff'], ['Wasser hat die stärkeren Van-der-Waals-Kräfte.', 'Sie wachsen mit der Zahl der Elektronen. Danach müsste H~2~S höher sieden.', 'richtung'], ['Leichte Moleküle bewegen sich langsamer und entkommen schwerer.', 'Bei gleicher Temperatur sind leichte Teilchen im Mittel **schneller**.', 'umkehr'], ['H~2~S ist eine Säure und zerfällt beim Erwärmen in Ionen.', 'H~2~S verdampft als ganzes Molekül. Mit dem Siedepunkt hat die Säurestärke nichts zu tun.', 'zuviel']], 'Sieden heißt: Moleküle lösen sich voneinander. Entscheidend sind also die Kräfte **zwischen** den Molekülen. Sauerstoff ist klein und stark elektronegativ, deshalb bilden O–H-Gruppen Wasserstoffbrücken. Schwefel kann das kaum.');
  x.skill('huelle');
  x.mc('h-reihe', 3, 'O^2−^, F^−^, Na^+^ und Mg^2+^ haben alle 10 Elektronen. Wie ordnen sich ihre Radien?', 'Mg^2+^ < Na^+^ < F^−^ < O^2−^', [['O^2−^ < F^−^ < Na^+^ < Mg^2+^', 'Mehr Protonen ziehen dieselben Elektronen **stärker** an. Das Teilchen wird kleiner, nicht größer.', 'umkehr'], ['Mg^2+^ = Na^+^ = F^−^ = O^2−^', 'Gleich ist nur die Zahl der Elektronen, nicht die Ladung der Kerne.', 'uebersehen'], ['F^−^ < O^2−^ < Mg^2+^ < Na^+^', 'So ordnen sich die neutralen Atome. Als Ionen haben Na und Mg eine ganze Schale verloren.', 'detail'], ['Na^+^ < Mg^2+^ < O^2−^ < F^−^', 'Es zählt nicht die Zahl der Ladungen, sondern die Zahl der Protonen: Mg hat 12, Na nur 11.', 'begriff']], 'Alle vier haben dieselbe Hülle. Es entscheidet die Kernladung: Mg 12, Na 11, F 9, O 8 Protonen. Je mehr Protonen, desto enger wird die Hülle gezogen.');
  x.skill('reaktion');
  x.gen('r-limit', 3, r => {
    const b = r.pick([6, 9, 12, 15, 18]), a = b / 3 + r.pick([2, 3, 4]), res = 2 * b / 3;
    return { q: `Stickstoff und Wasserstoff reagieren vollständig zu Ammoniak: N~2~ + 3 H~2~ → 2 NH~3~. Vorhanden sind ${a} mol N~2~ und ${b} mol H~2~. Wie viel Ammoniak entsteht höchstens?`,
      ...numeric(r, res, [[2 * a, `Dafür wären ${3 * a} mol H~2~ nötig. Der Wasserstoff geht vorher aus.`, 'uebersehen'], [b, 'Aus 3 mol H~2~ werden nur 2 mol NH~3~, nicht 3.', 'formel'], [b / 3, 'So viel N~2~ wird verbraucht. Daraus entsteht die doppelte Menge NH~3~.', 'teilschritt'], [a + b, 'Stoffmengen bleiben bei Reaktionen nicht erhalten, nur die Masse.', 'begriff']] as W[], n => `${fmt(n, 1)} mol`),
      ex: `Für ${a} mol N~2~ bräuchte man ${3 * a} mol H~2~, da sind aber nur ${b}. Wasserstoff begrenzt also. ${b} mol H~2~ : 3 · 2 = ${fmt(res)} mol NH~3~. Vom Stickstoff bleiben ${fmt(a - b / 3)} mol übrig.` };
  });
  x.skill('phasen');
  x.gen('ph-gefrier', 3, r => {
    const [name, i, j] = r.pick([['NaCl', 2, 'zwei'], ['CaCl~2~', 3, 'drei'], ['Na~2~SO~4~', 3, 'drei'], ['MgCl~2~', 3, 'drei']] as const), [n, m] = r.pick([[.4, .8], [.5, 2], [.3, .6], [1, 2.5]] as const), b = n / m, K = 1.86, T = (q: number) => `${q < 0 ? '−' : '+'}${fmt(Math.abs(q), 2)} °C`, res = T(-K * i * b), other = i === 2 ? 3 : 2;
    return { q: `Pro Mol gelöster Teilchen in 1 kg Wasser sinkt der Gefrierpunkt um 1,86 °C. ${fmt(n, 1)} mol ${name} werden in ${fmt(m, 1)} kg Wasser gelöst und zerfallen vollständig in Ionen. Bei welcher Temperatur gefriert die Lösung?`, a: res,
      w: [[T(-K * b), `Es zählen Teilchen, nicht Formeleinheiten: ${name} zerfällt in ${j} Ionen.`, 'uebersehen'], [T(K * i * b), 'Gelöste Teilchen **senken** den Gefrierpunkt. Er liegt unter null.', 'umkehr'], [T(-K * i * n), `Gerechnet wurde so, als wäre es 1 kg Wasser. Es sind ${fmt(m, 1)} kg.`, 'teilschritt'], [T(-K * other * b), `Falsche Zahl von Ionen: ${name} zerfällt in ${j}.`, 'detail']],
      ex: `${name} zerfällt in ${j} Ionen: ${fmt(n, 1)} mol · ${i} = ${fmt(n * i, 1)} mol Teilchen. Auf 1 kg Wasser: ${fmt(n * i, 1)} : ${fmt(m, 1)} = ${fmt(i * b, 2)} mol. Absenkung: ${fmt(i * b, 2)} · 1,86 °C = ${fmt(K * i * b, 2)} °C.` };
  });
  x.skill('saeure');
  x.gen('s-titr', 3, r => {
    const pk = r.pick([3.8, 4.2, 4.8, 5.4]), V = r.pick([20, 40, 50]), c = r.pick([1, 2]), ml = V * c / 2, s = (n: number) => fmt(n, 1);
    return { q: `${V} ml einer schwachen Säure (${c === 1 ? '0,1' : '0,2'} mol/l, pK~S~ = ${s(pk)}) werden mit Natronlauge (0,1 mol/l) titriert. Welchen pH-Wert hat die Lösung, nachdem ${ml} ml Lauge zugegeben sind?`, a: s(pk),
      w: [['7,0', 'Neutral wäre die Lösung nur bei starker Säure und nur am Äquivalenzpunkt. Hier ist erst die halbe Säure umgesetzt.', 'begriff'], [s(pk / 2), 'Halb umgesetzt heißt nicht halber Wert.', 'linear'], [s(pk + 1), 'Dafür müsste zehnmal so viel Base wie Säure da sein. Hier ist es gleich viel.', 'formel'], [s((pk - Math.log10(c * .1)) / 2), 'Das ist der pH-Wert der reinen Säure, bevor Lauge dazukommt.', 'uebersehen']], keep: [s(pk), '7,0', s(pk / 2), s(pk + 1), s((pk - Math.log10(c * .1)) / 2)].sort((a, b) => parseFloat(a.replace(',', '.')) - parseFloat(b.replace(',', '.'))),
      ex: `Säure: ${V} ml · ${c === 1 ? '0,1' : '0,2'} mol/l = ${fmt(V * c / 10, 1)} mmol. Lauge: ${ml} ml · 0,1 mol/l = ${fmt(ml / 10, 1)} mmol. Es ist also genau die **Hälfte** umgesetzt, c(HA) = c(A^−^). Dann gilt pH = pK~S~ = ${s(pk)}.` };
  });
  x.skill('organik');
  x.mc('o-siede', 3, 'Vier Stoffe mit fast gleicher molarer Masse: Propan, Dimethylether (CH~3~–O–CH~3~), Ethanol und Ameisensäure. Welche Reihe ordnet sie nach **steigender** Siedetemperatur?', 'Propan, Dimethylether, Ethanol, Ameisensäure', [['Ameisensäure, Ethanol, Dimethylether, Propan', 'Je stärker die Kräfte zwischen den Molekülen, desto **höher** siedet der Stoff.', 'umkehr'], ['Propan, Ethanol, Dimethylether, Ameisensäure', 'Dimethylether hat kein H am Sauerstoff und bildet mit sich selbst keine Wasserstoffbrücken. Ethanol schon.', 'detail'], ['Dimethylether, Propan, Ethanol, Ameisensäure', 'Propan ist unpolar, Dimethylether ein Dipol. Der Dipol hält etwas fester.', 'uebersehen'], ['Propan, Dimethylether, Ameisensäure, Ethanol', 'Zwei Moleküle Ameisensäure halten sich mit **zwei** Wasserstoffbrücken gleichzeitig fest.', 'begriff']], 'Bei gleicher Masse entscheidet die stärkste Kraft: nur Van-der-Waals-Kräfte (Propan, −42 °C), Dipole (Dimethylether, −25 °C), Wasserstoffbrücken (Ethanol, 78 °C), doppelte Wasserstoffbrücken (Ameisensäure, 101 °C).');

  /* ───────────── BIOLOGIE ───────────── */
  x.skill('zelle');
  x.mc('z-harnstoff', 3, 'Rote Blutkörperchen kommen in eine Harnstofflösung. Sie enthält genauso viele gelöste Teilchen pro Liter wie das Zellinnere. Harnstoff kann die Zellmembran gut durchqueren. Was geschieht?', 'Harnstoff strömt ein, Wasser folgt, die Zellen platzen.', [['Nichts, weil innen und außen gleich viele Teilchen gelöst sind.', 'Das gälte nur, wenn der Stoff draußen bleiben müsste. Harnstoff dringt aber ein.', 'uebersehen'], ['Wasser strömt aus, die Zellen schrumpfen.', 'Dafür müsste außen dauerhaft mehr Gelöstes sein, das nicht hineinkommt.', 'richtung'], ['Harnstoff strömt ein und verdrängt Wasser, die Zellen schrumpfen.', 'Einströmende Teilchen ziehen Wasser **nach**, sie verdrängen es nicht.', 'umkehr'], ['Salze strömen aus, bis alles ausgeglichen ist, die Zellen bleiben gleich.', 'Für Salze ist die Membran kaum durchlässig.', 'detail']], 'Osmotisch wirksam ist nur, was die Membran nicht durchquert. Harnstoff verteilt sich auf beide Seiten. Innen kommen die eigenen Teilchen dazu, dort ist also mehr gelöst. Wasser strömt ein, bis die Zelle platzt.');
  x.gen('z-pg', 3, r => {
    const g = r.pick([6.4, 6, 5.2, 7.2]), [name, f] = r.pick([['direkt nach der ersten Reifeteilung (Meiose I)', 1], ['in der Metaphase der Mitose', 2], ['als fertige Keimzelle nach der zweiten Reifeteilung', .5]] as const), s = (k: number) => `${fmt(g * k, 1)} pg`;
    const why: Record<number, [number, string, Trap][]> = {
      1: [[.5, 'Halbiert ist die Zahl der Chromosomen. Jedes besteht aber noch aus **zwei** Chromatiden.', 'uebersehen'], [2, 'So viel ist es vor der Teilung, nach der Verdopplung.', 'teilschritt'], [.25, 'So wenig DNA hat keine Zelle des Menschen. Es wurde einmal zu oft geteilt.', 'linear'], [4, 'Die DNA verdoppelt sich vor der Meiose nur einmal.', 'detail']],
      2: [[1, 'Vor der Mitose hat sich die DNA verdoppelt. In der Metaphase ist noch nichts verteilt.', 'uebersehen'], [.5, 'So viel hat eine Keimzelle.', 'begriff'], [4, 'Aus einem Chromatid werden zwei, nicht vier.', 'detail'], [3, 'Verdoppelt heißt mal 2. Hier wurde die doppelte Menge noch einmal dazugezählt.', 'linear']],
      .5: [[1, 'So viel ist es nach der **ersten** Reifeteilung. Die zweite trennt noch die Chromatiden.', 'teilschritt'], [.25, 'Nach der Verdopplung wird zweimal geteilt: 2 → 1 → ½, nicht ¼.', 'uebersehen'], [2, 'So viel ist es vor der ersten Teilung.', 'richtung'], [4, 'Bei der Meiose wird die Menge kleiner, nicht größer.', 'umkehr']],
    }, w = why[f], ks = [f, ...w.map(q => q[0])].sort((a, b) => a - b); if (r.chance(.5)) ks.reverse();
    return { q: `Eine Körperzelle enthält in der G~1~-Phase ${fmt(g, 1)} pg DNA. Wie viel DNA enthält eine Zelle desselben Menschen ${name}?`, a: s(f), w: w.map(([k, t, c]) => [s(k), t, c]), keep: ks.map(s),
      ex: `Die S-Phase verdoppelt auf ${s(2)}. Die Mitose teilt das einmal, die Meiose zweimal: nach der ersten Reifeteilung ${s(1)}, nach der zweiten ${s(.5)}. Erst die zweite trennt die Chromatiden.` };
  });
  x.skill('stoff');
  x.gen('st-rq', 3, r => {
    const [name, f, C, H, O] = r.pick([['Palmitinsäure', 'C~16~H~32~O~2~', 16, 32, 2], ['Ethanol', 'C~2~H~6~O', 2, 6, 1], ['Myristinsäure', 'C~14~H~28~O~2~', 14, 28, 2], ['Buttersäure', 'C~4~H~8~O~2~', 4, 8, 2]] as const), o2 = C + H / 4 - O / 2;
    return { q: `Der respiratorische Quotient ist gebildetes CO~2~ geteilt durch verbrauchtes O~2~ (in mol). Wie groß ist er, wenn ${name} (${f}) vollständig zu CO~2~ und Wasser verbrannt wird?`,
      ...numeric(r, C / o2, [[o2 / C, 'Zähler und Nenner sind vertauscht: CO~2~ steht oben.', 'kehrwert'], [C / (C + H / 4), 'Der Sauerstoff, den das Molekül selbst mitbringt, muss nicht eingeatmet werden.', 'uebersehen'], [C / (C + H / 2 - O / 2), 'Vier H-Atome brauchen **ein** O~2~, nicht zwei.', 'formel'], [1, 'Den Wert 1 haben Kohlenhydrate wie Glucose.', 'detail']] as W[], n => fmt(n, 2)),
      ex: `${C} C brauchen ${C} O~2~, ${H} H brauchen ${fmt(H / 4, 1)} O~2~. Das Molekül bringt ${O === 1 ? 'ein halbes O~2~' : 'ein O~2~'} mit: ${C} + ${fmt(H / 4, 1)} − ${fmt(O / 2, 1)} = ${fmt(o2, 1)} O~2~. Quotient: ${C} : ${fmt(o2, 1)} ≈ ${fmt(C / o2, 2)}.` };
  });
  x.skill('nerven');
  x.gen('n-nernst', 3, r => {
    const c = r.pick([{ n: 'K^+^', z: 1, a: 4, i: 40 }, { n: 'Na^+^', z: 1, a: 150, i: 15 }, { n: 'Cl^−^', z: -1, a: 100, i: 10 }, { n: 'K^+^', z: 1, a: 15, i: 150 }, { n: 'Cl^−^', z: -1, a: 120, i: 12 }]), lg = Math.round(Math.log10(c.a / c.i)), E = 60 / c.z * lg, s = (v: number) => (v === 0 ? '0 mV' : `${v > 0 ? '+' : '−'}${fmt(Math.abs(v), 0)} mV`), neg = c.z < 0, sg = Math.sign(E);
    return { q: `Das Gleichgewichtspotenzial eines Ions ist E = (60 mV : z) · lg(c~außen~ : c~innen~), z ist die Ladung mit Vorzeichen. Für ${c.n} misst man außen ${c.a} mmol/l und innen ${c.i} mmol/l. Wie groß ist E?`, a: s(E),
      w: [[s(-E), neg ? 'Das Vorzeichen der Ladung fehlt: z ist hier −1.' : 'Außen steht oben im Bruch. Hier wurde umgekehrt geteilt.', neg ? 'uebersehen' : 'kehrwert'], [s(sg * 120), 'lg 10 ist 1, nicht 2.', 'formel'], [s(sg * 30), 'Halbiert wird nur bei zweifach geladenen Ionen.', 'detail'], ['0 mV', 'Null wäre es nur, wenn außen und innen gleich viel ist.', 'begriff']],
      ex: `c~außen~ : c~innen~ = ${c.a} : ${c.i} = ${lg > 0 ? '10' : '1/10'}, der Zehnerlogarithmus davon ist ${lg > 0 ? '1' : '−1'}. 60 mV : ${neg ? '(−1)' : '1'} · ${lg > 0 ? '1' : '(−1)'} = ${s(E)}.` };
  });
  x.skill('genetik');
  x.gen('g-koppel', 3, r => {
    const rec = r.pick([8, 12, 16, 18, 24]), N = r.pick([500, 1000]), k = r.int(1, 4), half = rec * N / 200, par = N / 2 - half, u = [par + k, par - k, half + r.pick([-1, 1]) * Math.min(k, 3)]; u.push(rec * N / 100 - u[2]);
    return { q: `Eine Fliege mit den Allelen AB auf dem einen und ab auf dem anderen Chromosom wird mit einer aabb-Fliege gekreuzt. Die ${fmt(N)} Nachkommen zeigen: ${u[0]}-mal AB, ${u[1]}-mal ab, ${u[2]}-mal Ab, ${u[3]}-mal aB. Wie hoch ist die Rekombinationsrate?`,
      ...numeric(r, rec, [[100 - rec, 'Das ist der Anteil der Nachkommen **ohne** Austausch.', 'umkehr'], [rec / 2, 'Es gibt zwei neue Kombinationen: Ab **und** aB.', 'uebersehen'], [rec / (100 - rec) * 100, 'Bezogen wird auf alle Nachkommen, nicht nur auf die ohne Austausch.', 'prozentbasis'], [50, '50 % wären es, wenn die Gene unabhängig voneinander vererbt würden.', 'begriff']] as W[], n => `${fmt(n, 0)} %`, undefined, { max: 99 }),
      ex: `Neu kombiniert sind Ab und aB: ${u[2]} + ${u[3]} = ${rec * N / 100}. Geteilt durch alle ${fmt(N)}: ${rec} %. Die Gene liegen also gekoppelt auf demselben Chromosom, etwa ${rec} Karteneinheiten voneinander entfernt.` };
  });
  x.skill('molgen');
  x.gen('mo-exon', 3, r => {
    const aa = r.pick([120, 150, 180, 210]), u = r.pick([60, 90, 45]), v = r.pick([120, 150, 90]), code = (aa + 1) * 3, E = code + u + v, e1 = r.pick([180, 210, 240]), e2 = r.pick([90, 120, 150]), e3 = E - e1 - e2, i1 = r.pick([900, 1200]), i2 = r.pick([600, 1500]);
    return { q: `Ein Gen besteht aus drei Exons mit ${e1}, ${e2} und ${e3} Basenpaaren und zwei Introns mit ${fmt(i1)} und ${fmt(i2)} Basenpaaren. In der reifen mRNA liegen ${u} Basen vor dem Startcodon und ${v} Basen hinter dem Stoppcodon. Wie viele Aminosäuren hat das fertig übersetzte Protein?`,
      ...numeric(r, aa, [[aa + 1, 'Das Stoppcodon steht für keine Aminosäure.', 'uebersehen'], [E / 3 - 1, 'Die Enden vor dem Start und hinter dem Stopp werden nicht übersetzt.', 'teilschritt'], [(E + i1 + i2 - u - v) / 3 - 1, 'Introns werden herausgeschnitten, bevor übersetzt wird.', 'detail'], [code - 3, 'Immer **drei** Basen stehen für eine Aminosäure.', 'formel']] as W[], n => fmt(n, 0)),
      ex: `Exons zusammen: ${e1} + ${e2} + ${e3} = ${E}. Übersetzt werden ${E} − ${u} − ${v} = ${code} Basen, das sind ${code} : 3 = ${code / 3} Codons. Das letzte ist das Stoppcodon: ${aa} Aminosäuren.` };
  }, 130);
  x.skill('evolution');
  x.mc('ev-hetero', 3, 'Das Sichelzell-Allel schadet Menschen, die es zweimal tragen. Wer es nur einmal trägt, ist besser vor schwerer Malaria geschützt. Was geschieht mit dem Allel, wenn Malaria in einem Gebiet dauerhaft verschwindet?', 'Es wird über viele Generationen langsam seltener.', [['Es verschwindet schon in der nächsten Generation.', 'Wer es nur einmal trägt, ist gesund und gibt es weiter.', 'uebersehen'], ['Es bleibt genauso häufig wie zuvor.', 'Der Nachteil bei zwei Kopien besteht weiter, nur der ausgleichende Vorteil fehlt.', 'detail'], ['Es wird häufiger, weil jetzt mehr Träger überleben.', 'Ohne Malaria haben Träger keinen Vorteil mehr gegenüber allen anderen.', 'umkehr'], ['Es verändert sich zurück, weil es nicht mehr gebraucht wird.', 'Mutationen richten sich nicht nach dem Bedarf.', 'begriff']], 'Vorher hielten sich zwei Kräfte die Waage: Schaden bei zwei Kopien, Schutz bei einer. Fällt der Schutz weg, bleibt nur der Schaden. Je seltener das Allel wird, desto mehr versteckt es sich bei gesunden Trägern. Deshalb geht es immer langsamer.');
  x.gen('ev-uhr', 3, r => {
    const k = r.pick([2, 3, 4, 5]), t = r.pick([6, 8, 10, 12, 15]), d = 2 * k * t;
    return { q: `In einem DNA-Abschnitt ändern sich in jeder Entwicklungslinie im Mittel ${k} Basen pro Million Jahre. Zwei heute lebende Arten unterscheiden sich dort an ${d} Stellen. Vor wie vielen Millionen Jahren lebte ihr letzter gemeinsamer Vorfahre?`,
      ...numeric(r, t, [[d / k, 'Seit der Trennung haben sich **beide** Linien verändert.', 'uebersehen'], [d * k, 'Unterschiede geteilt durch die Rate ergibt die Zeit, nicht mal.', 'formel'], [t / 2, 'Einmal zu oft halbiert.', 'teilschritt'], [d / 2, 'Das sind die Änderungen in **einer** Linie, noch keine Zeit.', 'einheit']] as W[], n => `${fmt(n, 1)}`),
      ex: `Beide Linien verändern sich unabhängig: zusammen 2 · ${k} = ${2 * k} Unterschiede pro Million Jahre. ${d} : ${2 * k} = ${t} Millionen Jahre.` };
  });
}
