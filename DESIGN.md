# Design der Medizinertest Academy

**Design Read:** Lern-App für junge Leute vor einer wichtigen Prüfung, als gezeichnete Unterwasserwelt.
Dial: ENERGY 2 / RHYTHM 2 / MOTION 2. Bosskämpfe: ENERGY 3 / RHYTHM 3 / MOTION 3. Aufgaben und Prüfungen: MOTION 1, dort zählt Konzentration.

## Idee: Unter der Oberfläche
Lotte ist ein Axolotl. Axolotl leben im See. Also ist die App ein See: Oben ist es hell, unten dunkel, und wer lernt, taucht tiefer.
Zwei Motive kehren überall wieder und gehören nur zu dieser App:

1. **Die Wasserlinie.** Eine ruhige Welle trennt Luft und Wasser: am Start, auf der Startseite, im Lernpfad, beim Ergebnis, im App-Symbol.
2. **Das Bullauge.** Jeder Lernbereich ist ein runder Blick in seine eigene Welt. Der Rand ist zugleich der Fortschrittsring. Beim Antippen wächst das Bullauge zur Seite.

Belohnung ist immer eine **Perle**. Bestandene Lektionen reihen sich im Pfad zu einer Perlenkette.

## Licht und Tiefe
Es gibt genau **ein Licht**, es kommt von oben links. Es trifft Wasser, Meeresboden, Lotte, Perlen und Tasten gleich. Wo es nicht hinkommt, wird es dunkler, nie grau.

- **Fünf Tiefen.** Jede Hauptseite beginnt randlos in ihrer eigenen Wassertiefe: Heute an der Oberfläche, Lernen im flachen Wasser, Training am Riff, Prüfung in der Tiefsee, Profil vor Lottes Bullauge. Darunter steigt der helle Grund mit einer Wellenkante auf. Wer den Reiter wechselt, taucht ab oder auf.
- **Drei Ebenen.** Ferne, Bühne, unscharfer Vordergrund. Der Vordergrund ist nur Pflanze oder Fels am Rand und verdeckt nie Text.
- **Wasserlicht** (`components/licht.tsx`) rechnet Lichtnetz und Strahlen live, höchstens eines je Seite, mit halber Auflösung und nur im sichtbaren Bereich. Ohne WebGL bleiben die gezeichneten Strahlen.
- **Schrift hat Vorrang.** Über dem Titel eines Kopfs steht nie ein Motiv. Hinter weißer Schrift auf dem Meeresgrund wird das Wasser tiefer, das Lichtnetz spielt daneben weiter.
- **Tasten haben eine Kante.** Der volle Knopf ist oben heller und steht auf seiner dunkleren Unterkante; beim Drücken sinkt er darauf. Nur der volle Knopf hat das.
- **Schatten folgen der echten Sonne.** Morgens fallen sie nach der einen Seite, abends nach der anderen, mittags sind sie kurz (`core/schatten.ts`). Sie bleiben kurz genug, dass keine Karte schief wirkt.
- **Schatten sind Wasser**, also petrol und weich, nie schwarz. Karten liegen knapp über dem Grund, die Reiterleiste schwebt.

## Körper
Lotte, die Bosse, die Höhle und die Truhe sind Körper, keine Bilder (`lib/wesen.ts`). Eine einzige Bühne rechnet alle Figuren im selben Licht.

- **Dieselbe Lotte.** Die 3D-Fassung hat dieselben Farben, denselben Umriss und dieselben Entwicklungsstufen wie die gezeichnete. Kann ein Gerät kein 3D, bleibt die gezeichnete.
- **Weich und matt.** Haut streut Licht, sie glänzt nicht wie Plastik. Nur Augen, Glas und Perlen haben einen harten Glanzpunkt.
- **Sie reagiert, sie führt nichts vor.** Augen und Kopf folgen dem Finger, Kiemen haben Masse und schwingen nach. Hinter Aufgaben ist sie still.
- **Ein Gefühl je Lage.** `core/gefuehle.ts` legt fest, wann welches Gesicht kommt. Kein Gesicht zufällig, keins als Vorwurf.
- **Schwache Geräte** bekommen erst weniger Auflösung, dann weniger Bilder, dann ein Standbild.

## Plakate
Jeder Bereich und jeder Boss hat ein Plakat im Hochformat 2 : 3, gemalt aus derselben 3D-Szene mit Pinselstrich und eigenem Schriftzug. Es ist Kopf der Bereichsseite, Vorspann vor dem Boss und Sammelstück. Text über einem Plakat steht immer auf dunklem Grund.

## Räume
Neben den Hauptseiten gibt es Räume, die man an ihrem Bild erkennt:

- **Tauchraum** (`components/tauchraum.tsx`): Kurven, Fälle, Reisen, Wahr oder falsch, Abendfrage. Die Szene füllt den ganzen Bildschirm, davor liegt genau eine Karte. Beim Fall-Detektiv ist das Wasser dunkel und wird mit jedem Hinweis heller.
- **Tauchkarte** (`screens/plan.tsx`): ein Seil von der Oberfläche bis zum Testtag am Meeresboden. Jede Station ist eine Woche, Lotte hängt dort, wo der eigene Stand ist, eine Linie zeigt heute.
- **Filmregal** (`screens/film.tsx`): das Plakat des nächsten Films groß, die anderen als echte Standbilder nach Themen.

- **Lottes Zuhause** (`screens/hoehle.tsx`): eine Höhle mit acht festen Plätzen. Was dort steht, ist erlernt, nie gekauft.
- **Kampfarena** (`components/kino.tsx`): Boss, Lotte und Arena in einer Szene mit einer Kamera. Druckwellen und Blitze liegen als zweiter Durchgang darüber und fallen auf schwachen Geräten zuerst weg.
- **Leuchttisch** (Röntgenblick, Reise ins Kleine): ein Bild, eine Lupe oder ein Zoom, daneben genau ein erklärter Ort.
- **Bühne** (Lottes Theater): Vorhang, ein Requisit je Szene, ein Satz in der Sprechblase.
- **Meeresgrund** (`screens/truhe.tsx`): nur die Truhe, sonst nichts. Der Inhalt steht fest, es gibt kein Glücksspiel und keinen Ablauf.

## Übersicht
- Jede Hauptseite beantwortet eine Frage: Heute = was jetzt, Lernen = welcher Stoff, Training = was üben, Prüfung = wie am Testtag, Profil = wo stehe ich.
- Auf der Startseite gibt es genau einen gefüllten Knopf. Er ist auf jedem Telefon ohne Scrollen zu sehen.
- Kein Eingang steht zweimal da. Wer etwas Neues anbaut, räumt dafür etwas anderes weg: Die fünf Hauptseiten haben zusammen höchstens 68 Bedienelemente, ein Test zählt nach.
- Jede Funktion ist in höchstens drei Schritten erreichbar, ein einzelner Film, Fall oder Versuch in vier.
- Was man anfasst statt liest, liegt zusammen unter Bibliothek → Ausprobieren.
- Sammelsachen (Pokale, Vitrine, Album, Plakate) liegen zusammen unter Profil → Sammlung. Sie bekommen keinen eigenen Reiter.
- Fortschritt steht als große Zahl da, nicht als Satz.

## Farbe
Drei Kernfarben und ein Akzent:

| Rolle | Hell | Dunkel | Wofür |
|---|---|---|---|
| Grund | helles Seewasser | Nachtwasser | Fläche hinter allem |
| Tinte | tiefes Petrol | Schaum | Text und Symbole |
| Wasser | Verlauf je Welt | Verlauf je Welt | Szenen, eine Welt pro Bildschirm |
| Akzent | Kiemenrot | Kiemenrot | der eine wichtige Knopf, aktiver Reiter |

- Die Farbe eines Bereichs erscheint nur bei Dingen, die zu ihm gehören. Übersichten bleiben ruhig.
- Grün, Rot und Gold sind für richtig, falsch und Belohnung reserviert, immer mit Symbol oder Text.
- Verläufe gibt es nur als Wassertiefe: oben heller, unten dunkler. Weißer Text steht nur auf Stellen, die dunkel genug sind (mindestens 4,5 : 1, große Titel 3 : 1).

## Schrift
Gabarito für Überschriften und Zahlen: rund wie Lotte, aber fest genug für eine Prüfungs-App. Atkinson Hyperlegible Next für alles, was gelesen wird: Sie wurde für Lesbarkeit entworfen.
Stufen: 40 / 32 / 24 / 20 / 17 / 15 / 13 px. Nichts darunter. Überschriften eng gesetzt, Lesetext mit 1,55 Zeilenhöhe und höchstens 66 Zeichen.

## Fläche
- Abstände: 4, 8, 12, 16, 24, 32, 48.
- Rundungen: 12 (klein), 20 (Knopf, Kachel), 28 (Karte, Blatt). Kreise nur für Bullaugen, Perlen und runde Knöpfe.
- Karten liegen knapp über dem Grund, mit einem breiten, kaum sichtbaren Wasserschatten. Deutlichen Schatten bekommt nur, was wirklich schwebt: Reiterleiste, Blätter, Hinweise, Knoten im Wasser.
- Kein Kasten im Kasten. Symbole stehen frei, ohne farbiges Quadrat dahinter.
- Zeilenlisten liegen auf jeder Seite gleich: eine Karte, Zeilen mit Trennlinie, Symbol links, Pfeil rechts.

## Symbole
Eigener Satz, weich wie Lotte: eine getönte Form, darüber eine runde Linie. Jedes Symbol zeigt die Sache selbst.

## Bewegung
Jede Bewegung hat einen Zweck:

| Bewegung | Zweck |
|---|---|
| Bullauge wächst zur Seite | zeigt, wo man herkommt |
| Knöpfe federn | bestätigt den Tipp |
| Perle steigt nach richtiger Antwort zum Balken | verbindet Antwort und Fortschritt |
| sanftes Wackeln bei falsch | Rückmeldung ohne Strafe |
| XP und Perlen fliegen in die Anzeige | zeigt, wo die Belohnung landet |
| Balken und Ringe füllen sich beim Sichtbarwerden | lenkt den Blick auf den Wert |
| Licht und wenige Blasen im Hintergrund | macht die Szene zum Wasser, sehr langsam, nie hinter Aufgaben |
| Wasserlicht | macht aus der Zeichnung einen Raum; langsam, steht im Abendmodus und fehlt bei Aufgaben |
| Reiterwechsel ab oder auf | zeigt, dass jede Hauptseite eine eigene Tiefe hat |
| Perle in der Reiterleiste | wandert zum aktiven Reiter |
| Bosskampf | Höhepunkt eines Pfads, darf laut sein |
| Erklärfilm | Regler und Grafik laufen gekoppelt, man schiebt die Zeit selbst |
| Lösungsweg in der Abbildung | jede Markierung erscheint mit dem Satz, der sie erklärt |
| Koralle verliert Farbe | zeigt Vergessen, ohne zu strafen |
| Wochenrückblick | läuft von allein weiter, lässt sich anhalten und zurückblättern |
| Blackout | Dunkelheit ist sein Vorteil: Jeder Treffer macht das Bild heller, am Ende ist er klein |
| 3D-Modell dreht sich | beim Öffnen knapp eine Sekunde von allein, damit man sieht, dass es räumlich ist; danach dreht nur die Hand |
| Teilchen im Labor | die Bewegung ist der Inhalt: schneller heißt wärmer, öfter an der Wand heißt mehr Druck; anhaltbar |
| Albtraum-Boss | Nebelschwaden und ein Schemen hinter dem Boss zeigen, dass er stärker zurück ist |
| Abend | das Wasser wird dunkler, Lichtstrahlen, Blasen und Fische verschwinden, die Szene steht still: Zeichen, dass jetzt nichts mehr drängt |
| Wasserring auf der Antwort | zeigt, wo getippt wurde |
| Serien-Welle, Kombo-Perle, Delfin | macht eine Serie und Tempo sichtbar; die Perle platzt, wenn die Serie reißt |
| Koralle bricht und wächst neu | ein früherer Fehler sitzt jetzt |
| Muschel nach der Runde | die Belohnung wird selbst geöffnet; die Zahlen zählen mit steigendem Ton hoch |
| Goldenes Wasser | selten: nur bei mindestens fünf Aufgaben ohne Fehler |
| Sterne fallen mit Aufprall | jeder Stern zählt einzeln |
| Lotte tanzt, staunt oder tröstet | dieselbe Figur, passende Antwort auf das Ergebnis |
| Tauchgang, Wal, erwachende Welt, Bossfigur | große, seltene Momente; jeder mit eigenem Ton |
| Perle läuft über den Pfad | zeigt, welche Lektion dazukam |
| Tiere schwimmen ins Becken | zeigt, was neu dazugekommen ist |
| Lotte und Perlen wandern beim Seitenwechsel | zeigt, dass es dieselben sind |
| Ziehen und Scrollen auf der Startseite | gibt dem Wasser Tiefe |
| Tipp ins Wasser | Ringe, Fische weichen aus: reines Spiel, nie hinter Aufgaben |
| Karte folgt dem Finger, Stempel „Wahr“ oder „Falsch“ | zeigt vor dem Loslassen, was zählen wird |
| Echter Verlauf läuft durch die gezeichnete Kurve | macht den Unterschied Punkt für Punkt sichtbar |
| Blutkörperchen schwimmt weiter | verbindet Entscheidung und nächsten Ort |
| Ladungen im Stromkreis | die Bewegung ist der Inhalt: schneller heißt mehr Strom |
| Quallen im dunklen Modus | Stimmung: Nacht im Wasser |
| Sonne, Mond und Sterne | stehen wie draußen gerade auch; der Blick auf die App sagt, wie spät es ist |
| Wasser schwappt, Ebenen verschieben sich beim Kippen | macht aus dem Bildschirm ein Fenster; abschaltbar |
| Lotte dreht sich, zwinkert, kichert | Antwort auf die Hand |
| Boss taucht aus dem Dunkeln auf, Kamera fährt um ihn | Auftritt, einmal je Kampf, überspringbar |
| Plakat vor dem Boss | Vorfreude, einmal je Besuch |
| Zeichnung entsteht Strich für Strich | zeigt den Aufbau in der Reihenfolge, in der man ihn liest; nie in Prüfungen |
| Zeitlupe | selten: nur die letzte richtige Antwort einer fehlerfreien Runde |
| Schwarm formt die Zahl | das Ergebnis selbst ist die Szene; antippen scheucht ihn auf |
| Perlen im Glas | zeigt den Besitz als Menge zum Anfassen |
| Sand wegwischen, dreimal klopfen | die Belohnung wird selbst geborgen |
| Treffer im Bosskampf wächst mit der Serie | zeigt, was die Serie wert ist; Name und Größe des Angriffs ändern sich |
| Letzter Treffer: Standbild, Raster, Scherben | einmal je gewonnenem Kampf, überspringbar |
| Lupe, Zoom, Schieber | die Hand führt, das Bild folgt sofort |
| Teile schweben auseinander | zeigt, was hinter was liegt |
| Formelzeichen wandern über den Bruchstrich | zeigt, warum aus mal geteilt wird |
| Lotte malt in den Sand | eine Zeile je Schritt, den man selbst aufgedeckt hat |
| Scheinwerfer im Diagramm | zeigt, wo der Satz abzulesen ist |
| Vorhang und Verkleidung | trennt die Szenen; jede Szene hat einen Satz |
| Seegras, neugierige Fische, Strömung | Antwort auf Finger und Rollen; nie hinter Aufgaben |
| Algen auf dem Glas | nach drei Tagen Pause; wegwischen oder überspringen, kein Vorwurf |
| Flaschenpost, Handschrift | sonntags; der Brief wartet und lässt sich in Druckschrift lesen |
| Riff im Zeitraffer, Montagsfilm | zehn Sekunden Rückblick oder Vorschau; danach steht alles als Liste da |

Wie laut gefeiert wird, entscheidet eine Einstellung: **Ruhig** (Ergebnis sofort, keine Muschel, keine Vollbild-Szenen), **Normal** oder **Voll** (mehr Fische und Glanz). Gefeiert wird nur nach einer Antwort, nie während man eine Aufgabe liest und nie in Prüfungen.

„Weniger Bewegung“ und die Systemeinstellung schalten alles davon ab. Nichts blockiert: Jede Szene lässt sich mit einem Tipp überspringen.

## Klang
Alle Klänge entstehen im Browser, es gibt keine Tondateien. Treffer steigen in einer Fünftonreihe, Fehler klingen tief und kurz statt schrill. Jede Belohnung hat ihren eigenen Ton: Muschel, Zählen, Sternaufprall, Gold, Tagesziel, Jubiläum, Perle, erwachende Welt, Figur, drei Kartenstufen, Tropfen. Das Takt-Signal ist der leiseste Ton der App und klingt höchstens einmal je Aufgabe. Kulissen (Tiefe, Riff, Regen) sind aus, bis man sie wählt, und schweigen in jeder Prüfung. Nur im Stresstraining stören Saalgeräusche mit Absicht.

## Sprache
Kurz, freundlich, du. Keine Gedankenstrich-Ketten, keine Emojis, keine Werbewörter, keine Etiketten über Überschriften, die nur wiederholen.
