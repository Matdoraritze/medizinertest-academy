import type { WorldId } from '../components/world';

/** 3D-Modelle: Text und Fragen. Die Formen selbst entstehen in modell-form.ts. */
export interface Teil { id: string; n: string; t: string }
export interface Fassung { id: string; label: string; teile: Teil[] }
export type Frage = { k: 'teil'; tab: string; teil: string; opts?: string[] } | { k: 'frage'; tab: string; /** Teil, der dabei hervorgehoben wird */ teil?: string; q: string; /** Die erste Antwort ist richtig */ opts: [string, string, string, string]; ex: string };
export type ModellId = 'formen' | 'spiegel' | 'glucose' | 'dna' | 'zelle' | 'herz';
export interface Modell { id: ModellId; title: string; sub: string; w: WorldId; intro: string; /** Aufschneiden: Startwert von 0 (zu) bis 1 (halb) */ cut?: number; /** Atome wahlweise als Stäbchen oder in voller Größe */ raum?: boolean; /** Zwei Bühnen nebeneinander, jede für sich drehbar */ paar?: boolean; tabs: Fassung[]; fragen: Frage[]; practice: string; label: string }

const T = (id: string, n: string, t: string): Teil => ({ id, n, t });

export const MODELLE: Modell[] = [
  { id: 'zelle', title: 'Tierische Zelle', sub: 'Organellen im Raum', w: 'natwi', cut: 1, intro: 'Schneide die Zelle auf und tippe auf ein Organell. Von der Seite siehst du, wie eng alles beieinander liegt.', practice: '/play/skill/natwi/zelle', label: 'Zellbiologie üben',
    tabs: [{ id: 'z', label: 'Zelle', teile: [
      T('memb', 'Zellmembran', 'Eine Doppelschicht aus Phospholipiden mit Proteinen. Sie trennt innen von außen und lässt nur Ausgewähltes durch.'),
      T('kern', 'Zellkern', 'Enthält fast die gesamte DNA. Seine Hülle besteht aus **zwei** Membranen mit Poren, durch die mRNA hinausgelangt.'),
      T('nucl', 'Kernkörperchen', 'Hier entsteht ribosomale RNA, und die Untereinheiten der Ribosomen werden zusammengebaut.'),
      T('rer', 'Raues ER', 'Flache Säcke direkt am Zellkern, mit Ribosomen besetzt. Hier entstehen Proteine für den Export und für Membranen.'),
      T('ger', 'Glattes ER', 'Feine Röhren ohne Ribosomen. Hier entstehen Lipide und Steroidhormone, und in der Leber werden Gifte abgebaut.'),
      T('golgi', 'Golgi-Apparat', 'Ein Stapel gebogener Säcke. Er baut Proteine um, sortiert sie und verschickt sie in Vesikeln.'),
      T('mito', 'Mitochondrium', 'Die innere Membran ist stark gefaltet. An diesen Falten entsteht das meiste ATP. Sieh dir das aufgeschnittene an.'),
      T('lyso', 'Lysosom', 'Ein Bläschen voller Enzyme, die im Sauren arbeiten. Es zerlegt Abfall und Fremdstoffe.'),
      T('ribo', 'Freie Ribosomen', 'Hier entstehen Proteine, die im Zellplasma bleiben. Ribosomen haben keine Membran.'),
      T('zent', 'Zentriolen', 'Zwei kurze Zylinder, die senkrecht zueinander stehen. Von hier gehen bei der Teilung die Spindelfasern aus.')] }],
    fragen: [{ k: 'teil', tab: 'z', teil: 'golgi' }, { k: 'teil', tab: 'z', teil: 'nucl' }, { k: 'teil', tab: 'z', teil: 'ger' }, { k: 'teil', tab: 'z', teil: 'zent' }, { k: 'teil', tab: 'z', teil: 'rer' },
      { k: 'frage', tab: 'z', teil: 'mito', q: 'Welche Membran des Mitochondriums trägt die Atmungskette?', opts: ['Die innere, gefaltete Membran', 'Die äußere, glatte Membran', 'Beide zu gleichen Teilen', 'Die Membran der Ribosomen'], ex: 'Die Falten vergrößern die Fläche der inneren Membran. Dort sitzen Atmungskette und ATP-Synthase.' },
      { k: 'frage', tab: 'z', teil: 'ribo', q: 'Wo landen Proteine, die an freien Ribosomen entstehen?', opts: ['Meist im Zellplasma', 'Immer außerhalb der Zelle', 'Im Golgi-Apparat', 'In der Zellmembran'], ex: 'Proteine für den Export und für Membranen entstehen am rauen ER.' }] },
  { id: 'herz', title: 'Herz', sub: 'Kammern, Klappen, große Gefäße', w: 'mednat', cut: 0, intro: 'Du siehst das Herz von vorn, wie bei einer Person, die dir gegenübersteht. Ihre rechte Seite liegt also links. Schneide es auf.', practice: '/play/skill/mednat/raum', label: 'Räumliches Denken üben',
    tabs: [{ id: 'h', label: 'Herz', teile: [
      T('ra', 'Rechter Vorhof', 'Sammelt sauerstoffarmes Blut aus dem Körper. Oben und unten münden die beiden Hohlvenen.'),
      T('rv', 'Rechte Kammer', 'Pumpt sauerstoffarmes Blut in die Lunge. Sie liegt vorn und hat eine dünne Wand, denn der Druck in der Lunge ist niedrig.'),
      T('la', 'Linker Vorhof', 'Nimmt sauerstoffreiches Blut aus den Lungenvenen auf. Er liegt ganz hinten, dicht an der Speiseröhre.'),
      T('lv', 'Linke Kammer', 'Pumpt Blut in den ganzen Körper. Ihre Wand ist etwa dreimal so dick wie die der rechten Kammer. Sie bildet auch die Herzscheidewand.'),
      T('klap', 'Klappen', 'Zwei Segelklappen zwischen Vorhöfen und Kammern, zwei Taschenklappen am Beginn der Arterien. Sie öffnen sich allein durch Druck.'),
      T('aort', 'Aorta', 'Führt sauerstoffreiches Blut in den Körper. Sie zieht nach oben, biegt nach hinten links um und läuft hinter dem Herzen abwärts.'),
      T('pulm', 'Lungenarterie', 'Führt **sauerstoffarmes** Blut zur Lunge. Arterie heißt nur: vom Herzen weg. Sie kreuzt vor der Aorta.'),
      T('hohl', 'Hohlvenen', 'Obere und untere Hohlvene bringen das Blut aus dem Körper zum rechten Vorhof.'),
      T('lven', 'Lungenvenen', 'Meist vier Stück. Sie bringen **sauerstoffreiches** Blut aus der Lunge zum linken Vorhof.')] }],
    fragen: [{ k: 'teil', tab: 'h', teil: 'rv' }, { k: 'teil', tab: 'h', teil: 'la' }, { k: 'teil', tab: 'h', teil: 'pulm' }, { k: 'teil', tab: 'h', teil: 'lven' }, { k: 'teil', tab: 'h', teil: 'aort' },
      { k: 'frage', tab: 'h', teil: 'lv', q: 'Warum ist die Wand der linken Kammer dicker als die der rechten?', opts: ['Sie pumpt gegen einen viel höheren Druck an.', 'Sie pumpt bei jedem Schlag mehr Blut.', 'Sie muss das Blut weiter ansaugen.', 'Sie schlägt häufiger als die rechte.'], ex: 'Beide Kammern werfen gleich viel aus, sonst staute sich Blut. Links ist aber der Druck etwa fünfmal so hoch.' },
      { k: 'frage', tab: 'h', teil: 'lven', q: 'Welches Gefäß führt sauerstoffreiches Blut **zum** Herzen?', opts: ['Die Lungenvenen', 'Die Lungenarterie', 'Die obere Hohlvene', 'Die Aorta'], ex: 'Venen führen zum Herzen, Arterien davon weg. Aus der Lunge kommt das Blut frisch beladen.' }] },
  { id: 'dna', title: 'DNA-Doppelhelix', sub: 'Stränge, Paare und Furchen', w: 'schlauch', intro: 'Drehe die Treppe um ihre Achse. Die beiden Geländer laufen in entgegengesetzte Richtungen.', practice: '/play/skill/natwi/molgen', label: 'Molekulargenetik üben',
    tabs: [{ id: 'd', label: 'DNA', teile: [
      T('s1', 'Rückgrat 1', 'Zucker und Phosphat im Wechsel. Dieser Strang läuft von unten nach oben in Richtung 5′ nach 3′.'),
      T('s2', 'Rückgrat 2', 'Der Gegenstrang. Er läuft von oben nach unten in Richtung 5′ nach 3′. Die Stränge sind **antiparallel**.'),
      T('at', 'Paar aus A und T', 'Adenin und Thymin halten mit **zwei** Wasserstoffbrücken zusammen.'),
      T('gc', 'Paar aus G und C', 'Guanin und Cytosin halten mit **drei** Wasserstoffbrücken zusammen. GC-reiche DNA schmilzt deshalb erst bei höherer Temperatur.'),
      T('hb', 'Wasserstoffbrücken', 'Einzeln schwach, zusammen stark genug. Die Helicase löst sie, ohne das Rückgrat zu zerschneiden.'),
      T('gross', 'Große Furche', 'Die breitere der beiden Rinnen. Hier lesen viele Proteine die Basenfolge ab, ohne den Doppelstrang zu öffnen.'),
      T('klein', 'Kleine Furche', 'Die schmalere Rinne auf der anderen Seite. Beide winden sich um die Helix.')] }],
    fragen: [{ k: 'teil', tab: 'd', teil: 'gc', opts: ['at', 's1', 'hb'] }, { k: 'teil', tab: 'd', teil: 'gross', opts: ['klein', 's1', 's2'] },
      { k: 'frage', tab: 'd', teil: 's1', q: 'Wie verlaufen die beiden Stränge zueinander?', opts: ['Antiparallel: 5′ nach 3′ in entgegengesetzter Richtung', 'Parallel: beide 5′ nach 3′ von unten nach oben', 'Sie kreuzen sich nach jedem Basenpaar.', 'Beide beginnen am selben Ende mit 3′.'], ex: 'Jedem 5′-Ende liegt ein 3′-Ende gegenüber.' },
      { k: 'frage', tab: 'd', teil: 'hb', q: 'Was bricht, wenn sich DNA beim Erhitzen in zwei Stränge trennt?', opts: ['Die Wasserstoffbrücken zwischen den Basen', 'Die Bindungen zwischen Zucker und Phosphat', 'Die Bindungen zwischen Zucker und Base', 'Alle Bindungen im Rückgrat'], ex: 'Das Rückgrat bleibt ganz. Deshalb finden die Stränge beim Abkühlen wieder zusammen.' },
      { k: 'frage', tab: 'd', q: 'Ein Doppelstrang enthält 30 % Adenin. Wie viel Cytosin enthält er?', opts: ['20 %', '30 %', '40 %', '70 %'], ex: 'A und T gleich oft: zusammen 60 %. Bleiben 40 % für G und C, je 20 %.' }] },
  { id: 'formen', title: 'Molekülformen', sub: 'Tetraeder, Pyramide, gewinkelt, gerade', w: 'arith', raum: true, intro: 'Elektronenpaare stoßen sich ab und gehen so weit auseinander wie möglich. Daraus folgt die Form. Vergleiche die fünf Moleküle.', practice: '/play/skill/natwi/atombau', label: 'Atombau und Bindung üben',
    tabs: [
      { id: 'ch4', label: 'CH~4~', teile: [T('C', 'Kohlenstoff', 'Vier Bindungen, kein freies Paar. Die vier Paare zeigen in die Ecken eines **Tetraeders**, Winkel 109,5°.'), T('H', 'Wasserstoff', 'Alle vier H-Atome sind gleichwertig. Drehe das Molekül: Es sieht von jeder Ecke aus gleich aus. Methan ist unpolar.')] },
      { id: 'nh3', label: 'NH~3~', teile: [T('N', 'Stickstoff', 'Drei Bindungen und ein freies Paar. Die Atome bilden eine flache **Pyramide**, Winkel etwa 107°.'), T('H', 'Wasserstoff', 'Die drei H-Atome sitzen auf einer Seite. Das Molekül ist ein Dipol.'), T('ep', 'Freies Elektronenpaar', 'Es braucht mehr Platz als eine Bindung und drückt die drei anderen enger zusammen. Hier kann sich ein H^+^ anlagern: Ammoniak ist eine Base.')] },
      { id: 'h2o', label: 'H~2~O', teile: [T('O', 'Sauerstoff', 'Zwei Bindungen und zwei freie Paare. Das Molekül ist **gewinkelt**, 104,5°.'), T('H', 'Wasserstoff', 'Beide H-Atome sitzen auf derselben Seite und sind leicht positiv. Wasser ist ein starker Dipol.'), T('ep', 'Freie Elektronenpaare', 'Zwei Stück. Jedes kann eine Wasserstoffbrücke zu einem Nachbarmolekül bilden.')] },
      { id: 'co2', label: 'CO~2~', teile: [T('C', 'Kohlenstoff', 'Zwei Doppelbindungen, kein freies Paar. Zwei Richtungen gehen sich am besten aus dem Weg, wenn sie genau gegenüberliegen: **180°**.'), T('O', 'Sauerstoff', 'Jede C=O-Bindung ist polar. Weil beide genau entgegengesetzt ziehen, ist das Molekül insgesamt unpolar.')] },
      { id: 'c2h4', label: 'C~2~H~4~', teile: [T('C', 'Kohlenstoff', 'Jedes C hat drei Nachbarn in einer Ebene, Winkel rund 120° (**sp²**). Alle sechs Atome liegen flach.'), T('H', 'Wasserstoff', 'Drehe das Molekül auf die Kante: Alle H liegen in derselben Ebene wie die beiden C.'), T('pi', 'π-Bindung', 'Sie liegt ober- und unterhalb der Ebene. Beim Verdrehen müsste sie zerbrechen. Deshalb gibt es cis- und trans-Formen.')] }],
    fragen: [
      { k: 'frage', tab: 'h2o', q: 'Wie groß ist der Winkel zwischen den beiden O–H-Bindungen?', opts: ['104,5°', '90°', '109,5°', '180°'], ex: 'Zwei freie Paare drücken die Bindungen enger zusammen als im Tetraeder.' },
      { k: 'teil', tab: 'nh3', teil: 'ep', opts: ['N', 'H', '=Eine Doppelbindung'] },
      { k: 'frage', tab: 'co2', q: 'Beide C=O-Bindungen sind polar. Warum ist CO~2~ trotzdem kein Dipol?', opts: ['Das Molekül ist gerade, die Pole heben sich auf.', 'C und O ziehen Elektronen gleich stark an.', 'Doppelbindungen sind immer unpolar.', 'Es hat keine freien Elektronenpaare.'], ex: 'Zwei gleich starke Züge in genau entgegengesetzte Richtung ergeben null.' },
      { k: 'frage', tab: 'ch4', teil: 'H', q: 'Wo liegen die vier H-Atome im Methan?', opts: ['In den Ecken eines Tetraeders', 'In den Ecken eines Quadrats', 'In einer Ebene mit dem C', 'Auf einer Geraden'], ex: 'Im Quadrat wären es nur 90°. Im Tetraeder sind es 109,5°, also mehr Abstand.' },
      { k: 'frage', tab: 'c2h4', teil: 'pi', q: 'Warum lässt sich Ethen um seine Mitte nicht verdrehen?', opts: ['Die π-Bindung müsste dabei zerbrechen.', 'Die H-Atome würden zusammenstoßen.', 'Einfachbindungen sind starr.', 'Das Molekül ist zu klein dafür.'], ex: 'Die π-Bindung braucht zwei parallele p-Orbitale. Beim Verdrehen geht die Überlappung verloren.' }] },
  { id: 'spiegel', title: 'Bild und Spiegelbild', sub: 'L- und D-Alanin', w: 'figuren', paar: true, intro: 'Jedes Molekül lässt sich für sich drehen. Versuche, beide genau gleich auszurichten. Es klappt nie: Zwei Gruppen passen, die anderen beiden sind vertauscht.', practice: '/play/skill/natwi/organik', label: 'Organische Moleküle üben',
    tabs: [{ id: 'a', label: 'Alanin', teile: [
      T('ca', 'Stereozentrum', 'Dieses C trägt **vier verschiedene** Gruppen. Nur dann gibt es Bild und Spiegelbild, die nicht zur Deckung kommen.'),
      T('n', 'Aminogruppe', 'NH~2~. Bei Aminosäuren in unseren Proteinen steht sie in der gezeichneten Kette links: **L**-Form.'),
      T('cooh', 'Carboxygruppe', 'COOH. Sie gibt ein H^+^ ab und macht die Aminosäure zur Säure.'),
      T('me', 'Methylgruppe', 'CH~3~, die Seitenkette von Alanin. Bei Glycin sitzt hier nur ein H. Deshalb hat Glycin kein Stereozentrum.'),
      T('h', 'Wasserstoff', 'Die kleinste der vier Gruppen. Drehe sie von dir weg und lies NH~2~, COOH, CH~3~: Bei L läuft das gegen den Uhrzeigersinn, bei D im Uhrzeigersinn.')] }],
    fragen: [{ k: 'teil', tab: 'a', teil: 'ca', opts: ['me', 'n', 'cooh'] }, { k: 'teil', tab: 'a', teil: 'cooh', opts: ['n', 'me', 'h'] },
      { k: 'frage', tab: 'a', teil: 'ca', q: 'Wann ist ein C-Atom ein Stereozentrum?', opts: ['Wenn es vier verschiedene Gruppen trägt', 'Wenn es eine Doppelbindung trägt', 'Wenn es an einem N-Atom hängt', 'Wenn es in der Mitte des Moleküls sitzt'], ex: 'Sind zwei Gruppen gleich, lässt sich das Spiegelbild durch Drehen zur Deckung bringen.' },
      { k: 'frage', tab: 'a', teil: 'me', q: 'Warum gibt es Glycin nicht als L- und D-Form?', opts: ['Sein mittleres C trägt zwei H-Atome.', 'Es besitzt keine Aminogruppe.', 'Es ist die kleinste Aminosäure und dreht sich zu schnell.', 'Es kommt in Proteinen nicht vor.'], ex: 'Zwei gleiche Gruppen: kein Stereozentrum.' },
      { k: 'frage', tab: 'a', q: 'Worin unterscheiden sich L- und D-Alanin?', opts: ['Sie drehen die Ebene von polarisiertem Licht in verschiedene Richtungen.', 'Sie haben verschiedene Schmelzpunkte.', 'Sie haben verschiedene Summenformeln.', 'Sie haben verschiedene Bindungen.'], ex: 'Enantiomere stimmen in fast allem überein. Unterschiede zeigen sich bei polarisiertem Licht und bei anderen chiralen Stoffen, etwa Enzymen.' }] },
  { id: 'glucose', title: 'Glucose', sub: 'Sessel, α und β', w: 'muster', raum: true, intro: 'Schau den Ring von der Seite an. Er ist kein flaches Sechseck, sondern geformt wie ein Sessel. α und β unterscheiden sich an einer einzigen Stelle.', practice: '/play/skill/natwi/organik', label: 'Organische Moleküle üben',
    tabs: (['b', 'a'] as const).map(k => ({ id: k, label: k === 'a' ? 'α-Glucose' : 'β-Glucose', teile: [
      T('oh1', 'OH an C1', k === 'a' ? 'In der α-Form steht diese OH-Gruppe **senkrecht** zum Ring. Aus α-Glucose besteht Stärke.' : 'In der β-Form liegt diese OH-Gruppe **in der Ebene** des Rings. Aus β-Glucose besteht Cellulose. Menschen können sie nicht verdauen.'),
      T('c1', 'C1', 'Das einzige C-Atom, das an **zwei** O-Atomen hängt. Hier öffnet und schließt sich der Ring, dabei wechseln α und β ineinander.'),
      T('o', 'Ring-Sauerstoff', 'Er schließt den Ring zwischen C1 und C5. Der Ring besteht also aus fünf C und einem O.'),
      T('c6', 'C6 mit OH', 'Dieses C liegt außerhalb des Rings. An ihm wird Glucose in der Zelle zuerst phosphoryliert: Glucose-6-phosphat.'),
      T('oh', 'OH an C2, C3 und C4', 'Alle drei liegen in der Ebene des Rings, dort haben sie am meisten Platz. Sie bilden Wasserstoffbrücken: Glucose löst sich gut in Wasser.'),
      T('ring', 'Übrige Ring-Atome', 'C2 bis C5 mit ihren H-Atomen. Die Ringatome liegen abwechselnd etwas höher und tiefer.')] })),
    fragen: [{ k: 'teil', tab: 'b', teil: 'c6', opts: ['c1', 'oh1', 'o'] }, { k: 'teil', tab: 'a', teil: 'o', opts: ['oh1', 'c1', 'c6'] },
      { k: 'frage', tab: 'a', teil: 'oh1', q: 'Die OH-Gruppe an C1 steht senkrecht zum Ring. Welche Form ist das?', opts: ['α-Glucose', 'β-Glucose', 'L-Glucose', 'Fructose'], ex: 'Senkrecht nach unten ist α, in der Ebene liegt β.' },
      { k: 'frage', tab: 'b', teil: 'oh1', q: 'Woraus besteht Cellulose?', opts: ['Aus β-Glucose', 'Aus α-Glucose', 'Aus Glucose und Fructose', 'Aus Galactose'], ex: 'Unsere Enzyme spalten nur die Bindung zwischen α-Glucosen. Cellulose bleibt als Ballaststoff übrig.' },
      { k: 'frage', tab: 'b', teil: 'c1', q: 'Woran erkennst du C1?', opts: ['Es hängt an zwei O-Atomen.', 'Es liegt außerhalb des Rings.', 'Es trägt kein H-Atom.', 'Es hängt an zwei C-Atomen.'], ex: 'C1 trägt eine OH-Gruppe und ist zugleich mit dem Ring-Sauerstoff verbunden.' }] },
];
export const MODELL = Object.fromEntries(MODELLE.map(m => [m.id, m])) as Record<string, Modell>;
