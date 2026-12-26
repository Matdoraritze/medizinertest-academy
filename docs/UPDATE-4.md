# Update 4: Verstehen, behalten, bestehen

Arbeitsauftrag, den ich mir für Version 4.0.0 selbst geschrieben habe. Beauftragt sind die Vorschläge
1, 2, 3, 4, 5, 7, 9, 10, 11, 13 und 18. Ausdrücklich **nicht** dabei: 6, 8, 12, 14, 15, 16, 17, 19, 20.

## Der Auftrag an mich selbst

> Baue elf Neuerungen in die Medizinertest Academy ein, die zusammen einen Weg ergeben: **Lücken finden**
> (Einstufung), **die Zeit richtig nutzen** (Ich habe 10 Minuten), **verstehen** (Erklärfilme, Lösungsweg in
> der Grafik), **behalten** (Merkbilder, Gedächtnisriff, Wochenrückblick), **unter Druck bestehen**
> (Stresstraining, Endgegner). Lotte wächst sichtbar mit, der Klang trägt mit.
>
> Jede Neuerung muss einer lernenden Person mehr bringen, als sie an Aufmerksamkeit kostet. Bewegung erklärt
> oder belohnt, sie schmückt nicht. Jede Fachaussage stimmt und hat einen Test, wo sie rechenbar ist.
> Nichts bricht für Menschen, die schon mit Version 1 bis 3 gelernt haben. Alles läuft ohne Netz, ohne
> Server, ohne Konto, mit „Weniger Bewegung“, im Dunkeln, auf 320 Pixeln und mit der Tastatur.
> Veröffentliche erst, wenn alle Prüfungen grün sind, und prüfe danach die Live-Seite.

## Warum genau diese drei Filme

Es gibt nur drei, dafür an den Stellen mit dem größten Fehlerpotenzial:

| Film | typischer Fehler | Beleg | Aufgaben, denen er hilft |
| --- | --- | --- | --- |
| **Höhe oder Steigung?** | Der Kurvenwert wird abgelesen, gefragt ist die Veränderung | „slope-height confusion“, seit McDermott 1987 vielfach bestätigt, bei gekrümmten Kurven und außerhalb der Mathematik besonders häufig | kumulierte Kurven, Enzymkinetik, Bewegung, Wachstum: Diagramme, Naturwissenschaften, Quanti |
| **Chromosom oder Chromatid?** | „Die S-Phase verdoppelt die Chromosomenzahl“ | Meiosis Concept Inventory: 40 % kreuzen genau das an, 31 % leiten die Ploidie falsch ab | Zellbiologie, Genetik |
| **Wer bewegt sich beim Aktionspotenzial?** | „Die Na⁺/K⁺-Pumpe macht die Repolarisation“; geschlossen und inaktiviert werden verwechselt | verbreitete Verwechslung schon in Lernmaterialien | Nerven, Regelkreise |

Jeder Film: ein Regler, den man vor- und zurückschiebt, Bild und Kurve laufen gekoppelt, ein kurzer Satz je
Abschnitt, eine markierte **Falle** und am Ende eine Frage zum Selbstprüfen. Er taucht dort auf, wo er hilft: in der
Lektion, direkt nach einem passenden Fehler, in der Themenkarte und unter „Filme“ im Lernen-Bereich.

## Umfang

1. **Drei Erklärfilme** (`/film/<id>`), siehe oben.
2. **Lösungsweg in der Grafik**: Nach dem Prüfen zeigt die Abbildung Schritt für Schritt, wo abgelesen werden
   musste. Alle 20 Diagramm-Vorlagen (je Aussage I bis III ein eigener Schritt), die Tabellen und Kurven der
   Naturwissenschaften und bei Schlauchfiguren die Drehung des Würfels zur gesuchten Ansicht.
3. **Merkbilder** (`/bilder`): sechs gezeichnete Szenen. Jedes Ding steht für eine Tatsache, Antippen erklärt sie,
   danach Abfrage am Bild und Wiederholung nach 1, 3, 7, 16 und 35 Tagen.
4. **Gedächtnisriff** (`/riff`): Jedes Thema ist eine Koralle. Größe = Können, Farbe = wie frisch. Verblasste
   Korallen lassen sich mit einem Tipp auffrischen.
5. **Lotte wächst mit**: Ei, Larve, Larve mit Vorderbeinen, Jungtier, ausgewachsen. Maßstab ist das Können in den
   Prüfungsbereichen, nicht die Zeit. Sie wächst nie zurück.
6. **Wochenrückblick** (`/woche`): fünf Bilder zum Weitertippen.
7. **Klangwelt**: drei ruhige Unterwasserwelten, neue Klänge für Treffer und Belohnung, alles einzeln abschaltbar.
8. **Der Endgegner** (`/play/finale`): „Blackout“ löscht das Licht. Sieben Akte in der Reihenfolge des Testtags,
   besiegte Bosse kommen zu Hilfe.
9. **Einstufungstest** (`/play/einstufung`): fünf kurze Blöcke. Was sicher sitzt, wird übersprungen; Lücken kommen im
   Lernplan zuerst.
10. **Ich habe … Minuten** (`/play/zeit/<min>`): stellt aus Fälligem, Lücken und Verblassendem die beste Runde zusammen.
11. **Stresstraining** (`/play/stress/<stufe>`): Prüfungssaal-Geräusche, knappe Zeit, Atempause gegen Blackout.
    Dazu die Atemübung einzeln (`/atmen`).

## Reihenfolge

1. Grundlagen: Datenfelder, Klang, Lotte in fünf Stufen
2. Lösungsweg in der Grafik, Erklärfilme
3. Merkbilder
4. Gedächtnisriff, Zeit-Runde, Einstufung
5. Stresstraining, Atemübung, Wochenrückblick
6. Endgegner
7. Wege dorthin (Start, Lernen, Training, Prüfung, Profil), Neuheiten, Doku
8. Komplettprüfung, Veröffentlichung, Live-Prüfung

## Fertig heißt

- Alle elf Neuerungen erreichbar, benutzbar, mit eigenem Durchlauf im Browser-Test.
- Merkbilder, Filme und Lösungswege fachlich gegengeprüft; Rechenbares per Test.
- Kein Überlauf bei 320 px, Kontrast 4,5:1 / 3:1, Tippflächen ab 44 px, Tastatur, „Weniger Bewegung“, dunkel.
- Lernstände aus Version 1, 2 und 3 lassen sich weiterbenutzen, alte Sicherungen einspielen.
- Live-Seite geprüft und identisch mit dem geprüften Stand.

## Stand

Alle elf Neuerungen sind gebaut, verlinkt und haben einen eigenen Durchlauf im Browser-Test (`npm run e2e -- v4`).

### Bei der Prüfung gefunden und behoben

- Zwei Animationen des Endgegners hießen wie bestehende und überschrieben sie. Jetzt haben alle einen eigenen Namen, ein Test wacht darüber.
- Der Wochenrückblick stürzte bei einem unbekannten Fehlertyp in alten Daten ab.
- Bei der Einstufung konnte die zweite Aufgabe leichter sein als die erste.
- Blätter reagierten im allerersten Moment nach dem Öffnen nicht auf Escape (schon vor Version 4).
- „Nach Zeit trainieren“ lief bei 320 px mit großer Schrift über den Rand.
- Vier Beschriftungen in Filmen und Merkbildern waren zu blass, der Film-Regler war nur 34 px hoch.

### Gemessen

| Was | Ergebnis |
|---|---|
| Unit-Tests | 131 von 131 |
| Browser-Prüfungen gegen den fertigen Build | 2.478, 0 Fehler |
| Kontrast | 1.974 Messungen auf den neuen und geänderten Seiten, hell und dunkel; vier zu blasse behoben, danach kleinster Wert 4,49 |
| Tastatur | 14 Seiten, jedes Element erreichbar, Fokus überall sichtbar |
| Dauerbewegung bei „Weniger Bewegung“ | 0 |
| Umstieg von Version 1, 2 und 3 | Antworten, Wiederholungen, Tage und offene Simulation unverändert |
| Klänge | höchste Spitze 0,42 von 1, kein Übersteuern |

### Nicht geprüft

Kein echtes iPhone und kein echtes Safari, geprüft wurde in Chromium mit iPhone-Maßen. Die Klänge sind gemessen, nicht angehört. Aufgaben, Merkbilder und Filme hat keine Fachperson gegengelesen. Ob Lernende damit messbar besser werden, ist offen.

## Abnahme gegen generisches Design (Delivery Gate)

### Block 1: harte Regeln
| Regel | Ergebnis | Beleg |
|---|---|---|
| R-02 Gedankenstrich „—“ | PASS | 0 Treffer in `src` und im sichtbaren Text aller geprüften Seiten |
| R-03 Überlaufen auf dem Telefon | PASS | jede Seite bei 320 px mit 120 % Schrift, 0 Treffer |
| R-17, R-18, R-36, R-38 Erfundenes | PASS | Zahlen stammen aus dem Lernstand; Belege für die Filmauswahl stehen oben |
| R-23 Bildmaterial | PASS | Merkbilder, Korallen und Blackout ausdrücklich beauftragt, selbst gezeichnet |
| R-24, R-26 tote Links und Knöpfe | PASS | jeder Verweis der Neuheiten wird geöffnet, jede Neuerung bis zum Ergebnis durchgespielt |
| R-25 Kontrast | PASS | Messung oben |
| R-27 leer, laden, Fehler | PASS | leeres Riff, unbekannte Film-, Bild- und Block-Adressen |
| R-28 FAQ | PASS | gibt es nicht |
| R-32 Tastatur | PASS | Messung oben |
| R-33 nachträgliche Eingriffe | PASS | alles steht im Quelltext |
| R-34 hell und dunkel | PASS | neue Seiten in beiden angesehen |
| R-35 gebaut und durchgeklickt | PASS | gegen den fertigen Build |
| R-37 Richtung zuerst | PASS | Auftrag und `DESIGN.md` vor der ersten Zeile |
| R-39 Zeiger, Namen, Bewegung | PASS | Tippflächen ab 44 px, 0 Dauerbewegungen bei „Weniger Bewegung“, Rückblick anhaltbar |
| R-40 Ladeverhalten | PASS | keine Tondateien, keine fremden Skripte |

### Block 2: Technik mit Grund
| Technik | Ergebnis | Grund |
|---|---|---|
| Verläufe (R-01) | PASS | Wassertiefe, Morgen- und Lampenlicht |
| Symbole (R-04) | PASS | fünf neue im eigenen Satz, jedes zeigt die Sache |
| Schrift (R-06) | PASS | unverändert |
| Pfeile (R-08), Plaketten (R-09) | PASS | Pfeil nur in Listenzeilen und als Vor/Zurück |
| Milchglas (R-10) | PASS | 0 Stellen, fester Test |
| Schatten (R-12), Leuchten (R-13) | PASS | Leuchten nur an Blackouts Angel und den Laternen, dort ist es die Handlung |
| Karten (R-14) | PASS | Szenen, Korallen und Listen statt Kachelraster |
| Bewegung (R-19) | PASS | Zweck je Bewegung in `DESIGN.md` |
| Illustrationen (R-22) | PASS | jede trägt Lerninhalt oder die Geschichte |

### Block 3: lebendig
Dials unverändert (2/2/2, Bosskampf 3/3/3, Aufgaben Bewegung 1): PASS. Ein Blickpunkt je Bildschirm: PASS. Ein Akzent (Kiemenrot): PASS. Wiederkehrende Motive (Wasserlinie, Bullauge, Perle): PASS. Design Read vor dem Bauen: PASS.

### Block 4: Handwerk
C-1 bis C-5, R-05, R-11, R-15, R-16, R-20, R-21, R-29, R-30, R-31: PASS.
