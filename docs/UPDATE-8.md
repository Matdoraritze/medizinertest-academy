# Update 8: Lotte wird lebendig

## Eigener Auftrag

> Lotte und die Bosse verlassen das Papier. Sie werden echte Körper im selben Licht wie das Wasser, sehen dich an und reagieren auf dich.
> Die Welt darum reagiert mit: auf die Uhrzeit, auf die Neigung des Telefons, auf das, was du gelernt hast.
> Belohnungen fasst man an, statt sie nur zu lesen. Jede davon kommt aus echtem Lernen, nichts läuft ab, nichts lässt sich kaufen.
> Alles entsteht auf dem Gerät, ohne fremde Dateien. Wer kein 3D hat oder weniger Bewegung will, bekommt eine vollwertige ruhige Fassung.
> Kein Slop: Jeder Effekt hat einen Zweck, Aufgaben und Prüfungen bleiben still.

## Ausgangsstand (Version 7.0.0)

248 Prüfungen der Logik und Inhalte, 6.311 im Browser in 140 Abläufen, alle grün. Die fünf Hauptseiten haben zusammen 46 Bedienelemente (Grenze 68).

## Umfang

| Nr. | Vorschlag | Etappe | Ort |
|---|---|---|---|
| 9 | Lotte in echtem 3D, mit dem Finger drehbar | A | überall, wo sie groß zu sehen ist |
| 14 | Kiemen wie Federn | A | an der 3D-Lotte, folgen Strömung, Drehung und Neigung |
| 10 | Blickkontakt | A | Augen und Kopf folgen dem Finger, sie zwinkert zurück |
| 11 | 30 Gefühle | A | je nach Situation, alle zum Ansehen in der Höhle |
| 39 | Bosse in 3D mit Kamerafahrt | B | Bosskampf, Ankündigung, Vitrine, Endgegner |
| 7 | Echter Himmel | C | Startseite: Sonne nach Uhrzeit, Mond in echter Phase, Sterne |
| 3 | Handy kippen | C | Szenen, Wasserlinie, Lotte, Perlenglas; Schalter in den Einstellungen |
| 13 | Lottes Zuhause | D | Profil → Lottes Zuhause |
| 24 | Schatztruhen, eine je Woche | D | Startseite, am Meeresgrund |
| 22 | Perlen zum Anfassen | E | Shop: das Perlenglas; was seit dem letzten Besuch dazukam, fällt klackernd hinein |
| 21 | Schwarm formt deine Zahl | E | Ergebnis einer Runde |
| 23 | Zeitlupe | E | letzte richtige Antwort einer fehlerfreien Runde |
| 17 | Lebendige Zeichnungen | F | Abbildungen in Lektionen und Übungen, nicht in Prüfungen |
| 35 | Titelbilder wie Filmplakate | F | je Bereich und je Boss, Sammlung → Plakate |

## Wie das 3D entsteht

Eine einzige unsichtbare Bühne rechnet alle Figuren und kopiert das fertige Bild an die richtige Stelle. So gibt es nie zu viele Zeichenflächen, und beim Seitenwechsel ist Lotte sofort da.
Die Körper entstehen aus weich verschmolzenen Grundformen, einmal beim ersten Bedarf. Danach bewegt die Grafikkarte sie nur noch.
Kommt ein Gerät nicht mit, sinken erst Auflösung und Bildrate, dann bleibt ein Standbild. Ohne 3D bleibt die gezeichnete Fassung.

## Regeln für dieses Update

- Der Hauptknopf der Startseite bleibt auf jedem Telefon ohne Scrollen sichtbar.
- Während einer Aufgabe bewegt sich nichts, was nicht zur Aufgabe gehört. In Prüfungen erscheint jede Abbildung sofort fertig.
- „Weniger Bewegung“ zeigt Standbilder, keine Zeitlupe, keinen Schwarm, kein Kippen.
- „Ruhig“ bei den Feiern lässt Zeitlupe und Schwarm weg.
- Die Truhe wartet, bis sie geöffnet wird. Es gibt keinen Verlust und kein Zufallsglück gegen Perlen.
- Kippen fragt genau einmal um Erlaubnis und nur, wenn man es einschaltet.
- Alte Spielstände bleiben. Neue Felder fehlen in alten Ständen und werden ergänzt.

## Fertig ist es, wenn

1. Alle 14 Punkte in der App zu sehen sind und je ein Ablauf im Browser sie prüft, mit und ohne 3D.
2. Jede Figur aus mehreren Blickwinkeln, hell und dunkel angesehen ist.
3. 320 px und große Schrift passen, die Tastatur alles erreicht, mit „Weniger Bewegung“ keine Dauerbewegung läuft.
4. Spielstände aus 1.0 bis 7.0 unverändert geladen werden.
5. Die Live-Seite dieselben Dateien ausliefert und dort geprüft ist.

## Stand

Alle 14 Punkte sind gebaut und haben je eine Prüfung im Browser (`npm run e2e -- v8`).

| Was | Version 7 | Version 8 |
|---|---|---|
| Bedienelemente auf den fünf Hauptseiten | 46 | 47 (neu: Lottes Zuhause; Grenze 68) |
| Gesichter von Lotte | 7 gezeichnete | 30 in 3D, dazu die gezeichneten als Rückfall |
| Bosse in 3D | 0 | 12 |
| Plakate | 0 | 23 |
| Stücke für Lottes Zuhause | 0 | 24 |
| Programm, gepackt | 639 KB | 711 KB |
| Plakate, für offline mitgeladen | 0 | 1,85 MB |
| Unit-Tests | 248 | 268 |

### Bei der Prüfung gefunden und behoben

- Schon seit Version 6 live: Auf den Merkbildern lagen gelbe Balken über der Zeichnung, weil zwei Bauteile denselben Klassennamen hatten.
- Schon seit Version 5 live: Die Leise Runde am Abend hatte in seltenen Fällen sieben statt acht Aufgaben.
- Vor dem Veröffentlichen:
  - Nach „Alles löschen“ zählten Lerntage erst nach dem nächsten Start für die Schatztruhe.
  - Ohne 3D blieben in der Höhle leere Kästen stehen, die Truhe war nicht zu sehen und erwachsene Lotten hatten kaputte Umrisse.
  - In der Dämmerung standen für kurze Zeit weder Sonne noch Mond am Himmel, und Sterne lagen hinter der Begrüßung.
  - Solange Lotte im Ei sitzt, verdeckte der Glanz der Schale ihr Auge.
  - Die Seite mit den 30 Gesichtern brauchte doppelt so lange wie nötig.
  - Nimmt das System der App im Hintergrund das 3D weg, wäre Lotte kurz verschwunden. Jetzt bleibt das letzte Bild stehen, danach geht es weiter.
  - Auf 320 px ragten die Knöpfe unter dem großen Plakat über den Rand.

### Gemessen

| Was | Ergebnis |
|---|---|
| Unit-Tests | 268 von 268 |
| Browser-Prüfungen gegen den fertigen Build | 7.212 in 152 Szenarien. Ein Treffer im letzten kompletten Durchlauf war ein zu schneller Test, danach korrigiert und bestanden |
| Kontrast | rund 1.400 Messungen auf den neuen und geänderten Seiten, hell und dunkel, drei Designs, sechs Tageszeiten |
| Überlaufen | jede Seite bei 320 und 390 px, 0 Treffer |
| Tastatur | Höhle, Truhe, Sammlung, Shop, Startseite, Bereich: jedes Bedienelement per Tab erreichbar |
| Dauerbewegung bei „Weniger Bewegung“ | 0 |
| Umstieg von Version 1 bis 7 | Antworten, Wiederholungen, Simulationen und Tage unverändert |
| Himmel | Sonnenhöhe, Sonnenuntergang und Mondphasen gegen bekannte Werte für Berlin geprüft |

Die zwei Ausnahmen bei der Tippfläche aus Version 7 gelten weiter: Fachwörter im Fließtext und die Tastaturregler beim Kurvenzeichnen.

### Nicht geprüft

Kein echtes iPhone und kein echtes Safari, geprüft wurde in Chromium mit iPhone-Maßen. Neigung und die Erlaubnis dafür sind nur nachgestellt. Die neuen Klänge sind nicht angehört.
Wie flüssig das 3D auf älteren Telefonen läuft, ist offen; reicht die Leistung nicht, sinken Auflösung und Bildrate, dann bleibt ein Standbild. Der Himmel schätzt den Ort aus der Zeitzone und fragt den Standort nie ab; Sonnenuntergänge können deshalb einige Minuten abweichen.

## Abnahme gegen generisches Design (Delivery Gate)

### Block 1: harte Regeln
| Regel | Ergebnis | Beleg |
|---|---|---|
| R-02 Gedankenstrich „—“ | PASS | 0 Treffer im sichtbaren Text aller Seiten |
| R-03 Überlaufen auf dem Telefon | PASS | Messung oben |
| R-17, R-18, R-36, R-38 Erfundenes | PASS | Zahlen stammen aus dem Lernstand; der Himmel ist gerechnet, nicht behauptet |
| R-23 Bildmaterial | PASS | Figuren, Höhle, Truhe und Plakate entstehen aus eigenem Code (`src/lib/wesen.ts`, `tools/plakate`) |
| R-24, R-26 tote Links und Knöpfe | PASS | jeder neue Knopf wird im Browser bis zum Ergebnis durchgespielt |
| R-25 Kontrast | PASS | Messung oben |
| R-27 leer, laden, Fehler | PASS | ohne 3D, leeres Glas, keine Truhe, verweigerte Erlaubnis fürs Kippen |
| R-32 Tastatur | PASS | Messung oben; Sand, Schloss und Glas gehen auch ohne Wischen |
| R-33 nachträgliche Eingriffe | PASS | alles steht im Quelltext |
| R-34 hell und dunkel | PASS | neue Seiten in beiden angesehen |
| R-35 gebaut und durchgeklickt | PASS | gegen den fertigen Build |
| R-37 Richtung zuerst | PASS | Auftrag und `DESIGN.md` |
| R-39 Zeiger, Namen, Bewegung | PASS | Tippflächen ab 44 px mit den zwei Ausnahmen oben, 0 Dauerbewegungen bei „Weniger Bewegung“ |
| R-40 Ladeverhalten | PASS | Startseite braucht kein Plakat; für offline laden sie danach im Hintergrund. Keine Tondateien, keine fremden Skripte |

### Block 2: Technik mit Grund
| Technik | Ergebnis | Grund |
|---|---|---|
| 3D-Körper | PASS | Figuren, die man anfassen kann; nie als Zierde hinter Aufgaben |
| Leuchten und Strahlen | PASS | nur Truhe, Zeitlupe und verdiente Momente |
| Verläufe (R-01) | PASS | Himmel, Wassertiefe und Licht, sonst keine |
| Kamerafahrt | PASS | einmal je Bosskampf, überspringbar |
| Dauerbewegung | PASS | Lotte atmet und sieht dich an; hinter einer Aufgabe hält sie still |
| Karten im Raster | PASS | Plakate und Gesichter sind echte Sammlungen gleicher Dinge, keine Werbekacheln |
