/*
 * Reise ins Kleine: elf Stationen vom Menschen bis zum Atomkern. S ist der Zehnerlogarithmus der Bildbreite in Metern,
 * f der Punkt im Bild (Bildbreite = 1, Mitte bei 0), in dem die nächste Station steckt. Zeichnen: components/klein.tsx.
 */
export interface Stufe { id: string; S: number; n: string; /** Größe in Worten */ g: string; t: string; f: [number, number] }
export const STUFEN: Stufe[] = [
  { id: 'mensch', S: .36, n: 'Mensch', g: 'knapp 2 Meter', t: 'Ein Körper aus ungefähr **30 Billionen** Zellen. Schau auf die Fingerspitze, dort geht es hinein.', f: [.148, .087] },
  { id: 'finger', S: -1.45, n: 'Fingerkuppe', g: '2 Zentimeter', t: 'Hundertmal kleiner. Die Rillen geben Halt und machen den **Tastsinn** feiner.', f: [.05, .03] },
  { id: 'haut', S: -2.75, n: 'Haut im Schnitt', g: '1 Millimeter', t: 'Oben die **Oberhaut** ohne Gefäße, darunter die Lederhaut. In ihren Zapfen liegen feine Gefäßschlingen.', f: [.09, .06] },
  { id: 'kapillare', S: -4.2, n: 'Kapillare', g: '8 Mikrometer weit', t: 'So eng, dass sich **rote Blutkörperchen** (7,5 µm) einzeln hindurchschieben. Die Wand ist nur eine Zelle dick.', f: [.06, 0] },
  { id: 'zelle', S: -4.8, n: 'Weiße Blutzelle', g: '12 Mikrometer', t: 'Sie frisst gerade ein **Bakterium** (2 µm). Bakterien haben keinen Zellkern, sie schon.', f: [-.0946, .043] },
  { id: 'chromatin', S: -6, n: 'Im Zellkern', g: '1 Mikrometer breit', t: 'Aufgewickelte Erbsubstanz. Alle Fäden einer Zelle wären zusammen **2 Meter** lang. Ein Virus (100 nm) ist zum Vergleich dabei.', f: [.04, .02] },
  { id: 'nukleosom', S: -7, n: 'Nukleosomen', g: '11 Nanometer', t: 'Die DNA wickelt sich um Eiweißspulen, die **Histone**. Ein Antikörper ist etwa genauso groß.', f: [.02, -.06] },
  { id: 'dna', S: -8, n: 'DNA', g: '2 Nanometer breit', t: 'Zwei Stränge, verdreht zur **Doppelhelix**. Eine Windung ist 3,4 nm lang und hat rund 10 Basenpaare.', f: [0, 0] },
  { id: 'basen', S: -8.72, n: 'Basenpaar', g: '1 Nanometer', t: 'Adenin und Thymin, gehalten von **zwei** Wasserstoffbrücken. Bei Guanin und Cytosin sind es drei.', f: [-.2527, -.0367] },
  { id: 'atom', S: -9.5, n: 'Kohlenstoffatom', g: '0,15 Nanometer', t: 'Eine Wolke aus sechs **Elektronen**. Der Kern ist noch da, aber hier unsichtbar klein.', f: [0, 0] },
  { id: 'kern', S: -13.95, n: 'Atomkern', g: '5 Femtometer', t: '6 Protonen und 6 Neutronen. Wäre das Atom ein Fußballstadion, wäre der Kern eine **Erbse** in der Mitte. Trotzdem trägt er fast die ganze Masse.', f: [0, 0] },
];
export const VON = STUFEN[0].S, BIS = STUFEN[STUFEN.length - 1].S;
/** Station, die gerade das Bild füllt */
export const stufeBei = (Z: number) => { let b = 0; STUFEN.forEach((s, i) => { if (Math.abs(s.S - Z) < Math.abs(STUFEN[b].S - Z)) b = i; }); return b; };

const EINHEIT: [number, string][] = [[1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-15, 'fm']];
/** Länge in Metern als Text mit passender Einheit, höchstens zwei zählende Stellen */
export function laenge(m: number, stellen = 2): string { const p = 10 ** (Math.floor(Math.log10(m) + 1e-9) - stellen + 1), r = Math.round(m / p) * p, [f, e] = EINHEIT.find(([f]) => r >= f * .9995) ?? EINHEIT[EINHEIT.length - 1], v = r / f; return `${Number(v.toPrecision(stellen)).toLocaleString('de-DE', { maximumFractionDigits: 3, useGrouping: false })} ${e}`; }
/** Runde Länge für den Maßstab: 1, 2 oder 5 mal Zehnerpotenz, höchstens max */
export function rund(max: number): number { const p = 10 ** Math.floor(Math.log10(max) + 1e-9), v = max / p; return (v >= 5 ? 5 : v >= 2 ? 2 : 1) * p; }

export interface Ding { id: string; q: string; m: number; ex: string }
/** Größen schätzen: Stell den Balken so lang ein */
export const DINGE: Ding[] = [
  { id: 'haar', q: 'Wie dick ist ein Haar?', m: 7e-5, ex: 'Ein Kopfhaar ist etwa **70 µm** dick. Rund zehn rote Blutkörperchen passen quer hinein.' },
  { id: 'ery', q: 'Wie breit ist ein rotes Blutkörperchen?', m: 7.5e-6, ex: '**7,5 µm.** Eine gute Eichmarke: Tierzellen sind etwas größer, Bakterien kleiner.' },
  { id: 'bakterium', q: 'Wie lang ist ein Darmbakterium?', m: 2e-6, ex: 'Etwa **2 µm**, also rund ein Viertel eines roten Blutkörperchens.' },
  { id: 'virus', q: 'Wie groß ist ein Grippevirus?', m: 1e-7, ex: 'Etwa **100 nm**. Im Lichtmikroskop ist es nicht zu sehen, dafür braucht man Elektronen.' },
  { id: 'eizelle', q: 'Wie groß ist eine menschliche Eizelle?', m: 1.2e-4, ex: 'Gut **0,1 mm**. Sie ist eine der wenigen Zellen, die man gerade noch mit bloßem Auge sieht.' },
  { id: 'dna', q: 'Wie breit ist die DNA?', m: 2e-9, ex: '**2 nm.** Dick wie zehn Atome nebeneinander.' },
  { id: 'membran', q: 'Wie dick ist eine Zellmembran?', m: 7e-9, ex: 'Etwa **7 nm**, zwei Schichten Lipide mit Eiweißen darin.' },
  { id: 'wasser', q: 'Wie groß ist ein Wassermolekül?', m: 2.8e-10, ex: 'Knapp **0,3 nm**. In einem Tropfen sind mehr Moleküle als Sterne in unserer Milchstraße.' },
  { id: 'mito', q: 'Wie lang ist ein Mitochondrium?', m: 2e-6, ex: 'Etwa **2 µm**, so lang wie ein Bakterium. Das passt: Mitochondrien stammen von Bakterien ab.' },
  { id: 'kern', q: 'Wie groß ist ein Zellkern?', m: 6e-6, ex: 'Etwa **6 µm**. Er ist das größte Organell der Tierzelle.' },
  { id: 'ribosom', q: 'Wie groß ist ein Ribosom?', m: 2.5e-8, ex: 'Etwa **25 nm**. Viermal kleiner als ein Grippevirus.' },
  { id: 'alveole', q: 'Wie groß ist ein Lungenbläschen?', m: 2.5e-4, ex: 'Etwa **0,25 mm**. Hunderte Millionen davon ergeben eine Fläche von rund 100 m².' },
  { id: 'spermium', q: 'Wie lang ist ein Spermium samt Schwanz?', m: 5.5e-5, ex: 'Etwa **55 µm**, der Kopf davon nur 5.' },
  { id: 'atom', q: 'Wie groß ist ein Kohlenstoffatom?', m: 1.5e-10, ex: 'Etwa **0,15 nm**, also 150 pm. Atome messen immer um die 0,1 nm.' },
];
/** Bewertung: innerhalb Faktor 3 voll, innerhalb Faktor 10 halb */
export const punkte = (geschaetzt: number, echt: number) => { const d = Math.abs(Math.log10(geschaetzt / echt)); return d <= .48 ? 1 : d <= 1.001 ? .5 : 0; };
