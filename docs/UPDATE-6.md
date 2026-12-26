# Update 6: Freude, die man sieht

## Eigener Auftrag

> Die App kann schon viel. Jetzt soll man **spüren**, wenn man etwas geschafft hat, und sie soll dabei ruhiger und klarer aussehen als vorher.
> Baue alle 30 Vorschläge. Jede Feier ist kurz, lässt sich antippen und wegtippen, ist mit „Weniger Bewegung“ still und lässt sich auf „ruhig“ stellen.
> Gefeiert wird nur nach einer Antwort, nie während eine Aufgabe gelesen wird und nie in Prüfungen.
> Kein neuer Eingang auf den Hauptseiten ohne Not, kein Slop, keine fremden Dateien, nichts verlässt das Gerät. Veröffentlichen und die Live-Seite prüfen.

## Ausgangsstand (Version 5.0.0)

183 Prüfungen der Logik und Inhalte, 4.760 im Browser in 109 Abläufen, alle grün. Die fünf Hauptseiten haben zusammen 42 Bedienelemente (Grenze 68).

## Umfang

| Nr. | Vorschlag | Etappe |
|---|---|---|
| 29 | Jede Belohnung bekommt ihren eigenen Ton | A |
| 30 | Feier-Regler: ruhig, normal, voll | A |
| 1 | Serien-Welle bei 3, 5 und 10 richtigen in Folge | B |
| 2 | Kombo-Zähler, der bei einem Fehler zerplatzt | B |
| 3 | Wasserring vom Finger über den Knopf | B |
| 4 | Delfinsprung für schnell und richtig | B |
| 5 | Alte Koralle bricht, neue wächst | B |
| 6 | Muschel zum Öffnen nach jeder Runde | C |
| 7 | XP und Perlen zählen mit steigendem Ton | C |
| 8 | Goldenes Wasser bei 100 % | C |
| 9 | Sterne fallen mit Aufprall ein | C |
| 10 | Lotte tanzt, staunt oder tröstet | C |
| 11 | Level-Aufstieg als Tauchgang | D |
| 12 | Tagesziel: Ring wird zur Perle | D |
| 13 | Szenen bei 7, 30 und 100 Tagen | D |
| 14 | Neue Perle wird sichtbar aufgefädelt | D |
| 15 | Ein fertiger Bereich erwacht | D |
| 16 | Boss landet als Figur in der Vitrine | D |
| 17 | Sammelalbum mit Meeresbewohnern | E |
| 18 | Neue Bewohner schwimmen ins Aquarium | E |
| 19 | Pokale in 3D drehen und antippen | E |
| 20 | Wochenkarte zum Speichern | E |
| 21 | Ruhigere Startseite, größere Lotte | F |
| 22 | Ein Raster für Karten und Listen | F |
| 23 | Größere Zahlen statt Sätze | F |
| 24 | Nachtmeer mit leuchtenden Quallen | F |
| 25 | Licht nach Tageszeit | F |
| 26 | Elemente wandern beim Seitenwechsel | G |
| 27 | Wischen taucht mit Tiefe | G |
| 28 | Wasser antippen: Ringe, Fische weichen aus | G |

## Regeln für dieses Update

- **Eine Stelle entscheidet, wie laut gefeiert wird** (`feierStufe()`): 0 = still (weniger Bewegung), 1 = ruhig, 2 = normal, 3 = voll.
- Ruhig zeigt das Ergebnis sofort, ohne Muschel, ohne Vollbild-Szenen, ohne Fischschwärme.
- Neue Sammelsachen bekommen keinen neuen Reiter: Pokale, Vitrine und Album liegen zusammen unter „Sammlung“.
- Alles Neue entsteht im Code (Zeichnungen, 3D, Töne). Keine Bilder aus dem Netz, keine Tondateien.
- Karten im Album nennen nur Tatsachen, die allgemein in Biologie-Lehrbüchern stehen.
- Alte Spielstände bleiben. Wer schon viel geschafft hat, bekommt die Karten still ins Album, ohne eine Flut von Meldungen.

## Fertig ist es, wenn

1. Alle 30 Punkte in der App zu sehen sind und je ein Ablauf im Browser sie prüft.
2. Alle alten und neuen Prüfungen grün sind, der Kontrast hell und dunkel stimmt, 320 px und große Schrift passen.
3. Mit „Weniger Bewegung“ keine Dauerbewegung läuft.
4. Spielstände aus 1.0 bis 5.0 unverändert geladen werden.
5. Die Live-Seite dieselben Dateien ausliefert und dort geprüft ist.

## Stand

Alle 30 Punkte sind gebaut und haben je eine Prüfung im Browser (`npm run e2e -- v6`).

| Was | Version 5 | Version 6 |
|---|---|---|
| Bedienelemente auf den fünf Hauptseiten | 42 | 43 (neu ist der Eingang „Sammlung“, Grenze 68) |
| Unit-Tests | 183 | 194 |

### Bei der Prüfung gefunden und behoben

- Schon in Version 5: In der Analyse und in der Liste der Gäste im Aquarium lagen orange Flächen hinter Texten, weil eine Regel aus den Filmen überall griff.
- Vor dem Veröffentlichen: Auf kurzen Telefonen war Lotte kleiner statt größer geworden, auf 320 px ragten Prüfungsliste und Ergebniszeile über den Rand,
  die Muschel lag auf dem kleinsten Telefon halb unter dem Bildrand, eine Qualle schwamm durch den Untertitel, das leere Fragezeichen in der Vitrine war zu blass.

### Gemessen

| Was | Ergebnis |
|---|---|
| Unit-Tests | 194 von 194 |
| Browser-Prüfungen gegen den fertigen Build | 4.846 in 117 Szenarien, 0 Fehler |
| Kontrast | 1.120 Messungen, hell und dunkel, zwei Designs, nach zwei Korrekturen alle über der Grenze |
| Tastatur | 8 Seiten, jedes Bedienelement per Tab erreichbar |
| Dauerbewegung bei „Weniger Bewegung“ | 0 |
| Umstieg von Version 1 bis 5 | Antworten, Wiederholungen, Tage und offene Simulation unverändert |

### Nicht geprüft

Kein echtes iPhone und kein echtes Safari, geprüft wurde in Chromium mit iPhone-Maßen. Die neuen Klänge sind nicht angehört.
Die Texte auf den 18 Karten hat keine Fachperson gegengelesen. Ob das Feiern zum Lernen motiviert, ist offen.

## Abnahme gegen generisches Design (Delivery Gate)

### Block 1: harte Regeln
| Regel | Ergebnis | Beleg |
|---|---|---|
| R-02 Gedankenstrich „—“ | PASS | 0 Treffer im sichtbaren Text aller geprüften Seiten, auch in den Kartentexten |
| R-03 Überlaufen auf dem Telefon | PASS | jede Seite bei 320 px mit großer Schrift, 0 Treffer |
| R-17, R-18, R-36, R-38 Erfundenes | PASS | Zahlen stammen aus dem Lernstand, Karten nennen Lehrbuch-Tatsachen |
| R-23 Bildmaterial | PASS | Meeresbewohner, Pokale und Szenen selbst gezeichnet und gerechnet |
| R-24, R-26 tote Links und Knöpfe | PASS | jeder neue Knopf wird im Browser bis zum Ergebnis durchgespielt |
| R-25 Kontrast | PASS | Messung oben |
| R-27 leer, laden, Fehler | PASS | leeres Album, leere Vitrine, Woche ohne Aufgaben, ohne WebGL |
| R-32 Tastatur | PASS | Messung oben; Pokale drehen sich mit den Pfeiltasten, Szenen schließen mit Escape |
| R-33 nachträgliche Eingriffe | PASS | alles steht im Quelltext |
| R-34 hell und dunkel | PASS | neue Seiten in beiden angesehen |
| R-35 gebaut und durchgeklickt | PASS | gegen den fertigen Build |
| R-37 Richtung zuerst | PASS | Auftrag und `DESIGN.md` |
| R-39 Zeiger, Namen, Bewegung | PASS | Tippflächen ab 44 px, 0 Dauerbewegungen bei „Weniger Bewegung“, Feiern abschaltbar |
| R-40 Ladeverhalten | PASS | keine Tondateien, keine Bilddateien, keine fremden Skripte |

### Block 2: Technik mit Grund
| Technik | Ergebnis | Grund |
|---|---|---|
| Verläufe (R-01) | PASS | Wassertiefe, Tageslicht, Gold nur bei fehlerfreier Runde |
| Symbole (R-04), Schrift (R-06) | PASS | unverändert |
| Milchglas (R-10) | PASS | 0 Stellen, fester Test |
| Schatten (R-12), Leuchten (R-13) | PASS | Leuchten nur bei Wasser, Quallen und Gold: Licht im Meer |
| Karten (R-14) | PASS | Album und Vitrine zeigen verschiedene Figuren, Listen liegen auf einer Fläche |
| Bewegung (R-19) | PASS | Zweck je Bewegung in `DESIGN.md`, Stärke einstellbar |
| Illustrationen (R-22) | PASS | jede gehört zu einer Belohnung oder Sammelsache |

### Block 3: lebendig
Dials unverändert (2/2/2, Bosskampf 3/3/3, Aufgaben Bewegung 1); Feiern laufen nach der Antwort, nicht währenddessen: PASS. Ein Blickpunkt je Bildschirm: PASS. Ein Akzent (Kiemenrot), Gold nur als Belohnung: PASS. Wiederkehrende Motive (Wasserlinie, Bullauge, Perle): PASS.

### Block 4: Handwerk
C-1 bis C-5, R-05, R-11, R-15, R-16, R-20, R-21, R-29, R-30, R-31: PASS.
