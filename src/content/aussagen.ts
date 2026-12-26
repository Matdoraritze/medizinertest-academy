/** Wahr oder falsch: selbst geschriebene Aussagen zu den Lektionen.
 *  „+“ stimmt, „-“ stimmt nicht. Hinter dem Strich steht der Grund. Bei falschen Aussagen ist er ein
 *  vollständiger richtiger Satz, denn die Zusammenfassung zeigt ihn anstelle der Aussage. */
export interface Aussage { id: string; lekt: string; t: string; ok: boolean; warum: string }
const ROH: Record<string, string> = {
  'natwi/mathe': `
+10^3^ · 10^4^ ist 10^7^.|Beim Malnehmen werden die Hochzahlen addiert.
-Erst +10 %, dann −10 % ergibt wieder den alten Wert.|Erst +10 %, dann −10 % ergibt 99 % des alten Werts, denn 1,1 · 0,9 = 0,99.
+log(1.000) ist 3.|Der Logarithmus fragt nach der Hochzahl: 10^3^ = 1.000.
-10^−3^ ist eine negative Zahl.|10^−3^ ist 0,001, also klein, aber positiv.
+„Mindestens einmal“ rechnet man am schnellsten über „kein einziges Mal“.|1 minus die Wahrscheinlichkeit des Gegenteils spart die vielen Einzelfälle.
-Zweimal würfeln: Die Chance auf mindestens eine Sechs ist 2 : 6.|Die Chance auf mindestens eine Sechs bei zwei Würfen ist 1 − (5/6)² = 11/36.
+Eine Steigerung um 150 % heißt mal 2,5.|100 % bleiben, 150 % kommen dazu: zusammen 250 %.`,
  'natwi/zelle': `
+Bakterien haben Ribosomen, aber keinen Zellkern.|Ihre DNA liegt frei im Zellplasma.
-Bei der Osmose wandert das Wasser dorthin, wo weniger Teilchen gelöst sind.|Bei der Osmose wandert das Wasser dorthin, wo mehr Teilchen gelöst sind.
+Nach der Meiose hat jede Zelle nur noch einen einfachen Chromosomensatz.|Aus einer Zelle mit 46 Chromosomen werden vier mit 23.
-Bei der Mitose entstehen vier verschiedene Zellen.|Bei der Mitose entstehen zwei Zellen mit gleicher Erbinformation.
+Ein Protein, das die Zelle verlässt, läuft durch ER und Golgi-Apparat.|Danach bringt es ein Vesikel zur Zellmembran.
-In einer stark salzigen Lösung platzt ein rotes Blutkörperchen.|In einer stark salzigen Lösung schrumpft ein rotes Blutkörperchen, weil Wasser austritt.
+Wer Blutgruppe 0 hat, trägt Antikörper gegen A und gegen B im Blut.|Seine roten Blutkörperchen haben weder A noch B auf der Oberfläche.`,
  'natwi/atombau': `
+Isotope haben gleich viele Protonen, aber verschieden viele Neutronen.|Die Protonenzahl legt das Element fest.
-Nach zwei Halbwertszeiten ist alles zerfallen.|Nach zwei Halbwertszeiten ist noch ein Viertel übrig.
+Beim α-Zerfall sinkt die Massenzahl um 4.|Es fliegt ein Heliumkern aus 2 Protonen und 2 Neutronen heraus.
-Ein Kation hat mehr Elektronen als Protonen.|Ein Kation hat weniger Elektronen als Protonen und ist deshalb positiv.
+Beim β^−^-Zerfall steigt die Ordnungszahl um 1.|Ein Neutron wird zum Proton, ein Elektron fliegt davon.
-Kochsalz wird von gemeinsamen Elektronenpaaren zusammengehalten.|Kochsalz wird von der Anziehung zwischen Na^+^ und Cl^−^ zusammengehalten.
+Die Massenzahl ist die Zahl der Protonen plus der Neutronen.|Elektronen sind so leicht, dass sie nicht mitzählen.`,
  'natwi/mechanik': `
+Doppelte Geschwindigkeit heißt vierfache Bewegungsenergie.|Die Geschwindigkeit steht im Quadrat: E = ½ · m · v².
-Doppelte Höhe heißt vierfache Lageenergie.|Doppelte Höhe heißt doppelte Lageenergie, denn E = m · g · h.
+1 Newton ist 1 kg · m/s².|Kraft ist Masse mal Beschleunigung.
-Ein Hebel spart Energie.|Ein Hebel spart Kraft, dafür wird der Weg länger. Die Arbeit bleibt gleich.
+Gleiche Kraft auf kleinerer Fläche ergibt mehr Druck.|Druck ist Kraft geteilt durch Fläche.
-1 m³ sind 100 Liter.|1 m³ sind 1.000 Liter.
+Der Bizeps muss mehr Kraft aufbringen, als die Last in der Hand wiegt.|Er setzt viel näher am Ellenbogen an und hat den kürzeren Hebelarm.`,
  'natwi/genetik': `
+Zwei gesunde Eltern mit krankem Kind sprechen für rezessive Vererbung.|Beide tragen das kranke Allel, ohne es zu zeigen.
-Ein Vater kann sein X-Chromosom an seinen Sohn vererben.|Ein Vater vererbt seinem Sohn das Y-Chromosom, das X bekommen nur die Töchter.
+Aa mal Aa ergibt im Schnitt ein Viertel aa.|Aus dem Kreuzungsquadrat folgt 1 AA, 2 Aa, 1 aa.
-Ist das erste Kind krank (Risiko 1/4), ist das zweite sicher gesund.|Jedes Kind hat dasselbe Risiko von 1/4, egal wie die Geschwister sind.
+Bei Hardy-Weinberg ist der Anteil der Überträger 2pq.|p² und q² sind die beiden reinerbigen Gruppen.
-Eine kranke Mutter mit X-rezessiver Krankheit hat gesunde Söhne.|Bei X-rezessiver Krankheit gibt eine kranke Mutter das kranke X an alle Söhne weiter, sie sind alle krank.
+Bei zwei gesunden Überträgern ist ein gesundes Kind mit 2/3 selbst Überträger.|Das kranke Viertel fällt weg, von den übrigen drei Vierteln sind zwei Aa.`,
  'natwi/huelle': `
+Elemente einer Hauptgruppe haben gleich viele Außenelektronen.|Deshalb reagieren sie ähnlich.
-Innerhalb einer Periode werden die Atome nach rechts größer.|Innerhalb einer Periode werden die Atome nach rechts kleiner, weil der Kern stärker zieht.
+Ein Orbital fasst höchstens zwei Elektronen.|Sie müssen entgegengesetzten Spin haben.
-Fluor gibt gern Elektronen ab.|Fluor zieht Elektronen stärker an als jedes andere Element.
+Der Kohlenstoff in Methan ist sp³-hybridisiert.|Vier Bindungspartner heißt vier gleiche Orbitale, also ein Tetraeder.
-In der Gruppe nach unten steigt die Ionisierungsenergie.|In der Gruppe nach unten sinkt die Ionisierungsenergie, weil die Außenelektronen weiter vom Kern entfernt sind.
+Gleichwertige Orbitale werden erst einzeln besetzt.|Das sagt die Hundsche Regel.`,
  'natwi/bewegung': `
+Im Vakuum fallen Feder und Hammer gleich schnell.|Die Masse kürzt sich heraus, nur die Luft macht sonst den Unterschied.
-Oben am Umkehrpunkt eines Wurfs ist die Beschleunigung null.|Oben am Umkehrpunkt ist die Geschwindigkeit null, die Beschleunigung bleibt 10 m/s² nach unten.
+Die Fläche unter der Geschwindigkeitslinie ist der Weg.|Geschwindigkeit mal Zeit ergibt Strecke.
-Doppeltes Tempo verdoppelt den Bremsweg.|Doppeltes Tempo vervierfacht den Bremsweg.
+Beim Stoß bleibt der Gesamtimpuls erhalten, auch wenn sich Körper verformen.|Verloren geht nur Bewegungsenergie.
-Ein Körper ohne resultierende Kraft muss ruhen.|Ein Körper ohne resultierende Kraft ruht oder bewegt sich gleichförmig weiter.
+Zieht jemand auf dem Drehstuhl die Arme an, dreht er sich schneller.|Das Trägheitsmoment sinkt, der Drehimpuls bleibt gleich.`,
  'natwi/molgen': `
+In der RNA steht U anstelle von T.|Uracil paart mit Adenin.
-Eine Deletion von drei Basen verschiebt das Leseraster.|Eine Deletion von drei Basen lässt das Leseraster stehen, es fehlt meist nur eine Aminosäure.
+Das Startcodon AUG steht für Methionin.|Mit ihm beginnt fast jede Translation.
-Introns werden in Protein übersetzt.|Introns werden vor der Translation herausgeschnitten.
+Mehrere Codons können dieselbe Aminosäure bedeuten.|64 Codons stehen für 20 Aminosäuren und das Stoppsignal.
-Bei der Translation entsteht mRNA.|Bei der Translation entsteht Protein. mRNA entsteht bei der Transkription.
+Hat ein DNA-Doppelstrang 30 % A, dann hat er 20 % G.|A und T machen 60 % aus, der Rest teilt sich gleich auf G und C.`,
  'natwi/reaktion': `
+Ein Katalysator verschiebt das Gleichgewicht nicht.|Er beschleunigt Hin- und Rückreaktion gleich stark.
-Beim Verdünnen ändert sich die Stoffmenge.|Beim Verdünnen bleibt die Stoffmenge gleich, nur die Konzentration sinkt.
+Mehr Druck bevorzugt die Seite mit weniger Gasteilchen.|So weicht das Gleichgewicht dem Zwang aus.
-Bei einer exothermen Reaktion bringt Erwärmen mehr Produkt.|Bei einer exothermen Reaktion verschiebt Erwärmen das Gleichgewicht zu den Ausgangsstoffen.
+1 mol eines idealen Gases füllt bei 0 °C und 1.013 hPa etwa 22,4 l.|Das gilt für jedes ideale Gas, egal welche Teilchen.
-0,5 mol Wasser wiegen 18 g.|0,5 mol Wasser wiegen 9 g, denn 1 mol wiegt 18 g.
+Aus 100 ml mit 2 mol/l werden durch Auffüllen auf 400 ml 0,5 mol/l.|Viermal so viel Volumen, ein Viertel der Konzentration.`,
  'natwi/geometrie': `
+Doppelte Kantenlänge heißt achtfaches Volumen.|Die Länge steht dreimal im Produkt: 2 · 2 · 2.
-Doppelter Durchmesser heißt doppelte Kreisfläche.|Doppelter Durchmesser heißt vierfache Kreisfläche.
+Kleine Zellen haben im Verhältnis mehr Oberfläche als große.|Das Volumen wächst schneller als die Oberfläche.
-Ein einzelner Ausreißer verschiebt den Median stark.|Ein einzelner Ausreißer verschiebt den Mittelwert stark, den Median kaum.
+Addiert man zu allen Werten 5, bleibt die Standardabweichung gleich.|Die Abstände zum Mittelwert ändern sich nicht.
-Zwei Datenreihen mit gleichem Mittelwert streuen gleich.|Zwei Datenreihen mit gleichem Mittelwert können ganz verschieden streuen.
+Mittelwert 4 bei fünf Werten heißt: Die Summe ist 20.|Summe ist Mittelwert mal Anzahl.`,
  'natwi/gentechnik': `
+Jeder PCR-Zyklus kann die DNA-Menge verdoppeln.|Nach 10 Zyklen sind es etwa tausendmal so viele Kopien.
-Im Gel wandern lange DNA-Stücke am weitesten.|Im Gel wandern kurze DNA-Stücke am weitesten.
+DNA wandert im Gel zum Pluspol.|Ihr Rückgrat aus Phosphat ist negativ geladen.
-Die Ligase schneidet DNA an einer bestimmten Stelle.|Die Ligase verbindet DNA-Stücke, Restriktionsenzyme schneiden sie.
+Für ein menschliches Protein aus Bakterien nimmt man cDNA ohne Introns.|Bakterien können Introns nicht herausschneiden.
-Bei CRISPR findet das Schneideenzym die Stelle ganz allein.|Bei CRISPR führt eine Leit-RNA das Schneideenzym Cas9 an die passende Stelle.
+Die hohe Temperatur in der PCR trennt die beiden DNA-Stränge.|Danach lagern sich beim Abkühlen die Primer an.`,
  'natwi/saeure': `
+pH 4 heißt zehnmal so viel H^+^ wie pH 5.|Eine pH-Stufe ist ein Faktor 10.
-Ein Puffer hält den pH-Wert auf 7.|Ein Puffer hält den pH-Wert nahe bei seinem pK~S~-Wert.
+Die Reduktion ist die Aufnahme von Elektronen.|Die Oxidationszahl sinkt dabei.
-Das Oxidationsmittel wird selbst oxidiert.|Das Oxidationsmittel wird selbst reduziert.
+0,01 mol/l Salzsäure hat den pH-Wert 2.|Sie ist stark und gibt alle H^+^ ab: 10^−2^ mol/l.
-Am Halbäquivalenzpunkt ist der pH immer 7.|Am Halbäquivalenzpunkt einer schwachen Säure ist der pH gleich dem pK~S~.
+In H~2~O hat Sauerstoff die Oxidationszahl −2.|Zwei Wasserstoffe mit je +1 gleichen das aus.`,
  'natwi/elektro': `
+In einer Reihenschaltung ist der Strom überall gleich.|Was in eine Lampe hineinfließt, kommt auch wieder heraus.
-Zwei gleiche Widerstände parallel ergeben den doppelten Widerstand.|Zwei gleiche Widerstände parallel ergeben den halben Widerstand.
+Doppelte Spannung am selben Widerstand heißt vierfache Leistung.|Strom und Spannung verdoppeln sich beide.
-Von 20 °C auf 40 °C verdoppelt sich der Druck eines eingeschlossenen Gases.|Von 20 °C auf 40 °C steigt der Druck nur um etwa 7 %, denn gerechnet wird in Kelvin (293 zu 313).
+Halbes Volumen heißt bei gleicher Temperatur doppelter Druck.|p · V bleibt konstant.
-Lampen verbrauchen Strom.|Lampen wandeln Energie um, der Strom fließt vollständig weiter.
+Parallel zur Batterie liegt an jedem Zweig die volle Spannung.|Deshalb leuchten Lampen im Haushalt unabhängig voneinander.`,
  'natwi/evolution': `
+Neue Allele entstehen nur durch Mutation.|Rekombination mischt nur vorhandene neu.
-Lebewesen verändern sich gezielt, um sich anzupassen.|Mutationen sind zufällig, erst danach wählt die Umwelt aus.
+Gendrift wirkt in kleinen Populationen am stärksten.|Dort verschiebt schon der Zufall weniger Paarungen die Häufigkeiten.
-Vogelflügel und Insektenflügel sind homolog.|Vogelflügel und Insektenflügel sind analog: gleiche Aufgabe, verschiedener Ursprung.
+Antibiotika züchten keine Resistenz an, sie lassen resistente Bakterien übrig.|Die Mutation war schon vorher da.
-Selektion wirkt direkt auf die Gene.|Selektion wirkt auf den Phänotyp, also auf sichtbare Merkmale und Leistung.
+Arm des Menschen und Flosse des Wals sind homolog.|Beide stammen vom selben Grundbauplan ab.`,
  'natwi/phasen': `
+Beim Schmelzen bleibt die Temperatur gleich, obwohl Wärme zugeführt wird.|Die Energie löst Anziehungskräfte, statt die Teilchen schneller zu machen.
-In den Bergen kocht Wasser erst über 100 °C.|In den Bergen kocht Wasser schon unter 100 °C, weil der Luftdruck kleiner ist.
+Milch ist eine Emulsion.|Fetttröpfchen sind in Wasser verteilt.
-Öl löst sich gut in Wasser, wenn man lange rührt.|Öl löst sich nicht in Wasser, denn unpolare Stoffe lösen sich in unpolaren.
+Schwitzen kühlt, weil das Verdunsten Wärme braucht.|Sie wird der Haut entzogen.
-Kochsalz in eine gesättigte Silberchlorid-Lösung geben löst mehr Silberchlorid.|Kochsalz lässt Silberchlorid ausfallen, weil mehr Cl^−^ in der Lösung ist.
+Destillieren trennt nach Siedepunkten.|Der Stoff mit dem niedrigeren Siedepunkt geht zuerst über.`,
  'natwi/wellen': `
+Höhere Frequenz heißt bei gleicher Geschwindigkeit kürzere Wellenlänge.|v = f · λ, das Produkt bleibt gleich.
-Beim Übergang von Luft in Glas ändert sich die Frequenz des Lichts.|Beim Übergang von Luft in Glas ändern sich Geschwindigkeit und Wellenlänge, die Frequenz bleibt.
+Totalreflexion gibt es nur vom dichteren ins dünnere Medium.|So bleibt Licht in der Glasfaser.
-20 dB mehr heißt doppelte Schallintensität.|20 dB mehr heißt hundertfache Schallintensität.
+Eine Linse mit 25 cm Brennweite hat 4 Dioptrien.|Brechkraft ist 1 durch Brennweite in Metern.
-Schall läuft auch durch luftleeren Raum.|Schall braucht einen Stoff, durch luftleeren Raum kommt nur Licht.
+Steht ein Gegenstand weit außerhalb der Brennweite, entsteht ein umgekehrtes Bild.|So arbeitet auch das Auge, das Gehirn dreht nichts um, es deutet nur.`,
  'natwi/stoff': `
+Das meiste ATP entsteht in der Atmungskette.|Glykolyse und Citratzyklus liefern vor allem Elektronen für sie.
-Die Glykolyse läuft im Mitochondrium ab.|Die Glykolyse läuft im Cytoplasma ab.
+Sauerstoff nimmt am Ende der Atmungskette die Elektronen auf.|Mit H^+^ wird daraus Wasser.
-Ein kompetitiver Hemmstoff senkt die Höchstgeschwindigkeit.|Ein kompetitiver Hemmstoff lässt die Höchstgeschwindigkeit gleich, es braucht nur mehr Substrat.
+Ein kleiner K~M~-Wert steht für hohe Affinität.|Schon wenig Substrat reicht für halbes Tempo.
-Enzyme werden bei der Reaktion verbraucht.|Enzyme gehen unverändert aus der Reaktion hervor.
+Ohne Sauerstoff macht der Muskel aus Pyruvat Laktat.|So wird NAD^+^ frei, und die Glykolyse läuft weiter.`,
  'natwi/organik': `
+Aus einem primären Alkohol wird durch Oxidation erst ein Aldehyd, dann eine Säure.|Bei Ethanol sind das Ethanal und Essigsäure.
-Aus einem sekundären Alkohol entsteht durch Oxidation ein Aldehyd.|Aus einem sekundären Alkohol entsteht durch Oxidation ein Keton.
+Ein Ester entsteht aus Säure und Alkohol, dabei wird Wasser frei.|Die Rückreaktion mit Wasser heißt Hydrolyse.
-Glucose und Fructose haben verschiedene Summenformeln.|Glucose und Fructose haben dieselbe Summenformel C~6~H~12~O~6~, sind aber verschieden gebaut.
+Aminosäuren sind im Protein über Peptidbindungen verknüpft.|Säuregruppe und Aminogruppe reagieren miteinander.
-Spiegelbildisomere lassen sich durch Drehen zur Deckung bringen.|Spiegelbildisomere lassen sich nicht zur Deckung bringen, wie linke und rechte Hand.
+Ungesättigte Fettsäuren haben mindestens eine Doppelbindung.|Der Knick hält Öle flüssig.`,
  'natwi/nerven': `
+Beim Aktionspotenzial strömt zuerst Na^+^ in die Zelle.|Dadurch wird die Innenseite positiv.
-Ein stärkerer Reiz macht das einzelne Aktionspotenzial höher.|Ein stärkerer Reiz macht Aktionspotenziale häufiger, nicht höher.
+In Ruhe ist die Innenseite der Nervenzelle negativ.|Etwa −70 mV, vor allem weil K^+^ hinausdriftet.
-Die Natrium-Kalium-Pumpe löst das Aktionspotenzial aus.|Kanäle lösen das Aktionspotenzial aus, die Pumpe hält nur die Verteilung aufrecht.
+An der Synapse wird aus dem elektrischen Signal ein chemisches.|Calcium lässt die Bläschen mit Botenstoff verschmelzen.
-Bei negativer Rückkopplung verstärkt das Endhormon seine eigene Bildung.|Bei negativer Rückkopplung bremst das Endhormon seine eigene Bildung.
+Myelin macht die Leitung schneller.|Das Signal springt von Schnürring zu Schnürring.`,
  'natwi/sinne': `
+Beim Blick in die Nähe spannt sich der Ziliarmuskel an.|Die Fasern erschlaffen, und die Linse wird runder.
-Beim Blick in die Nähe wird die Linse flacher.|Beim Blick in die Nähe wird die Linse runder und bricht stärker.
+Kurzsichtigen hilft eine Zerstreuungslinse.|Das Bild entsteht sonst vor der Netzhaut.
-Stäbchen sind für das Farbensehen zuständig.|Zapfen sind für das Farbensehen zuständig, Stäbchen für die Dämmerung.
+Die Bogengänge melden Drehungen.|Lage und geradlinige Beschleunigung melden Sacculus und Utriculus.
-Die Gehörknöchelchen liegen im Innenohr.|Die Gehörknöchelchen liegen im Mittelohr zwischen Trommelfell und Innenohr.
+Am blinden Fleck gibt es keine Sinneszellen.|Dort verlässt der Sehnerv das Auge.`,
  'mednat/lesen': `
+Eine Aussage kann stimmen und trotzdem nicht aus dem Text ableitbar sein.|Gefragt ist nur, was der Text hergibt.
-Bei „ableitbar“ darf man eigenes Fachwissen ergänzen.|Bei „ableitbar“ zählt allein, was im Text steht oder zwingend daraus folgt.
+„Kann auftreten“ ist leichter zu belegen als „tritt immer auf“.|Ein einziger Fall genügt.
-„A geht mit B einher“ heißt, dass A die Ursache ist.|„A geht mit B einher“ sagt nur, dass beide zusammen vorkommen.`,
  'mednat/regel': `
+Zwei Hemmungen hintereinander wirken wie eine Förderung.|Minus mal minus ergibt plus.
-Fällt die Enddrüse aus, sinkt auch das Steuerhormon.|Fällt die Enddrüse aus, steigt das Steuerhormon, weil die Bremse fehlt.
+Sind Steuer- und Endhormon beide niedrig, liegt der Fehler oben.|Die Enddrüse bekommt zu wenig Antrieb.
-Zugeführtes Cortison regt die eigene Bildung an.|Zugeführtes Cortison bremst die eigene Bildung über die Rückkopplung.`,
  'mednat/raum': `
+Kreuzt eine Bahn, zeigt sich ein Schaden darüber auf der Gegenseite.|Unterhalb der Kreuzung ist es dieselbe Seite.
-Ein Schaden unterhalb der Kreuzung zeigt sich auf der Gegenseite.|Ein Schaden unterhalb der Kreuzung zeigt sich auf derselben Seite.
+Nach einem Verschluss fehlt Blut in allem, was danach abzweigt.|Äste davor bleiben versorgt.
-In der Anspannungsphase des Herzens sind die Segelklappen offen.|In der Anspannungsphase des Herzens sind alle Klappen geschlossen.`,
  'mednat/prozess': `
+Vor einem Stau steigt der Spiegel, dahinter sinkt er.|Wie Wasser vor und hinter einem Damm.
-Bleibt die Menge konstant, fließt nichts zu oder ab.|Bleibt die Menge konstant, sind Zufluss und Abfluss gleich groß.
+Weniger Ausscheidung bei gleicher Aufnahme lässt den Blutwert steigen.|Die Bilanz ist im Plus.
-Ist ein Blutwert erhöht, wird sicher zu viel gebildet.|Ist ein Blutwert erhöht, kann zu viel gebildet oder zu wenig ausgeschieden werden.`,
  'mednat/experiment': `
+Die Negativkontrolle zeigt, was ohne den geprüften Stoff passiert.|Sonst weiß man nicht, woher der Effekt kommt.
-Eine Beobachtungsstudie beweist eine Ursache.|Eine Beobachtungsstudie zeigt einen Zusammenhang, die Ursache kann ein dritter Faktor sein.
+Zufällige Zuteilung verteilt auch unbekannte Störfaktoren auf beide Gruppen.|Das ist ihr größter Vorteil.
-Doppelblind heißt, dass zwei Gruppen verglichen werden.|Doppelblind heißt, dass weder Teilnehmende noch Untersuchende die Zuteilung kennen.`,
  'mednat/logik': `
+Aus „Wenn A, dann B“ folgt „Wenn nicht B, dann nicht A“.|Dieser Schluss gilt immer.
-Aus „Wenn A, dann B“ folgt „Wenn B, dann A“.|Aus „Wenn A, dann B“ folgt nicht die Umkehrung, B kann andere Gründe haben.
+Eine notwendige Bedingung muss nicht ausreichen.|Sauerstoff ist zum Brennen nötig, entzündet aber nichts.
-Aus „Alle Geimpften sind geschützt“ folgt: Ungeimpfte sind nicht geschützt.|Über Ungeimpfte sagt der Satz „Alle Geimpften sind geschützt“ nichts.`,
  'mednat/experte': `
+Wer eine Aussage sicher als falsch erkennt, streicht oft mehrere Antworten auf einmal.|Deshalb beginnt man mit der leichtesten Aussage.
-Man sollte die Aussagen immer der Reihe nach prüfen.|Man prüft am besten zuerst die Aussage, die am schnellsten zu entscheiden ist.
+Falsche Antworten kosten im Test keinen Punkt.|Eine leere Zeile bringt dagegen sicher nichts.
-Nach vier Minuten an einer Aufgabe lohnt sich Weitermachen, weil man schon so weit ist.|Nach vier Minuten an einer Aufgabe ist Markieren und Weitergehen besser, die verlorene Zeit kommt nicht zurück.`,
  'quanti/einheiten': `
+Einheiten dürfen gekürzt werden wie Zahlen.|Bleibt die gesuchte Einheit übrig, stimmt meist auch der Weg.
-1 mg/ml ist dasselbe wie 1 g/ml.|1 mg/ml ist dasselbe wie 1 g/l.
+3,6 km/h sind 1 m/s.|1 h hat 3.600 s, 1 km hat 1.000 m.
-1 cm² sind 10 mm².|1 cm² sind 100 mm².`,
  'quanti/verhaeltnis': `
+Halber Radius heißt bei gleicher Druckdifferenz ein Sechzehntel des Flusses.|Der Radius geht mit der vierten Potenz ein.
-Umgekehrt proportional heißt: Beide Größen steigen gleich stark.|Umgekehrt proportional heißt: Verdoppelt sich die eine Größe, halbiert sich die andere.
+Mal 3 im Zähler und mal 3 im Nenner heben sich auf.|Der Faktor kürzt sich weg.
-Bei y ~ x² führt dreifaches x zu sechsfachem y.|Bei y ~ x² führt dreifaches x zu neunfachem y.`,
  'quanti/dosis': `
+Menge ist Konzentration mal Volumen.|mg = mg/ml · ml.
-Mischt man gleiche Mengen mit 10 % und 30 %, erhält man 40 %.|Mischt man gleiche Mengen mit 10 % und 30 %, erhält man 20 %.
+2 ml mit 5 mg/ml enthalten 10 mg.|2 · 5 = 10.
-Eine Lösung mit 1 % enthält 1 mg pro ml.|Eine Lösung mit 1 % enthält 10 mg pro ml, denn 1 g steckt in 100 ml.`,
  'quanti/anteile': `
+Ist eine Krankheit selten, sind viele positive Tests falsch.|Die wenigen Fehler treffen auf sehr viele Gesunde.
-Sensitivität ist der Anteil der Kranken unter den positiv Getesteten.|Sensitivität ist der Anteil der positiv Getesteten unter den Kranken.
+Sinkt ein Risiko von 4 % auf 2 %, ist das relativ halb, absolut 2 Prozentpunkte.|Beide Angaben stimmen, sie klingen nur verschieden.
-Steigt ein Anteil von 10 % auf 15 %, sind das 5 % mehr.|Steigt ein Anteil von 10 % auf 15 %, sind das 5 Prozentpunkte oder 50 % mehr.`,
  'quanti/formel': `
+Steht eine Größe unter dem Bruchstrich und soll nach oben, multipliziert man beide Seiten mit ihr.|Danach teilt man durch den Rest.
-Man muss eine Formel kennen, um mit ihr zu rechnen.|Man muss eine Formel nur einsetzen und umstellen können, sie steht in der Aufgabe.
+Die Antworten liegen oft so weit auseinander, dass ein Überschlag reicht.|Ein Blick auf sie spart Rechenzeit.
-Aus a = b + c folgt b = a + c.|Aus a = b + c folgt b = a − c.`,
  'quanti/exponentiell': `
+Nach drei Halbwertszeiten ist noch ein Achtel übrig.|½ · ½ · ½.
-Exponentielles Wachstum heißt: pro Stunde kommt gleich viel dazu.|Exponentielles Wachstum heißt: pro Stunde kommt derselbe Faktor dazu.
+Zehn Verdopplungen sind etwa ein Faktor 1.000.|2^10^ = 1.024.
-Halbiert sich ein Spiegel alle 4 Stunden, ist er nach 8 Stunden null.|Halbiert sich ein Spiegel alle 4 Stunden, ist er nach 8 Stunden bei einem Viertel.`,
  'quanti/experte': `
+Erst die leichten Aufgaben zu lösen, sichert mehr Punkte.|Jede Aufgabe zählt gleich viel.
-Genaues Rechnen ist immer besser als Überschlagen.|Überschlagen reicht, sobald nur noch eine Antwort in Frage kommt.
+Rückwärts einsetzen ist erlaubt und oft schneller.|Mit der mittleren Antwort zu beginnen, spart Schritte.
-Eine schwere Aufgabe bringt mehr Punkte als eine leichte.|Eine schwere Aufgabe bringt genauso einen Punkt wie eine leichte.`,
  'diagramme/ablesen': `
+Beginnt eine Achse nicht bei null, wirken Unterschiede größer.|Deshalb zuerst auf den Anfang der Achse sehen.
-Ein doppelt so hoher Balken steht immer für den doppelten Wert.|Ein doppelt so hoher Balken steht nur dann für den doppelten Wert, wenn die Achse bei null beginnt.
+Auf einer Log-Achse heißt gleicher Abstand gleicher Faktor.|Von 1 bis 10 ist es so weit wie von 10 bis 100.
-Die Überschrift reicht, um ein Diagramm zu verstehen.|Achsen, Einheiten und Fußnote entscheiden, was ein Diagramm zeigt.`,
  'diagramme/bezug': `
+Eine Stadt kann mehr Fälle und trotzdem die kleinere Rate haben.|Die Rate teilt durch die Einwohnerzahl.
-Sinkt der Anteil einer Ursache, sinkt auch ihre Fallzahl.|Sinkt der Anteil einer Ursache, kann ihre Fallzahl trotzdem steigen, wenn die Gesamtzahl wächst.
+Eine kumulierte Kurve kann nie fallen.|Sie zählt immer nur dazu.
-Bei gestapelten Säulen liest man jeden Teil von null aus ab.|Bei gestapelten Säulen ist ein Teil die Differenz zwischen seiner oberen und unteren Kante.`,
  'diagramme/kurven': `
+Wo eine Kurve am steilsten ist, ändert sich die Größe am schnellsten.|Die Höhe sagt darüber nichts.
-Am höchsten Punkt einer Kurve wächst die Größe am schnellsten.|Am höchsten Punkt einer Kurve ist die Steigung null.
+Eine Gerade auf halblogarithmischem Papier bedeutet exponentielles Wachstum.|Pro Schritt derselbe Faktor.
-Schneiden sich zwei Kurven, sind sie dort gleich steil.|Schneiden sich zwei Kurven, haben sie dort denselben Wert.`,
  'diagramme/zusammen': `
+Ein starker Zusammenhang beweist noch keine Ursache.|Eis und Sonnenbrand hängen beide am Wetter.
-Bessert sich eine Gruppe mit Medikament um 40 %, wirkt es bei 40 %.|Der Effekt eines Medikaments ist erst der Unterschied zur Placebogruppe.
+Ein Trend gilt nur im gemessenen Bereich.|Darüber hinaus ist er eine Vermutung.
-Ein Ausreißer widerlegt jeden Trend.|Ein einzelner Ausreißer ändert an einem klaren Trend wenig.`,
  'diagramme/rechnen': `
+Relative Veränderung ist Differenz durch Ausgangswert.|Nicht durch den Endwert.
-Von 50 auf 100 und von 100 auf 50 sind beides 50 % Änderung.|Von 50 auf 100 sind +100 %, von 100 auf 50 sind −50 %.
+Die Steigung ist senkrechte Änderung durch waagerechte Änderung.|Ihre Einheit ist y pro x.
-Für die Bilanz addiert man Zufuhr und Verlust.|Für die Bilanz zieht man den Verlust von der Zufuhr ab.`,
  'diagramme/mix': `
+„Pro 100.000 Einwohner“ macht verschieden große Städte vergleichbar.|Die absolute Zahl tut das nicht.
-Zwei Achsen in einem Bild zeigen dieselbe Einheit.|Bei zwei Achsen in einem Bild gehört jede Kurve zu ihrer eigenen Achse und Einheit.
+Ein Durchschnitt sagt nichts über den Einzelnen.|Die Werte können weit auseinanderliegen.
-„Am häufigsten“ heißt „mehr als die Hälfte“.|„Am häufigsten“ heißt nur „häufiger als jede andere Gruppe“.`,
  'diagramme/experte': `
+Am schnellsten widerlegt man eine Aussage mit einem einzigen Gegenbeispiel.|Ein Punkt im Bild genügt.
-Steht „immer“ in der Aussage, ist sie sicher falsch.|Steht „immer“ in der Aussage, reicht ein Gegenbeispiel, geprüft werden muss sie trotzdem.
+Fehlt eine Angabe im Bild, ist jede Aussage darüber nicht ableitbar.|Auch wenn sie einleuchtet.
-Man liest zuerst alle Zahlen ab und dann die Frage.|Man liest zuerst die Frage und sucht dann nur, was sie braucht.`,
  'text/lesen': `
+Der erste Satz eines Absatzes verrät oft sein Thema.|Damit entsteht beim Lesen ein Lageplan.
-Beim ersten Lesen sollte man jede Zahl auswendig lernen.|Beim ersten Lesen merkt man sich, wo etwas steht, nicht was genau.
+Für einen Text mit sechs Fragen sind etwa 15 Minuten gedacht.|Vier Texte mit 24 Fragen in 60 Minuten.
-Vorwissen ist wichtiger als der Text.|Alles Nötige steht im Text, Vorwissen kann sogar in die Irre führen.`,
  'text/detail': `
+Wer alles markiert, hat nichts markiert.|Drei Arten von Markierungen reichen.
-Signalwörter wie „jedoch“ kann man überlesen.|Signalwörter wie „jedoch“ zeigen, dass gleich das Gegenteil kommt.
+Bei Detailfragen geht man zurück zur Textstelle.|Die Erinnerung verwechselt Zahlen und Namen leicht.
-„Ausschließlich“ und „vor allem“ bedeuten dasselbe.|„Vor allem“ lässt Ausnahmen zu, „ausschließlich“ nicht.`,
  'text/kette': `
+Hemmt A das B und fördert B das C, dann sinkt C, wenn A steigt.|Ein Minus in der Kette dreht das Ergebnis um.
-In einer Kette mit zwei Hemmungen sinkt das Ende.|In einer Kette mit zwei Hemmungen steigt das Ende, wenn der Anfang steigt.
+Pfeile am Rand ersparen mehrmaliges Lesen.|Die Kette steht dann auf einen Blick da.
-Fällt ein Glied der Kette aus, läuft der Rest normal weiter.|Fällt ein Glied der Kette aus, fehlt allem danach der Antrieb.`,
  'text/vergleich': `
+Eine kleine Tabelle am Rand trennt ähnliche Begriffe.|Je Begriff eine Zeile, je Merkmal eine Spalte.
-Vertauschte Paare erkennt man daran, dass die Begriffe im Text fehlen.|Bei vertauschten Paaren stehen beide Begriffe im Text, nur die Zuordnung ist falsch.
+Gemeinsamkeiten werden ebenso oft gefragt wie Unterschiede.|Deshalb beides notieren.
-Was für Typ I gilt, gilt auch für Typ II, wenn nichts anderes dasteht.|Was für Typ I gilt, ist für Typ II nur ableitbar, wenn der Text es sagt.`,
  'text/schluss': `
+Ein Schluss ist erlaubt, wenn er ohne Zusatzannahme aus dem Text folgt.|Jede Annahme ist ein Warnzeichen.
-Klingt eine Aussage vernünftig, ist sie ableitbar.|Klingt eine Aussage nur vernünftig, fehlt ihr noch der Beleg im Text.
+„Nie“ und „alle“ brauchen einen sehr starken Beleg.|Ein einziges „meist“ im Text widerlegt sie.
-Steht etwas nicht im Text, ist es falsch.|Steht etwas nicht im Text, ist es nicht ableitbar, es kann trotzdem stimmen.`,
  'text/schwer': `
+Unbekannte Fachwörter darf man durch einen Buchstaben ersetzen.|Entscheidend ist die Beziehung, nicht der Name.
-Bei schweren Texten sollte man langsamer und nur einmal lesen.|Bei schweren Texten hilft erst ein Überblick, dann gezieltes Lesen der Stellen.
+Eine Skizze lohnt sich, sobald mehr als drei Dinge zusammenhängen.|Das Gedächtnis hält nur wenige Beziehungen gleichzeitig.
-Lange Fachwörter zeigen, dass die Stelle für die Fragen wichtig ist.|Wichtig sind Stellen mit Ursache, Folge oder Gegensatz, nicht die mit langen Wörtern.`,
  'text/experte': `
+Bei Fallfragen überträgt man die Regel aus dem Text auf einen neuen Fall.|Erst die Regel suchen, dann einsetzen.
-Bei Fallfragen entscheidet das eigene medizinische Wissen.|Bei Fallfragen entscheidet die Regel, die im Text steht.
+Passt keine Antwort sofort, hilft Ausschließen.|Zwei falsche zu streichen verdoppelt fast die Chance.
-Den schwersten Text sollte man zuerst bearbeiten.|Der Text, der am leichtesten fällt, kommt zuerst, denn alle Fragen zählen gleich.`,
};
export const AUSSAGEN: Aussage[] = Object.entries(ROH).flatMap(([lekt, s]) => s.trim().split('\n').map((z, i) => { const [t, warum] = z.slice(1).split('|'); return { id: `${lekt}#${i}`, lekt, t, ok: z[0] === '+', warum }; }));
export const ZU = new Map<string, Aussage[]>(); AUSSAGEN.forEach(a => (ZU.get(a.lekt) ?? ZU.set(a.lekt, []).get(a.lekt)!).push(a));
/** Der richtige Satz: bei falschen Aussagen steht er in der Begründung */
export const merksatz = (a: Aussage) => (a.ok ? a.t : a.warum);
