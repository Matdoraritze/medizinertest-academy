/** Themenkarte: Gebiete und Unterpunkte des naturwissenschaftlichen Teils mit den passenden Aufgabenvorlagen. */
export type Subject = 'Mathematik' | 'Physik' | 'Chemie' | 'Biologie';
export interface Point { name: string; ids: string[] }
export interface Topic { id: string; subject: Subject; title: string; points: Point[]; lessons: string[] }

const t = (subject: Subject, id: string, title: string, lessons: string, points: string): Topic => ({
  id, subject, title, lessons: lessons.split(' '),
  points: points.trim().split('\n').map(l => { const [name, ids] = l.split(':'); return { name: name.trim(), ids: ids.trim().split(' ').map(x => `natwi/${x}`) }; }),
});

export const TOPICS: Topic[] = [
  t('Mathematik', 'potenzen', 'Potenzen & Logarithmus', 'mathe', `
    Zehnerpotenzen: m-pot p-prefix
    Logarithmus: m-log m-logregel
    Verdoppeln und Halbieren: m-halbwert c-hwz`),
  t('Mathematik', 'prozent', 'Prozent & Verhältnis', 'mathe', `
    Prozente und Grundwert: m-prozentkette m-grundwert m-punkte
    Dreisatz: m-dreisatz p-feder
    Wachstum von Fläche und Volumen: m-wuerfel gm-ov`),
  t('Mathematik', 'geometrie', 'Flächen & Körper', 'geometrie', `
    Dreieck, Winkel, Bogenmaß: gm-pyth gm-winkel gm-bogen
    Volumen: gm-zyl gm-kugel m-konzverh
    Vektoren: m-vektor bw-wurf`),
  t('Mathematik', 'statistik', 'Wahrscheinlichkeit & Statistik', 'mathe geometrie', `
    Wahrscheinlichkeit: m-wkt gm-ziehen
    Kombinatorik: m-komb gm-perm
    Mittelwert und Median: m-median gm-mittel gm-median gm-lage
    Streuung und Normalverteilung: m-std gm-sd gm-normal`),
  t('Physik', 'einheiten', 'Größen & Einheiten', 'mechanik', `
    Einheiten umrechnen: p-prefix bw-kmh m-konzverh
    Zusammengesetzte Einheiten: p-kraft p-leistung`),
  t('Physik', 'bewegung', 'Bewegung', 'bewegung', `
    Geschwindigkeit: bw-kmh bw-schnitt
    Beschleunigung und Bremsweg: bw-weg bw-brems bw-graph
    Fall und Wurf: p-fall bw-wurf bw-hoch`),
  t('Physik', 'kraft', 'Kraft, Impuls & Energie', 'mechanik bewegung', `
    Kraft und Trägheit: p-kraft p-traegheit m-vektor bw-lift
    Impuls: bw-stoss bw-airbag p-ekin
    Arbeit, Leistung, Wirkungsgrad: bw-arbeit p-leistung bw-eta
    Energieerhaltung: p-ekin p-fall`),
  t('Physik', 'drehung', 'Drehung & Maschinen', 'mechanik bewegung', `
    Kreisbewegung: p-winkel bw-omega
    Drehmoment und Drehimpuls: bw-moment bw-pirouette
    Hebel, Flaschenzug, Feder: p-hebel p-flaschenzug p-feder`),
  t('Physik', 'druck', 'Druck & Dichte', 'mechanik', `
    Druck: p-druck p-presse e-boyle
    Dichte und Auftrieb: p-auftrieb ph-anomal p-schwimm`),
  t('Physik', 'waerme', 'Wärme & Gase', 'elektro phasen', `
    Wärmemenge: e-waerme ph-eis r-phase
    Gasgesetze: e-gas e-boyle
    Hauptsätze: e-hauptsatz e-entropie`),
  t('Physik', 'wellen', 'Schwingungen & Schall', 'wellen', `
    Frequenz und Periode: w-pendel e-wechsel
    Wellenlänge und Spektrum: w-welle w-spektrum
    Interferenz und Doppler-Effekt: w-interf w-doppler
    Dezibel: w-db si-quellen`),
  t('Physik', 'optik', 'Licht & Linsen', 'wellen sinne', `
    Brechung und Totalreflexion: w-brechung w-total
    Linsengleichung und Bild: w-linse w-bild w-doppel
    Brechkraft und Brille: w-dpt w-kurz si-fern si-summe si-weit`),
  t('Physik', 'strom', 'Elektrizität', 'elektro', `
    Spannung, Strom, Leistung: e-ohm e-leist
    Reihe und Parallel: e-reihe e-parallel e-netz
    Ladung und Kondensator: e-coulomb e-kondensator`),
  t('Chemie', 'kern', 'Atomkern & Radioaktivität', 'atombau', `
    Teilchen und Isotope: c-teilchen c-isotop
    Zerfall und Strahlung: c-zerfall c-hwz c-strahl`),
  t('Chemie', 'huelle', 'Atomhülle & Periodensystem', 'huelle atombau', `
    Schalen und Konfiguration: h-schale h-konf c-schale
    Orbitale und Quantenzahlen: h-unter h-qz h-hund h-pauli
    Trends im Periodensystem: c-en h-ie h-radius h-valenz h-ion h-reihe
    Licht und Energieniveaus: h-licht w-spektrum`),
  t('Chemie', 'bindung', 'Chemische Bindung', 'atombau huelle', `
    Ionen- und Atombindung: c-bindung c-salz
    Hybridisierung und Form: h-hyb h-sigma h-form c-winkel
    Zwischen den Molekülen: c-hbruecke c-siede c-polar c-schwefel o-siede`),
  t('Chemie', 'phasen', 'Phasen & Gemische', 'phasen', `
    Phasenübergänge: ph-wechsel ph-tripel ph-berg r-phase ph-schwitz
    Gemische trennen: ph-gemisch ph-trenn
    Löslichkeit: c-loeslich o-loes ph-verteil ph-vit ph-seife
    Gase in Flüssigkeit: ph-henry ph-gas`),
  t('Chemie', 'reaktion', 'Reaktionen', 'reaktion', `
    Gleichung und Stöchiometrie: r-ausgleich r-stoech r-limit
    Energie: r-gibbs r-exergon
    Geschwindigkeit und Katalysator: r-kat r-rgt
    Gleichgewicht: r-lechat r-mwg`),
  t('Chemie', 'konzentration', 'Stoffmenge & Konzentration', 'reaktion', `
    Stoffmenge und Molarität: r-stoff r-konz
    Verdünnen und mischen: r-verd r-misch
    Osmolarität: r-osmol z-osmose ph-gefrier`),
  t('Chemie', 'saeure', 'Säuren, Basen & Salze', 'saeure phasen', `
    pH-Wert: s-ph s-verd s-auto
    Säurestärke nach Brönsted: s-broensted s-ampholyt s-staerke o-mesomer
    Puffer: s-puffer s-hh s-bikarb s-titr
    Neutralisation und Salze: s-neutral s-haerte ph-lp ph-gleich`),
  t('Chemie', 'redox', 'Redox & Elektrochemie', 'saeure', `
    Oxidation erkennen: s-ox s-redox s-welche
    Zellen und Elektroden: s-galv s-anode
    Spannungsreihe: s-edel s-galv`),
  t('Chemie', 'organik', 'Organische Chemie', 'organik', `
    Kohlenwasserstoffe und Isomerie: o-alkan o-isomer o-chiral
    Aromaten und Mesomerie: o-benzol o-mesomer
    Gruppen und Reaktionen: o-gruppe1 o-oxid o-ester o-add
    Zucker, Fette, Proteine: o-zucker o-fett o-peptid o-glycin`),
  t('Biologie', 'zelle', 'Zelle & Membran', 'zelle', `
    Pro- und Eukaryonten: z-pro z-ribo
    Organellen: z-er z-mito
    Membran und Transport: z-membran z-osmose z-transport z-harnstoff
    Viren: z-virus z-lyse`),
  t('Biologie', 'teilung', 'Zellteilung & Keimzellen', 'zelle', `
    Mitose: z-phase b-chrom
    Meiose und Keimzellen: z-meiose z-keim g-nondis z-pg`),
  t('Biologie', 'blut', 'Blutgruppen', 'zelle genetik', `
    Antigene und Spenden: z-blut z-spender z-rhesus
    Vererbung: g-blut g-kodom`),
  t('Biologie', 'sinne', 'Auge, Ohr & Gleichgewicht', 'sinne nerven', `
    Aufbau des Auges: si-weg si-fleck n-stab si-dunkel
    Scharf sehen: n-akko si-alter si-weit
    Hören: n-ohr si-kette si-tono si-haar si-leit
    Gleichgewicht: n-bogen si-macula`),
  t('Biologie', 'nerven', 'Nerven & Hormone', 'nerven', `
    Ruhe- und Aktionspotenzial: n-ruhe n-dep n-refr n-kalium n-reiz n-nernst
    Leitung und Synapse: n-myelin n-synapse
    Hormone: n-steroid n-regel st-gluko`),
  t('Biologie', 'stoffwechsel', 'Stoffwechsel', 'stoff', `
    Enzyme: st-enzym st-km st-temp st-allo
    ATP, NAD⁺ und Glykolyse: st-atp st-nad st-ort st-glyk st-laktat
    Citratzyklus und Atmungskette: st-citrat st-kette st-o2 st-entk z-mito st-rq`),
  t('Biologie', 'genetik', 'Klassische Genetik', 'genetik', `
    Mendel und Kreuzungen: g-mendel g-kreuz g-unabh g-dihybrid g-begriff g-koppel
    Stammbäume: g-stamm1 g-stamm2 g-mito
    Häufigkeit von Allelen: g-hw ev-freq ev-hwb`),
  t('Biologie', 'molgen', 'Molekulargenetik', 'molgen', `
    DNA und Replikation: mo-chargaff mo-repl
    Vom Gen zum Protein: mo-transkript mo-laenge mo-splei mo-exon
    Mutationen: mo-mut ev-sichel`),
  t('Biologie', 'gentechnik', 'Gentechnik', 'gentechnik', `
    PCR und Sequenzierung: mo-pcr mo-pcrs gt-primer gt-ct gt-taq gt-sanger gt-rna
    Schneiden und sortieren: gt-schnitt gt-banden gt-palin gt-gel gt-str
    Klonieren und verändern: gt-ligase gt-vektor gt-insulin gt-crispr mo-cdna mo-rt mo-konj`),
  t('Biologie', 'evolution', 'Evolution', 'evolution', `
    Selektion und Drift: ev-darwin ev-fitness ev-drift ev-selekt mo-evo ev-hetero
    Verwandtschaft und Arten: ev-organ ev-verwandt ev-rudiment ev-artbild ev-uhr
    Endosymbiose und Frühzeit: mo-endo ev-endo ev-luft`),
];
export const TOPIC = Object.fromEntries(TOPICS.map(x => [x.id, x])) as Record<string, Topic>;
export const SUBJECTS: { name: Subject; hue: number }[] = [{ name: 'Mathematik', hue: 255 }, { name: 'Physik', hue: 300 }, { name: 'Chemie', hue: 65 }, { name: 'Biologie', hue: 150 }];
