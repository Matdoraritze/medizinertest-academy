/** Zweite Ausgabe als Seite auf claude.ai (`npm run build:claude`): kein Service Worker, Downloads nur über deren Funktion. */
export const CLAUDE = import.meta.env.MODE === 'claude';
interface Downloads { save(r: { filename: string; data: string }): Promise<unknown> }
declare global { interface Window { claude?: { use(n: 'downloads'): Promise<Downloads | null> } } }
export async function hostSave(filename: string, data: string) {
  const d = await window.claude?.use('downloads').catch(() => null);
  if (!d) throw Error('In dieser Ansicht lassen sich keine Dateien speichern. Öffne die Seite auf claude.ai im Browser.');
  try { await d.save({ filename, data }); } catch (e) { const c = (e as { code?: string }).code; if (c === 'declined') return false; throw Error(c === 'rate_limited' ? 'Es ist noch eine Speicheranfrage offen. Versuch es gleich noch einmal.' : 'Die Datei konnte hier nicht gespeichert werden. Öffne die Seite auf claude.ai im Browser.'); }
  return true;
}
