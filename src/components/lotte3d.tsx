import type { RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { GEFUEHL, STIMMUNG, mische, type Mimik, type Zusatz } from '../core/gefuehle';
import { lotteStuecke, ruhig, vorbauen, type Haltung, type Palette } from '../core/lotte-form';
import { blickZu, finger, schau } from '../lib/blick';
import { kipp } from '../lib/kippen';
import { aufwaermen, foto, wasserlicht, type Auftritt, type Lichter } from '../lib/wesen';
import { reduced } from '../state/settings';
import { Leinwand } from './leinwand';

/** Was Lotte gerade tut, wenn du sie berührst */
export interface Regie { /** Drehung mit dem Finger: Winkel und Tempo */ dreh: number; vdreh: number; zieht: boolean; /** letzte Berührung, damit sie sich danach wieder zu dir dreht */ frei: number; akt: '' | 'hop' | 'loop' | 'peek' | 'wig' | 'bow'; seit: number; zwinker: number }
export const regie = (): Regie => ({ dreh: 0, vdreh: 0, zieht: false, frei: 0, akt: '', seit: 0, zwinker: 0 });
let gebaut = false; const warten = new Set<() => void>();
/** Baut Lottes Formen in kleinen Häppchen, damit beim Start nichts stockt. Bis dahin zeigt die App die gezeichnete Lotte. */
function baue() { if (warten.size > 1) return; const l = [...vorbauen(), ...aufwaermen()]; const weiter = () => { const f = l.shift(); if (!f) { gebaut = true; warten.forEach(w => w()); warten.clear(); return; } f(); setTimeout(weiter, 0); }; setTimeout(weiter, 30); }
export function useGebaut(): boolean { const [da, set] = useState(gebaut); useEffect(() => { if (da) return; if (gebaut) { set(true); return; } const f = () => set(true); warten.add(f); baue(); return () => { warten.delete(f); }; }, []); return da; }

interface P { gefuehl: string; size: number; morph: string; pal: Palette; item: string; step: number; still?: boolean; r?: RefObject<Regie>; licht?: Lichter; nah?: number; dreh?: number; kurz?: number }
/** Lottes Körpergefühl: schaut dem Finger nach, blinzelt, atmet, und die Kiemen hängen jeder Bewegung nach. */
export function useLeib({ gefuehl, still, r, nah = 1, dreh = 0, kurz }: { gefuehl: string; still?: boolean; r?: RefObject<Regie>; nah?: number; dreh?: number; kurz?: number }) {
  const bis = useRef(kurz ? performance.now() + kurz * 1000 : Infinity), ruht = () => !!still || reduced(), ziel = (GEFUEHL[gefuehl] ?? GEFUEHL.froh).m, zusatz = (GEFUEHL[gefuehl] ?? GEFUEHL.froh).z, api = useRef<Auftritt | null>(null);
  const z = useRef({ m: ziel as Mimik, v0: Math.random() * 40, bx: 0, by: 0, kx: 0, ky: 0, vkx: 0, vky: 0, bl: 1.5 + Math.random() * 3, zug: [0, 0, 0] as [number, number, number], vz: [0, 0, 0] as [number, number, number], la: 0, lb: 0, seitGefuehl: 0, neben: 0, nx: 0, u: 1, nahe: nah, gef: gefuehl }).current;
  useEffect(() => (still ? undefined : schau()), [still]); useEffect(() => { if (z.gef !== gefuehl) { z.gef = gefuehl; z.seitGefuehl = performance.now() / 1000; if (kurz) bis.current = performance.now() + kurz * 1000; } if (ruht()) { z.m = ziel; api.current?.jetzt(); } }, [gefuehl]);
  const H = (t: number, dt: number, el: HTMLCanvasElement): Haltung => {
    if (ruht()) return { ...ruhig(ziel), dreh: dreh + (r?.current.dreh ?? 0), t: 1.2 };
    const T = t + z.v0, R = r?.current, now = t * 1000; z.m = mische(z.m, ziel, 1 - Math.exp(-dt * 8.5));
    // Blick: erst die Augen, dann langsamer der Kopf
    const [fx, fy, nahDran] = blickZu(el, now); if (T > z.neben) { z.neben = T + 2.5 + Math.random() * 5; z.nx = Math.random() < .35 ? (Math.random() - .5) * 1.1 : 0; }
    const da = now - finger.t < 2000, gx = da ? fx : T < z.neben - 2 && z.nx ? z.nx : 0, gy = da ? fy : 0; z.bx += (gx - z.bx) * Math.min(1, dt * 14); z.by += (gy - z.by) * Math.min(1, dt * 14);
    z.vkx += ((gx * .46 - z.kx) * 34 - z.vkx * 8.5) * dt; z.kx += z.vkx * dt; z.vky += ((-gy * .26 - z.ky) * 34 - z.vky * 8.5) * dt; z.ky += z.vky * dt;
    // Drehen mit dem Finger, danach mit Schwung zurück zu dir
    let roll = 0, hoch = 0, st = 0, nz = nah, bow = 0; if (R) {
      if (!R.zieht) { R.dreh += R.vdreh * dt; R.vdreh *= Math.exp(-dt * 1.9); if (now - R.frei > 900) { const voll = Math.round(R.dreh / (2 * Math.PI)) * 2 * Math.PI, d = voll - R.dreh; R.vdreh += (d * 14 - R.vdreh * 5) * dt; } }
      const a = t - R.seit; if (R.akt === 'hop') { const p = a / .52; if (a < 1.04) { const q = p % 1; hoch = Math.sin(q * Math.PI) * (p < 1 ? .62 : .34); st = Math.cos(q * 2 * Math.PI) * -.1; } } else if (R.akt === 'loop' && a < 1.1) { const q = a / 1.1, e = q * q * (3 - 2 * q); R.vdreh = 0; hoch = Math.sin(q * Math.PI) * .5; roll = -e * 2 * Math.PI; } else if (R.akt === 'peek' && a < 1.3) nz = nah * (1 - Math.sin(Math.min(1, a / 1.3) * Math.PI) * .42); else if (R.akt === 'bow' && a < 1.8) bow = Math.sin(Math.min(1, a / 1.8) * Math.PI) ** .7 * .62; else if (R.akt === 'wig' && a < 1.2) roll = Math.sin(a * 17) * .16 * (1 - a / 1.2);
    }
    z.nahe += (nz - z.nahe) * Math.min(1, dt * 12);
    // Lidschlag, manchmal doppelt
    if (T > z.bl + .3) z.bl = T + (Math.random() < .16 ? .12 : 2.2 + Math.random() * 3.6); const b = (T - z.bl) / .17, zu = b > 0 && b < 1 ? Math.sin(b * Math.PI) : 0, zw = R ? t - R.zwinker : 9, w = zw < .5 ? Math.min(1, Math.sin(zw / .5 * Math.PI) * 1.7) : 0;
    // Kiemen: Feder mit Masse, angestoßen von Kopf, Drehung, Neigung und Finger
    const vy = z.vkx + (R?.vdreh ?? 0) * .6, stoss = nahDran && da ? [finger.vx * 1.5, -finger.vy * 1.5] : [0, 0], F = [vy * .55 - kipp.x * .8 + stoss[0], z.vky * -.5 + hoch * 1.4 + kipp.y * .5 + stoss[1], Math.abs(vy) * .25];
    for (let i = 0; i < 3; i++) { z.vz[i] += ((Math.max(-1.6, Math.min(1.6, F[i])) - z.zug[i]) * 60 - z.vz[i] * 6.5) * dt; z.zug[i] += z.vz[i] * dt; }
    return { m: z.m, bx: z.bx, by: z.by, kx: z.kx, ky: z.ky, zl: Math.max(zu, 0), zr: Math.max(zu, w), dreh: dreh + (R?.dreh ?? 0) + kipp.x * .16, neig: kipp.y * .06 + bow, roll, hoch, stauch: st, zug: z.zug, schlag: Math.max(-.4, Math.min(.4, vy * .12)), t: T, strom: 1 };
  };
  return { H, z, api, ruht, zusatz, steht: () => ruht() || performance.now() > bis.current };
}
/** Ein fertiges Bild von Lotte, zum Beispiel für die Erfolgskarte. null, wenn das Gerät kein 3D kann */
export const lotteFoto = (gefuehl: string, morph: string, pal: Palette, item: string, step: number, px: number): HTMLCanvasElement | null => foto({ k: { yaw: 0, pitch: .08, dist: 11, ziel: [0, 0, 0], halb: 2.05 }, l: wasserlicht(1), s: lotteStuecke({ ...ruhig((GEFUEHL[gefuehl] ?? GEFUEHL.froh).m), dreh: -.22 }, pal, morph, item, step), t: 1.2 }, px, px);
/** Lotte als Körper im Raum */
export function LotteRaum({ gefuehl, size, morph, pal, item, step, still, r, licht, nah = 1, dreh = 0, kurz }: P) {
  const { H, z, api, ruht, zusatz, steht } = useLeib({ gefuehl, still, r, nah, dreh, kurz });
  const L = licht ?? wasserlicht(document.documentElement.dataset.mode === 'dark' ? .55 : 1);
  return <Leinwand cls="l3c" api={api} still={steht} scharf={size < 80 ? 3 : 2} frisch={`${gefuehl}|${morph}|${item}|${step}|${size}`} bild={(t, dt, el) => { const h = H(t, dt, el), k = ruht() ? nah : z.nahe; return { k: { yaw: 0, pitch: .08, dist: 11, ziel: [0, step ? (1 - k) * .3 : 0, 0], halb: 2.05 * 1.4 * k }, l: L, s: lotteStuecke(h, pal, morph, item, step), t: h.t }; }}
    danach={zusatz && size >= 60 && step ? (g, w, h, t) => zeichneZusatz(g, w, h, ruht() ? 1.35 : t - z.seitGefuehl, zusatz, pal.line, z, step) : undefined} />;
}

/* ── Kleine Zeichen neben Lotte. Flach gezeichnet, damit man sie sofort liest. ── */
const herz = (g: CanvasRenderingContext2D, r: number) => { g.beginPath(); g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.5, -r * .2, -r * .7, -r * 1.2, 0, -r * .45); g.bezierCurveTo(r * .7, -r * 1.2, r * 1.5, -r * .2, 0, r * .9); };
const stern4 = (g: CanvasRenderingContext2D, r: number) => { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + Math.PI / 4) * r * .28, Math.sin(a + Math.PI / 4) * r * .28); } g.closePath(); };
const tropfen = (g: CanvasRenderingContext2D, r: number) => { g.beginPath(); g.moveTo(0, -r * 1.5); g.bezierCurveTo(r * .5, -r * .6, r, -r * .1, r, r * .35); g.arc(0, r * .35, r, 0, Math.PI); g.bezierCurveTo(-r, -r * .1, -r * .5, -r * .6, 0, -r * 1.5); };
export function zeichneZusatz(g: CanvasRenderingContext2D, w: number, h: number, t: number, art: Zusatz, linie: string, kopf: { kx: number; ky: number }, step: number) {
  const e = h / 2 / (2.05 * 1.4), klein = [.6, .8, .86, .93, 1][step], um = (1 - klein) * 1.78, X = (x: number) => w / 2 + x * klein * e, Y = (y: number) => h / 2 - (y * klein - um) * e, u = e * klein, auf = Math.min(1, Math.max(0, t * 3));
  const mal = (x: number, y: number, a: number, s: number, f: () => void, dreh = 0) => { g.save(); g.globalAlpha = Math.max(0, Math.min(1, a)) * auf; g.translate(X(x), Y(y)); g.rotate(dreh); g.scale(s, s); f(); g.restore(); }, fuell = (c: string, rand = true) => { if (rand) { g.lineWidth = u * .07; g.lineJoin = 'round'; g.strokeStyle = '#ffffffe0'; g.stroke(); } g.fillStyle = c; g.fill(); };
  const schrift = (s: string, gr: number, c: string) => { g.font = `700 ${u * gr}px "Gabarito Variable",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = u * .09; g.lineJoin = 'round'; g.strokeStyle = '#ffffffe6'; g.strokeText(s, 0, 0); g.fillStyle = c; g.fillText(s, 0, 0); }, wipp = Math.sin(t * 3) * .04, seite = kopf.kx * .6;
  if (art === 'zzz') for (let i = 0; i < 3; i++) { const q = (t * .32 + i / 3) % 1; mal(1.05 + q * .6 + Math.sin(q * 6 + i) * .06, .75 + q * .95, Math.sin(q * Math.PI) * 1.4, 1, () => schrift('z', .26 + q * .22, linie), .1); }
  else if (art === 'traene') for (const s of [-1, 1]) { const q = (t * .45 + (s > 0 ? .5 : 0)) % 1; mal(s * .72 + seite, -.02 - q * q * .5, q < .85 ? 1.2 : (1 - q) * 6, .55 + Math.min(1, q * 4) * .45, () => { tropfen(g, u * .075); fuell('#7fd4f0'); }); }
  else if (art === 'schweiss') { const q = (t * .5) % 1; mal(1.02 + seite, .82 - q * q * .4, q < .8 ? 1 : (1 - q) * 5, .5 + Math.min(1, q * 4) * .5, () => { tropfen(g, u * .1); fuell('#8adcf5'); }, -.25); }
  else if (art === 'herzen') for (let i = 0; i < 4; i++) { const q = (t * .36 + i / 4) % 1; mal((i % 2 ? 1 : -1) * (1 + (i % 3) * .18) + Math.sin(t * 2 + i) * .08, .35 + q * 1.35, Math.sin(q * Math.PI) * 1.5, .5 + q * .6, () => { herz(g, u * .15); fuell('#d93862'); }, Math.sin(t * 2 + i) * .2); }
  else if (art === 'sterne' || art === 'glanz') for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1, p = [[-1.12, .82], [1.2, .55], [.95, 1.15]][i]; mal(p[0], p[1], 1, Math.sin(q * Math.PI), () => { stern4(g, u * .2); fuell('#ffd04d'); }, q * .8); }
  else if (art === 'frage' || art === 'ausruf') { const p = Math.min(1, t * 4), f = p < 1 ? p * (2.2 - 1.2 * p) : 1; mal(1.12, 1.18 + wipp, 1, f, () => schrift(art === 'frage' ? '?' : '!', .56, '#c2274f'), .16); }
  else if (art === 'birne') { const p = Math.min(1, t * 4), f = p < 1 ? p * (2.4 - 1.4 * p) : 1; mal(.1, 1.52 + wipp, 1, f, () => { const r = u * .2, gl = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.6); gl.addColorStop(0, '#ffe680b0'); gl.addColorStop(1, '#ffe68000'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, r * 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(0, 0, r, Math.PI * .72, Math.PI * .28); g.lineTo(r * .42, r * 1.3); g.lineTo(-r * .42, r * 1.3); g.closePath(); fuell('#ffd84d'); g.fillStyle = linie; g.fillRect(-r * .4, r * 1.2, r * .8, r * .42); }); }
  else if (art === 'spirale') for (const s of [-1, 1]) mal(s * .63 + seite, .1 - kopf.ky * .5, 1, 1, () => { g.beginPath(); for (let i = 0; i < 46; i++) { const a = i * .34, r = u * .0052 * i; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.strokeStyle = '#ffffff'; g.lineWidth = u * .045; g.lineCap = 'round'; g.stroke(); }, t * 5 * s);
  else if (art === 'noten') for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1; mal((i % 2 ? 1.1 : -1.1) + Math.sin(q * 7) * .1, .5 + q, Math.sin(q * Math.PI) * 1.4, 1, () => { g.beginPath(); g.ellipse(0, 0, u * .09, u * .068, -.4, 0, 7); g.rect(u * .055, -u * .32, u * .035, u * .32); g.rect(u * .055, -u * .32, u * .14, u * .05); fuell(linie); }, Math.sin(t * 3 + i) * .2); }
  else if (art === 'schnee') for (let i = 0; i < 9; i++) { const q = (t * .22 + i * .37) % 1; mal(-1.7 + (i * .77) % 3.4 + Math.sin(t + i) * .1, 1.6 - q * 3, Math.sin(q * Math.PI) * 1.4, .6 + (i % 3) * .25, () => { g.strokeStyle = '#ffffff'; g.lineWidth = u * .035; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.moveTo(Math.cos(a) * u * .09, Math.sin(a) * u * .09); g.lineTo(-Math.cos(a) * u * .09, -Math.sin(a) * u * .09); } g.stroke(); }, t + i); }
  else if (art === 'blasen') for (let i = 0; i < 4; i++) { const q = (t * .4 + i / 4) % 1; mal(.35 + i * .18 + Math.sin(t * 2 + i) * .06, -.1 + q * 1.7, Math.sin(q * Math.PI) * 1.2, .5 + q * .7, () => { g.beginPath(); g.arc(0, 0, u * .1, 0, 7); g.fillStyle = '#ffffff38'; g.fill(); g.strokeStyle = '#ffffffd0'; g.lineWidth = u * .025; g.stroke(); }); }
  else if (art === 'magen') for (const s of [-1, 1]) mal(s * 1.02, -1.05, .5 + .5 * Math.sin(t * 9), 1, () => { g.strokeStyle = linie; g.lineWidth = u * .045; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 2; k++) { g.moveTo(s * k * u * .14, -u * .13); g.quadraticCurveTo(s * (k * u * .14 + u * .1), 0, s * k * u * .14, u * .13); } g.stroke(); });
}
export const gefuehlVon = (m: string): string => STIMMUNG[m as keyof typeof STIMMUNG] ?? (GEFUEHL[m] ? m : 'froh');
