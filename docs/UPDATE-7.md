# Update 7: Licht und Tiefe

## Eigener Auftrag

> Aus der gezeichneten Unterwasserwelt wird ein Raum mit echtem Licht. Jede Seite soll deutlich schöner sein als vorher und trotzdem schneller zu verstehen.
> Dazu kommen 19 Funktionen, die beim Lernen wirklich etwas bringen: weniger Zeit verlieren, Gelerntes behalten, Zusammenhänge selbst ausprobieren.
> Jede Funktion ist fertig, erklärt sich selbst und ist in höchstens drei Schritten erreichbar. Kein Slop, keine fremden Dateien, nichts verlässt das Gerät.
> Fachtexte nennen nur, was in Lehrbüchern steht. Veröffentlichen und die Live-Seite prüfen.

## Ausgangsstand (Version 6.0.0)

194 Prüfungen der Logik und Inhalte, 4.846 im Browser in 117 Abläufen, alle grün. Die fünf Hauptseiten haben zusammen 43 Bedienelemente (Grenze 68).

## Umfang

| Nr. | Vorschlag | Etappe | Ort |
|---|---|---|---|
| D | Designsprung: Licht, Tiefe, fünf Wassertiefen, neue Lotte | A | überall |
| 5 | Takt-Signal, wenn eine Aufgabe zu lange dauert | B | Aufgaben und Simulation, abschaltbar |
| 7 | Zeitfresser nach der Simulation | B | Ergebnis der Simulation |
| 9 | Bildschirm bleibt an | B | Simulation, von allein |
| 10 | Aufgaben mit Stern merken | B | nach jeder Antwort, Training → Merkliste |
| 72 | Zuletzt gelöst: die letzten 20 Aufgaben | B | Training → Merkliste |
| 16 | Suche über alles | C | Lernen, oben rechts |
| 50 | Fachwort antippen | C | Lektionen, Erklärungen, Nachschlagewerk |
| 19 | Auffrischen in 60 Sekunden | D | bestandene Lektion im Pfad |
| 20 | Wahr oder falsch: wischen | D | Training |
| 54 | Abendfrage | D | Startseite am Abend |
| 57 | Kurve zeichnen | E | Bibliothek |
| 61 | Fall-Detektiv | E | Bibliothek |
| 62 | Körperreise | E | Bibliothek |
| 64 | Stromkreis-Labor | F | Bibliothek → Labor |
| 65 | Erbgang-Labor | F | Bibliothek → Labor |
| 66 | 3D: Auge, Ohr, Niere, Lunge | G | Bibliothek → 3D-Modelle |
| 67 | Fünf neue Erklärfilme | H | Bibliothek → Erklärfilme |
| 68 | Mehr lange Lesetexte | I | Textverständnis |
| 40 | Tauchkarte bis zum Testtag | J | Lernplan |

## Der Designsprung

Bisher war alles flach gezeichnet. Neu ist **ein Licht**: Es kommt von oben links und trifft Wasser, Meeresboden, Lotte, Perlen und Tasten gleich.

1. **Echtes Wasserlicht.** Ein kleines Grafikprogramm rechnet das Lichtnetz auf dem Meeresboden und die Strahlen von der Oberfläche, live und nur, solange die Szene zu sehen ist.
2. **Drei Ebenen.** Ferne, Bühne und unscharfer Vordergrund verschieben sich beim Scrollen verschieden schnell.
3. **Fünf Tiefen.** Jede Hauptseite beginnt in ihrer eigenen Wassertiefe: Heute an der Oberfläche, Lernen im flachen Wasser, Training am Riff, Prüfung in der Tiefsee, Profil vor Lottes Bullauge. Beim Wechsel taucht man ab oder auf.
4. **Lotte bekommt einen Körper.** Licht, Schatten, durchscheinende Kiemen.
5. **Tasten mit Kante**, schwebende Reiterleiste mit wandernder Perle, Karten mit weichem Wasserschatten.

## Regeln für dieses Update

- Das Licht steht auf Seiten mit Aufgaben still oder fehlt ganz. „Weniger Bewegung“ zeigt ein Standbild.
- Ohne WebGL bleibt die gezeichnete Szene mit den bisherigen Strahlen.
- Neue Übungen liegen in der Bibliothek, nicht auf den Hauptseiten. Dort kommen nur Merkliste, Suche und Wahr oder falsch dazu.
- Aussagen, Fälle und Kurven sind selbst geschrieben und tragen eine Begründung.
- Alte Spielstände bleiben. Neue Felder fehlen in alten Ständen und werden ergänzt.

## Fertig ist es, wenn

1. Alle 19 Punkte in der App zu sehen sind und je ein Ablauf im Browser sie prüft.
2. Jede Hauptseite in hell und dunkel neu aussieht und der Kontrast überall stimmt.
3. 320 px und große Schrift passen, die Tastatur alles erreicht, mit „Weniger Bewegung“ keine Dauerbewegung läuft.
4. Spielstände aus 1.0 bis 6.0 unverändert geladen werden.
5. Die Live-Seite dieselben Dateien ausliefert und dort geprüft ist.

## Stand

Alle 19 Punkte und der Designsprung sind gebaut und haben je eine Prüfung im Browser (`npm run e2e -- v7`).

| Was | Version 6 | Version 7 |
|---|---|---|
| Bedienelemente auf den fünf Hauptseiten | 43 | 46 (neu: Merkliste, Suche, Wahr oder falsch; Grenze 68) |
| Erklärfilme | 8 | 13 |
| 3D-Modelle | 6 | 10 |
| Labore | 3 | 5 |
| Lange Lesetexte | 13 | 17, vier davon in Prüfungslänge |
| Aussagen, Kurven, Fälle, Reisen | 0 | 252, 12, 12, 3 |
| Programm, gepackt | 544 KB | 639 KB |
| Unit-Tests | 194 | 248 |

### Bei der Prüfung gefunden und behoben

- Schon in Version 6: Wer gleich nach einer Runde ein Blatt öffnete, bekam nach zwei Sekunden den großen Glückwunsch darübergelegt. Er wartet jetzt, bis das Blatt zu ist.
- Vor dem Veröffentlichen:
  - Bei der Körperreise verschwand die Szene nach der Antwort hinter dem Text.
  - Auf kurzen Telefonen lagen Tauchboot und Kolben über dem Seitentitel, auf dem großen Bildschirm eine dunkle Pflanze über Text.
  - Mehr als 25 Textstellen hatten zu wenig Kontrast, die meisten auf dem Licht am Meeresgrund. Das Wasser wird dort jetzt tiefer.
  - Das Takt-Signal zählte nach dem Fortsetzen einer Simulation nur die neue Zeit.
  - Beim Kurvenzeichnen blieb im dunklen Modus die obere Leiste hell.
  - Klammern und Punkte rutschten von antippbaren Fachwörtern weg in die nächste Zeile.
  - Das Wasserlicht rechnete unter offenen Blättern weiter. Es pausiert jetzt.

### Gemessen

| Was | Ergebnis |
|---|---|
| Unit-Tests | 248 von 248 |
| Browser-Prüfungen gegen den fertigen Build | 6.311 in 140 Szenarien, 0 Fehler |
| Kontrast | rund 3.400 Messungen, hell und dunkel, alle sieben Designs, nach den Korrekturen über der Grenze |
| Überlaufen | jede Seite bei 320 und 390 px, 0 Treffer |
| Tastatur | 14 neue Seiten, jedes Bedienelement per Tab erreichbar, Blätter schließen mit Escape |
| Dauerbewegung bei „Weniger Bewegung“ | 0 |
| Umstieg von Version 1 bis 6 | Antworten, Simulationen und Tage unverändert |

Zwei Ausnahmen bei der Tippfläche sind Absicht: Fachwörter stehen im Fließtext und sind so hoch wie die Zeile. Die Punkte beim Kurvenzeichnen sind Regler für die Tastatur, mit dem Finger zeichnet man auf der ganzen Fläche.

### Nicht geprüft

Kein echtes iPhone und kein echtes Safari, geprüft wurde in Chromium mit iPhone-Maßen. Dass der Bildschirm anbleibt, ist nur mit einer nachgestellten Schnittstelle geprüft.
Die neuen Klänge sind nicht angehört. Fälle, Reisen, Aussagen und Lesetexte hat keine Fachperson gegengelesen. Wie flüssig das Wasserlicht auf älteren Telefonen läuft, ist offen; schafft es ein Gerät nicht, bleibt es als Bild stehen.

## Abnahme gegen generisches Design (Delivery Gate)

### Block 1: harte Regeln
| Regel | Ergebnis | Beleg |
|---|---|---|
| R-02 Gedankenstrich „—“ | PASS | 0 Treffer im sichtbaren Text aller Seiten |
| R-03 Überlaufen auf dem Telefon | PASS | Messung oben |
| R-17, R-18, R-36, R-38 Erfundenes | PASS | Zahlen stammen aus dem Lernstand; Fälle sind als Übung erkennbar und nennen keine echten Personen |
| R-23 Bildmaterial | PASS | Szenen, Organe, Filme und Plakate selbst gezeichnet und gerechnet |
| R-24, R-26 tote Links und Knöpfe | PASS | jeder neue Knopf wird im Browser bis zum Ergebnis durchgespielt |
| R-25 Kontrast | PASS | Messung oben |
| R-27 leer, laden, Fehler | PASS | leere Merkliste, Suche ohne Treffer, unbekannte Adressen, ohne WebGL |
| R-32 Tastatur | PASS | Messung oben; Kurven lassen sich Punkt für Punkt mit Pfeiltasten zeichnen |
| R-33 nachträgliche Eingriffe | PASS | alles steht im Quelltext |
| R-34 hell und dunkel | PASS | neue Seiten in beiden angesehen |
| R-35 gebaut und durchgeklickt | PASS | gegen den fertigen Build |
| R-37 Richtung zuerst | PASS | Auftrag und `DESIGN.md` |
| R-39 Zeiger, Namen, Bewegung | PASS | Tippflächen ab 44 px mit den zwei Ausnahmen oben, 0 Dauerbewegungen bei „Weniger Bewegung“ |
| R-40 Ladeverhalten | PASS | keine Tondateien, keine Bilddateien, keine fremden Skripte |

### Block 2: Technik mit Grund
| Technik | Ergebnis | Grund |
|---|---|---|
| Verläufe (R-01) | PASS | Wassertiefe und Licht, sonst keine |
| Schatten und Kanten | PASS | ein Licht von oben links; nur der volle Knopf hat eine Kante |
| Unschärfe | PASS | nur bei Pflanzen und Felsen ganz vorn, als Tiefe; keine Glasflächen |
| Dauerbewegung | PASS | nur Wasserlicht und Szene, nie hinter einer Aufgabe |
| Ganzseitige Szene | PASS | nur im Tauchraum, davor liegt genau eine Karte |
