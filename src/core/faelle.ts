import type { AreaId } from './types';
/** Fall-Detektiv: Hinweise nacheinander, je früher gewusst, desto mehr Punkte.
 *  Alle Personen sind erfunden. Jeder Hinweis trägt den Grund bei sich, der nach der Lösung gezeigt wird. */
export interface Hinweis { t: string; /** Warum das zur Lösung passt */ w: string }
export interface Fall { id: string; title: string; wer: string; /** Erster Eindruck, zählt noch nicht als Hinweis */ intro: string; h: [Hinweis, Hinweis, Hinweis, Hinweis, Hinweis]; /** Die erste Vermutung ist richtig */ v: [string, string, string, string, string, string]; ex: string; practice: string; label: string; w: AreaId }
const nat = (s: string): string => `/play/skill/natwi/${s}`;
export const FAELLE: Fall[] = [
  { id: 'schild', title: 'Immer müde', wer: 'Frau, 46 Jahre', w: 'natwi', intro: 'Seit einem halben Jahr läuft alles wie in Zeitlupe.', h: [
    { t: 'Sie schläft zehn Stunden und ist trotzdem müde.', w: 'Der ganze Stoffwechsel ist gedrosselt.' },
    { t: 'Sie friert, wenn anderen warm ist, und hat 5 kg zugenommen, ohne mehr zu essen.', w: 'Weniger Umsatz heißt weniger Wärme und mehr Speicher.' },
    { t: 'Ihr Puls liegt bei 52, ihre Haut ist trocken.', w: 'Schilddrüsenhormon treibt auch das Herz an. Fehlt es, schlägt es langsam.' },
    { t: 'Im Blut ist wenig Thyroxin (T4).', w: 'Die Drüse liefert zu wenig von ihrem Hormon.' },
    { t: 'Das Steuerhormon TSH aus der Hirnanhangdrüse ist stark erhöht.', w: 'Die Bremse durch T4 fehlt, also ruft die Hirnanhangdrüse immer lauter. Der Fehler sitzt in der Schilddrüse selbst.' }],
    v: ['Unterfunktion der Schilddrüse', 'Überfunktion der Schilddrüse', 'Störung der Hirnanhangdrüse', 'Eisenmangel', 'Diabetes Typ 1', 'Nebenniere bildet zu viel Cortisol'], ex: 'Wenig T4 **und** viel TSH heißt: Der Befehl kommt an, aber die Schilddrüse kann nicht liefern. Säße der Fehler oben in der Hirnanhangdrüse, wäre auch TSH niedrig.', practice: nat('nerven'), label: 'Nerven und Hormone üben' },
  { id: 'durst', title: 'Durst ohne Ende', wer: 'Junge, 12 Jahre', w: 'natwi', intro: 'In der Schule muss er jede Stunde zur Toilette.', h: [
    { t: 'Er trinkt fünf Liter am Tag und hat trotzdem Durst.', w: 'Er verliert viel Wasser, der Durst holt es zurück.' },
    { t: 'In vier Wochen hat er 6 kg abgenommen, obwohl er viel isst.', w: 'Der Zucker kommt nicht in die Zellen. Der Körper verbrennt Fett und Muskeln.' },
    { t: 'Sein Urin enthält Glucose.', w: 'Ab etwa 180 mg/dl schafft die Niere nicht mehr, alles zurückzuholen. Der Zucker zieht Wasser mit.' },
    { t: 'Sein Atem riecht nach Obst oder Nagellackentferner.', w: 'Aus Fett entstehen Ketonkörper, einer davon ist Aceton.' },
    { t: 'Im Blut ist kaum Insulin, dafür gibt es Antikörper gegen die Zellen, die es bilden.', w: 'Das eigene Immunsystem hat die β-Zellen zerstört.' }],
    v: ['Diabetes Typ 1', 'Diabetes Typ 2', 'Mangel am Hormon ADH', 'Blasenentzündung', 'Überfunktion der Schilddrüse', 'Er trinkt aus Gewohnheit zu viel'], ex: 'Ohne **Insulin** bleibt der Zucker im Blut, während die Zellen hungern. Fehlt nur ADH, ist der Durst ähnlich groß, aber im Urin ist kein Zucker. Bei Typ 2 ist meist genug Insulin da, es wirkt nur schlechter.', practice: nat('nerven'), label: 'Nerven und Hormone üben' },
  { id: 'ofen', title: 'Kopfweh im Winter', wer: 'Paar mit altem Ofen', w: 'mednat', intro: 'Ein kalter Abend, die Fenster sind dicht.', h: [
    { t: 'Beide bekommen gleichzeitig Kopfschmerzen und werden schwindelig.', w: 'Zwei Menschen, derselbe Raum, dieselbe Zeit: Die Ursache liegt in der Umgebung.' },
    { t: 'An der frischen Luft geht es ihnen nach einer Weile besser.', w: 'Sie atmen dort nichts Neues mehr ein, der Stoff wird langsam verdrängt.' },
    { t: 'Ihre Haut ist nicht blau, sondern rosig.', w: 'Der Stoff färbt Hämoglobin hellrot, obwohl Sauerstoff fehlt.' },
    { t: 'Im Blut ist genug Hämoglobin, aber es trägt nur halb so viel Sauerstoff wie sonst.', w: 'Die Plätze am Hämoglobin sind besetzt.' },
    { t: 'Der Ofen verbrennt die Kohle nicht vollständig.', w: 'Fehlt beim Verbrennen Sauerstoff, entsteht CO statt CO~2~.' }],
    v: ['Vergiftung mit Kohlenmonoxid', 'Zu viel Kohlendioxid im Raum', 'Eisenmangel', 'Ansteckende Grippe', 'Unterzuckerung', 'Asthma'], ex: 'Kohlenmonoxid bindet etwa 200-mal fester an **Hämoglobin** als Sauerstoff. Es ist geruchlos. Deshalb gehören Melder in Räume mit Öfen.', practice: '/play/free/mednat/0/5/0', label: 'Med.-naturw. Verständnis üben' },
  { id: 'milch', title: 'Bauchweh nach dem Eis', wer: 'Studentin, 21 Jahre', w: 'natwi', intro: 'Nach Eis und Müsli ist ihr Bauch ein Luftballon.', h: [
    { t: 'Eine Stunde nach dem Essen hat sie Blähungen und Durchfall.', w: 'Die Zeit passt zum Weg bis in den Dickdarm.' },
    { t: 'Käse, der lange gereift ist, verträgt sie.', w: 'Beim Reifen bauen Bakterien den Milchzucker ab.' },
    { t: 'Als Kind hatte sie nie Beschwerden.', w: 'Bei vielen Menschen sinkt die Menge des Enzyms nach der Kindheit.' },
    { t: 'Es finden sich keine Antikörper gegen Milcheiweiß.', w: 'Eine Allergie ist es also nicht, das Immunsystem ist unbeteiligt.' },
    { t: 'Nach einem Glas Milchzucker enthält ihr Atem viel Wasserstoff, der Blutzucker steigt kaum.', w: 'Der Zucker wird nicht gespalten und nicht aufgenommen. Darmbakterien vergären ihn zu Gas.' }],
    v: ['Laktoseintoleranz', 'Allergie gegen Milcheiweiß', 'Lebensmittelvergiftung', 'Glutenunverträglichkeit', 'Gallenstau', 'Diabetes Typ 2'], ex: 'Das Enzym **Laktase** spaltet Milchzucker in Glucose und Galactose. Fehlt es, bleibt der Zucker im Darm, zieht durch Osmose Wasser an und wird vergoren.', practice: nat('stoff'), label: 'Stoffwechsel üben' },
  { id: 'lauf', title: 'Nach dem Marathon', wer: 'Läufer, 34 Jahre', w: 'natwi', intro: 'Im Ziel ist er verwirrt und hat Kopfschmerzen.', h: [
    { t: 'Er hat unterwegs an jedem Stand getrunken.', w: 'Es fehlt ihm nicht an Wasser.' },
    { t: 'Er wiegt nach dem Lauf 2 kg mehr als vorher.', w: 'Er hat mehr getrunken, als er ausgeschwitzt hat.' },
    { t: 'Getrunken hat er nur reines Wasser.', w: 'Mit dem Schweiß ging Salz verloren und wurde nicht ersetzt.' },
    { t: 'Sein Blutzucker ist normal.', w: 'Eine Unterzuckerung erklärt die Verwirrung also nicht.' },
    { t: 'Das Natrium im Blut ist viel zu niedrig.', w: 'Das Blut ist hypoton, Wasser strömt in die Zellen, auch in die des Gehirns.' }],
    v: ['Zu viel Wasser, zu wenig Salz', 'Austrocknung', 'Unterzuckerung', 'Hitzschlag', 'Muskelkater', 'Gehirnerschütterung'], ex: 'Reines Wasser verdünnt das Blut. Durch **Osmose** schwellen die Zellen an. Im Schädel ist dafür kein Platz: daher Kopfschmerz und Verwirrung.', practice: nat('zelle'), label: 'Zellbiologie üben' },
  { id: 'stuhl', title: 'Gelbe Augen', wer: 'Mann, 58 Jahre', w: 'mednat', intro: 'Seiner Frau fällt es beim Frühstück auf.', h: [
    { t: 'Das Weiße in seinen Augen ist gelb.', w: 'Bilirubin staut sich und lagert sich im Gewebe ab.' },
    { t: 'Er hat krampfartige Schmerzen rechts unter den Rippen.', w: 'Dort liegen Leber und Gallenblase.' },
    { t: 'Sein Urin ist dunkel wie Cola.', w: 'Wasserlösliches Bilirubin gelangt ins Blut zurück und geht über die Niere.' },
    { t: 'Sein Stuhl ist fast weiß.', w: 'Der braune Farbstoff kommt aus der Galle. Sie erreicht den Darm nicht.' },
    { t: 'Fettes Essen verträgt er nicht mehr.', w: 'Ohne Gallensäuren lässt sich Fett nicht fein verteilen und verdauen.' }],
    v: ['Gallengang ist verstopft', 'Rote Blutkörperchen zerfallen zu schnell', 'Leberzellen sind entzündet', 'Magengeschwür', 'Nierenversagen', 'Zu viele Karotten gegessen'], ex: 'Dunkler Urin **und** heller Stuhl heißt: Die Leber arbeitet, aber der Abfluss ist zu. Beim schnellen Zerfall roter Blutkörperchen wäre der Stuhl dagegen dunkel.', practice: '/play/free/mednat/0/5/0', label: 'Med.-naturw. Verständnis üben' },
  { id: 'zitter', title: 'Kribbeln im Hörsaal', wer: 'Studentin, 19 Jahre', w: 'natwi', intro: 'Fünf Minuten vor der Prüfung wird ihr komisch.', h: [
    { t: 'Sie atmet schnell und tief.', w: 'Dadurch atmet sie mehr CO~2~ ab, als sie bildet.' },
    { t: 'Finger und Lippen kribbeln.', w: 'Der veränderte pH-Wert macht Nerven übererregbar.' },
    { t: 'Ihr Blut ist vollständig mit Sauerstoff gesättigt.', w: 'Sauerstoff fehlt ihr nicht. Mehr geht gar nicht hinein.' },
    { t: 'Als sie langsamer atmet, wird es besser.', w: 'Das CO~2~ sammelt sich wieder an.' },
    { t: 'Der pH-Wert im Blut ist 7,55, der CO~2~-Druck niedrig.', w: 'Weniger CO~2~ heißt weniger Kohlensäure, das Blut wird basisch.' }],
    v: ['Sie atmet zu viel ab (Hyperventilation)', 'Sauerstoffmangel', 'Unterzuckerung', 'Kohlenmonoxid im Raum', 'Diabetes mit Übersäuerung', 'Allergischer Schock'], ex: 'CO~2~ bildet mit Wasser **Kohlensäure**. Wer zu viel davon abatmet, macht sein Blut basisch. Ruhiges Ausatmen, länger als das Einatmen, dreht es zurück.', practice: nat('saeure'), label: 'Säuren üben' },
  { id: 'muskel', title: 'Schwere Lider', wer: 'Frau, 29 Jahre', w: 'natwi', intro: 'Morgens ist alles gut, abends geht nichts mehr.', h: [
    { t: 'Je länger sie liest, desto tiefer sinken ihre Augenlider.', w: 'Die Schwäche kommt mit der Wiederholung.' },
    { t: 'Nach einer Pause sind die Muskeln wieder stark.', w: 'In der Pause füllt sich der Vorrat an Botenstoff auf.' },
    { t: 'Berührung und Schmerz spürt sie ganz normal.', w: 'Die Nerven zum Gehirn arbeiten, betroffen ist nur der Weg zum Muskel.' },
    { t: 'Die Nerven leiten normal, und der Muskel reagiert, wenn man ihn direkt reizt.', w: 'Der Fehler sitzt genau dazwischen: an der Synapse.' },
    { t: 'Im Blut sind Antikörper gegen die Rezeptoren für Acetylcholin.', w: 'Der Botenstoff findet zu wenige freie Andockstellen.' }],
    v: ['Antikörper blockieren die Synapse am Muskel', 'Die Hülle der Nerven (Myelin) ist beschädigt', 'Der Muskel selbst baut sich ab', 'Schlafmangel', 'Schlaganfall', 'Zu wenig Calcium in den Knochen'], ex: 'An der **motorischen Endplatte** muss genug Acetylcholin andocken. Sind viele Rezeptoren blockiert, reicht es anfangs noch, bei jeder Wiederholung aber weniger.', practice: nat('nerven'), label: 'Nerven üben' },
  { id: 'farbe', title: 'Zwei gleiche Socken', wer: 'Junge, 9 Jahre', w: 'natwi', intro: 'Er zieht eine rote und eine grüne Socke an.', h: [
    { t: 'Er merkt es nicht einmal, als man ihn darauf hinweist.', w: 'Für ihn sehen beide Farben ähnlich aus.' },
    { t: 'Er sieht scharf, in der Ferne und in der Nähe.', w: 'Hornhaut und Linse sind in Ordnung.' },
    { t: 'Auch im Dunkeln sieht er gut.', w: 'Die Stäbchen arbeiten normal.' },
    { t: 'Seine Eltern sehen Farben normal, der Vater seiner Mutter nicht.', w: 'Das Merkmal hat eine Generation übersprungen, über die Mutter.' },
    { t: 'In der Familie sind nur Jungen und Männer betroffen.', w: 'Sie haben nur ein X-Chromosom, das zweite fehlt als Ersatz.' }],
    v: ['Rot-Grün-Schwäche, X-chromosomal vererbt', 'Kurzsichtigkeit', 'Trübung der Linse', 'Vitamin-A-Mangel', 'Y-chromosomal vererbtes Merkmal', 'Dominant vererbte Netzhautkrankheit'], ex: 'Das Gen für den Sehfarbstoff einer **Zapfensorte** liegt auf dem X-Chromosom. Die Mutter trägt es verdeckt und gibt es im Schnitt an die Hälfte ihrer Söhne weiter.', practice: nat('genetik'), label: 'Genetik üben' },
  { id: 'berg', title: 'Oben auf 3.800 Metern', wer: 'Wanderer, 41 Jahre', w: 'mednat', intro: 'Er ist an einem Tag hinaufgefahren, statt zu gehen.', h: [
    { t: 'Er hat Kopfweh, ist schlapp und schläft schlecht.', w: 'Das Gehirn reagiert zuerst, wenn Sauerstoff knapp wird.' },
    { t: 'In der Luft sind auch oben 21 % Sauerstoff.', w: 'Der Anteil ist gleich. Es liegt am Druck.' },
    { t: 'Sein Atem ist schneller, sein Puls höher als unten.', w: 'So versucht der Körper, mehr Sauerstoff heranzuschaffen.' },
    { t: 'Freunde, die langsam aufgestiegen sind, fühlen sich gut.', w: 'Über Tage passt sich der Körper an.' },
    { t: 'Nach zwei Wochen oben hat er mehr rote Blutkörperchen.', w: 'Die Niere schüttet EPO aus, das Knochenmark bildet mehr davon.' }],
    v: ['Höhenkrankheit durch niedrigen Sauerstoffdruck', 'Zu wenig Sauerstoffanteil in der Luft', 'Kohlenmonoxidvergiftung', 'Eisenmangel', 'Lebensmittelvergiftung', 'Sonnenstich'], ex: 'Oben ist der **Luftdruck** kleiner, also auch der Teildruck des Sauerstoffs. In die Lungenbläschen drängt weniger davon ins Blut. Langsam aufsteigen gibt dem Körper Zeit.', practice: '/play/free/mednat/0/5/0', label: 'Med.-naturw. Verständnis üben' },
  { id: 'schiff', title: 'Lange auf See', wer: 'Matrose im Jahr 1740', w: 'natwi', intro: 'Seit drei Monaten gibt es Zwieback und Pökelfleisch.', h: [
    { t: 'Er ist erschöpft und hat Schmerzen in den Beinen.', w: 'Kleine Blutungen in Muskeln und an den Knochen tun weh.' },
    { t: 'Sein Zahnfleisch blutet, Zähne lockern sich.', w: 'Das Bindegewebe, das sie hält, wird schwach.' },
    { t: 'Eine alte Narbe bricht wieder auf.', w: 'Auch Narben müssen ständig erneuert werden.' },
    { t: 'Die Blutgerinnung funktioniert normal.', w: 'Undicht sind die Gefäßwände, nicht das Blut.' },
    { t: 'Zitronen machen ihn in wenigen Tagen gesund.', w: 'Sie enthalten genau, was fehlt.' }],
    v: ['Mangel an Vitamin C', 'Mangel an Vitamin D', 'Mangel an Eisen', 'Mangel an Jod', 'Bluterkrankheit', 'Ansteckende Krankheit'], ex: 'Ohne **Vitamin C** kann der Körper Kollagen nicht richtig vernetzen. Kollagen ist das Seil im Bindegewebe: in Gefäßen, Zahnfleisch, Haut und Narben.', practice: nat('organik'), label: 'Organik und Biomoleküle üben' },
  { id: 'pille', title: 'Das Antibiotikum hilft nicht mehr', wer: 'Mann, 67 Jahre', w: 'natwi', intro: 'Die gleiche Entzündung, das gleiche Mittel, eine andere Wirkung.', h: [
    { t: 'Vor einem Monat ging es ihm nach zwei Tagen mit dem Mittel besser.', w: 'Damals waren die meisten Bakterien empfindlich.' },
    { t: 'Er hat die Tabletten damals abgesetzt, sobald es ihm besser ging.', w: 'Einige Bakterien haben überlebt.' },
    { t: 'Jetzt wirkt dasselbe Mittel in derselben Dosis gar nicht.', w: 'Der Körper hat sich nicht an das Mittel gewöhnt, die Bakterien sind andere.' },
    { t: 'Im Labor wachsen seine Bakterien neben dem Antibiotikum ungestört.', w: 'Die Eigenschaft steckt in den Bakterien.' },
    { t: 'Sie bilden ein Enzym, das Penicillin spaltet. Einzelne Bakterien konnten das schon vor der Behandlung.', w: 'Das Mittel hat sie nicht verändert, es hat sie übrig gelassen.' }],
    v: ['Auslese resistenter Bakterien', 'Bakterien haben sich gezielt angepasst', 'Es ist jetzt ein Virus', 'Sein Körper hat sich an das Mittel gewöhnt', 'Allergie gegen Penicillin', 'Die Dosis war zu hoch'], ex: '**Mutation** ist Zufall, **Selektion** ist die Auslese. Das Antibiotikum tötet die empfindlichen, die wenigen widerstandsfähigen haben dann allen Platz.', practice: nat('evolution'), label: 'Evolution üben' },
];
/** Wer schon beim ersten Hinweis richtig liegt, bekommt fünf Punkte. Jeder weitere Hinweis und jede falsche Vermutung kosten einen. */
export const HOCH = 5;
export const punkte = (offen: number, falsch: number) => Math.max(1, HOCH + 1 - offen - falsch);
