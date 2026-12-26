# Update 3: Schönheit

Auftrag: Die App soll richtig ästhetisch und klar werden, im Design und in der Animation. Gewählt sind die Vorschläge 1 bis 6 und 8 bis 20. Nicht gewählt: 7 (Glas-Optik). Bosskämpfe sollen besonders stark werden.

## Prompt an mich selbst

> Du bist Art Director, Illustrator, Motion Designer und Frontend-Entwickler in einer Person. Gestalte die bestehende App so, dass man sie an einem einzigen Bildschirmfoto wiedererkennt: ein See, eine Wasserlinie, Bullaugen, Perlen, Lotte. `DESIGN.md` gilt für jede Entscheidung. Kannst du eine Entscheidung nicht in einem Satz begründen, streiche sie.
>
> Zeichne selbst: Welten, Symbole, Bosse, App-Symbol. Keine Stockbilder, keine Icon-Bibliothek, keine neuen Abhängigkeiten.
>
> Aufgaben bleiben ruhig. Während jemand rechnet, bewegt sich nichts Unnötiges. Die Bosskämpfe dürfen alles: Auftritt aus der Dunkelheit, Angriffe quer über den Bildschirm, Treffer mit Wucht, Wut, Zeitlupe beim letzten Schlag. Jeder der elf Bosse kämpft anders. Die Regeln und die Bestehensgrenze ändern sich dabei nicht.
>
> Lerninhalte, Lernstände, Käufe und Sicherungen aus Version 1 und 2 funktionieren unverändert weiter.
>
> Prüfe alles, was du baust, mit eigenen Augen: hell, dunkel, 320 px, iPhone, Desktop, große Schrift, weniger Bewegung. Miss Kontraste. Ändere Tests nur dort, wo sich die Oberfläche absichtlich geändert hat, nie, um einen Fehler zu verstecken.

## Arbeitsplan

| Schritt | Vorschlag | Inhalt |
|---|---|---|
| 3.1 | 2, 3, 4, 5, 6, 13 | Designsystem: Farben, Schriftstufen, Abstände, dunkles Meer, neue Symbole, federnde Knöpfe |
| 3.2 | 8, 10, 11 | Elf gezeichnete Welten, Bullaugen, Lernpfad als Tauchgang mit Perlenkette, ruhiges Licht im Hintergrund |
| 3.3 | 1, 9 | Aufgeräumte Startseite, lebendigere Lotte |
| 3.4 | 12, 14, 15, 16, 18 | Seite wächst aus der Karte, Perle bei richtig, Belohnungsflug, Abschluss-Szene, Diagramme in Bewegung |
| 3.5 | 17 | Bosskämpfe: neue Zeichnungen, Arena, Auftritte, Angriffe, Wut, letzter Schlag, Klang |
| 3.6 | 19, 20 | Startbild, App-Symbol, Einstieg, Designs Korallenriff, Tiefsee, Polarmeer |
| 3.7 | alle | Komplettprüfung, veröffentlichen, Live-Prüfung |

## Abnahme

- Alle Unit-Tests und alle E2E-Abläufe fehlerfrei, zusätzlich ein Ablauf nur für Bewegung und Übergänge.
- Kein waagerechtes Überlaufen bei 320 px mit großer Schrift.
- Text überall mindestens 4,5 : 1, gemessen in jedem Design, hell und dunkel.
- Mit „Weniger Bewegung“ läuft jede Szene ohne Wackeln, Flug und Partikel und ist trotzdem vollständig bedienbar.
- Upgrade von Version 2 mit echtem Lernstand geprüft.

## Stand
Alle 19 gewählten Vorschläge sind umgesetzt (Version 3.0.0).

| Nr. | Vorschlag | Wo man es sieht |
|---|---|---|
| 1 | Aufgeräumte Startseite | eine große nächste Aktion, drei Kreise, Rest hinter „Mehr“ |
| 2, 3, 4, 5, 13 | Designsystem, Farben, Schrift, Symbole, federnde Tasten | überall, festgelegt in `DESIGN.md` |
| 6 | Dunkelmodus | tiefes Meer statt Grau |
| 8, 10, 11 | Tauchgang, Licht und Blasen, elf Welten | Lernen und jeder Lernpfad |
| 9 | Lebendigere Lotte | Startseite, Profil, Shop: antippen, sie folgt dem Finger mit den Augen |
| 12 | Fließende Seitenwechsel | die angetippte Welt wächst zur Seite und schrumpft beim Zurückgehen |
| 14, 15, 16 | Antwort, Belohnung, Abschluss | jede Aufgabe und jedes Ergebnis |
| 17 | Bosskämpfe | Augen im Dunkeln, Auftritt, elf eigene Angriffe, Wutphase ab der Hälfte, Schlussschlag mit Standbild, eigener Abgang je Boss |
| 18 | Diagramme in Bewegung | bauen sich beim Sichtbarwerden auf |
| 19 | Neuer Start | Startbild, App-Symbol, Einstieg als Tauchgang |
| 20 | Neue Designs | Korallenriff, Tiefsee, Polarmeer im Shop |

### Bei der Prüfung gefunden und behoben
- Die Bereichsauswahl im Training war zerstört, weil ein Klassenname doppelt vergeben war. Kein Ablauf hatte das gemeldet. Seitdem suchen zwei feste Prüfungen nach doppelten Namen und nach Bedienelementen, die sich überdecken.
- Zwei Animationen teilten sich einen Namen, dadurch schwebten graue Arme neben Lotte. Auch das prüft jetzt ein Test.
- Mit „Weniger Bewegung“ und Dunkelmodus blieben Überschriften unter Last manchmal unsichtbar. Übergänge sind dort jetzt ganz aus.
- Bossnamen lagen auf hellen Motiven, der Antwortbuchstabe im Dunkelmodus war zu blass.

### Gemessen
- 95 Unit-Tests, 1.593 Einzelprüfungen im Browser (Chromium, iPhone-Größe, 320 px, Tablet, Desktop): 0 Fehler.
- Kontrast an rund 6.000 Textstellen in allen sieben Designs, hell und dunkel, gegen die tatsächlichen Bildpunkte dahinter: überall mindestens 4,5 : 1, große Schrift 3 : 1.
- 60 Bilder je Sekunde auf sechs animierten Seiten bei vierfach gedrosseltem Prozessor (Chromium).
- Wechsel von Version 1 und Version 2 mit echtem Lernstand und laufender Prüfung: Antworten, Wiederholungen und Lerntage danach gleich.

### Nicht geprüft
Kein echtes iPhone und kein Safari. Aufgaben und Erklärungen hat keine Lehrkraft gegengelesen.

## Abnahme gegen generisches Design (Delivery Gate)

### Block 1: harte Regeln
| Regel | Ergebnis | Beleg |
|---|---|---|
| R-02 Gedankenstrich „—“ | PASS | 0 Treffer in `src` und im sichtbaren Text von 50 Seiten |
| R-03 Überlaufen auf dem Telefon | PASS | 40 Seiten bei 320 px mit 120 % Schrift, 0 Treffer |
| R-17, R-18, R-36, R-38 Erfundenes | PASS | alle Zahlen stammen aus dem Lernstand oder der verlinkten TMSnat-Planung, keine Stimmen, keine Versprechen |
| R-23 Bildmaterial | PASS | App-Symbol, Bosse und Welten ausdrücklich beauftragt, alles selbst gezeichnet |
| R-24, R-26 tote Links und Knöpfe | PASS | jeder Verweis der Neuheiten und Seiten wird im Ablauf geöffnet |
| R-25 Kontrast | PASS | Messung oben |
| R-27 leer, laden, Fehler | PASS | Startbild, „Noch keine Daten“, „Hier geht es nicht weiter“, Fehlerseite mit Sicherung |
| R-28 FAQ | PASS | gibt es nicht |
| R-32 Tastatur | PASS | zehn Seiten mit Tab durchlaufen, Fokus sichtbar, Escape schließt Blätter |
| R-33 nachträgliche Eingriffe | PASS | alles steht im Quelltext |
| R-34 hell und dunkel | PASS | jede Seite in beiden angesehen |
| R-35 gebaut und durchgeklickt | PASS | 49 Abläufe gegen den fertigen Build |
| R-37 Richtung zuerst | PASS | `DESIGN.md` vor der ersten Zeile |
| R-39 Zeiger, Namen, Bewegung | PASS | Tippflächen mindestens 44 px (Kalendertage nutzen die volle Zelle), jedes Element benannt, 0 laufende Dauerbewegungen bei „Weniger Bewegung“ |
| R-40 Ladeverhalten | PASS | Schriften lokal, keine fremden Skripte, Zahlen nur gemessen |

### Block 2: Technik mit Grund
| Technik | Ergebnis | Grund |
|---|---|---|
| Verläufe (R-01) | PASS | nur Wassertiefe |
| Symbole (R-04) | PASS | eigener Satz, jedes zeigt die Sache |
| Schrift (R-06) | PASS | Gabarito rund wie Lotte, Atkinson für Lesbarkeit |
| Pfeile (R-08), Plaketten (R-09) | PASS | Pfeil nur in Listenzeilen, Plakette nur mit Wert |
| Milchglas (R-10) | PASS | 0 Stellen, fester Test |
| Schatten (R-12), Leuchten (R-13) | PASS | nur Schwebendes; Leuchten nur am Boss und als Lichtpunkte in der Tiefe |
| Karten (R-14) | PASS | Bullaugen statt Kachelraster |
| Bewegung (R-19) | PASS | jede Bewegung hat einen Zweck in `DESIGN.md` |
| Illustrationen (R-22) | PASS | selbst gezeichnet, gehören zur Lernwelt |

### Block 3: lebendig
Dials gesetzt (2/2/2, Bosskampf 3/3/3, Aufgaben Bewegung 1): PASS. Ein Blickpunkt je Bildschirm: PASS. Ein Akzent (Kiemenrot): PASS. Wiederkehrende Motive (Wasserlinie, Bullauge, Perle): PASS. Design Read vor dem Bauen: PASS.

### Block 4: Handwerk
C-1 bis C-5, R-05, R-11, R-15, R-16, R-20, R-21, R-29, R-30, R-31: PASS. Drei Rundungsstufen, keine Werbewörter, Dunkelmodus wählbar, Begründungen in `DESIGN.md`.
