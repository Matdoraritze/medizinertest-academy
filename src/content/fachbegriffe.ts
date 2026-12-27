/** Weitere Fachwörter für die Erklärung direkt im Text, gleiches Format wie die Grundbegriffe:
 *  id|Art|Titel|Formel|Text|Suchwörter|siehe auch */
export const FACHWORT = {
  Mathematik: `
bruch|b|Zähler und Nenner||Der Zähler steht über dem Bruchstrich, der Nenner darunter. Wird der Zähler größer, wächst der Bruch. Wird der Nenner größer, schrumpft er.|Zähler,Nenner|kehrwert
steigung|b|Steigung|Δy : Δx|Wie stark y zunimmt, wenn x um eins wächst. Steil heißt schnell, nicht viel. In einem Weg-Zeit-Diagramm ist die Steigung die Geschwindigkeit.|Steigung|geschwindigkeit kumuliert
logachse|b|Logarithmische Achse||Gleiche Abstände bedeuten gleiche Faktoren: 1, 10, 100 und dann 1000. Eine Gerade steht hier für exponentielles Wachstum.|logarithmische Skala|logarithmus exponentiell
ausreisser|b|Ausreißer||Ein Wert, der weit von allen anderen entfernt liegt. Er zieht den Mittelwert stark zu sich, den Median kaum.|Ausreißer|median mittelwert
indexwert|b|Index||Ein Startwert wird auf 100 gesetzt, alles andere steht im Verhältnis dazu. Index 120 heißt 20 % mehr als am Anfang. Die echte Menge verrät er nicht.|Index,Indexwert|prozent
punktwolke|b|Streudiagramm||Jeder Punkt steht für eine Messung mit zwei Werten. Steigt die Wolke von links nach rechts an, hängen beide Größen zusammen. Eine Ursache beweist das nicht.|Streudiagramm,Punktwolke|beobachtung
perzentil|b|Perzentil||Der Wert, unter dem ein bestimmter Anteil liegt. 90. Perzentil heißt: 90 % der Werte sind kleiner. Das 50. Perzentil ist der Median.|Perzentil,Quartil|median normalverteilung
wurzel|b|Wurzel|√(a²) = a|Umkehrung des Quadrierens: Welche Zahl ergibt mit sich selbst malgenommen den Wert? Vierfacher Wert unter der Wurzel heißt doppeltes Ergebnis.|Wurzel,Quadratwurzel|potenz
radius|b|Radius und Durchmesser|d = 2 · r|Der Radius reicht von der Mitte bis zum Rand, der Durchmesser einmal quer hindurch. Wer beide verwechselt, liegt bei der Fläche um den Faktor 4 daneben.|Radius,Durchmesser|kreis skalierung
quotient|b|Quotient||Ergebnis einer Division. Bleibt der Quotient zweier Größen immer gleich, sind sie proportional.|Quotient|proportional
stichprobe|b|Stichprobe||Teil einer größeren Gruppe, der untersucht wird. Je größer und je zufälliger ausgewählt, desto eher gilt das Ergebnis auch für alle.|Stichprobe|studie signifikanz
saettigung|b|Sättigung||Mehr bringt nichts mehr, weil alle Plätze besetzt sind. Im Diagramm wird die Kurve oben flach, zum Beispiel bei Enzymen oder beim Sauerstoff im Blut.|Sättigung,Plateau|km sauerstoff
bilanz|b|Bestand und Fluss||Der **Bestand** ist, was gerade da ist. Der **Fluss** ist, was pro Zeit dazukommt oder abgeht. Solange mehr zufließt als abfließt, wächst der Bestand, auch wenn der Zufluss schon sinkt.|Bestand,Zufluss,Abfluss,Bilanz|kumuliert steigung
schwellenwert|b|Schwellenwert||Erst ab diesem Wert passiert etwas: Eine Nervenzelle feuert, ein Test gilt als auffällig, Zucker erscheint im Harn.|Schwellenwert,Schwelle|aktionspotenzial sensitiv
ausgangswert|b|Ausgangswert||Der Wert am Anfang, auf den sich eine Prozentangabe bezieht. Wer stattdessen den Endwert nimmt, bekommt eine andere Prozentzahl.|Ausgangswert,Bezugswert,Bezugsgröße|prozent`,
  Physik: `
traegheit|b|Trägheit||Ein Körper behält Tempo und Richtung bei, solange keine Kraft auf ihn wirkt. Deshalb rutschst du beim Bremsen nach vorn.|Trägheit|kraft impuls
reibung|b|Reibung||Kraft, die bremst, wenn Flächen oder Flüssigkeitsschichten aneinander vorbeigleiten. Bewegungsenergie wird dabei zu Wärme.|Reibung,Reibungskraft|energieerhaltung
schwerpunkt|b|Schwerpunkt||Gedachter Punkt, an dem die gesamte Gewichtskraft angreift. Liegt er über der Standfläche, kippt der Körper nicht um.|Schwerpunkt|hebel
amplitude|b|Amplitude||Größter Ausschlag einer Schwingung. Beim Schall bestimmt sie die Lautstärke, die Frequenz dagegen die Tonhöhe.|Amplitude|welle frequenz
resonanz|b|Resonanz||Wird etwas genau in seiner Eigenfrequenz angestoßen, schaukelt sich die Schwingung stark auf. Im Innenohr schwingt deshalb für jede Tonhöhe eine andere Stelle.|Resonanz,Eigenfrequenz|frequenz basilarmembran
ultraschall|b|Ultraschall||Schall über 20.000 Hertz, für uns unhörbar. Echos von Gewebegrenzen ergeben das Bild, der Doppler-Effekt verrät die Strömung des Blutes. Ionisierende Strahlung ist nicht im Spiel.|Ultraschall|doppler frequenz
brennpunkt|b|Brennpunkt und Brennweite||Im **Brennpunkt** treffen sich Strahlen, die parallel auf eine Sammellinse fallen. Sein Abstand zur Linse heißt **Brennweite**. Je kürzer sie ist, desto stärker bricht die Linse.|Brennpunkt,Brennweite|linse brechkraft
reflexion|b|Reflexion||Eine Welle wird an einer Grenzfläche zurückgeworfen. Einfallswinkel und Ausfallswinkel sind gleich groß.|Reflexion,Einfallswinkel|totalreflexion brechung
nullpunkt|b|Absoluter Nullpunkt|0 K = −273,15 °C|Tiefer geht es nicht: Die Teilchen haben hier die kleinste mögliche Bewegungsenergie. Verhältnisse von Temperaturen stimmen nur, wenn du von hier aus in Kelvin zählst.|Nullpunkt|kelvin gasgleichung
schmelzwaerme|b|Schmelz- und Verdampfungswärme||Energie, die beim Schmelzen oder Verdampfen in den Stoff geht, **ohne** dass er wärmer wird. Beim Erstarren und Kondensieren wird sie wieder frei. Deshalb kühlt Schwitzen.|Schmelzwärme,Verdampfungswärme,Kondensationswärme|waerme phase
waermeleitung|b|Drei Wege der Wärme||**Leitung**: Teilchen stoßen ihre Nachbarn an. **Konvektion**: Warme Luft oder Flüssigkeit zieht weiter. **Strahlung**: Infrarot, das kein Material braucht.|Wärmeleitung,Konvektion,Wärmestrahlung,Infrarotstrahlung|waerme
viskositaet|b|Viskosität||Zähflüssigkeit: Honig hat eine hohe, Wasser eine niedrige. Doppelte Viskosität halbiert bei gleichem Druck den Durchfluss.|Viskosität,zähflüssig|stroemung reibung
laminar|b|Laminar und turbulent||**Laminar**: Die Schichten gleiten geordnet aneinander vorbei, in der Mitte am schnellsten. **Turbulent**: Wirbel, mehr Widerstand und hörbares Rauschen, etwa hinter einer Engstelle.|laminar,turbulent|stroemung stenose
ladung|b|Elektrische Ladung||Gibt es positiv und negativ, gemessen in Coulomb. Gleiche Ladungen stoßen sich ab, ungleiche ziehen sich an. Die kleinste freie Ladung ist die Elementarladung, 1,6 · 10^−19^ C.|Ladung,Elementarladung|coulomb ion
isolator|b|Leiter und Isolator||Im **Leiter** bewegen sich Ladungen frei, etwa Elektronen im Metall oder Ionen in Salzwasser. Ein **Isolator** lässt sie kaum durch, so wie die Myelinscheide am Nerv.|Isolator|ohm myelin
induktion|b|Induktion||Ändert sich das Magnetfeld in einer Leiterschleife, entsteht eine Spannung. Generator und Transformator arbeiten so.|Induktion,Transformator,Generator|magnetfeld stromstaerke
magnetfeld|b|Magnetfeld||Raum, in dem Magnete und bewegte Ladungen eine Kraft spüren. Jeder elektrische Strom ist von einem Magnetfeld umgeben.|Magnetfeld|mrt induktion
mrt|b|MRT und CT||**MRT**: starkes Magnetfeld und Radiowellen, keine ionisierende Strahlung, gut für Weichteile. **CT**: Röntgenbilder aus vielen Richtungen, schnell und gut für Knochen.|MRT,Kernspintomographie,Computertomographie|magnetfeld strahlenschutz
zentrifuge|b|Zentrifuge||Dreht Proben sehr schnell. Dichte, schwere Teile wandern nach außen, so trennt man zum Beispiel Blutzellen und Plasma.|Zentrifuge,Zentrifugation|winkelgeschwindigkeit blutplasma
luftdruck|b|Luftdruck||Auf Meereshöhe rund 1.013 hPa. Mit der Höhe sinkt er und mit ihm der Teildruck des Sauerstoffs. Der Anteil von 21 % O~2~ bleibt gleich.|Luftdruck,Atmosphärendruck,Umgebungsdruck|druck sauerstoff
vakuum|b|Vakuum||Raum ohne Teilchen. Licht breitet sich darin aus, Schall nicht, denn er braucht etwas, das schwingt.|Vakuum|welle schallwelle
schallwelle|b|Schall||Druckwelle, die in Luft rund 340 m/s schnell ist, in Wasser und Gewebe rund 1.500 m/s. Sie wandert, die Teilchen selbst schwingen nur hin und her.|Schall,Schallwelle,Schallgeschwindigkeit|welle dezibel`,
  Chemie: `
edelgas|b|Edelgas||Helium, Neon, Argon: Ihre Außenschale ist voll, deshalb reagieren sie kaum. Andere Atome gehen Bindungen ein, um denselben Zustand zu erreichen.|Edelgas|schale hauptgruppe
nichtmetall|b|Metall und Nichtmetall||Metalle geben Elektronen leicht ab und werden zu Kationen, Nichtmetalle nehmen sie auf. Zusammen ergeben sie meist ein Salz.|Nichtmetall|ion bindung
ammoniak|b|Ammoniak|NH~3~|Schwache Base: Das freie Elektronenpaar am Stickstoff nimmt ein Proton auf, es entsteht Ammonium, NH~4~^+^. Die Leber macht aus dem giftigen Ammoniak Harnstoff.|Ammoniak,Ammonium|broensted harnstoff
harnstoff|b|Harnstoff||Wenig giftiges Endprodukt beim Abbau von Aminosäuren. Er entsteht in der Leber und wird über die Niere ausgeschieden.|Harnstoff|ammoniak niere
ethanol|b|Ethanol|C~2~H~5~OH|Trinkalkohol. Die OH-Gruppe bildet Wasserstoffbrücken, deshalb mischt er sich mit Wasser. In der Leber wird er erst zu Ethanal, dann zu Essigsäure oxidiert.|Ethanol|alkohol hbruecke
essigsaeure|b|Essigsäure|CH~3~COOH|Schwache Säure: Nur ein kleiner Teil der Moleküle gibt sein Proton ab. Der Säurerest heißt Acetat.|Essigsäure,Acetat|pks puffer
salzsaeure|b|Salzsäure|HCl|Starke Säure, in Wasser vollständig in H^+^ und Cl^−^ zerfallen. Eine Lösung mit 0,1 mol/l hat deshalb pH 1. Der Magen bildet sie selbst.|Salzsäure|ph magen
natronlauge|b|Natronlauge|NaOH|Starke Base, in Wasser vollständig in Na^+^ und OH^−^ zerfallen. Mit Salzsäure entstehen Kochsalz und Wasser.|Natronlauge|neutral ph
kohlendioxid|b|Kohlenstoffdioxid|CO~2~|Entsteht bei der Zellatmung. Im Blut bildet es mit Wasser Kohlensäure. Wer zu wenig atmet, behält CO~2~ zurück, und das Blut wird saurer.|Kohlenstoffdioxid,Kohlendioxid,Kohlensäure|saeurebasen citrat
kohlenmonoxid|b|Kohlenmonoxid|CO|Farb- und geruchloses Gas. Es bindet mehr als 200-mal fester an Hämoglobin als Sauerstoff und verdrängt ihn.|Kohlenmonoxid|sauerstoff hypoxie
kochsalz|b|Kochsalz|NaCl|Natriumchlorid, ein Gitter aus Na^+^ und Cl^−^. In Wasser zerfällt es in seine Ionen. Eine Lösung mit 0,9 % ist isoton zum Blut.|Kochsalz,Natriumchlorid,Kochsalzlösung|osmose kristall
kristall|b|Kristall||Fester Stoff, dessen Teilchen ein regelmäßiges Gitter bilden. Die Energie, die man zum Zerlegen braucht, heißt Gitterenergie.|Kristall,Kristallgitter,Ionengitter,Gitterenergie|kochsalz bindung
loesungsmittel|b|Lösungsmittel||Stoff, in dem sich ein anderer verteilt, etwa Wasser oder Ethanol. Ähnliches löst sich in Ähnlichem: polar in polar, unpolar in unpolar.|Lösungsmittel|loeslich
faellung|b|Fällung und Niederschlag||Zwei gelöste Stoffe bilden zusammen einen schwer löslichen, der als Feststoff ausfällt. Beispiel: Ag^+^ und Cl^−^ ergeben weißes AgCl.|Fällung,Niederschlag|loeslich
indikator|b|Indikator||Farbstoff, der je nach pH-Wert seine Farbe wechselt und so den Endpunkt einer Titration zeigt.|Indikator|ph neutral
chromatographie|b|Chromatographie||Trennt ein Gemisch, weil seine Stoffe verschieden stark am festen Material haften und deshalb verschieden weit wandern.|Chromatographie,Chromatografie|gemisch gel
polymer|b|Polymer||Lange Kette aus vielen kleinen Bausteinen, den Monomeren. Proteine, DNA und Stärke sind Polymere.|Polymer,Monomer|protein dna staerke
radikal|b|Radikal||Teilchen mit einem ungepaarten Elektron. Es reagiert mit fast allem und kann DNA und Membranen schädigen.|Radikal|strahlenschutz mutation
aromat|b|Aromat||Ringförmiges Molekül, dessen Doppelbindungselektronen über den ganzen Ring verteilt sind, zum Beispiel Benzol. Das macht es besonders stabil.|Aromat,Benzol|mesomerie
hydrolyse|b|Hydrolyse und Kondensation||**Kondensation**: Zwei Moleküle verbinden sich, Wasser wird frei. **Hydrolyse**: Wasser spaltet die Bindung wieder. So arbeitet die Verdauung.|Hydrolyse|ester peptidbindung
substitution|b|Substitution, Addition, Eliminierung||**Substitution**: Ein Teil wird ausgetauscht. **Addition**: An eine Doppelbindung kommt etwas dazu. **Eliminierung**: Etwas wird abgespalten, eine Doppelbindung entsteht.|Substitution|doppelbindung
staerke|b|Stärke und Cellulose||Beide bestehen aus Glucose. **Stärke** ist der Vorrat der Pflanzen und für uns verdaulich. **Cellulose** ist anders verknüpft, bildet Fasern und bleibt für uns Ballaststoff.|Cellulose,Ballaststoff|zucker glykogen
glykogen|b|Glykogen||Stark verzweigte Kette aus Glucose, der Zuckerspeicher in Leber und Muskeln. Nicht verwechseln: Glucagon ist das Hormon, das ihn in der Leber abbauen lässt.|Glykogen|glucagon insulin
lactat|b|Lactat||Salz der Milchsäure. Es entsteht, wenn der Muskel ohne genug Sauerstoff Energie gewinnt. Dabei wird NAD^+^ wieder frei, und die Glykolyse kann weiterlaufen.|Lactat,Milchsäure|glykolyse nad
keton|b|Ketonkörper||Ersatzbrennstoff, den die Leber aus Fettsäuren bildet, wenn Zucker oder Insulin fehlt. In großer Menge machen Ketonkörper das Blut sauer.|Ketonkörper,Ketoazidose|diabetes saeurebasen
cholesterin|b|Cholesterin||Fettähnlicher Baustein tierischer Zellmembranen und Ausgangsstoff für Steroidhormone, Vitamin D und Gallensäuren. Zu viel LDL-Cholesterin fördert Ablagerungen in Arterien.|Cholesterin|membran arteriosklerose
vitamin|b|Vitamin||Stoff, den der Körper in kleinen Mengen braucht, aber nicht ausreichend selbst herstellt. A, D, E und K sind fettlöslich, C und die B-Vitamine wasserlöslich.|Vitamin|loeslich coenzym
eisen|b|Eisen||Sitzt als Fe^2+^ in der Mitte jeder Häm-Gruppe des Hämoglobins und bindet dort den Sauerstoff. Fehlt es, werden die roten Blutkörperchen klein und blass.|Eisen,Eisenmangel|erythrozyt anaemie
kohlenstoff|b|Kohlenstoff||Hat vier Außenelektronen und bildet deshalb vier Bindungen, auch mit sich selbst. So entstehen die Ketten und Ringe der organischen Moleküle.|Kohlenstoff,Kohlenstoffatom|kohlenwasserstoff hybrid
phosphat|b|Phosphat||Baustein von ATP, DNA und Membranen. Enzyme hängen Phosphatgruppen an Proteine und schalten sie damit an oder aus.|Phosphat,Phosphatgruppe|atp kinase`,
  Biologie: `
bakterium|b|Bakterium||Einzeller ohne Zellkern, meist 1 bis 5 µm groß. Seine DNA liegt als Ring frei im Zellinneren. Viele Bakterien sind nützlich, manche machen krank.|Bakterium,Bakterien,bakteriell|prokaryot antibiotikum
bakteriophage|b|Bakteriophage||Virus, das nur Bakterien befällt. Es setzt sich auf die Zellwand und spritzt sein Erbgut hinein.|Bakteriophage,Phage|virus bakterium
malaria|b|Malaria||Fieberkrankheit durch einzellige Parasiten, die eine Mücke überträgt. Sie vermehren sich in roten Blutkörperchen. Wer ein Sichelzell-Allel trägt, ist besser geschützt.|Malaria|sichelzell selektion
antigen|b|Antigen||Struktur, an die ein Antikörper oder eine Abwehrzelle genau passend bindet, zum Beispiel ein Stück der Hülle eines Virus.|Antigen|immun blutgruppe
fresszelle|b|Fresszelle||Weiße Blutzelle, die Erreger und Zellreste aufnimmt und verdaut, zum Beispiel ein Makrophage. Bruchstücke davon zeigt sie den T-Zellen.|Fresszelle,Makrophage,Makrophagen,Phagozytose|leukozyt antigen
tzelle|b|T-Zelle||Abwehrzelle, die im Thymus reift. **Helferzellen** geben anderen das Startsignal, **Killerzellen** töten befallene Körperzellen.|T-Zelle,T-Helferzelle,Helferzelle,T-Killerzelle,Killerzelle|immun fresszelle
gedaechtniszelle|b|Gedächtniszelle||Bleibt nach Impfung oder Infektion oft jahrelang im Körper. Beim nächsten Kontakt antwortet sie in Tagen statt Wochen.|Gedächtniszelle|impfung plasmazelle
stammzelle|b|Stammzelle||Kann sich immer wieder teilen und zu verschiedenen Zellarten werden. Im Knochenmark entstehen aus ihr alle Blutzellen.|Stammzelle,Vorläuferzelle|knochenmark
tumor|b|Tumor||Gewebe, das ungebremst wächst. **Gutartig** bleibt es am Ort, **bösartig** dringt es in die Umgebung ein und bildet Tochtergeschwülste, die Metastasen.|Tumor,Tumoren,Metastase|mutation apoptose
neuron|b|Nervenzelle||Am **Zellkörper** und an den **Dendriten** kommen Signale an, über das **Axon** laufen sie weiter zur nächsten Zelle.|Nervenzelle,Neuron,Axon,Dendrit|myelin synapse
neurotransmitter|b|Neurotransmitter||Botenstoff, der in der Synapse von einer Zelle zur nächsten wandert. Acetylcholin steuert den Skelettmuskel, Glutamat erregt, GABA hemmt.|Neurotransmitter,Botenstoff,Transmitter,Glutamat,GABA|synapse rezeptor
dopamin|b|Dopamin und Serotonin||Zwei Botenstoffe im Gehirn. **Dopamin** ist wichtig für Bewegung und Antrieb, bei Parkinson fehlt es. **Serotonin** beeinflusst Stimmung, Schlaf und den Darm.|Dopamin,Serotonin|neurotransmitter
rezeptor|b|Rezeptor||Protein, an das ein Botenstoff oder Medikament passend bindet und damit eine Wirkung auslöst. Auch Sinneszellen, die Licht oder Druck aufnehmen, heißen so.|Rezeptor|hormon agonist
refraktaerzeit|b|Refraktärzeit||Kurze Pause nach einem Aktionspotenzial, in der die Membran nicht erneut erregbar ist. Dadurch läuft das Signal nur in eine Richtung.|Refraktärzeit|aktionspotenzial
reflexbogen|b|Reflex||Schnelle Reaktion ohne Umweg über das Großhirn: Sinneszelle, sensible Nervenfaser, Rückenmark, motorische Nervenfaser, Muskel.|Reflex,Reflexbogen|rueckenmark
rueckenmark|b|Rückenmark||Nervenstrang im Wirbelkanal. Er leitet Befehle zu den Muskeln hinab und Empfindungen zum Gehirn hinauf. Einfache Reflexe schaltet er selbst.|Rückenmark|reflexbogen hirnrinde
hirnrinde|b|Großhirnrinde||Äußerste Schicht des Gehirns. Hier entstehen Wahrnehmung, Sprache und bewusste Bewegung. Die rechte Seite steuert die linke Körperhälfte und umgekehrt.|Großhirnrinde,Großhirn,Hirnrinde|rueckenmark kleinhirn
kleinhirn|b|Kleinhirn und Hirnstamm||Das **Kleinhirn** stimmt Bewegungen und Gleichgewicht ab. Der **Hirnstamm** steuert Atmung, Kreislauf und Schlucken.|Kleinhirn,Hirnstamm|hirnrinde gleichgewicht
pupille|b|Pupille und Iris||Die **Pupille** ist das Loch, durch das Licht ins Auge fällt. Muskeln der **Iris** machen es im Hellen eng und im Dunkeln weit.|Pupille,Iris|auge
gelberfleck|b|Gelber Fleck||Stelle des schärfsten Sehens in der Netzhaut, auch Macula genannt. In ihrer Mitte sitzen nur Zapfen. Im **blinden Fleck**, wo der Sehnerv austritt, gibt es gar keine Sinneszellen.|Macula,Fovea,Sehnerv|auge
basilarmembran|b|Basilarmembran||Schwingendes Band in der Hörschnecke. Hohe Töne bewegen es am Eingang, tiefe an der Spitze. Haarzellen darauf machen daraus Nervensignale.|Basilarmembran,Haarzelle|ohr frequenz
sarkomer|b|Sarkomer||Kleinste Baueinheit des Skelettmuskels, von Z-Scheibe zu Z-Scheibe. Beim Zusammenziehen gleitet **Aktin** zwischen **Myosin**, kein Faden wird kürzer.|Sarkomer,Aktin,Myosin|calcium atp
gegenspieler|b|Gegenspieler||Muskeln können nur ziehen. Deshalb arbeiten sie paarweise: Der Bizeps beugt den Arm, der Trizeps streckt ihn. Auch Hormone sind Gegenspieler, etwa Insulin und Glucagon.|Gegenspieler,Bizeps,Trizeps|sarkomer hebel
knorpel|b|Knorpel und Gelenk||Glattes, elastisches Gewebe überzieht die Knochenenden im Gelenk. Es hat keine eigenen Blutgefäße und heilt deshalb schlecht.|Knorpel,Gelenk|knochen
knochen|b|Knochen||Lebendes Gewebe, das ständig umgebaut wird: Osteoblasten bauen auf, Osteoklasten bauen ab. Er speichert fast das gesamte Calcium des Körpers.|Knochen,Osteoblast,Osteoklast|calcium knochenmark
knochenmark|b|Knochenmark||Weiches Gewebe im Inneren mancher Knochen. Im roten Mark entstehen rote und weiße Blutzellen und die Blutplättchen.|Knochenmark|stammzelle erythrozyt
keimzelle|b|Eizelle und Spermium||Keimzellen mit halbem Chromosomensatz: 23 statt 46. Verschmelzen sie, entsteht die Zygote mit 46 Chromosomen.|Keimzelle,Eizelle,Spermium,Spermien,Zygote|meiose chromosom
plazenta|b|Plazenta||Mutterkuchen. Hier tauschen Mutter und Kind Sauerstoff, Nährstoffe und Abfallstoffe aus, ohne dass sich ihr Blut mischt.|Plazenta|kapillare rhesus
exon|b|Exon und Intron||**Exons** bleiben in der reifen mRNA, **Introns** werden beim Spleißen herausgeschnitten. Verschieden kombiniert liefert ein Gen so mehrere Proteine.|Exon,Intron,Spleißen|transkription
helikase|b|Helikase, Polymerase, Ligase||Drei Werkzeuge der DNA-Verdopplung: Die **Helikase** trennt die Stränge, die **Polymerase** baut neue, die **Ligase** verklebt die Stücke.|Helikase|replikation
nukleotid|b|Nukleotid||Baustein von DNA und RNA: Base, Zucker und Phosphat. ATP ist ebenfalls eins.|Nukleotid,Nukleinsäure|dna atp
uracil|b|Uracil||Base, die in RNA dort steht, wo die DNA Thymin hat. Sie paart sich mit Adenin.|Uracil|dna transkription
histon|b|Chromatin und Histone||Im Zellkern ist die DNA um Proteine gewickelt, die **Histone**. Das Ganze heißt **Chromatin**. Nur locker gepackte Abschnitte lassen sich ablesen.|Chromatin,Histon|chromosom
telomer|b|Telomer||Schutzkappe am Ende der Chromosomen. Bei jeder Teilung wird sie etwas kürzer, bis die Zelle sich nicht mehr teilt.|Telomer|chromosom replikation
spindel|b|Spindelapparat||Fasern aus Mikrotubuli, die bei der Zellteilung die Chromosomen zu den Polen ziehen. Manche Krebsmittel blockieren ihn.|Spindelapparat,Mikrotubuli|mitose
fotosynthese|b|Fotosynthese|6 CO~2~ + 6 H~2~O → C~6~H~12~O~6~ + 6 O~2~|Pflanzen bauen mit Lichtenergie aus Kohlenstoffdioxid und Wasser Zucker auf. Der frei werdende Sauerstoff stammt aus dem Wasser.|Fotosynthese,Photosynthese,Chlorophyll|glucose atmungskette
gaerung|b|Gärung||Energie ohne Sauerstoff. Sie liefert nur 2 ATP pro Glucose. Hefe bildet dabei Ethanol, unser Muskel Lactat.|Gärung|lactat glykolyse
genkopplung|b|Genkopplung||Gene, die auf demselben Chromosom nah beieinanderliegen, werden meist gemeinsam vererbt. Je weiter sie entfernt sind, desto öfter trennt sie das Crossing-over.|Genkopplung,Crossing-over|rekombination mendel
trisomie|b|Trisomie||Ein Chromosom ist dreimal statt zweimal vorhanden, weil es sich in der Meiose nicht getrennt hat. Beispiel: Trisomie 21.|Trisomie,Monosomie,Nondisjunction|meiose chromosom
konduktorin|b|Überträger eines Merkmals||Person mit einem unauffälligen und einem veränderten Allel für ein rezessives Merkmal. Sie ist selbst nicht krank, kann das Allel aber weitergeben.|Überträger,Überträgerin,Konduktorin|erbgang mendel
kinase|b|Kinase||Enzym, das eine Phosphatgruppe von ATP auf ein anderes Molekül überträgt. So werden Signale in der Zelle weitergegeben.|Kinase|phosphat enzym
coenzym|b|Coenzym||Kleiner Helfer, ohne den ein Enzym nicht arbeitet, zum Beispiel NAD^+^ oder Coenzym A. Viele entstehen aus Vitaminen.|Coenzym,Cofaktor|enzym vitamin
affinitaet|b|Affinität||Wie fest zwei Moleküle aneinander binden. Hohe Affinität heißt: Schon eine kleine Konzentration reicht. Beim Enzym zeigt sie sich an einem kleinen K~M~.|Affinität|km rezeptor
proteinfaltung|b|Proteinfaltung||**Primär**: Reihenfolge der Aminosäuren. **Sekundär**: α-Helix und β-Faltblatt. **Tertiär**: räumliche Form der ganzen Kette. **Quartär**: mehrere Ketten zusammen, wie beim Hämoglobin.|Proteinfaltung,Primärstruktur,Sekundärstruktur,Tertiärstruktur,Quartärstruktur,Faltblatt,Helix|protein disulfid
signalweg|b|Second Messenger||Bote innerhalb der Zelle, zum Beispiel cAMP. Ein Hormon dockt außen an, innen wird das Signal vielfach verstärkt.|cAMP,Signalweg|hormon rezeptor
epithel|b|Epithel||Deckgewebe, das Flächen auskleidet: Haut, Darm, Atemwege. Die Zellen sitzen dicht an dicht und regeln, was hindurchkommt.|Epithel,Schleimhaut|darmzotten membran
evolution|b|Evolution||Veränderung der Erbanlagen einer Population über viele Generationen. Mutation und Rekombination liefern die Vielfalt, die Selektion wählt aus.|Evolution|selektion drift`,
  Medizin: `
aorta|b|Aorta||Hauptschlagader. Sie entspringt der linken Herzkammer. Weil ihre Wand elastisch ist, macht sie aus den Stößen des Herzens einen gleichmäßigeren Strom.|Aorta,Hauptschlagader|arterie herzkammer
herzkammer|b|Vorhof und Herzkammer||Die **Vorhöfe** sammeln Blut, die **Kammern** werfen es aus. Rechts geht es zur Lunge, links in den Körper. Die linke Wand ist dicker, weil sie mehr Druck aufbaut.|Vorhof,Vorhöfe,Herzkammer|herzzyklus herzklappe
herzklappe|b|Herzklappe||Ventil, das Blut nur in eine Richtung lässt. Segelklappen liegen zwischen Vorhof und Kammer, Taschenklappen am Ausgang. Allein der Druckunterschied öffnet und schließt sie.|Herzklappe,Segelklappe,Taschenklappe,Mitralklappe,Aortenklappe|herzzyklus stenose
sinusknoten|b|Sinusknoten||Taktgeber im rechten Vorhof. Er erregt sich selbst, in Ruhe etwa 60- bis 80-mal pro Minute. Der AV-Knoten gibt das Signal verzögert an die Kammern weiter.|Sinusknoten,AV-Knoten|ekg herzzyklus
ekg|b|EKG||Zeichnet die elektrische Erregung des Herzens auf. **P**: Die Vorhöfe werden erregt. **QRS**: Die Kammern werden erregt. **T**: Die Kammern erholen sich.|EKG,Elektrokardiogramm|sinusknoten herzzyklus
koronar|b|Herzkranzgefäße||Koronararterien, die den Herzmuskel selbst versorgen. Links fließt das Blut vor allem dann, wenn das Herz erschlafft. Bei schnellem Puls bleibt dafür weniger Zeit.|Koronararterie,Herzkranzgefäß,Herzkranzgefäße|herzinfarkt arteriosklerose
herzinfarkt|b|Herzinfarkt||Ein Herzkranzgefäß ist verschlossen, der Muskel dahinter bekommt keinen Sauerstoff und stirbt ab. Troponin im Blut zeigt den Schaden.|Herzinfarkt,Troponin,Infarkt|koronar thrombose
arteriosklerose|b|Arteriosklerose||Fett, Entzündungszellen und Kalk lagern sich in der Arterienwand ab. Das Gefäß wird eng und steif. Reißt die Ablagerung auf, bildet sich ein Gerinnsel.|Arteriosklerose,Atherosklerose|stenose cholesterin
stenose|b|Stenose||Engstelle in einem Gefäß oder an einer Klappe. Halber Radius heißt bei gleichem Druck nur ein Sechzehntel des Durchflusses.|Stenose|stroemung arteriosklerose
schlaganfall|b|Schlaganfall||Ein Teil des Gehirns fällt aus, weil ein Gefäß verstopft ist oder, seltener, platzt. Die Lähmung zeigt sich auf der Gegenseite des Körpers.|Schlaganfall|hirnrinde thrombose
anaemie|b|Anämie||Blutarmut: zu wenig Hämoglobin. Ursachen sind zum Beispiel Eisenmangel, Blutverlust oder ein zu schneller Abbau der roten Blutkörperchen.|Anämie,Blutarmut|eisen erythrozyt
haematokrit|b|Hämatokrit||Anteil der Blutzellen am Blutvolumen, normal etwa 37 bis 50 %. Er steigt auch bei Flüssigkeitsmangel, ohne dass mehr Zellen da sind.|Hämatokrit|erythrozyt blutplasma
leukozyt|b|Leukozyt||Weißes Blutkörperchen. Zu den Leukozyten gehören Fresszellen, B-Zellen und T-Zellen. Bei einer Infektion steigt ihre Zahl meist an.|Leukozyt,Lymphozyt|immun fresszelle
thrombozyt|b|Blutplättchen||Thrombozyten sind Zellbruchstücke ohne Kern. Sie heften sich an verletzte Gefäßwände und bilden den ersten, noch lockeren Pfropf.|Thrombozyt,Blutplättchen|gerinnung
blutplasma|b|Blutplasma und Serum||**Plasma** ist der flüssige Teil des Blutes mit den Gerinnungsfaktoren. **Serum** ist das, was nach der Gerinnung übrig bleibt, also Plasma ohne Fibrinogen.|Blutplasma,Serum,Plasma|gerinnung albumin
albumin|b|Albumin||Häufigstes Eiweiß im Blutplasma, in der Leber gebildet. Es hält Wasser in den Gefäßen und trägt viele Medikamente.|Albumin|oedem leber
lymphe|b|Lymphe und Lymphknoten||Überschüssige Gewebsflüssigkeit fließt als **Lymphe** durch eigene Gefäße zurück ins Blut. In den **Lymphknoten** treffen Abwehrzellen auf Erreger.|Lymphe,Lymphknoten|immun oedem
milz|b|Milz||Filtert das Blut, baut alte rote Blutkörperchen ab und beherbergt viele Abwehrzellen.|Milz|erythrozyt bilirubin
leber|b|Leber||Zentrale des Stoffwechsels: Sie speichert Zucker, bildet Galle und Bluteiweiße und entgiftet. Über die Pfortader bekommt sie, was der Darm aufnimmt.|Leber|pfortader galle glykogen
pfortader|b|Pfortader||Vene, die nährstoffreiches Blut vom Darm zuerst zur Leber bringt. Deshalb wird ein geschlucktes Medikament oft schon dort teilweise abgebaut.|Pfortader|leber bioverfuegbarkeit
galle|b|Galle||Flüssigkeit aus der Leber, gespeichert in der Gallenblase. Gallensäuren zerteilen Fett in feine Tröpfchen, damit Lipasen angreifen können.|Galle,Gallenblase,Gallensäure|mizelle leber
pankreas|b|Bauchspeicheldrüse||Macht zweierlei: Verdauungsenzyme für den Dünndarm und Hormone fürs Blut. Ihre β-Zellen bilden Insulin, ihre α-Zellen Glucagon.|Bauchspeicheldrüse,Pankreas|insulin glucagon
magen|b|Magen||Salzsäure mit pH 1 bis 2 tötet Keime und aktiviert Pepsin, das Eiweiß spaltet. Eine Schleimschicht schützt die Wand.|Magen,Magensäure,Magensaft,Pepsin|salzsaeure
darmzotten|b|Dünndarm und Darmzotten||Hier wird der größte Teil der Nahrung aufgenommen. Falten, Zotten und Mikrovilli vergrößern die Oberfläche um ein Vielfaches.|Dünndarm,Darmzotte,Darmzotten,Mikrovilli|epithel
schilddruese|b|Schilddrüse||Bildet aus Iod die Hormone T~3~ und T~4~, die den Grundumsatz steigern. TSH aus der Hypophyse regt sie an, viel T~4~ bremst TSH.|Schilddrüse|rueckkopplung hypophyse
struma|b|Struma||Vergrößerte Schilddrüse, auch Kropf genannt. Häufige Ursache ist Iodmangel: Viel TSH regt das Gewebe zum Wachsen an.|Struma,Iodmangel|schilddruese
adrenalin|b|Adrenalin||Stresshormon aus dem Nebennierenmark. Es steigert Herzfrequenz und Blutzucker und weitet die Bronchien.|Adrenalin,Noradrenalin|vegetativ
glucagon|b|Glucagon||Hormon der Bauchspeicheldrüse und Gegenspieler von Insulin. Es hebt den Blutzucker, indem die Leber Glykogen abbaut und neuen Zucker bildet.|Glucagon|glykogen insulin
diabetes|b|Diabetes||Dauerhaft zu hoher Blutzucker. **Typ 1**: Es fehlt Insulin, weil die bildenden Zellen zerstört sind. **Typ 2**: Die Zellen sprechen zu schwach auf Insulin an.|Diabetes,Insulinresistenz|insulin glucagon
glomerulus|b|Glomerulus||Knäuel aus Kapillaren am Anfang jedes Nephrons. Der Blutdruck presst in beiden Nieren rund 180 Liter am Tag heraus, Zellen und große Eiweiße bleiben zurück.|Glomerulus,Filtration,Primärharn|niere clearance
aldosteron|b|Aldosteron und ADH||**Aldosteron** holt in der Niere Natrium zurück, Wasser folgt. **ADH** lässt Wasserkanäle einbauen: Der Harn wird weniger und konzentrierter.|Aldosteron,ADH,Aquaporin|niere blutdruck
harn|b|Harn||Flüssigkeit, die die Niere ausscheidet, etwa 1,5 Liter am Tag. Normal enthält er Harnstoff und Salze, aber keinen Zucker und kaum Eiweiß.|Harn,Urin|niere harnstoff
dialyse|b|Dialyse||Blutwäsche, wenn die Nieren versagen. Kleine Stoffe wie Harnstoff wandern durch eine Membran ins Spülwasser, Eiweiße und Zellen bleiben im Blut.|Dialyse|niere membran
zwerchfell|b|Zwerchfell||Wichtigster Atemmuskel. Zieht es sich zusammen, wird es flach, der Brustraum größer, und Luft strömt ein.|Zwerchfell|alveole gasgleichung
atemvolumen|b|Atemzugvolumen und Vitalkapazität||**Atemzugvolumen**: Luft pro normalem Atemzug, etwa 0,5 l. **Vitalkapazität**: so viel, wie du nach tiefstem Einatmen höchstens ausatmen kannst. Ein Rest bleibt immer in der Lunge.|Atemzugvolumen,Vitalkapazität,Residualvolumen|alveole zwerchfell
asthma|b|Asthma||Die Bronchien sind überempfindlich und verengen sich anfallsweise. Vor allem das Ausatmen fällt dann schwer.|Asthma|histamin adrenalin
histamin|b|Histamin||Botenstoff aus Mastzellen. Er weitet Gefäße, macht sie durchlässig und löst Juckreiz und Schwellung aus.|Histamin,Mastzelle|allergie
allergie|b|Allergie||Überreaktion der Abwehr auf harmlose Stoffe. Beim ersten Kontakt bilden sich IgE-Antikörper, erst bei einem späteren kommt die Reaktion. Die schwerste Form ist die Anaphylaxie.|Allergie,allergisch,Anaphylaxie|histamin immun
entzuendung|b|Entzündung||Antwort des Gewebes auf Schaden oder Erreger: Rötung, Wärme, Schwellung, Schmerz, gestörte Funktion.|Entzündung|histamin leukozyt
fieber|b|Fieber||Das Gehirn stellt den Sollwert der Körpertemperatur höher. Beim Anstieg friert man, beim Abfall schwitzt man. Bei Überhitzung bleibt der Sollwert dagegen gleich.|Fieber|rueckkopplung entzuendung
infektion|b|Infektion und Inkubationszeit||**Infektion**: Erreger dringen ein und vermehren sich. **Inkubationszeit**: Zeit von der Ansteckung bis zu den ersten Beschwerden.|Infektion,Inkubationszeit|virus bakterium
resistenz|b|Resistenz||Ein Erreger übersteht ein Medikament. Die Mutation entsteht zufällig, das Medikament wählt nur aus. Bakterien geben Resistenzgene auch untereinander weiter.|Resistenz,Resistente,Antibiotikaresistenz,Resistenzgen,Resistenzmutation|antibiotikum selektion
autoimmun|b|Autoimmunerkrankung||Die Abwehr greift eigenes Gewebe an, etwa die insulinbildenden Zellen beim Typ-1-Diabetes oder die Myelinscheiden bei Multipler Sklerose.|Autoimmunerkrankung,Autoimmunkrankheit,Sklerose|immun diabetes
agonist|b|Agonist und Antagonist||Ein **Agonist** bindet an den Rezeptor und löst die Wirkung aus. Ein **Antagonist** bindet, löst nichts aus und versperrt den Platz.|Agonist,Antagonist|rezeptor
wirkstaerke|b|Wirkstärke und Wirksamkeit||**Wirkstärke**: Wie wenig genügt für die halbe Wirkung? **Wirksamkeit**: Wie groß ist die Wirkung höchstens? Eine Kurve weiter links ist stärker, eine höhere wirksamer.|Wirkstärke,Wirksamkeit|agonist dosis
bioverfuegbarkeit|b|Bioverfügbarkeit||Anteil einer Dosis, der unverändert im Blut ankommt. In die Vene gegeben sind es 100 %, als Tablette meist weniger.|Bioverfügbarkeit,intravenös|pfortader dosis
betablocker|b|Betablocker||Besetzen die Rezeptoren, an denen Adrenalin das Herz antreibt. Puls und Blutdruck sinken.|Betablocker|adrenalin agonist
acehemmer|b|ACE-Hemmer||Bremsen das Enzym, das Angiotensin II bildet. Die Gefäße bleiben weiter, es entsteht weniger Aldosteron, der Blutdruck sinkt.|ACE-Hemmer,Angiotensin|blutdruck aldosteron
heparin|b|Heparin||Hemmt die Gerinnung sofort, weil es ein körpereigenes Bremseiweiß verstärkt. Vorhandene Gerinnsel löst es nicht auf.|Heparin|gerinnung thrombose
salicyl|b|Acetylsalicylsäure||Hemmt Enzyme, die Schmerz- und Entzündungsstoffe bilden, und macht Blutplättchen für ihre ganze Lebensdauer weniger klebrig.|Acetylsalicylsäure|thrombozyt entzuendung
diuretikum|b|Diuretikum||Entwässerndes Medikament. Die Niere scheidet mehr Salz und dadurch mehr Wasser aus.|Diuretikum,Diuretika|niere oedem
symptom|b|Symptom und Syndrom||**Symptom**: einzelnes Krankheitszeichen, zum Beispiel Husten. **Syndrom**: mehrere Zeichen, die typischerweise gemeinsam auftreten.|Symptom,Syndrom|befund
chronisch|b|Akut und chronisch||**Akut**: beginnt plötzlich und dauert meist kurz. **Chronisch**: entwickelt sich langsam und bleibt lange.|akut,chronisch|symptom
diagnose|b|Anamnese, Diagnose, Prognose||**Anamnese**: das Gespräch zur Vorgeschichte. **Diagnose**: die erkannte Krankheit. **Prognose**: der erwartete Verlauf.|Anamnese,Diagnose,Prognose|befund symptom
nebenwirkung|b|Nebenwirkung||Unerwünschte Wirkung eines Medikaments bei richtiger Anwendung. Wie häufig sie ist, entscheidet mit darüber, ob der Nutzen überwiegt.|Nebenwirkung|risiko dosis
hypoxie|b|Hypoxie||Sauerstoffmangel im Gewebe. Die Ursache kann in der Lunge, im Blut, im Kreislauf oder in der Zelle selbst liegen.|Hypoxie,Sauerstoffmangel|sauerstoff
zyklus|b|Östrogen und Progesteron||**Östrogen** baut in der ersten Hälfte des Zyklus die Gebärmutterschleimhaut auf. Nach dem Eisprung hält **Progesteron** sie bereit. Sinkt es wieder ab, setzt die Blutung ein.|Östrogen,Progesteron,Eisprung,Gebärmutterschleimhaut|hormon rueckkopplung
osteoporose|b|Osteoporose||Der Knochen verliert Masse und bricht leichter, weil mehr ab- als aufgebaut wird.|Osteoporose|knochen
hirnschranke|b|Blut-Hirn-Schranke||Dicht verbundene Zellen der Hirngefäße lassen nur ausgewählte Stoffe ins Gehirn. Kleine fettlösliche Stoffe kommen leichter hindurch.|Blut-Hirn-Schranke|loeslich epithel`,
} as const;
