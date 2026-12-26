/** Grundbegriffe für die Erklärung direkt im Text. Je Fach eine Liste im Format des Nachschlagewerks:
 *  id|Art|Titel|Formel|Text|Suchwörter|siehe auch */
export const GRUND = {
  Mathematik: `
kehrwert|b|Kehrwert|1 : x|Eins geteilt durch die Zahl. Der Kehrwert von 4 ist 0,25. Durch einen Bruch teilen heißt: mit seinem Kehrwert malnehmen.|Kehrwert|prozent
proportional|b|Proportional und umgekehrt proportional|y = k · x oder y = k : x|**Proportional**: Doppeltes x gibt doppeltes y, im Diagramm eine Gerade durch den Ursprung. **Umgekehrt proportional**: Doppeltes x gibt halbes y, das Produkt bleibt gleich.|proportional,Proportionalität,antiproportional|dreisatz
kumuliert|b|Kumuliert||Aufsummiert bis zu diesem Zeitpunkt. Eine kumulierte Kurve kann nie fallen. Wo sie flach wird, kommt wenig Neues dazu.|kumuliert|
vierfelder|b|Vierfeldertafel||Tabelle aus zwei Zeilen und zwei Spalten, zum Beispiel krank oder gesund gegen Test positiv oder negativ. Mit festen Zahlen wie 1.000 Personen gefüllt, macht sie bedingte Wahrscheinlichkeiten sichtbar.|Vierfeldertafel|sensitiv vorhersage
kontraposition|b|Kontraposition||Aus „Wenn A, dann B“ folgt sicher „Wenn nicht B, dann nicht A“. Die bloße Umkehrung „Wenn B, dann A“ folgt nicht.|Kontraposition,Umkehrschluss|`,
  Physik: `
stromstaerke|b|Spannung, Stromstärke, Widerstand||Die **Spannung** in Volt treibt den Strom an. Die **Stromstärke** in Ampere sagt, wie viel Ladung pro Sekunde fließt. Der **Widerstand** in Ohm bremst.|Stromstärke,Ampere,Volt|ohm schaltung
astigmatismus|b|Astigmatismus||Hornhautverkrümmung: Das Auge bricht das Licht in einer Richtung stärker als in der anderen, ein Punkt wird zum Strich. Ausgleich mit einer Zylinderlinse.|Astigmatismus,Zylinderlinse|fehlsichtig`,
  Chemie: `
proton|b|Proton, Neutron, Elektron||Protonen (positiv) und Neutronen (ungeladen) sitzen im Atomkern, Elektronen (negativ) in der Hülle. In der Säure-Base-Chemie ist mit Proton das Teilchen H^+^ gemeint.|Proton,Neutron,Elektron|atom ion
ion|b|Ion||Geladenes Teilchen. Ein **Kation** hat Elektronen abgegeben und ist positiv, ein **Anion** hat Elektronen aufgenommen und ist negativ.|Ion,Kation,Anion|bindung
molekuel|b|Molekül||Teilchen aus mindestens zwei Atomen, die über gemeinsame Elektronenpaare fest verbunden sind, zum Beispiel H~2~O oder O~2~.|Molekül|bindung
hauptgruppe|b|Hauptgruppe||Spalte im Periodensystem. Elemente einer Hauptgruppe haben gleich viele Außenelektronen und reagieren deshalb ähnlich.|Hauptgruppe|schale ionisierung
edukt|b|Edukt und Produkt||Edukte sind die Ausgangsstoffe einer Reaktion, Produkte das, was entsteht. In der Reaktionsgleichung stehen Edukte links.|Edukt|stoechiometrie lechatelier
doppelbindung|b|Doppelbindung||Zwei Atome teilen sich zwei Elektronenpaare: eine σ- und eine π-Bindung. Sie ist kürzer und fester als eine Einfachbindung und lässt sich nicht frei drehen.|Doppelbindung|isomerie hybrid
glucose|b|Glucose|C~6~H~12~O~6~|Traubenzucker, der wichtigste Brennstoff der Zelle. Nüchtern sind im Blut etwa 4 bis 5,5 mmol/l gelöst.|Glucose,Traubenzucker|glykolyse insulin
glycerin|b|Glycerin||Alkohol mit drei OH-Gruppen. An jede kann eine Fettsäure binden, dann entsteht ein Fett (Triglycerid).|Glycerin|fett ester
peptidbindung|b|Peptidbindung||Verbindet zwei Aminosäuren: Säuregruppe der einen mit Aminogruppe der nächsten. Dabei wird Wasser frei.|Peptidbindung|protein ester
disulfid|b|Disulfidbrücke||Feste Bindung zwischen den Schwefelatomen zweier Cysteine. Sie hält die Form vieler Proteine zusammen, zum Beispiel bei Insulin und Antikörpern.|Disulfidbrücke|protein
mizelle|b|Mizelle||Winzige Kugel aus Molekülen, die ihren wasserliebenden Teil nach außen und ihren wassermeidenden Teil nach innen drehen. Seife und Gallensäuren lösen Fett auf diese Weise.|Mizelle|loeslich fett
redmittel|b|Reduktionsmittel und Oxidationsmittel||Das **Reduktionsmittel** gibt Elektronen ab und wird dabei selbst oxidiert. Das **Oxidationsmittel** nimmt sie auf und wird selbst reduziert.|Reduktionsmittel,Oxidationsmittel|redox oxzahl`,
  Biologie: `
gen|b|Gen||Abschnitt der DNA mit dem Bauplan für ein Protein oder eine RNA. Verschiedene Fassungen desselben Gens heißen Allele.|Gen,Gene,Genen|dna mendel
chromosom|b|Chromosom und Chromatid||Aufgewickelte DNA mit Proteinen. Körperzellen des Menschen haben 46, Keimzellen 23. Vor der Teilung besteht jedes aus zwei gleichen Chromatiden, die am Zentromer zusammenhängen.|Chromosom,Chromatid,Zentromer|mitose meiose
zellkern|b|Zellkern||Enthält fast die gesamte DNA der Zelle. Hier laufen Replikation und Transkription ab. Die fertige mRNA verlässt ihn durch die Kernporen.|Zellkern|dna transkription
cytoplasma|b|Cytoplasma||Alles zwischen Zellmembran und Zellkern: die Zellflüssigkeit (Cytosol) mit den Organellen darin.|Cytoplasma,Zytoplasma,Cytosol|zellkern
organell|b|Organell||Bauteil der Zelle mit eigener Aufgabe, oft von einer Membran umhüllt: zum Beispiel Mitochondrium, Golgi-Apparat oder Lysosom.|Organell|mito golgi lysosom
vesikel|b|Vesikel||Kleines Bläschen aus Membran, das Stoffe befördert. Bei der **Exozytose** verschmilzt es mit der Zellmembran und gibt den Inhalt nach außen ab, bei der **Endozytose** nimmt die Zelle etwas auf.|Vesikel,Exozytose,Endozytose|golgi synapse
zellwand|b|Zellwand||Feste Hülle außerhalb der Zellmembran. Bei Bakterien besteht sie aus Murein, bei Pflanzen aus Cellulose. Menschliche Zellen haben keine.|Zellwand,Murein|prokaryot
matrix|b|Matrix und Intermembranraum||Die **Matrix** ist der Innenraum des Mitochondriums, dort läuft der Citratzyklus. Der **Intermembranraum** liegt zwischen innerer und äußerer Membran, dorthin pumpt die Atmungskette Protonen.|Mitochondrienmatrix,Intermembranraum|atmungskette mito
substrat|b|Substrat||Der Stoff, den ein Enzym umsetzt. Er bindet am aktiven Zentrum. Sind alle Enzyme besetzt, bringt mehr Substrat nichts mehr: Sättigung.|Substrat|enzym km
sequenz|b|Sequenz||Reihenfolge der Bausteine: Basen in DNA und RNA oder Aminosäuren in einem Protein.|Sequenz,Basensequenz|dna translation
matrize|b|Matrize||Strang, der als Vorlage abgelesen wird. Der neue Strang wird passend dazu aufgebaut: A zu T (oder U), G zu C.|Matrize,Matrizenstrang|transkription replikation
population|b|Population||Lebewesen einer Art, die im selben Gebiet leben und sich miteinander fortpflanzen. Wandern Tiere oder Pollen ein und aus, nennt man das Genfluss.|Population,Genfluss|selektion hardy
rekombination|b|Rekombination||Neumischung vorhandener Erbanlagen, vor allem in der Meiose und bei der Befruchtung. Neue Allele entstehen dagegen nur durch Mutation.|Rekombination|meiose mutation
konvergenz|b|Konvergenz||Ähnliche Form durch ähnliche Lebensweise, nicht durch gemeinsame Vorfahren. Beispiel: die Stromlinienform von Hai und Delfin.|Konvergenz|homolog
natrium|b|Natrium und Kalium||Na^+^ ist außerhalb der Zelle häufig (etwa 140 mmol/l), K^+^ innerhalb. Dieses Gefälle treibt Nervenimpulse und viele Transporte an.|Natrium,Kalium|nakatpase ruhepotenzial
calcium|b|Calcium||Ca^2+^ löst in der Muskelzelle die Kontraktion aus und in der Synapse die Freigabe der Botenstoffe. Der größte Teil steckt in den Knochen.|Calcium|synapse
cyanid|b|Cyanid||Salz der Blausäure. Es blockiert den letzten Schritt der Atmungskette, sodass Sauerstoff nicht mehr genutzt werden kann.|Cyanid,Blausäure|atmungskette`,
  Medizin: `
erythrozyt|b|Erythrozyt||Rotes Blutkörperchen. Reife Erythrozyten des Menschen haben weder Zellkern noch Mitochondrien. Sie tragen Sauerstoff mit Hämoglobin und leben etwa 120 Tage.|Erythrozyt|sauerstoff bilirubin
plasmazelle|b|Plasmazelle||Ausgereifte B-Zelle, die große Mengen Antikörper herstellt. Deshalb hat sie besonders viel raues ER.|Plasmazelle|immun er
antibiotikum|b|Antibiotikum||Arzneistoff, der Bakterien tötet oder ihr Wachstum hemmt, etwa an der Zellwand oder am 70S-Ribosom. Gegen Viren wirkt er nicht.|Antibiotikum,Antibiotika|zellwand virus
arterie|b|Arterie und Vene||Arterien führen Blut vom Herzen weg, Venen zum Herzen hin. Das gilt unabhängig vom Sauerstoff: Die Lungenarterie führt sauerstoffarmes Blut.|Arterie,Vene|kreislauf
kapillare|b|Kapillare||Feinste Blutgefäße mit sehr dünner Wand. Hier werden Gase, Nährstoffe und Abfallstoffe zwischen Blut und Gewebe ausgetauscht.|Kapillare|arterie oedem
alveole|b|Lungenbläschen||Alveolen sind die winzigen Endkammern der Lunge. Durch ihre dünne Wand wandern O~2~ ins Blut und CO~2~ heraus, getrieben durch den Unterschied der Teildrücke.|Alveole,Lungenbläschen|sauerstoff transport
hypophyse|b|Hypophyse||Hirnanhangsdrüse. Sie gibt Steuerhormone ab, zum Beispiel TSH für die Schilddrüse und ACTH für die Nebennierenrinde. Darüber steht der Hypothalamus.|Hypophyse,Hypothalamus,ACTH,Steuerhormon|rueckkopplung cortisol
cortisol|b|Cortisol||Hormon der Nebennierenrinde. Es hebt den Blutzucker und dämpft Entzündungen. ACTH regt seine Bildung an, viel Cortisol bremst ACTH.|Cortisol,Cortison,Nebennierenrinde|hypophyse rueckkopplung
mukoviszidose|b|Mukoviszidose||Autosomal-rezessive Erbkrankheit. Ein Chloridkanal (CFTR) arbeitet nicht richtig, dadurch wird der Schleim in Lunge und Bauchspeicheldrüse zäh.|Mukoviszidose|erbgang
sichelzell|b|Sichelzellkrankheit||Erbkrankheit durch eine Punktmutation im Hämoglobin. Bei wenig Sauerstoff verformen sich die roten Blutkörperchen und verstopfen kleine Gefäße.|Sichelzellkrankheit,Sichelzellanämie|mutation erythrozyt
lokal|b|Lokalanästhetikum||Örtliches Betäubungsmittel. Es blockiert Natriumkanäle, so entsteht kein Aktionspotenzial und die Schmerzmeldung kommt nicht weiter.|Lokalanästhetikum,Lokalanästhetika|aktionspotenzial
befund|b|Befund||Ergebnis einer Untersuchung, zum Beispiel ein Blutwert oder ein Röntgenbild. Die Diagnose ist erst die Deutung der Befunde.|Befund|
beobachtung|b|Beobachtungsstudie||Hier wird nur beobachtet, nicht eingeteilt. Sie zeigt Zusammenhänge, beweist aber keine Ursache, weil ein dritter Faktor dahinterstecken kann.|Beobachtungsstudie,Korrelation|studie`,
} as const;
