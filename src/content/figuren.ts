import { getTask } from '../core/tasks';
import type { AreaContent, Diff, Step, Template } from '../core/types';
import { blobFill } from '../lib/blob';
import type { Rng } from '../lib/rng';

export const LETTERS = ['A', 'B', 'C', 'D', 'E'];
/** Saat der i-ten Figur eines Satzes */
export const figSeed = (set: number, i: number) => set * 100 + i;
const templates: Template[] = [8, 12, 16, 20].map(n => ({
  id: `figuren/f${n}`, area: 'figuren' as const, skill: n <= 8 ? 'klein' : n <= 16 ? 'mittel' : 'voll', diff: (n <= 8 ? 1 : n <= 16 ? 2 : 3) as Diff, dynamic: true,
  make: r => {
    const s = r.seed, ok = blobFill(s);
    return { q: 'Welche Fläche dieser Figur war **schwarz**?', fig: { k: 'blob' as const, seed: s, letters: true }, a: LETTERS[ok], w: LETTERS.filter((_, i) => i !== ok), keep: LETTERS, ex: `Schwarz war Fläche **${LETTERS[ok]}**. Welches Bild hättest du in der Figur sehen können?` };
  },
}));
export const figureTasks = (set: number, n: number, count: number, r: Rng): Step[] =>
  r.sample(Array.from({ length: n }, (_, i) => i), count).map(i => ({ t: 'task' as const, task: getTask(`figuren/f${n}#${figSeed(set, i)}`) }));
const round = (n: number, secs: number, r: Rng): Step[] => { const set = r.int(1, 9_000_000); return [{ t: 'figures', seed: set, n, secs }, ...figureTasks(set, n, n, r)]; };
const L = (p: [number, number], t: [number, number]) => (phase: 'practice' | 'test', r: Rng) => round(...(phase === 'practice' ? p : t), r);

export const figuren: AreaContent = {
  templates,
  skills: { klein: 'Kleine Sätze (8)', mittel: 'Mittlere Sätze (12–16)', voll: 'Volle Sätze (20)' },
  lessons: [
    { id: 'sehen', title: 'Bilder hineinsehen', sub: 'Was könnte das sein?', skills: [], build: L([8, 160], [8, 130]), learn: [
      { k: 'text', title: 'Worum es ging', body: 'Im TMS bis 2026: **20 Figuren in 4 Minuten** einprägen. Jede hat fünf Flächen, eine ist **schwarz**. Später siehst du die Figuren ohne Schwärzung und sollst die richtige Fläche nennen.\n\nIm TMSnat ist dieser Teil gestrichen. Als Gedächtnistraining ist er weiterhin stark.' },
      { k: 'text', title: 'Figur → Ding → schwarzes Detail', body: 'Frag dich nicht „welche Fläche?“, sondern:\n\n1. **Was ist das?** Ein Fisch, ein Stiefel, eine Nase …\n2. **Was ist daran schwarz?** Die Flosse. Der Absatz. Das Nasenloch.\n\nMerke dir den Satz: „Fisch mit schwarzer Flosse.“', fig: { k: 'blob', seed: 77, fill: blobFill(77) } },
      { k: 'check', q: 'Welche Notiz im Kopf ist am hilfreichsten?', opts: ['„Ente mit schwarzem Schnabel“', '„Fläche links unten“', '„Figur Nummer 7“', '„Rundlich mit fünf Teilen“'], a: 0, ex: 'Ein Ding mit einem Detail übersteht auch Verwechslungen zwischen ähnlichen Figuren.' } ] },
    { id: 'tempo', title: '12 Sekunden pro Figur', sub: 'Schnell entscheiden, nicht grübeln', skills: [], build: L([8, 110], [8, 96]), learn: [
      { k: 'steps', title: 'Der 12-Sekunden-Takt', steps: [['3 s', 'Umriss ansehen, erstes Ding nehmen'], ['5 s', 'Schwarze Fläche als Teil des Dings benennen'], ['4 s', 'Satz einmal innerlich sagen – weiter']] },
      { k: 'check', q: 'Dir fällt nach 4 Sekunden nichts ein. Was tust du?', opts: ['Die Figur drehen oder nur den Umriss betrachten', 'Bis zu 40 Sekunden weitersuchen', 'Die Figur überspringen und nie zurückkehren', 'Alle Flächen abzählen'], a: 0, ex: 'Andere Perspektive, dann notfalls ein schwaches Bild. Zeit ist wichtiger als Schönheit.' } ] },
    { id: 'aehnlich', title: 'Ähnliche unterscheiden', sub: 'Wenn zwei Figuren gleich wirken', skills: [], build: L([12, 160], [12, 144]), learn: [
      { k: 'text', title: 'Ungewöhnliches zuerst', body: 'Achte auf das, was **nur diese** Figur hat: eine tiefe Bucht, eine spitze Nase, eine winzige Fläche.\n\nWähle dein Ding so, dass dieses Merkmal darin vorkommt.' },
      { k: 'check', q: 'Zwei Figuren sehen beide aus wie ein Fisch. Beste Lösung?', opts: ['Ein Hai und ein Goldfisch', 'Fisch 1 und Fisch 2', 'Beide überspringen', 'Nur eine lernen'], a: 0, ex: 'Konkrete, verschiedene Bilder verhindern Verwechslung.' } ] },
    { id: 'reihe', title: 'Kleine Geschichten', sub: 'Figuren zu Szenen verbinden', skills: [], build: L([12, 144], [16, 200]), learn: [
      { k: 'text', title: 'Vier Figuren, eine Szene', body: 'Verbinde Figuren einer Reihe: Der **Hai** (schwarze Flosse) beißt in den **Stiefel** (schwarzer Absatz), der auf der **Birne** (schwarzer Stiel) steht.\n\nDas hilft, obwohl die Reihenfolge später gemischt ist: Jede Figur hat jetzt mehrere Haken im Gedächtnis.' },
      { k: 'check', q: 'Die Abfrage ist in anderer Reihenfolge. Warum lohnt sich eine Geschichte trotzdem?', opts: ['Sie verknüpft jede Figur mehrfach', 'Sie verrät die Reihenfolge', 'Sie spart beim Einprägen Zeit', 'Sie lohnt sich nicht'], a: 0, ex: 'Mehr Verknüpfungen = mehr Wege zurück zur Erinnerung.' } ] },
    { id: 'mittel', title: '16 Figuren', sub: 'Längere Sätze sicher halten', skills: [], build: L([16, 210], [16, 192]), learn: [
      { k: 'text', title: 'Zweite Runde einplanen', body: 'Plane so, dass am Ende **30 Sekunden** übrig sind. Geh dann alle Figuren einmal schnell durch: Ding da? Schwarzes Detail da?\n\nNur Lücken bekommen noch einmal Zeit.' },
      { k: 'check', q: 'Was machst du in der letzten halben Minute?', opts: ['Alle kurz prüfen, nur Lücken nachlernen', 'Die letzte Figur perfektionieren', 'Von vorn alles neu lernen', 'Augen ausruhen'], a: 0, ex: 'Kurzes Abrufen festigt und zeigt, wo noch nichts sitzt.' } ] },
    { id: 'voll', title: 'Voller Satz', sub: '20 Figuren in 4 Minuten', skills: [], build: L([20, 270], [20, 240]), learn: [
      { k: 'text', title: 'Originalumfang', body: '20 Figuren, 4 Minuten, danach 5 Minuten Abfrage – **15 Sekunden pro Frage**. Mit Bildern sind 14 bis 16 Richtige ein sehr gutes Ergebnis.' },
      { k: 'check', q: 'Bei der Abfrage erkennst du das Ding, aber nicht das schwarze Detail. Was hilft?', opts: ['Den Satz „… mit schwarzem …“ innerlich beginnen', 'Immer C ankreuzen', 'Die Figur überspringen', 'Die größte Fläche nehmen'], a: 0, ex: 'Der Satzanfang ruft oft das Ende mit auf.' } ] },
    { id: 'experte', title: 'Expertenmodus', sub: '20 Figuren in 3 Minuten 20', skills: [], build: L([20, 220], [20, 200]), pass: .55, learn: [
      { k: 'text', title: 'Unter Druck', body: '10 Sekunden pro Figur. Jetzt zählt nur noch der **erste Einfall**. Vertraue ihm.' },
      { k: 'check', q: 'Was ist bei hohem Tempo der häufigste Fehler?', opts: ['Zu lange an einer Figur hängen bleiben', 'Zu einfache Bilder verwenden', 'Zu viele Figuren lernen', 'Zu wenig zählen'], a: 0, ex: 'Eine perfekte Figur kostet dich zwei andere.' } ] },
  ],
  boss: { id: 'boss', title: 'Abschlusstest Figuren', sub: '20 Figuren in 4 Minuten', skills: [], pass: .65, build: (_p, r) => round(20, 240, r) },
};
