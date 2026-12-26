import { Page, pdf } from '../lib/pdf';
import { AT_HOME, CHECKS, hm, type Slot } from './examday';

type Col = [title: string, from: number, count: number];
const L = 'ABCDE', X0 = 40, CW = 131, TOP = 196, ROW = 29;
const HALVES: { title: string; cols: Col[] }[] = [
  { title: 'Vormittag', cols: [['Naturwissenschaften', 1, 20], ['Naturwissenschaften', 21, 20], ['Grundverständnis', 1, 20], ['Quanti & Formales', 1, 20]] },
  { title: 'Nachmittag', cols: [['Textverständnis', 1, 20], ['Fakten lernen', 1, 20], ['Diagramme & Tabellen', 1, 20], ['Arithmetik', 1, 16]] },
];
function sheet({ title, cols }: (typeof HALVES)[number]): Page {
  const p = new Page();
  p.text(X0, 54, `Antwortbogen ${title}`, 21, { bold: true }).text(X0, 71, 'Übungsbogen der Medizinertest Academy. Kein offizielles Dokument, der echte Bogen kann anders aussehen.', 8.5, { grey: .4 });
  p.text(X0, 98, 'Datum', 9, { grey: .4 }).line(72, 100, 180, 100, .6, .5).text(200, 98, 'Durchgang', 9, { grey: .4 }).line(252, 100, 330, 100, .6, .5).text(350, 98, 'Punkte', 9, { grey: .4 }).line(385, 100, 555, 100, .6, .5);
  p.rect(X0, 113, 515, 44, { fill: .95 }).text(X0 + 10, 131, 'Nur Bleistift. Eine Markierung je Aufgabe. Fehler sauber wegradieren. Keine Notizen auf diesem Bogen.', 9);
  p.text(X0 + 10, 148, 'So ist es richtig:', 9); [0, 1, 2, 3, 4].forEach(i => p.circle(130 + i * 17, 145, 6, i === 2 ? { fill: .15 } : { stroke: .3 }));
  p.text(250, 148, 'Gilt als falsch:', 9); [0, 1, 2, 3, 4].forEach(i => p.circle(328 + i * 17, 145, 6, i === 1 || i === 3 ? { fill: .15 } : { stroke: .3 })); p.text(420, 148, '(zwei Markierungen)', 8.5, { grey: .4 });
  cols.forEach(([name, from, count], c) => {
    const x = X0 + c * CW - (c ? 0 : 0); p.text(x, TOP - 18, name, 10, { bold: true });
    for (let r = 0; r < count; r++) {
      const y = TOP + r * ROW; if (r % 10 < 5) p.rect(x - 3, y - 13.500, CW - 9, ROW, { fill: .955 });
      p.text(x + 14, y + 4.500, String(from + r), 10.500, { bold: true, align: 'r' });
      for (let i = 0; i < 5; i++) { const cx = x + 30 + i * 20; p.circle(cx, y + 1, 7.600, { fill: 1, stroke: .25 }).text(cx, y + 3.900, L[i], 7.500, { align: 'c', grey: .45 }); }
    }
  });
  return p;
}
/** Druckmappe: zwei Antwortbögen, dazu Checkliste und Zeitplan auf der dritten Seite */
export function examFolder(plan: Slot[], when: string): string {
  const p = new Page(); p.text(X0, 54, 'Mein Prüfungstag', 21, { bold: true }).text(X0, 71, `${when ? `${when} · ` : ''}Verbindlich sind immer die Angaben in deiner Einladung.`, 8.5, { grey: .4 });
  let y = 104; p.text(X0, y, 'Checkliste', 13, { bold: true }); y += 20;
  for (const g of CHECKS) { p.text(X0, y, g.title, 10, { bold: true, grey: .35 }); y += 16; for (const c of g.items) { p.rect(X0, y - 9, 10.500, 10.500, { stroke: .2, lw: .9 }).text(X0 + 18, y, c.t, 10, { bold: true }); y = p.para(X0 + 18, y + 12, c.d, 8.5, 222, { grey: .35 }) + 7; } y += 5; }
  p.text(X0, y, 'Darf nicht an den Platz', 10, { bold: true, grey: .35 }); p.para(X0, y + 14, AT_HOME.join(', '), 9, 240);
  let v = 104; const x = 316; p.text(x, v, 'Zeitplan', 13, { bold: true }); v += 20;
  for (const s of plan) { if (s.kind !== 'weg') p.rect(x - 6, v - 11, 245, 28, { fill: s.kind === 'pause' ? .88 : .955 }); p.text(x, v, hm(s.at), 10, { bold: true }).text(x + 38, v, s.title, 10, { bold: true }); v = Math.max(v + 30, s.sub ? p.para(x + 38, v + 12, s.sub, 8.5, 196, { grey: .35 }) + 8 : 0); }
  p.para(x, v + 6, 'Gerechnet mit reiner Testzeit ab 10 Uhr. Einweisung, Austeilen und Einsammeln kommen dazu.', 8.5, 235, { grey: .35 });
  return pdf([...HALVES.map(sheet), p], 'Prüfungstag: Antwortbögen und Checkliste');
}
