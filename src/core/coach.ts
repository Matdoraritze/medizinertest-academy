import { CONTENT } from '../content';
import { AREA } from './areas';
import { skillViews, strengths, weaknesses } from './engine';
import type { Attempt, Conf, Profile } from './model';
import type { AreaId, Trap } from './types';
import { diffDays } from '../lib/date';

export interface TrapInfo { name: string; what: string; fix: string }
/** Wissensbasis des Coaches: typische Denkfehler und das passende Gegenmittel */
export const TRAPS: Record<Trap, TrapInfo> = {
  einheit: { name: 'Einheiten-Rutscher', what: 'Beim Umrechnen ging ein Faktor verloren oder kam einer zu viel dazu.', fix: 'Schreib die Einheit hinter **jede** Zahl und kürze sie wie Variablen. Bleibt am Ende die gesuchte Einheit übrig, stimmt der Weg.' },
  teilschritt: { name: 'Zu früh aufgehört', what: 'Du hast ein richtiges Zwischenergebnis als Endergebnis genommen.', fix: 'Lies die Frage **nach** dem Rechnen noch einmal: Ist das wirklich die gesuchte Größe?' },
  kehrwert: { name: 'Kehrwert verwechselt', what: 'Zähler und Nenner waren vertauscht.', fix: 'Frag vorher: Muss das Ergebnis größer oder kleiner werden? Diese Richtung entlarvt den Kehrwert sofort.' },
  prozentbasis: { name: 'Falscher Grundwert', what: 'Die Prozentangabe wurde auf die falsche Gesamtheit bezogen.', fix: 'Ergänze bei jeder Prozentzahl im Kopf das „**von** …“. Bei Rückwärtsaufgaben sind 100 % immer der **alte** Wert.' },
  richtung: { name: 'Richtung vertauscht', what: 'Aus „steigt“ wurde „sinkt“ oder umgekehrt.', fix: 'Zeichne die Kette mit Pfeilen: ↑ und ↓ über jedes Glied. Hemmung dreht den Pfeil um.' },
  zuviel: { name: 'Zu viel gefolgert', what: 'Die Aussage klingt plausibel, steht aber nicht in den Informationen.', fix: 'Zeig mit dem Finger auf die Textstelle, die sie belegt. Findest du keine, ist sie **nicht ableitbar** – auch wenn sie stimmt.' },
  absolut: { name: 'Absolut statt relativ', what: 'Prozent und absolute Zahlen wurden vermischt.', fix: 'Schreib dir auf: Ist das eine **Anzahl**, ein **Anteil** oder eine **Veränderung**? Erst dann vergleichen.' },
  ablesen: { name: 'Ablesefehler', what: 'Achse, Legende oder Bezugsgröße wurde falsch gelesen.', fix: 'Nimm dir 20 Sekunden nur für Achsen, Einheiten und Legende – **bevor** du die Antworten liest.' },
  begriff: { name: 'Begriffe vertauscht', what: 'Zwei ähnliche Begriffe oder Rollen wurden verwechselt.', fix: 'Mach bei ähnlichen Begriffen sofort eine Mini-Tabelle: Name – was es tut – wo es ist.' },
  formel: { name: 'Falscher Ansatz', what: 'Die Zahlen stimmten, aber die Verknüpfung nicht.', fix: 'Prüfe den Ansatz mit einfachen Zahlen: Was müsste bei 1, 2 oder 10 herauskommen?' },
  umkehr: { name: 'Umkehrschluss', what: 'Aus „Wenn A, dann B“ wurde „Wenn B, dann A“ – oder zwei Rollen waren vertauscht.', fix: 'Sicher ist nur: **nicht B → nicht A**. Suche für die Umkehrung aktiv ein Gegenbeispiel.' },
  linear: { name: 'Linear gedacht', what: 'Du hast gleichmäßiges Wachstum angenommen, wo es keines gibt.', fix: 'Frag: Kommt pro Schritt gleich **viel** dazu oder wird mit dem gleichen **Faktor** multipliziert?' },
  seite: { name: 'Seiten verwechselt', what: 'Rechts und links oder vorne und hinten waren vertauscht.', fix: 'Leg einen festen Punkt fest und verfolge nur ihn. Kontrolliere danach mit einem zweiten.' },
  detail: { name: 'Detail überlesen', what: 'Ein kleines Wort oder eine Einschränkung hat alles geändert.', fix: 'Markiere beim Lesen: **nur, erst, dagegen, höchstens, nach, vor**. Dort steckt meist die Lösung.' },
  person: { name: 'Personen vermischt', what: 'Du hast dich an eine echte Angabe erinnert – aber von jemand anderem.', fix: 'Doppelte Merkmale beim Einprägen bewusst **gegenüberstellen**: Wer ist wer, und worin unterscheiden sie sich?' },
  uebersehen: { name: 'Bedingung vergessen', what: 'Ein Teil der Aufgabe wurde nicht berücksichtigt.', fix: 'Hake beim Lesen jede Angabe ab. Bleibt am Ende eine Zahl oder Bedingung unbenutzt, frag dich, warum sie dasteht.' },
  raten: { name: 'Schnellschuss', what: 'Die Antwort kam in wenigen Sekunden.', fix: 'Wenigstens **zwei Antworten begründet streichen**, dann erst entscheiden. Das verdoppelt deine Chance selbst beim Raten.' },
};

export interface CoachMsg { mood: 'happy' | 'think' | 'wow' | 'focus' | 'sad'; text: string; to?: string; cta?: string }
const pick = <T>(xs: T[], n: number) => xs[Math.abs(n) % xs.length];

/** Rückmeldung direkt nach einer Antwort */
export function feedbackLine(ok: boolean, trap: Trap | undefined, run: number, slow: boolean, seed: number): string {
  if (ok) {
    if (run >= 10 && run % 5 === 0) return `${run} in Folge. Das ist kein Zufall mehr.`;
    if (run === 5) return 'Fünf am Stück!';
    if (slow) return 'Richtig! Das Tempo kommt mit der Übung.';
    return pick(['Sauber.', 'Genau so.', 'Stimmt!', 'Sitzt.', 'Präzise.', 'Richtig gedacht.'], seed);
  }
  return trap ? TRAPS[trap].name : pick(['Noch nicht ganz.', 'Knapp daneben.', 'Hier steckt die Falle.'], seed);
}

/** Rückmeldung zur Selbsteinschätzung: Glückstreffer und falsche Gewissheiten sichtbar machen */
export function confLine(ok: boolean, c: Conf, again: boolean): { line?: string; sub?: string } | undefined {
  if (ok && c === 1) return { line: 'Gut geraten.', sub: again ? 'Noch ist es Glück. Deshalb kommt die Aufgabe morgen wieder, dann mit Wissen.' : 'Noch ist es Glück. Lies kurz nach, warum es stimmt.' };
  if (!ok && c === 3) return { line: 'Sicher – aber falsch.', sub: again ? 'Das sind die wertvollsten Fehler: Im Test hättest du nicht gezögert. Morgen steht die Aufgabe ganz oben in deiner Wiederholung.' : 'Das sind die wertvollsten Fehler: Im Test hättest du nicht gezögert.' };
  if (ok && c === 2) return { sub: 'Dein Gefühl war richtig. Prüfe unten, ob auch die Begründung passte.' };
  return undefined;
}
export interface Calib { rows: { c: Conf; n: number; ok: number }[]; sure: number | null; text: string; mood: CoachMsg['mood'] }
/** Passt das Gefühl zum Ergebnis? */
export function calibration(p: Profile): Calib {
  const rows = ([3, 2, 1] as Conf[]).map(c => ({ c, n: p.conf[c - 1][0], ok: p.conf[c - 1][1] })), [s, u, g] = rows, q = (r: { n: number; ok: number }) => (r.n ? r.ok / r.n : 0), all = s.n + u.n + g.n;
  if (all < 15) return { rows, sure: null, mood: 'happy', text: `Nach ${15 - all} weiteren Antworten kann ich dir sagen, wie gut dein Gefühl ist.` };
  if (s.n >= 8 && q(s) < .75) return { rows, sure: q(s), mood: 'think', text: `Wenn du dir sicher bist, stimmt es nur in **${Math.round(q(s) * 100)} %** der Fälle. Prüfe auch sichere Antworten mit einem Gegencheck: Passt die Einheit? Steht es wirklich im Text?` };
  if (u.n >= 10 && q(u) > .82) return { rows, sure: s.n ? q(s) : null, mood: 'wow', text: `Du bist besser, als du denkst: Unsichere Antworten stimmen zu **${Math.round(q(u) * 100)} %**. Bleib bei deiner ersten Wahl und spare die Zeit fürs Nachgrübeln.` };
  if (g.n > all * .3) return { rows, sure: s.n ? q(s) : null, mood: 'focus', text: `Fast jede dritte Antwort ist geraten. Streiche vor dem Raten immer zwei Antworten mit Begründung, das verdoppelt deine Chance.` };
  return { rows, sure: s.n ? q(s) : null, mood: 'happy', text: 'Dein Gefühl passt gut zu deinen Ergebnissen. Genau das brauchst du im Test, um zu entscheiden, wo sich ein zweiter Blick lohnt.' };
}

export interface RoundInput { area?: AreaId; results: { ok: boolean; secs: number; budget: number; skill: string; area: AreaId; trap?: Trap; diff: number; conf?: Conf }[]; passed?: boolean; share: number }
/** Fehleranalyse nach einer Runde */
export function analyseRound(r: RoundInput): { traps: { trap: Trap; n: number }[]; slow: number; rushed: number; msg: CoachMsg; weak?: { area: AreaId; skill: string } } {
  const wrong = r.results.filter(x => !x.ok), t = new Map<Trap, number>();
  wrong.forEach(x => x.trap && t.set(x.trap, (t.get(x.trap) ?? 0) + 1));
  const traps = [...t].map(([trap, n]) => ({ trap, n })).sort((a, b) => b.n - a.n);
  const sureWrong = wrong.filter(x => x.conf === 3).length, luck = r.results.filter(x => x.ok && x.conf === 1).length;
  const slow = r.results.filter(x => x.secs > x.budget * 1.2).length, rushed = wrong.filter(x => x.secs < x.budget * .2).length;
  const sk = new Map<string, { a: AreaId; s: string; n: number; w: number }>();
  r.results.forEach(x => { const k = x.area + x.skill, v = sk.get(k) ?? { a: x.area, s: x.skill, n: 0, w: 0 }; v.n++; if (!x.ok) v.w++; sk.set(k, v); });
  const weak = [...sk.values()].filter(v => v.w).sort((a, b) => b.w / b.n - a.w / a.n || b.w - a.w)[0];
  let msg: CoachMsg;
  if (!wrong.length && luck >= 2) msg = { mood: 'happy', text: `Alles richtig, aber ${luck} Antworten waren geraten. Sie kommen morgen noch einmal, damit aus Glück Wissen wird.` };
  else if (!wrong.length) msg = { mood: 'wow', text: slow > r.results.length / 2 ? 'Fehlerfrei! Als Nächstes darf es etwas schneller gehen.' : 'Fehlerfrei und im Zeitrahmen. Besser geht es nicht.' };
  else if (rushed >= 2) msg = { mood: 'focus', text: `${rushed} Fehler sind in den ersten Sekunden passiert. Gib dir pro Aufgabe einen Atemzug mehr – du hast die Zeit.` };
  else if (sureWrong >= 2) msg = { mood: 'think', text: `${sureWrong}-mal warst du dir sicher und lagst daneben. Schau dir genau diese Aufgaben an: Dort steckt eine falsche Vorstellung, kein Flüchtigkeitsfehler.` };
  else if (traps[0] && traps[0].n >= 2) msg = { mood: 'think', text: `${traps[0].n}-mal derselbe Stolperstein: **${TRAPS[traps[0].trap].name}**. ${TRAPS[traps[0].trap].fix}` };
  else if (r.passed === false) msg = { mood: 'happy', text: `${wrong.length} ${wrong.length === 1 ? 'Fehler' : 'Fehler'} – und jeder davon zeigt dir, wo es wächst. Sieh sie dir kurz an, dann starte noch einmal.` };
  else if (slow > r.results.length / 2) msg = { mood: 'think', text: 'Inhaltlich gut. Bei mehr als der Hälfte warst du über der Zeit – übe das Thema noch einmal mit Uhr.' };
  else msg = { mood: 'happy', text: traps[0] ? `Starke Runde. Behalte nur eins im Auge: **${TRAPS[traps[0].trap].name}**.` : 'Starke Runde. Die Fehler kommen in ein paar Tagen automatisch zur Wiederholung.' };
  return { traps, slow, rushed, msg, weak: weak && { area: weak.a, skill: weak.s } };
}

/** Häufigste Denkfehler der letzten Zeit */
export function topTraps(p: Profile, now: number): { trap: Trap; n: number }[] {
  return Object.entries(p.traps).map(([k, v]) => ({ trap: k as Trap, n: v.recent.filter(t => now - t < 21 * 864e5).length })).filter(x => x.n > 0).sort((a, b) => b.n - a.n);
}

/** Beobachtungen auf Startseite und Analyse */
export function insights(p: Profile, day: string, att: Attempt[], now: number): CoachMsg[] {
  const out: CoachMsg[] = [], v = skillViews(p, day), w = weaknesses(v), s = strengths(v), tt = topTraps(p, now);
  if (p.count.answers < 12) return [{ mood: 'happy', text: 'Nach den ersten Aufgaben erkenne ich Muster in deinen Fehlern und sage dir, was dagegen hilft.' }];
  if (tt[0] && tt[0].n >= 3) out.push({ mood: 'think', text: `In den letzten Wochen war **${TRAPS[tt[0].trap].name}** dein häufigster Stolperstein (${tt[0].n}×). ${TRAPS[tt[0].trap].fix}` });
  if (w[0]) out.push({ mood: 'focus', text: `**${CONTENT[w[0].area].skills[w[0].skill]}** (${AREA[w[0].area].short}) steht bei ${Math.round(w[0].m * 100)} %. Eine gezielte Runde lohnt sich.`, ...(CONTENT[w[0].area].templates.length && !['fakten', 'figuren'].includes(w[0].area) ? { to: `/play/skill/${w[0].area}/${w[0].skill}`, cta: 'Gezielt üben' } : {}) });
  const cal = calibration(p); if (cal.mood !== 'happy') out.push({ mood: cal.mood, text: cal.text, to: '/analyse', cta: 'Zur Analyse' });
  const slow = v.filter(x => x.slow && x.m > .6)[0];
  if (slow) out.push({ mood: 'think', text: `Bei **${CONTENT[slow.area].skills[slow.skill]}** stimmt der Inhalt, aber du brauchst länger als vorgesehen. Übe es im freien Training mit Uhr.`, to: '/training', cta: 'Zum Training' });
  const a7 = att.filter(a => diffDays(a.day, day) < 7), b7 = att.filter(a => { const d = diffDays(a.day, day); return d >= 7 && d < 14; });
  if (a7.length >= 20 && b7.length >= 20) {
    const q = (x: Attempt[]) => x.filter(y => y.ok).length / x.length, d = Math.round((q(a7) - q(b7)) * 100);
    if (d >= 4) out.push({ mood: 'wow', text: `Deine Trefferquote ist gegenüber der Vorwoche um ${d} Prozentpunkte gestiegen.` });
    else if (d <= -8) out.push({ mood: 'happy', text: 'Die Quote ist etwas gesunken. Das ist normal, wenn die Aufgaben schwerer werden – bleib dran.' });
  }
  if (s[0]) out.push({ mood: 'happy', text: `**${CONTENT[s[0].area].skills[s[0].skill]}** sitzt (${Math.round(s[0].m * 100)} %). Das hältst du mit kurzen Wiederholungen.` });
  return out.length ? out : [{ mood: 'happy', text: 'Du bist in allen geübten Themen solide unterwegs. Weiter so.' }];
}
