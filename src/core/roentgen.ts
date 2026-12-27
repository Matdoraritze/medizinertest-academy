/*
 * Röntgenblick: vier Lagen desselben Menschen und was darin wo liegt. Die Bilder malt tools/roentgen/malen.mjs.
 * Maße wie im Bild: Mitte bei (0, 0), Scheitel bei y = 4, Sohlen bei y = −4. x zeigt nach rechts im Bild, das ist die linke Körperseite.
 */
export type Lage = 'knochen' | 'organe' | 'tief' | 'gefaesse';
/** Kapsel: von (x1, y1) nach (x2, y2) mit Radius r. b: gilt auf beiden Körperseiten */
export type Form = [x1: number, y1: number, x2: number, y2: number, r: number, b?: 1];
export interface Ort { id: string; n: string; /** „die Milz“, „der Magen“ */ a: string; t: string; /** Wo suchen? Hinweis nach dem ersten Fehlversuch */ h: string; f: Form[]; /** im Suchspiel */ q?: 1 }
export const HALB = 4.18, BREIT = 2.08;
export const LAGEN: { id: Lage; n: string }[] = [{ id: 'knochen', n: 'Knochen' }, { id: 'organe', n: 'Organe' }, { id: 'tief', n: 'Dahinter' }, { id: 'gefaesse', n: 'Gefäße' }];
export const ORTE: Record<Lage, Ort[]> = {
  knochen: [
    { id: 'schaedel', n: 'Schädel', a: 'der Schädel', t: 'Die Knochen des Hirnschädels sind an den **Nähten** fest verzahnt. Beim Neugeborenen sind dort noch Lücken, die Fontanellen.', h: 'Ganz oben.', f: [[0, 3.58, 0, 3.32, .36]] },
    { id: 'kiefer', n: 'Unterkiefer', a: 'der Unterkiefer', t: 'Der einzige **bewegliche** Knochen am Schädel. Er hängt an den beiden Kiefergelenken vor den Ohren.', h: 'Unter den Zähnen.', f: [[-.2, 3.03, .2, 3.03, .1]] },
    { id: 'hals', n: 'Halswirbel', a: 'die Halswirbelsäule', t: '**Sieben** Wirbel, bei fast allen Säugetieren. Die ersten beiden heißen Atlas und Axis: nicken und Kopf schütteln.', h: 'Zwischen Kopf und Brustkorb.', f: [[0, 2.88, 0, 2.62, .15]], q: 1 },
    { id: 'schluessel', n: 'Schlüsselbein', a: 'das Schlüsselbein', t: 'Verbindet das Brustbein mit der Schulter. Es ist die einzige **knöcherne** Verbindung des Arms zum Rumpf.', h: 'Es liegt quer über den oberen Rippen.', f: [[.12, 2.49, .84, 2.55, .06, 1]], q: 1 },
    { id: 'brustbein', n: 'Brustbein', a: 'das Brustbein', t: 'Hier wird bei der Wiederbelebung gedrückt. In seinem Inneren entstehen auch bei Erwachsenen noch **Blutzellen**.', h: 'In der Mitte, wo die Rippen vorn zusammenkommen.', f: [[0, 2.44, 0, 1.64, .1]], q: 1 },
    { id: 'schulterblatt', n: 'Schulterblatt', a: 'das Schulterblatt', t: 'Ein flacher, dreieckiger Knochen auf der Rückseite. Er trägt die flache **Gelenkpfanne** der Schulter.', h: 'Hinter den oberen Rippen, nah am Arm.', f: [[.6, 2.32, .74, 2.34, .08, 1]], q: 1 },
    { id: 'rippen', n: 'Rippen', a: 'die Rippen', t: '**Zwölf Paare.** Die oberen sieben reichen mit eigenem Knorpel ans Brustbein, die letzten zwei enden frei.', h: 'Sie bilden den Brustkorb.', f: [[.36, 2.1, .4, 1.4, .3, 1]] },
    { id: 'oberarm', n: 'Oberarmknochen', a: 'der Oberarmknochen', t: 'Sein Kopf sitzt in einer kleinen, flachen Pfanne: Die Schulter ist das **beweglichste** Gelenk und kugelt leicht aus.', h: 'Zwischen Schulter und Ellenbogen.', f: [[.86, 2.36, 1.17, 1.2, .1, 1]], q: 1 },
    { id: 'elle', n: 'Elle', a: 'die Elle', t: 'Der Unterarmknochen auf der Seite des **kleinen Fingers**. Oben umgreift er den Oberarmknochen und bildet das Scharnier des Ellenbogens.', h: 'Im Unterarm, auf der Seite des kleinen Fingers.', f: [[1.16, 1.1, 1.2, .8, .05, 1], [1.2, .8, 1.45, .02, .06, 1]], q: 1 },
    { id: 'speiche', n: 'Speiche', a: 'die Speiche', t: 'Der Unterarmknochen auf der **Daumenseite**. Beim Drehen der Hand legt er sich über die Elle.', h: 'Im Unterarm, auf der Daumenseite.', f: [[1.26, 1.04, 1.36, .72, .05, 1], [1.36, .72, 1.59, .02, .06, 1]], q: 1 },
    { id: 'handwurzel', n: 'Handwurzel', a: 'die Handwurzel', t: '**Acht** kleine Knochen in zwei Reihen. Dazwischen und einem Band darüber liegt der Karpaltunnel mit dem Mittelnerv.', h: 'Am Übergang vom Unterarm zur Hand.', f: [[1.48, -.09, 1.62, -.09, .07, 1]], q: 1 },
    { id: 'hand', n: 'Mittelhand und Finger', a: 'die Handknochen', t: 'Fünf Mittelhandknochen, dann die Finger mit je **drei** Gliedern. Nur der Daumen hat zwei.', h: 'Ganz außen am Arm.', f: [[1.55, -.25, 1.55, -.75, .2, 1]] },
    { id: 'lende', n: 'Lendenwirbel', a: 'die Lendenwirbelsäule', t: '**Fünf** kräftige Wirbel. Sie tragen am meisten, deshalb rutschen Bandscheiben meistens hier heraus.', h: 'Zwischen Rippen und Becken.', f: [[0, 1.16, 0, .74, .17]], q: 1 },
    { id: 'kreuzbein', n: 'Kreuzbein', a: 'das Kreuzbein', t: 'Fünf Wirbel, die zu **einem** Knochen verwachsen sind. Es sitzt wie ein Keil zwischen den Beckenschaufeln.', h: 'Hinten in der Mitte des Beckens.', f: [[0, .58, 0, .24, .13]], q: 1 },
    { id: 'becken', n: 'Hüftbein', a: 'das Hüftbein', t: 'Aus **Darmbein, Sitzbein und Schambein** verwachsen. Wo sie sich treffen, liegt die Pfanne des Hüftgelenks.', h: 'Die breite Schaufel an der Hüfte.', f: [[.42, .84, .4, .52, .18, 1], [.36, .24, .08, .1, .08, 1], [.3, .02, .2, -.02, .08, 1]] },
    { id: 'femur', n: 'Oberschenkelknochen', a: 'der Oberschenkelknochen', t: 'Der **längste** Knochen des Körpers. Sein schmaler Hals bricht im Alter besonders leicht.', h: 'Zwischen Hüfte und Knie.', f: [[.46, .21, .62, .06, .1, 1], [.62, .04, .41, -1.6, .1, 1]], q: 1 },
    { id: 'knie', n: 'Kniescheibe', a: 'die Kniescheibe', t: 'Liegt in der Sehne des Oberschenkelstreckers und vergrößert seinen **Hebel**.', h: 'Vorn am Knie.', f: [[.41, -1.74, .41, -1.75, .11, 1]], q: 1 },
    { id: 'tibia', n: 'Schienbein', a: 'das Schienbein', t: 'Der kräftige Unterschenkelknochen auf der **Innenseite**. Er trägt fast das ganze Gewicht.', h: 'Im Unterschenkel, der dickere von beiden.', f: [[.4, -1.96, .35, -3.55, .09, 1]], q: 1 },
    { id: 'fibula', n: 'Wadenbein', a: 'das Wadenbein', t: 'Dünn und **außen**. Es trägt kaum Gewicht, bildet unten aber den Außenknöchel.', h: 'Im Unterschenkel, außen neben dem dicken Knochen.', f: [[.54, -2.04, .46, -3.62, .055, 1]], q: 1 },
    { id: 'fuss', n: 'Fußknochen', a: 'die Fußknochen', t: 'Sieben Fußwurzelknochen, dazu Mittelfuß und Zehen. Sprungbein und Schienbein bilden das obere **Sprunggelenk**.', h: 'Ganz unten.', f: [[.4, -3.72, .44, -3.88, .14, 1]] },
  ],
  organe: [
    { id: 'gehirn', n: 'Großhirn', a: 'das Großhirn', t: 'Zwei Hälften, verbunden durch den Balken. Die linke steuert die **rechte** Körperseite.', h: 'Im Kopf.', f: [[0, 3.62, 0, 3.56, .34]] },
    { id: 'kleinhirn', n: 'Kleinhirn', a: 'das Kleinhirn', t: 'Stimmt Bewegungen fein aufeinander ab und hält das **Gleichgewicht**. Alkohol stört es früh: Der Gang wird unsicher.', h: 'Unten hinten am Gehirn.', f: [[-.1, 3.17, .1, 3.17, .09]], q: 1 },
    { id: 'schilddruese', n: 'Schilddrüse', a: 'die Schilddrüse', t: 'Legt sich wie ein Schmetterling um die Luftröhre. Ihre Hormone enthalten **Iod** und treiben den Stoffwechsel an.', h: 'Vorn am Hals.', f: [[-.07, 2.7, .07, 2.7, .09]], q: 1 },
    { id: 'herz', n: 'Herz', a: 'das Herz', t: 'Liegt in der Mitte, die Spitze zeigt nach **links unten**. Etwa so groß wie deine Faust.', h: 'Zwischen den Lungen.', f: [[.02, 1.92, .28, 1.58, .16]], q: 1 },
    { id: 'aorta', n: 'Aortenbogen', a: 'der Aortenbogen', t: 'Die Hauptschlagader steigt aus der **linken** Kammer auf und zieht im Bogen nach hinten unten.', h: 'Direkt über dem Herzen.', f: [[-.02, 2.16, .08, 2.26, .07]] },
    { id: 'luftroehre', n: 'Luftröhre', a: 'die Luftröhre', t: 'Knorpelspangen halten sie offen. Flimmerhärchen schieben Schleim nach oben Richtung **Rachen**.', h: 'In der Mitte über dem Herzen.', f: [[0, 2.56, 0, 2.36, .07]] },
    { id: 'lunger', n: 'Rechter Lungenflügel', a: 'der rechte Lungenflügel', t: '**Drei** Lappen. Der rechte Hauptbronchus ist weiter und steiler, deshalb landen verschluckte Teile meistens hier.', h: 'Rechts vom Menschen aus gesehen ist links im Bild.', f: [[-.38, 2.35, -.38, 1.65, .24]], q: 1 },
    { id: 'lungel', n: 'Linker Lungenflügel', a: 'der linke Lungenflügel', t: 'Nur **zwei** Lappen: Das Herz braucht Platz.', h: 'Links vom Menschen aus gesehen ist rechts im Bild.', f: [[.38, 2.35, .46, 1.65, .24]], q: 1 },
    { id: 'gallenblase', n: 'Gallenblase', a: 'die Gallenblase', t: 'Speichert und verdickt die Galle. Gebildet wird sie in der **Leber**, gebraucht wird sie für Fett.', h: 'Unter der Leber.', f: [[-.2, 1.06, -.2, .98, .06]], q: 1 },
    { id: 'leber', n: 'Leber', a: 'die Leber', t: 'Die größte Drüse. Sie bildet Galle, speichert **Glykogen**, baut Alkohol ab und macht Harnstoff aus Ammoniak.', h: 'Rechter Oberbauch, also links im Bild.', f: [[-.5, 1.3, -.05, 1.38, .16]], q: 1 },
    { id: 'magen', n: 'Magen', a: 'der Magen', t: 'Bei etwa **pH 2** spaltet Pepsin Eiweiße. Schleim schützt die eigene Wand vor der Säure.', h: 'Linker Oberbauch, also rechts im Bild.', f: [[.22, 1.44, .38, 1.16, .16], [.36, 1.06, .02, .97, .1]], q: 1 },
    { id: 'milz', n: 'Milz', a: 'die Milz', t: 'Sortiert alte **rote Blutkörperchen** aus und hilft bei der Abwehr. Man kann ohne sie leben.', h: 'Ganz außen neben dem Magen, rechts im Bild.', f: [[.56, 1.46, .56, 1.3, .07]], q: 1 },
    { id: 'dickdarm', n: 'Dickdarm', a: 'der Dickdarm', t: 'Rahmt den Dünndarm ein und entzieht dem Rest vor allem **Wasser** und Salze.', h: 'Er rahmt den Dünndarm ein.', f: [[-.44, .34, -.45, .86, .09], [-.36, .94, .2, .85, .09], [.45, .84, .44, .3, .09], [.3, .2, .12, .24, .08]], q: 1 },
    { id: 'blinddarm', n: 'Blinddarm', a: 'der Blinddarm', t: 'Das blinde Ende des Dickdarms, unten rechts im Bauch. Entzündet ist meistens nur sein **Wurmfortsatz**.', h: 'Rechter Unterbauch, also unten links im Bild.', f: [[-.42, .2, -.42, .16, .1], [-.36, .1, -.25, .08, .05]], q: 1 },
    { id: 'duenndarm', n: 'Dünndarm', a: 'der Dünndarm', t: 'Mehrere Meter lang. Falten, Zotten und Mikrovilli vergrößern die Oberfläche für die **Aufnahme** der Nährstoffe.', h: 'In der Mitte des Bauchs.', f: [[-.12, .56, .12, .5, .22]] },
    { id: 'blase', n: 'Harnblase', a: 'die Harnblase', t: 'Fasst etwa einen halben Liter. Der Harn kommt durch die beiden **Harnleiter** aus den Nieren.', h: 'Ganz unten im Becken.', f: [[0, .1, 0, .04, .13]], q: 1 },
  ],
  tief: [
    { id: 'luft2', n: 'Luftröhre', a: 'die Luftröhre', t: 'Teilt sich hinter dem Herzen in zwei **Hauptbronchien**.', h: 'In der Mitte am Hals.', f: [[0, 2.8, 0, 2.28, .07]] },
    { id: 'bronchien', n: 'Hauptbronchien', a: 'die Hauptbronchien', t: 'Danach folgen über **20** weitere Teilungen bis zu den Lungenbläschen.', h: 'Am unteren Ende der Luftröhre.', f: [[-.28, 2.0, -.05, 2.16, .06], [.05, 2.16, .28, 2.02, .06]], q: 1 },
    { id: 'speiseroehre', n: 'Speiseröhre', a: 'die Speiseröhre', t: 'Muskelwellen schieben jeden Bissen in den Magen, sogar im Kopfstand. Das heißt **Peristaltik**.', h: 'Hinter der Luftröhre, sie führt zum Magen.', f: [[.02, 2.0, .05, 1.55, .06]], q: 1 },
    { id: 'nebenniere', n: 'Nebennieren', a: 'die Nebennieren', t: 'Sitzen wie Mützen auf den Nieren. Die Rinde macht **Cortisol** und Aldosteron, das Mark Adrenalin.', h: 'Oben auf den Nieren.', f: [[.24, 1.28, .32, 1.26, .06], [-.32, 1.2, -.24, 1.22, .06]], q: 1 },
    { id: 'pankreas', n: 'Bauchspeicheldrüse', a: 'die Bauchspeicheldrüse', t: 'Gibt Verdauungsenzyme in den Darm und **Insulin** und Glucagon ins Blut.', h: 'Sie liegt quer, zwischen den Nieren.', f: [[-.16, 1.0, .06, 1.04, .06], [.06, 1.04, .4, 1.17, .05]], q: 1 },
    { id: 'zwoelf', n: 'Zwölffingerdarm', a: 'der Zwölffingerdarm', t: 'Der erste Abschnitt des Dünndarms. Hier münden **Galle** und Bauchspeichel.', h: 'Er legt sich wie ein C um den Kopf der Bauchspeicheldrüse.', f: [[-.27, 1.0, -.25, .82, .06], [-.2, .76, .04, .78, .06]], q: 1 },
    { id: 'niere', n: 'Nieren', a: 'die Nieren', t: 'Filtern etwa **180 Liter** am Tag, nur 1 bis 2 davon werden Harn. Die rechte liegt etwas tiefer, denn über ihr ist die Leber.', h: 'Links und rechts neben der Wirbelsäule.', f: [[.35, 1.16, .35, .96, .1], [-.35, 1.1, -.35, .9, .1]], q: 1 },
    { id: 'milz2', n: 'Milz', a: 'die Milz', t: 'Liegt links weit oben unter den Rippen. Bei schweren Stürzen kann sie **reißen**, dann verliert man viel Blut.', h: 'Weit außen, rechts im Bild.', f: [[.56, 1.46, .56, 1.28, .08]] },
    { id: 'harnleiter', n: 'Harnleiter', a: 'die Harnleiter', t: 'Zwei dünne Muskelschläuche. Bleibt ein Nierenstein darin stecken, entsteht eine **Kolik**.', h: 'Von den Nieren nach unten.', f: [[.17, .8, .16, .24, .05, 1]], q: 1 },
    { id: 'blase2', n: 'Harnblase', a: 'die Harnblase', t: 'Ist sie voll, melden es **Dehnungssensoren** in der Wand.', h: 'Ganz unten.', f: [[0, .1, 0, .04, .13]] },
  ],
  gefaesse: [
    { id: 'herz2', n: 'Herz', a: 'das Herz', t: 'Zwei Pumpen in einer: Die rechte Hälfte versorgt die **Lunge**, die linke den ganzen Körper.', h: 'In der Brust.', f: [[.02, 1.92, .28, 1.58, .16]] },
    { id: 'carotis', n: 'Halsschlagader', a: 'die Halsschlagader', t: 'Versorgt den Kopf. An ihrer Gabelung sitzen Sensoren für **Blutdruck** und Sauerstoff.', h: 'Rot, seitlich am Hals.', f: [[.09, 2.5, .13, 3.12, .035, 1]], q: 1 },
    { id: 'jugularis', n: 'Drosselvene', a: 'die Drosselvene', t: 'Bringt das Blut aus dem Kopf zurück. Staut sie sich sichtbar, ist oft die **rechte** Herzhälfte überlastet.', h: 'Blau, seitlich am Hals.', f: [[.17, 2.55, .22, 3.2, .04, 1]], q: 1 },
    { id: 'aorta2', n: 'Aorta', a: 'die Aorta', t: 'Die größte Arterie. Ihre elastische Wand gleicht die Druckstöße aus: die **Windkesselfunktion**.', h: 'Rot, in der Mitte vor der Wirbelsäule.', f: [[.05, 1.42, .03, .96, .08], [-.02, 2.16, .08, 2.26, .07]], q: 1 },
    { id: 'hohlunten', n: 'Untere Hohlvene', a: 'die untere Hohlvene', t: 'Sammelt das Blut aus Beinen und Bauch und führt es in den **rechten** Vorhof.', h: 'Blau, neben der Aorta.', f: [[-.11, 1.55, -.08, .92, .07]], q: 1 },
    { id: 'hohloben', n: 'Obere Hohlvene', a: 'die obere Hohlvene', t: 'Bringt das Blut aus Kopf und Armen zum **rechten** Vorhof.', h: 'Blau, über dem Herzen, links im Bild.', f: [[-.13, 2.1, -.13, 2.34, .06]], q: 1 },
    { id: 'lungengef', n: 'Lungengefäße', a: 'die Lungengefäße', t: 'Die Ausnahme: Hier tragen die **Arterien** sauerstoffarmes und die **Venen** sauerstoffreiches Blut.', h: 'Violett, links und rechts vom Herzen.', f: [[.3, 2.25, .46, 1.6, .16, 1]], q: 1 },
    { id: 'armarterie', n: 'Oberarmarterie', a: 'die Oberarmarterie', t: 'Um sie legt sich die Manschette beim **Blutdruckmessen**, etwa auf Herzhöhe.', h: 'Zwischen Schulter und Ellenbogen.', f: [[.86, 2.2, 1.14, 1.2, .08, 1]], q: 1 },
    { id: 'radialis', n: 'Speichenarterie', a: 'die Speichenarterie', t: 'Hier fühlst du den **Puls**: unter dem Daumenballen am Handgelenk.', h: 'Am Unterarm, auf der Daumenseite.', f: [[1.3, .62, 1.52, .1, .05, 1], [1.52, .1, 1.6, -.3, .06, 1]], q: 1 },
    { id: 'ulnaris', n: 'Ellenarterie', a: 'die Ellenarterie', t: 'Die zweite Unterarmarterie. In der Hand verbinden sich beide zu einem **Bogen**, so kann eine die andere ersetzen.', h: 'Am Unterarm, auf der Seite des kleinen Fingers.', f: [[1.26, .8, 1.44, .1, .05, 1], [1.44, .1, 1.47, -.22, .05, 1]] },
    { id: 'nierenart', n: 'Nierenarterien', a: 'die Nierenarterien', t: 'Etwa ein **Fünftel** des Blutes aus dem Herzen fließt durch die Nieren.', h: 'Zwei kurze Äste neben der Aorta, über dem Nabel.', f: [[.14, 1.1, .28, 1.07, .06, 1]], q: 1 },
    { id: 'pfortader', n: 'Pfortader', a: 'die Pfortader', t: 'Führt nährstoffreiches Blut vom Darm **zuerst zur Leber**, nicht direkt zum Herzen.', h: 'Blau, im Bauch, links im Bild oben.', f: [[-.24, 1.3, -.08, 1.1, .06], [-.04, 1.02, .02, .8, .06]], q: 1 },
    { id: 'becken2', n: 'Beckengefäße', a: 'die Beckengefäße', t: 'Aorta und Hohlvene **teilen** sich hier für die beiden Beine.', h: 'Dort, wo sich die großen Gefäße gabeln.', f: [[.1, .74, .34, .2, .07, 1]] },
    { id: 'femoralis', n: 'Oberschenkelgefäße', a: 'die Oberschenkelgefäße', t: 'In der Leiste gut zu tasten. Von hier schiebt man **Herzkatheter** bis zum Herzen.', h: 'Von der Leiste zum Knie.', f: [[.36, .0, .37, -1.5, .09, 1]], q: 1 },
    { id: 'saphena', n: 'Große Rosenvene', a: 'die große Rosenvene', t: 'Die längste Vene, direkt unter der Haut. Schließen ihre **Klappen** nicht mehr, entstehen Krampfadern.', h: 'Blau, an der Innenseite des Beins.', f: [[.24, -.5, .24, -.9, .05, 1], [.26, -2.4, .27, -3.4, .05, 1]], q: 1 },
    { id: 'unterschenkel', n: 'Unterschenkelgefäße', a: 'die Unterschenkelgefäße', t: 'Die Wadenmuskeln drücken die Venen aus und schieben das Blut nach oben: die **Muskelpumpe**.', h: 'Unter dem Knie.', f: [[.38, -2.2, .38, -3.5, .1, 1]] },
  ],
};
/** Abstand zur Kante der Form, negativ innen */
export const abstand = (f: Form, x: number, y: number): number => { const eins = (s: number) => { const [a, b, c, d, r] = [f[0] * s, f[1], f[2] * s, f[3], f[4]], ux = c - a, uy = d - b, l = ux * ux + uy * uy || 1, t = Math.max(0, Math.min(1, ((x - a) * ux + (y - b) * uy) / l)); return Math.hypot(x - a - ux * t, y - b - uy * t) - r; }; return f[5] ? Math.min(eins(1), eins(-1)) : eins(1); };
export const naehe = (o: Ort, x: number, y: number) => Math.min(...o.f.map(f => abstand(f, x, y)));
/** Was liegt hier? Kleine Teile gewinnen gegen große, knapp daneben zählt noch */
export function wasIst(l: Lage, x: number, y: number): Ort | null {
  let best: Ort | null = null, d = .07; for (const o of ORTE[l]) { const n = naehe(o, x, y), g = Math.max(...o.f.map(f => f[4])), w = n <= 0 ? n / g * .02 - .05 + g * .05 : n; if (w < d) { d = w; best = o; } } return best;
}
/** Ein guter Punkt, um die Lupe hinzustellen */
export const mitte = (o: Ort): [number, number] => { const f = o.f[0]; return [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2]; };
/** Rippen liegen, die Leber liegt */
export const liegt = (a: string) => (/^die .*(?:Rippen|knochen|bronchien|[Nn]ieren|leiter|gefäße|arterien)$/.test(a) ? 'liegen' : 'liegt');
