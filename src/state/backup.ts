import { AREA } from '../core/areas';
import { hasTask } from '../core/tasks';
import { upgrade, type Attempt, type Day, type Profile, type ReviewItem } from '../core/model';
import type { Exam } from '../core/exam';
import { dayKey } from '../lib/date';
import * as db from '../lib/db';
import { CLAUDE, hostSave } from '../lib/host';
import { flushed, load, patch, today } from './store';
import { setSettings, settings, type Settings } from './settings';

export const APP = 'medizinertest-academy', FORMAT = 1;
export interface Backup { app: string; format: number; created: string; settings: Settings; kv: { profile: Profile }; attempts: Attempt[]; exams: Exam[]; review: ReviewItem[]; days: Day[] }
export async function makeBackup(): Promise<Backup> {
  await flushed();
  const [kv, attempts, exams, review, days] = await Promise.all([db.kvAll(), db.all<Attempt>('attempts'), db.all<Exam>('exams'), db.all<ReviewItem>('review'), db.all<Day>('days')]);
  return { app: APP, format: FORMAT, created: new Date().toISOString(), settings: settings(), kv: { profile: upgrade((kv.profile ?? {}) as Partial<Profile>, dayKey()) }, attempts, exams, review, days };
}
const isDay = (d: unknown) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const num = (n: unknown) => typeof n === 'number' && Number.isFinite(n);
/** Prüft eine Datei gründlich, bevor irgendetwas überschrieben wird. */
export function checkBackup(text: string): { ok: true; data: Backup } | { ok: false; why: string } {
  let d: Backup; try { d = JSON.parse(text) as Backup; } catch { return { ok: false, why: 'Die Datei ist beschädigt oder keine Sicherungsdatei.' }; }
  if (!d || typeof d !== 'object' || d.app !== APP) return { ok: false, why: 'Das ist keine Sicherung der Medizinertest Academy.' };
  if (!num(d.format) || d.format > FORMAT) return { ok: false, why: 'Diese Sicherung stammt aus einer neueren Version. Bitte aktualisiere die App.' };
  const p = d.kv?.profile;
  if (!p || typeof p !== 'object' || !num(p.xp) || p.xp < 0 || typeof p.lessons !== 'object') return { ok: false, why: 'In der Datei fehlt dein Profil.' };
  for (const k of ['attempts', 'exams', 'review', 'days'] as const) if (!Array.isArray(d[k])) return { ok: false, why: `In der Datei fehlt der Teil „${k}“.` };
  return { ok: true, data: { ...d,
    attempts: d.attempts.filter(a => a && AREA[a.area] && isDay(a.day) && num(a.at) && typeof a.task === 'string'),
    exams: d.exams.filter(e => e && typeof e.id === 'string' && Array.isArray(e.sections) && e.sections.every(s => s && (s.kind !== 'tasks' || (Array.isArray(s.ids) && s.ids.every(i => typeof i === 'string' && (hasTask(i) || !!e.finished)))))),
    review: d.review.filter(r => r && typeof r.id === 'string' && isDay(r.due) && AREA[r.area]),
    days: d.days.filter(x => x && isDay(x.day) && num(x.xp)) } };
}
export async function restore(d: Backup) {
  await flushed();
  await db.replaceAll({ attempts: d.attempts, exams: d.exams, review: d.review, days: d.days }, { profile: upgrade(d.kv.profile, today()) });
  if (d.settings && typeof d.settings === 'object') setSettings(d.settings);
  await load();
}
export async function download(): Promise<string> {
  if (CLAUDE) { const d = await makeBackup(), n = `medizinertest-academy-${today()}.json`; if (!await hostSave(n, JSON.stringify(d))) return ''; patch({ backupAt: today() }); return n; }
  patch({ backupAt: today() });
  const data = await makeBackup(), name = `medizinertest-academy-${today()}.json`, blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  return await offer(name, blob);
}
/** Bietet eine Datei zum Speichern an; leere Antwort heißt abgebrochen */
export async function saveText(name: string, data: string, type: string): Promise<string> { return CLAUDE ? ((await hostSave(name, data)) ? name : '') : offer(name, new Blob([data], { type })); }
async function offer(name: string, blob: Blob): Promise<string> {
  const file = new File([blob], name, { type: blob.type });
  // Auf iPhone/iPad ist „Teilen“ der zuverlässigste Weg in die Dateien-App
  if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); return name; } catch (e) { if ((e as Error).name === 'AbortError') return ''; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return name;
}
/** Ein Bild zum Speichern anbieten */
export const saveBlob = (name: string, blob: Blob): Promise<string> => offer(name, blob);
