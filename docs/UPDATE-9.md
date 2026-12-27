# Update 9: Alles bewegt sich mit

## Eigener Auftrag

> Die Bosskämpfe werden Kino: eine Kamera, eine Arena, echte Körper, die sich treffen. Jeder Boss hat seinen eigenen Auftritt, seinen eigenen Angriff und sein eigenes Ende.
> Was schwer zu erklären ist, sieht man: unter der Haut, im Kleinen, in Teilen, gesund und krank, im Sand gerechnet, im Licht des Scheinwerfers.
> Das Wasser merkt, dass jemand da ist. Pflanzen weichen aus, Fische sind neugierig, Schatten folgen der Sonne.
> Alles entsteht auf dem Gerät. Wer kein 3D hat oder weniger Bewegung will, bekommt eine vollwertige ruhige Fassung.
> Kein Slop: Jeder Effekt hat einen Zweck, Aufgaben und Prüfungen bleiben still.

## Ausgangsstand (Version 8.0.0)

268 Prüfungen der Logik und Inhalte, 7.212 im Browser in 152 Abläufen, alle grün. Die fünf Hauptseiten haben zusammen 47 Bedienelemente (Grenze 68). 13 Erklärfilme, 254 anklickbare Wörter, 18 Merkbilder.

## Umfang

| Nr. | Vorschlag | Ort |
|---|---|---|
| – | Bosskämpfe richtig spektakulär | alle elf Bosse, Albträume, Endgegner Blackout |
| 35 | Der letzte Treffer | Ende jedes gewonnenen Kampfs |
| 1 | Röntgenblick | Bibliothek → Ausprobieren |
| 2 | Reise ins Kleine | Bibliothek → Ausprobieren |
| 3 | Schwebende Teile | 3D-Modelle Herz, Auge, Niere |
| 4 | Wandernde Formeln | Bibliothek → Ausprobieren, dazu in den Lektionen |
| 5 | Gesund und krank | Bibliothek → Ausprobieren |
| 6 | Lotte malt in den Sand | Erklärung nach Rechenaufgaben |
| 7 | Scheinwerfer | Lösungsweg bei Diagrammen |
| 10 | Lotte spielt es vor | Bibliothek → Ausprobieren |
| 13 | Bosse werden Freunde | Lottes Zuhause |
| 14 | Flaschenpost | Startseite am Sonntag, Briefe in der Sammlung |
| 15, 16, 17 | Pflanzen, Strömung, Fische | Szenen der Hauptseiten |
| 20 | Algen wegwischen | Startseite nach drei Tagen Pause |
| 26 | Wandernde Schatten | überall |
| 31 | Riff im Zeitraffer | Gedächtnisriff |
| 38 | Montagsfilm | Startseite am Montag |
| – | Fünf Erklärfilme | Muskel, Blutzucker, enges Gefäß, Impfung, pH-Skala |
| – | Rund 400 anklickbare Wörter | überall, wo erklärt wird |
| – | Rund 40 Zeichnungen in den Wort-Erklärungen | in der Blase und im Nachschlagewerk |

## Wie der Kampf entsteht

Boss, Lotte und Arena stehen in einer Szene auf derselben Bühne. Ein zweiter Durchgang legt darüber, was eine Kamera sonst auch zeigt: Druckwellen, die das Bild verbiegen, Blitze, Bewegungsunschärfe zur Mitte, Risse im Glas.
Teilchen (Blasen, Splitter, Funken) liegen auf derselben Fläche. Beim letzten Treffer wird das Bild angehalten, wie ein Comic gerastert und zerspringt.
Je länger die Serie, desto größer der Angriff. Er heißt dann auch anders.
Kommt ein Gerät nicht mit, fällt zuerst der zweite Durchgang weg, dann die Teilchen. Ohne 3D bleibt der gezeichnete Kampf aus Update 3.

## Regeln für dieses Update

- Der Hauptknopf der Startseite bleibt auf jedem Telefon ohne Scrollen sichtbar.
- Während einer Aufgabe bewegt sich nichts, was nicht zur Aufgabe gehört. In Prüfungen erscheint jede Abbildung sofort fertig.
- Jede Szene lässt sich mit einem Tipp überspringen. Kein Blitz öfter als dreimal in der Sekunde.
- „Weniger Bewegung“ zeigt Standbilder: kein Beben, kein Blitz, kein Zersplittern, keine Strömung.
- Flaschenpost und Montagsfilm warten. Es gibt keinen Verlust und keine Mahnung.
- Alte Spielstände bleiben. Neue Felder fehlen in alten Ständen und werden ergänzt.
- Neue Bereiche liegen unter Ausprobieren. Die Hauptseiten bekommen keine zusätzlichen Kacheln.

## Fertig ist es, wenn

1. Alle Punkte in der App zu sehen sind und je ein Ablauf im Browser sie prüft, mit und ohne 3D.
2. Jeder Boss in jeder Phase angesehen ist, am Telefon und am Rechner.
3. Alle neuen Wörter und Filme fachlich gegengelesen sind.
4. 320 px und große Schrift passen, die Tastatur alles erreicht, mit „Weniger Bewegung“ keine Dauerbewegung läuft.
5. Spielstände aus 1.0 bis 8.0 unverändert geladen werden.
6. Die Live-Seite dieselben Dateien ausliefert und dort geprüft ist.

## Stand

Alle 18 Punkte, die Bosskämpfe, die fünf Filme, die Wörter und die Zeichnungen sind gebaut. Jeder Punkt hat einen eigenen Ablauf im Browser (`npm run e2e -- v9`), die Bosse laufen in den Abläufen `boss`, `alb` und `finale` mit.

| Was | Version 8 | Version 9 |
|---|---|---|
| Bedienelemente auf den fünf Hauptseiten | 47 | 47 (Grenze 68) |
| Erklärfilme | 13 | 18 |
| Anklickbare Fachwörter | 254 | 427 |
| Begriffe mit eigener Zeichnung | 0 | 130 (92 Zeichnungen) |
| Neue Räume unter „Ausprobieren“ | 0 | 5 |
| Programm, gepackt | 710 KB | 848 KB |
| Bilder, für offline mitgeladen | 1,85 MB | 2,16 MB |
| Unit-Tests | 268 | 321 |

### Bei der Prüfung gefunden und behoben

- Schon seit Version 7 live: Stand ein Fachwort allein und fett in einem Satz, fehlte es im Text. Betroffen war rund jede fünfte Textstelle. Ein Test vergleicht jetzt jeden Text vor und nach dem Verlinken.
- Schon länger live, nur auf breiten Bildschirmen: Ein geöffnetes Fenster auf der Startseite dunkelte nur die Mitte ab.
- Schon seit Version 8 live: Auf sehr kleinen Handys blieb Lotte in voller Größe und ragte in die Unterzeile.
- Vor dem Veröffentlichen:
  - Beim Formeln-Umstellen stürzte die Seite ab, wenn man eine Größe antippte, die schon allein stand.
  - Das Wurzelzeichen fing Tipps auf die Buchstaben darunter ab.
  - Die Strömung lief weiter, wenn man „Weniger Bewegung“ in der laufenden App einschaltete.
  - Hinweise im Suchspiel und beim Größen-Schätzen standen direkt auf dem Wasser und waren schlecht lesbar.
  - Der Montagsfilm warf einen Fehler, wenn man ihn sehr früh übersprang.
  - Die Überschrift der Flaschenpost war im dunklen Modus kaum zu sehen.
  - Auf 320 px verdeckte der Zettel „Post für dich“ den Countdown, und die Sprechblase der Besucher war oben abgeschnitten.
  - Das zerlegte Auge ragte links aus dem Bild.
  - Das Röntgen-Suchspiel fragte „Wo liegt die Rippen?“.
  - Auf 320 px mit großer Schrift ragten zwei Einheiten bei den Formeln über den Rand.

### Gemessen

| Was | Ergebnis |
|---|---|
| Unit-Tests | 321 von 321 |
| Browser-Prüfungen gegen den fertigen Build | 8.581 in 179 Szenarien. Fünf Treffer im letzten kompletten Durchlauf: vier zur Größe von Lotte auf mittleren Handys (behoben), einer ein zu langsamer Test unter Volllast. Danach alle betroffenen Abläufe bestanden, dazu ein Rundgang über alle neuen Seiten mit 724 Prüfungen |
| Kontrast | 821 Messungen auf den neuen und geänderten Seiten, hell und dunkel, drei Designs; kleinster Wert 4,52 zu 1 |
| Überlaufen | jede Seite bei 320 px mit großer Schrift, 390, 820 und 1280 px, 0 Treffer |
| Tastatur | alle neuen Seiten: jedes Bedienelement per Tab erreichbar |
| Dauerbewegung bei „Weniger Bewegung“ | 0 |
| Umstieg von Version 1 bis 8 | Antworten, Wiederholungen, Simulationen und Tage unverändert |
| Formeln | alle 14 in jeder Reihenfolge angetippt, jede kommt ans Ziel |

Die zwei Ausnahmen bei der Tippfläche gelten weiter: Fachwörter im Fließtext und die Tastaturregler beim Kurvenzeichnen.

### Nicht geprüft

Kein echtes iPhone und kein echtes Safari, geprüft wurde in Chromium mit iPhone-Maßen. Die neuen Klänge der Bosskämpfe sind nicht angehört.
Wie flüssig die Kämpfe auf älteren Telefonen laufen, ist offen. Reicht die Leistung nicht, fällt zuerst der zweite Durchgang weg, dann die Teilchen, am Ende bleibt der gezeichnete Kampf.
Die 427 Worterklärungen und fünf Filme sind selbst geschrieben und mehrfach gegengelesen, aber nicht von einer Fachperson abgenommen.

## Abnahme gegen generisches Design (Delivery Gate)

### Block 1: harte Regeln
| Regel | Ergebnis | Beleg |
|---|---|---|
| R-02 Gedankenstrich „—“ | PASS | 0 Treffer im sichtbaren Text |
| R-03 Überlaufen auf dem Telefon | PASS | Messung oben |
| R-17, R-18, R-36, R-38 Erfundenes | PASS | Zeitraffer, Montagsfilm und Brief lesen nur den echten Lernstand |
| R-23 Bildmaterial | PASS | Körper, Größenreise, Krankheitsbilder, Theater und Arenen entstehen aus eigenem Code |
| R-24, R-26 tote Links und Knöpfe | PASS | jeder neue Knopf wird im Browser bis zum Ergebnis durchgespielt |
| R-25 Kontrast | PASS | Messung oben |
| R-27 leer, laden, Fehler | PASS | ohne 3D, ohne Lerntage im Zeitraffer, falsche Adressen |
| R-32 Tastatur | PASS | Messung oben; Lupe, Zoom und Regler gehen mit Pfeiltasten |
| R-33 nachträgliche Eingriffe | PASS | alles steht im Quelltext |
| R-34 hell und dunkel | PASS | neue Seiten in beiden angesehen |
| R-35 gebaut und durchgeklickt | PASS | gegen den fertigen Build |
| R-37 Richtung zuerst | PASS | Auftrag oben und `DESIGN.md` |
| R-39 Zeiger, Namen, Bewegung | PASS | Tippflächen ab 44 px mit den zwei Ausnahmen oben, 0 Dauerbewegungen bei „Weniger Bewegung“ |
| R-40 Ladeverhalten | PASS | Röntgenbilder laden erst auf ihrer Seite, für offline danach im Hintergrund. Keine Tondateien, keine fremden Skripte |

### Block 2: Technik mit Grund
| Technik | Ergebnis | Grund |
|---|---|---|
| Druckwelle, Beben, Risse | PASS | nur im Bosskampf und nur als Folge einer Antwort |
| Blitze | PASS | höchstens drei in der Sekunde, mit „Weniger Bewegung“ keine |
| Leuchten | PASS | Lupe, Scheinwerfer und Treffer: Es zeigt, wohin man schauen soll |
| Verläufe (R-01) | PASS | Himmel, Wassertiefe und Licht, sonst keine |
| Lebendiges Wasser | PASS | reagiert auf die Hand; hinter einer Aufgabe hält es still |
| Karten | PASS | Listen statt Kachelwand; keine Karte in einer Karte |
