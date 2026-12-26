import { author } from '../../core/author';
import type { AreaContent } from '../../core/types';
import { bio } from './bio';
import { bio2 } from './bio-2';
import { chemie } from './chemie';
import { chemie2 } from './chemie-2';
import { mathePhysik } from './mathe-physik';
import { mathePhysik2 } from './mathe-physik-2';
import { natwiSchwer } from './schwer';

const x = author('natwi');
const L = { ...mathePhysik(x), ...chemie(x), ...bio(x), ...mathePhysik2(x), ...chemie2(x), ...bio2(x) };
natwiSchwer(x);
/** Fächer bewusst gemischt: Abwechslung (Interleaving) verbessert das Behalten. */
const order = ['mathe', 'zelle', 'atombau', 'mechanik', 'genetik', 'huelle', 'bewegung', 'molgen', 'reaktion', 'geometrie', 'gentechnik', 'saeure', 'elektro', 'evolution', 'phasen', 'wellen', 'stoff', 'organik', 'nerven', 'sinne'];

export const SUBJECT: Record<string, string> = { mathe: 'Mathematik', geometrie: 'Mathematik', bewegung: 'Physik', huelle: 'Chemie', phasen: 'Chemie', gentechnik: 'Biologie', evolution: 'Biologie', sinne: 'Biologie', mechanik: 'Physik', elektro: 'Physik', wellen: 'Physik', atombau: 'Chemie', reaktion: 'Chemie', saeure: 'Chemie', organik: 'Chemie', zelle: 'Biologie', genetik: 'Biologie', molgen: 'Biologie', stoff: 'Biologie', nerven: 'Biologie' };

export const natwi: AreaContent = {
  templates: x.list,
  skills: { mathe: 'Mathe-Werkzeuge', geometrie: 'Geometrie & Statistik', bewegung: 'Bewegung & Drehung', huelle: 'Atomhülle & Periodensystem', phasen: 'Phasen & Lösungen', gentechnik: 'Gentechnik', evolution: 'Evolution', sinne: 'Auge, Ohr & Gleichgewicht', zelle: 'Zellbiologie', atombau: 'Atombau & Bindung', mechanik: 'Größen & Mechanik', genetik: 'Klassische Genetik', reaktion: 'Reaktionen & Stöchiometrie', elektro: 'Wärme & Elektrizität', molgen: 'Molekulargenetik', saeure: 'Säuren, Basen & Redox', wellen: 'Wellen & Optik', stoff: 'Stoffwechsel', organik: 'Organische Moleküle', nerven: 'Nerven & Hormone' },
  lessons: order.map(k => L[k]),
  boss: { id: 'boss', title: 'Abschlusstest Naturwissenschaften', sub: '20 Aufgaben aus allen vier Fächern', skills: order, test: [1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 3], pass: .7 },
};
