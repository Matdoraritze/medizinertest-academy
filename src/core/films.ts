/** Die drei Erklärfilme: an den Stellen, an denen Lernende nachweislich am häufigsten falsch abbiegen (Belege in docs/UPDATE-4.md). */
export type FilmId = 'steigung' | 'teilung' | 'aktion';
export interface FilmInfo { id: FilmId; title: string; sub: string; w: 'diagramme' | 'natwi' | 'mednat'; practice: string; label: string; tpl: string[]; check: { q: string; opts: string[]; ex: string } }
export const FILMS: FilmInfo[] = [
  { id: 'steigung', title: 'Höhe oder Steigung?', sub: 'Summenkurven, Weg und Reaktionstempo', w: 'diagramme', practice: '/play/skill/diagramme/bezug', label: 'Diagramme dazu üben', tpl: ['diagramme/kumul', 'diagramme/steigung'],
    check: { q: 'Eine Kurve zählt alle Fälle seit Beginn zusammen. Wo kommen die meisten neuen Fälle dazu?', opts: ['Dort, wo die Kurve am steilsten ist', 'Dort, wo die Kurve am höchsten ist', 'Dort, wo die Kurve waagerecht wird', 'Überall gleich viele, solange sie steigt'], ex: 'Neue Fälle sind der Zuwachs, also die Steigung. Am höchsten Punkt kommt oft gar nichts mehr dazu.' } },
  { id: 'teilung', title: 'Chromosom oder Chromatid?', sub: 'Mitose und Meiose richtig zählen', w: 'natwi', practice: '/play/topic/teilung', label: 'Zellteilung üben', tpl: ['natwi/z-phase', 'natwi/b-chrom', 'natwi/z-meiose', 'natwi/z-keim', 'natwi/g-nondis'],
    check: { q: 'Eine menschliche Zelle hat 46 Chromosomen. Was liegt nach der S-Phase vor?', opts: ['46 Chromosomen mit zusammen 92 Chromatiden', '92 Chromosomen mit zusammen 92 Chromatiden', '92 Chromosomen mit zusammen 184 Chromatiden', '46 Chromosomen mit zusammen 46 Chromatiden'], ex: 'Verdoppelt wird die DNA. Beide Chromatiden hängen noch an einem Zentromer, also bleibt es bei 46 Chromosomen.' } },
  { id: 'aktion', title: 'Wer bewegt sich beim Aktionspotenzial?', sub: 'Kanäle, Ionen und die Rolle der Pumpe', w: 'mednat', practice: '/play/skill/natwi/nerven', label: 'Nerven und Hormone üben', tpl: ['natwi/n-ruhe', 'natwi/n-dep', 'natwi/n-refr', 'natwi/n-kalium', 'natwi/n-reiz'],
    check: { q: 'Was macht das Zellinnere nach der Spitze wieder negativ?', opts: ['K⁺, das durch geöffnete K⁺-Kanäle ausströmt', 'Die Na⁺/K⁺-Pumpe, die Na⁺ hinausschafft', 'Na⁺, das durch die Na⁺-Kanäle zurückströmt', 'K⁺, das durch geöffnete K⁺-Kanäle einströmt'], ex: 'Positive Ladung verlässt die Zelle als K⁺. Die Pumpe gleicht nur langsam im Hintergrund aus.' } },
];
export const FILM = Object.fromEntries(FILMS.map(f => [f.id, f])) as Record<FilmId, FilmInfo>;
export const filmFor = (tpl: string) => FILMS.find(f => f.tpl.includes(tpl));
