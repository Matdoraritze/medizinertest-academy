import { author } from '../../core/author';
import type { AreaContent } from '../../core/types';
import { bio } from './bio';
import { chemie } from './chemie';
import { mathePhysik } from './mathe-physik';

const x = author('natwi');
const L = { ...mathePhysik(x), ...chemie(x), ...bio(x) };
/** Fächer bewusst gemischt: Abwechslung (Interleaving) verbessert das Behalten. */
const order = ['mathe', 'zelle', 'atombau', 'mechanik', 'genetik', 'reaktion', 'elektro', 'molgen', 'saeure', 'wellen', 'stoff', 'organik', 'nerven'];

export const SUBJECT: Record<string, string> = { mathe: 'Mathematik', mechanik: 'Physik', elektro: 'Physik', wellen: 'Physik', atombau: 'Chemie', reaktion: 'Chemie', saeure: 'Chemie', organik: 'Chemie', zelle: 'Biologie', genetik: 'Biologie', molgen: 'Biologie', stoff: 'Biologie', nerven: 'Biologie' };

export const natwi: AreaContent = {
  templates: x.list,
  skills: { mathe: 'Mathe-Werkzeuge', zelle: 'Zellbiologie', atombau: 'Atombau & Bindung', mechanik: 'Größen & Mechanik', genetik: 'Klassische Genetik', reaktion: 'Reaktionen & Stöchiometrie', elektro: 'Wärme & Elektrizität', molgen: 'Molekulargenetik & Evolution', saeure: 'Säuren, Basen & Redox', wellen: 'Wellen & Optik', stoff: 'Stoffwechsel', organik: 'Organische Moleküle', nerven: 'Nerven, Sinne & Hormone' },
  lessons: order.map(k => L[k]),
  boss: { id: 'boss', title: 'Abschlusstest Naturwissenschaften', sub: '20 Aufgaben aus allen vier Fächern', skills: order, test: [1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 3], pass: .7 },
};
