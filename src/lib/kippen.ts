import { reduced, settings } from '../state/settings';
import { CLAUDE } from './host';

/*
 * Handy kippen: Die Neigung wird zu zwei ruhigen Werten von −1 bis 1. Die Ruhelage lernt mit, egal ob jemand sitzt oder liegt.
 * Am Rechner übernimmt die Maus. Verlässt nie das Gerät und läuft nur, solange etwas darauf reagiert.
 */
export const kipp = { x: 0, y: 0 };
const ziel = { x: 0, y: 0 }, tempo = { x: 0, y: 0 }, nutzer = new Set<(x: number, y: number, dt: number) => void>();
let null0: [number, number] | null = null, raf = 0, vor = 0, an = false, sensor = false, zuletzt = 0;
type MitFrage = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };
const DOE = (): MitFrage | undefined => (typeof DeviceOrientationEvent === 'undefined' ? undefined : DeviceOrientationEvent as MitFrage);
export const maus = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
/** iPhone und iPad fragen einmal nach, und zwar nur nach einem Tipp */
export const mussFragen = () => !CLAUDE && typeof DOE()?.requestPermission === 'function';
/** In der Vorschau auf claude.ai ist der Sensor gesperrt, dort bleibt nur die Maus */
export const kannKippen = () => !CLAUDE && !!DOE() && !maus() && 'ontouchstart' in window;
/** Gewünscht und ohne „Weniger Bewegung“. Fehlt die Erlaubnis, schickt das Gerät einfach nichts. */
export const kippAn = () => !reduced() && settings().kippen !== 'aus';
let gespuert = false;
/** Für den Schalter: an, wenn jemand es eingeschaltet hat oder das Gerät von selbst Neigung meldet */
export const kippZeigt = () => settings().kippen === 'an' || (settings().kippen === 'auto' && (gespuert || !mussFragen()));
const klemme = (v: number) => Math.max(-1, Math.min(1, v));
const neig = (e: DeviceOrientationEvent) => {
  if (e.beta === null || e.gamma === null) return; sensor = gespuert = true; const w = ((screen.orientation?.angle ?? 0) + 360) % 360; let [q, l] = [e.gamma, e.beta]; if (w === 90) [q, l] = [e.beta, -e.gamma]; else if (w === 270) [q, l] = [-e.beta, e.gamma]; else if (w === 180) [q, l] = [-e.gamma, -e.beta];
  if (Math.abs(l) > 100) return; if (!null0) null0 = [q, l]; const now = performance.now(), k = Math.min(1, (now - (zuletzt || now)) / 1000 * .12); zuletzt = now; null0 = [null0[0] + (q - null0[0]) * k, null0[1] + (l - null0[1]) * k];
  ziel.x = klemme((q - null0[0]) / 24); ziel.y = klemme((l - null0[1]) / 24); los();
};
const zeig = (e: PointerEvent) => { if (sensor || e.pointerType !== 'mouse') return; ziel.x = (e.clientX / innerWidth - .5) * .9; ziel.y = (e.clientY / innerHeight - .5) * .7; los(); };
const lauf = (now: number) => {
  raf = 0; const dt = Math.min(.04, (now - vor) / 1000 || .016); vor = now;
  for (const a of ['x', 'y'] as const) { tempo[a] += ((ziel[a] - kipp[a]) * 46 - tempo[a] * 10) * dt; kipp[a] += tempo[a] * dt; }
  for (const f of nutzer) f(kipp.x, kipp.y, dt);
  if (nutzer.size && (Math.abs(ziel.x - kipp.x) + Math.abs(ziel.y - kipp.y) + Math.abs(tempo.x) + Math.abs(tempo.y) > .002)) los();
};
const los = () => { if (!raf && nutzer.size && !document.hidden) { vor = performance.now(); raf = requestAnimationFrame(lauf); } };
function horch(ja: boolean) { if (ja === an) return; an = ja; const f = ja ? addEventListener : removeEventListener; if (!CLAUDE) f('deviceorientation', neig as EventListener); f('pointermove', zeig as EventListener, { passive: true }); if (!ja) { ziel.x = ziel.y = 0; null0 = null; sensor = false; } }
/** Meldet sich für Neigung an. Liefert die Abmeldung. */
export function beiKippen(f: (x: number, y: number, dt: number) => void): () => void { if (!kippAn() && !(maus() && !reduced())) return () => { /* nichts angemeldet */ }; nutzer.add(f); horch(true); f(kipp.x, kipp.y, 0); return () => { nutzer.delete(f); if (!nutzer.size) horch(false); }; }
/** Beim Start: Ist Kippen eingeschaltet und das iPhone will noch einmal gefragt werden, dann beim ersten Tipp. */
export function kippStart() { if (!mussFragen() || settings().kippen !== 'an' || reduced()) return; kippFragen().then(ok => { if (ok) return; const f = () => { removeEventListener('click', f); void kippFragen(); }; addEventListener('click', f); }); }
/** Fragt genau einmal um Erlaubnis. Nur aus einem Tipp heraus aufrufen. */
export async function kippFragen(): Promise<boolean> { if (!mussFragen()) return !!DOE(); try { return await DOE()!.requestPermission!() === 'granted'; } catch { return false; } }
