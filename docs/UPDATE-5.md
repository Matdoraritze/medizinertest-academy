# Update 5: Ein Knopf, mehr Stoff

Arbeitsauftrag, den ich mir für Version 5.0.0 selbst geschrieben habe. Beauftragt sind die Vorschläge
1, 4, 5, 7, 10, 11, 15 und 20, mit Vorrang für **Übersichtlichkeit (1)** und **Nachschub (20)**. Ausdrücklich **nicht**
dabei: 2, 3, 6, 8, 9, 12, 13, 14, 16, 17, 18, 19.

## Der Auftrag an mich selbst

> Räume zuerst auf, dann baue an. Wer die App öffnet, sieht einen Knopf, und dieser Knopf führt durch den Tag. Jede
> Hauptseite beantwortet eine einzige Frage: Heute = was jetzt?, Lernen = welcher Stoff?, Training = was üben?,
> Prüfung = wie am Testtag?, Profil = wo stehe ich? Kein Eingang steht zweimal da, und trotzdem ist jede Seite in
> höchstens drei Schritten erreichbar. Was neu dazukommt, bekommt nur dann einen eigenen Platz, wenn dafür etwas
> anderes Platz macht.
>
> Fülle dann nach: zwölf Merkbilder, fünf Filme, deutlich mehr schwere Aufgaben. Jede Fachaussage stimmt, jede Zahl ist
> gerechnet und unabhängig nachgerechnet, jede falsche Antwort hat einen Grund.
>
> Erst danach kommen Modelle, Labor, Fallen-Trainer, Fehlerkur, Albtraum-Bosse und Abendmodus. Nichts bricht für
> Menschen, die schon mit Version 1 bis 4 gelernt haben. Alles läuft ohne Netz, ohne Server, ohne Konto, mit „Weniger
> Bewegung“, im Dunkeln, auf 320 Pixeln und mit der Tastatur. Veröffentliche erst, wenn alle Prüfungen grün sind.

## Ausgangslage, gemessen an Version 4 (iPhone, 390 × 844)

| Seite | Bedienelemente | Höhe in Bildschirmen |
|---|---|---|
| Heute (Rest hinter „Mehr zeigen“) | 13 | 1,3 |
| Lernen | 19 | 3,1 |
| Training | 38 | 2,7 |
| Prüfung | 14 | 2,8 |
| Profil | 52 | 3,2 |
| **Summe** | **136** | **13,1** |

Ziel: höchstens halb so viele, bei drei neuen Bereichen mehr.

## Umfang

1. **Aufgeräumte App**: Tagesplan mit höchstens drei Schritten und einem Knopf, der nach jeder Runde zum nächsten Schritt
   führt. Alle Hauptseiten entrümpelt, Lernmaterial in einer Bibliothek, Statistik in der Analyse.
2. **3D-Modelle** (`/modelle`): Moleküle, DNA, Zelle und Herz drehen, aufschneiden, antippen, abfragen.
3. **Teilchenlabor** (`/labor`): Gas im Kolben, Osmose, chemisches Gleichgewicht. Erst vorhersagen, dann ausprobieren.
4. **Albtraum-Bosse**: Jeder besiegte Boss kommt stärker zurück, mit neuem Angriff und schweren Aufgaben.
5. **Abendmodus**: ab 21 Uhr dunkler und ruhiger, nur noch leichte Wiederholungen. Abschaltbar.
6. **Fallen-Trainer** (`/play/fallen`): eine falsche Antwort ansehen und sagen, was schiefgelaufen ist.
7. **Fehlerkur** (`/kur`): fünf Tage gegen den häufigsten Fehlertyp, mit Messung vorher und nachher.
8. **Großer Nachschub**: zwölf Merkbilder, fünf Filme, neue schwere Aufgaben.

## Die fünf Filme und ihre Falle

| Film | typischer Fehler |
| --- | --- |
| **Der Ball in der Luft** | „Am höchsten Punkt ist die Beschleunigung null“ |
| **Wird Strom verbraucht?** | „Hinter der Lampe fließt weniger Strom“ |
| **Rechts heißt loslassen** | Rechtsverschiebung der Sauerstoffbindung wird als „bindet besser“ gelesen |
| **Wo der Puffer hält** | Äquivalenzpunkt und Pufferbereich werden verwechselt |
| **Ein Herzschlag** | „Die Klappen gehen aktiv auf“, isovolumetrische Phasen werden übersehen |

### Belege, und wo sie fehlen

- **Ball:** In einer Fallstudie mit 123 Lernenden wählten 46 % vor und 51 % nach dem Unterricht „Beschleunigung null“ am höchsten Punkt. [arXiv 1501.02858](https://arxiv.org/abs/1501.02858)
- **Strom:** „Strom wird verbraucht“ steht in der [Übersicht der Schülervorstellungen der Universität Bremen](https://projekte.physikdidaktik.uni-bremen.de/schuelervorstellungen/material/Uebersicht_Vorstellungen_Handout.pdf) unter den bekannten Vorstellungen zum Stromkreis.
- **Sauerstoffbindung:** In einer Befragung von rund 700 Studierenden hatten nach einem Katalogeintrag fast 90 % eine falsche Vorstellung vom Zusammenhang zwischen Sauerstoffdruck und Sättigung ([Michael u. a. 1999](https://doi.org/10.1152/advances.1999.277.6.S127)). Den Volltext konnte ich nicht öffnen. Zur Verwechslung bei der Rechtsverschiebung selbst habe ich keine Zahl gefunden.
- **Puffer:** 102 befragte Studierende lösten Pufferaufgaben vor allem mit auswendig gelernten Formeln statt mit Verständnis ([Salame u. a. 2022](https://files.eric.ed.gov/fulltext/EJ1331483.pdf)). Die Verwechslung mit dem Äquivalenzpunkt ist meine Auswahl.
- **Herzschlag:** keine passende Untersuchung gefunden. Ausgewählt habe ich ihn, weil man Druck, Volumen und zwei Klappen gleichzeitig verfolgen muss.

## Reihenfolge

1. Aufräumen: Datenfelder, Tagesplan, fünf Hauptseiten, Bibliothek, Analyse
2. Zwölf Merkbilder
3. Fünf Filme
4. Schwere Aufgaben
5. Fallen-Trainer und Fehlerkur
6. 3D-Modelle
7. Teilchenlabor
8. Albtraum-Bosse, Abendmodus
9. Komplettprüfung, Veröffentlichung, Live-Prüfung

## Fertig heißt

- Alle acht Punkte erreichbar, benutzbar, mit eigenem Durchlauf im Browser-Test.
- Höchstens halb so viele Bedienelemente auf den Hauptseiten wie vorher; jede Seite in höchstens drei Schritten erreichbar, per Test.
- Merkbilder, Filme, Modelle, Labor und Aufgaben fachlich gegengeprüft; Rechenbares per Test.
- Kein Überlauf bei 320 px, Kontrast 4,5:1 / 3:1, Tippflächen ab 44 px, Tastatur, „Weniger Bewegung“, dunkel.
- Lernstände aus Version 1 bis 4 lassen sich weiterbenutzen, alte Sicherungen einspielen.
- Live-Seite geprüft und identisch mit dem geprüften Stand.

## Stand

Alle acht Punkte sind gebaut, verlinkt und haben einen eigenen Durchlauf im Browser-Test (`npm run e2e -- v5 alb v4-bild v4-filme`).

| Seite | Bedienelemente vorher | jetzt | Höhe vorher | jetzt |
|---|---|---|---|---|
| Heute | 13 | 6 | 1,3 | 1,3 |
| Lernen | 19 | 10 | 3,1 | 1,6 |
| Training | 38 | 10 | 2,7 | 1,6 |
| Prüfung | 14 | 9 | 2,8 | 1,7 |
| Profil | 52 | 7 | 3,2 | 1,6 |
| **Summe** | **136** | **42** | **13,1** | **7,8** |

Dazu gekommen sind zwölf Merkbilder (jetzt 18 mit 138 Orten), fünf Filme (jetzt acht), sechs 3D-Modelle mit 56 benannten Teilen, 17
Laboraufträge und 45 schwere Aufgabenvorlagen (jetzt 551 Vorlagen, davon 152 schwer).

### Bei der Prüfung gefunden und behoben

- Auf kleinen Telefonen lag der eine große Knopf unter dem Bildrand. Jetzt ist er auf jeder geprüften Größe sofort zu sehen.
- Nach dem Einstieg stand die Startseite auf kleinen Telefonen um 99 Pixel verschoben.
- In der Fehlerkur verdeckte die Menüleiste „Test abgeben“.
- Eine laufende Simulation fehlte im Tagesplan, wenn sie erst nach dem Erstellen des Plans begonnen wurde. Ihre Restzeit stand immer auf 30 Minuten.
- Der angekündigte Schleier der Albtraum-Bosse konnte ganz ausfallen, bei Morla in knapp 7 % der Kämpfe. Jetzt wird er nachgeholt.
- In einer Merkbild-Frage stand der Rohtext „H^+^“.
- Lottes Sprung auf der Ergebnisseite lief seit einer Umbenennung nicht mehr.
- Schieberegler waren nur 34 Pixel hoch, die im Labor hatten für Vorleseprogramme keinen Namen.

### Gemessen

| Was | Ergebnis |
|---|---|
| Unit-Tests | 183 von 183 |
| Browser-Prüfungen gegen den fertigen Build | 4.760 in 109 Szenarien, 0 Fehler |
| Kontrast | 1.488 Messungen auf 39 Ansichten, hell und dunkel, alle über der Grenze |
| Tastatur | 16 Seiten, jedes Element erreichbar, Fokus überall sichtbar |
| Dauerbewegung bei „Weniger Bewegung“ | 0 |
| Umstieg von Version 1, 2, 3 und 4 | Antworten, Wiederholungen, Tage und offene Simulation unverändert |

### Nicht geprüft

Kein echtes iPhone und kein echtes Safari, geprüft wurde in Chromium mit iPhone-Maßen. Klänge sind nicht angehört. Aufgaben,
Merkbilder, Filme, Modelle und Labor hat keine Fachperson gegengelesen. Ob Lernende damit messbar besser werden, ist offen.

## Abnahme gegen generisches Design (Delivery Gate)

### Block 1: harte Regeln
| Regel | Ergebnis | Beleg |
|---|---|---|
| R-02 Gedankenstrich „—“ | PASS | 0 Treffer in `src` und im sichtbaren Text aller geprüften Seiten |
| R-03 Überlaufen auf dem Telefon | PASS | jede Seite bei 320 px mit 120 % Schrift, 0 Treffer |
| R-17, R-18, R-36, R-38 Erfundenes | PASS | Zahlen stammen aus dem Lernstand; Belege und Lücken zur Filmauswahl stehen oben |
| R-23 Bildmaterial | PASS | Merkbilder, Modelle und Albtraum-Gestalten ausdrücklich beauftragt, selbst gezeichnet und gerechnet |
| R-24, R-26 tote Links und Knöpfe | PASS | jeder Verweis der Neuheiten wird geöffnet, jede Neuerung bis zum Ergebnis durchgespielt |
| R-25 Kontrast | PASS | Messung oben |
| R-27 leer, laden, Fehler | PASS | leerer Tagesplan, Kur ohne Fehlerdaten, unbekannte Adressen, Modelle ohne WebGL |
| R-28 FAQ | PASS | gibt es nicht |
| R-32 Tastatur | PASS | Messung oben; Modelle drehen sich mit den Pfeiltasten |
| R-33 nachträgliche Eingriffe | PASS | alles steht im Quelltext |
| R-34 hell und dunkel | PASS | neue Seiten in beiden angesehen |
| R-35 gebaut und durchgeklickt | PASS | gegen den fertigen Build |
| R-37 Richtung zuerst | PASS | Auftrag und `DESIGN.md` vor der ersten Zeile |
| R-39 Zeiger, Namen, Bewegung | PASS | Tippflächen ab 44 px, 0 Dauerbewegungen bei „Weniger Bewegung“, Labor und Filme anhaltbar |
| R-40 Ladeverhalten | PASS | keine Tondateien, keine Modelldateien, keine fremden Skripte |

### Block 2: Technik mit Grund
| Technik | Ergebnis | Grund |
|---|---|---|
| Verläufe (R-01) | PASS | Wassertiefe, abends dunkler |
| Symbole (R-04) | PASS | neue im eigenen Satz, jedes zeigt die Sache |
| Schrift (R-06) | PASS | unverändert |
| Pfeile (R-08), Plaketten (R-09) | PASS | Pfeil nur in Listenzeilen und als Vor/Zurück |
| Milchglas (R-10) | PASS | 0 Stellen, fester Test |
| Schatten (R-12), Leuchten (R-13) | PASS | Leuchten nur an Blackout und den Albtraum-Gestalten, dort ist es die Verwandlung |
| Karten (R-14) | PASS | Listen, Szenen und Bühnen statt Kachelraster |
| Bewegung (R-19) | PASS | Zweck je Bewegung in `DESIGN.md` |
| Illustrationen (R-22) | PASS | jede trägt Lerninhalt oder die Geschichte |

### Block 3: lebendig
Dials unverändert (2/2/2, Bosskampf 3/3/3, Aufgaben Bewegung 1): PASS. Ein Blickpunkt je Bildschirm: PASS. Ein Akzent (Kiemenrot): PASS. Wiederkehrende Motive (Wasserlinie, Bullauge, Perle): PASS. Design Read vor dem Bauen: PASS.

### Block 4: Handwerk
C-1 bis C-5, R-05, R-11, R-15, R-16, R-20, R-21, R-29, R-30, R-31: PASS.
