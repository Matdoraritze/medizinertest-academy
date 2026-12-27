import type { RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { LAUNE, bossStuecke, mischB, type BM, type Laune, type Wer } from '../core/boss-form';
import { blickZu, finger, schau } from '../lib/blick';
import { kipp } from '../lib/kippen';
import type { V3 } from '../lib/mesh';
import { aufwaermen, foto, imBild, lage, mal, wasserlicht, type Auftritt, type Bild, type Kamera, type Lichter, type M4, type Stueck } from '../lib/wesen';
import { reduced } from '../state/settings';
import { Leinwand } from './leinwand';

const eben = lage();
export type Akt = 'in' | 'hit' | 'last' | 'atk' | 'rage' | 'won' | 'lost' | 'loom';
/** Die Fläche ist größer als der Boss, damit Arme und Kamerafahrten nicht abgeschnitten werden */
const BREIT = 1.56, HOCH = 1.62, ZART: Laune[] = ['idle', 'attack', 'beaten', 'calm'];
const ruhig = (area: Wer, m: BM, t: number, p: Partial<Pr> = {}) => ({ m, t, T: 1.2, wut: p.rage ? 1 : 0, arme: (p.arms ?? [true, true, true, true]).map(Number), flecken: Array.from({ length: 10 }, (_, i): number => (p.patches?.[i] || m === LAUNE.calm ? 1 : 0)), bx: area === 'natwi' ? -.2 : 0, by: 0, alb: p.alb === 'gestalt', lit: p.lit ?? .4 });

/* ── Bauen: jeder Boss einmal, einer nach dem anderen ── */
const da = new Set<Wer>(), warten = new Map<Wer, Set<() => void>>(), reihe: (() => void)[] = []; let baut = false, warm = false;
const weiter = () => { const f = reihe.shift(); if (!f) { baut = false; return; } f(); setTimeout(weiter, 0); };
function baue(a: Wer) { if (!warm) { warm = true; reihe.push(...aufwaermen()); } reihe.push(...ZART.map(l => () => { bossStuecke(a, ruhig(a, LAUNE[l], .4)); }), () => { da.add(a); warten.get(a)?.forEach(f => f()); warten.delete(a); }); if (!baut) { baut = true; setTimeout(weiter, 20); } }
/** Ist dieser Boss schon gebaut? */
export const bossDa = (a: Wer) => da.has(a);
export function useBoss(a: Wer, aus = false): boolean { const [ok, set] = useState(da.has(a)); useEffect(() => { if (aus) return; if (da.has(a)) { set(true); return; } set(false); const neu = !warten.has(a), s = warten.get(a) ?? new Set(); const f = () => set(true); s.add(f); warten.set(a, s); if (neu) baue(a); return () => { s.delete(f); }; }, [a]); return ok; }

/** Kleine friedliche Ausgabe an einem Platz im Raum, zum Beispiel zu Besuch in der Höhle */
export const kleinerBoss = (area: Wer, t: number, bx: number, by: number, basis: M4): Stueck[] => bossStuecke(area, { ...ruhig(area, LAUNE.calm, 1), T: t, bx, by, lit: 1 }).s.filter(x => x.art !== 'schatten').map(x => ({ ...x, m: mal(basis, x.m) }));

const LICHT = (dunkel: boolean, zorn: number): Lichter => { const l = wasserlicht(dunkel ? .62 : 1, .3); return { ...l, rand: [l.rand[0] + zorn * .6, l.rand[1] * (1 - zorn * .4), l.rand[2] * (1 - zorn * .6)], lampen: zorn > .02 ? [{ p: [0, -1.7, 1.4], f: [1.5 * zorn, .3 * zorn, .1 * zorn], r: 3.4 }] : undefined }; };
/** Fertiges Einzelbild, zum Beispiel für die Plakate */
export function bossFoto(area: Wer, laune: Laune, w: number, h: number, k: Partial<Kamera> = {}, l?: Lichter, p: Partial<Pr> = {}): HTMLCanvasElement | null { const r = bossStuecke(area, ruhig(area, LAUNE[laune], p.t ?? .4, p)); return foto({ k: { yaw: .3, pitch: .06, dist: 8, ziel: [0, 0, 0], halb: 1.6, ...k }, l: { ...(l ?? LICHT(false, 0)), lampen: [...(r.lampen ?? []), ...(l?.lampen ?? [])] }, s: r.s, t: 1.2 }, w, h); }

export interface Pr { area: Wer; mood: Laune; t: number; size: number; still?: boolean; name?: string; arms?: boolean[]; patches?: boolean[]; rage?: boolean; alb?: 'gestalt' | 'schatten'; akt?: Akt; /** Licht auf Blackout */ lit?: number; /** mit dem Finger drehen */ dreh?: boolean; /** Sekunden, bis der Auftritt beginnt */ verz?: number; cls?: string }
const aus = (q: number) => 1 - (1 - Math.max(0, Math.min(1, q))) ** 3, sanft = (q: number) => { const v = Math.max(0, Math.min(1, q)); return v * v * (3 - 2 * v); }, buckel = (q: number) => (q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0);
/** Ein Boss im Raum. akt bestimmt die Kamerafahrt, mood das Gesicht. */
export function BossRaum(p: Pr) {
  const { area, mood, size, akt } = p, f = useRef(p); f.current = p; const klein = size < 130, ruht = () => !!f.current.still || klein || reduced(), api = useRef<Auftritt | null>(null);
  const z = useRef({ m: LAUNE[mood], v0: Math.random() * 30, T: Math.random() * 30, t: p.t, bx: 0, by: 0, neben: 0, nx: 0, ny: 0, wut: p.rage ? 1 : 0, seit: performance.now() / 1000, arme: [1, 1, 1, 1], flecken: Array(10).fill(0) as number[], augen: [] as { p: V3; n: V3 }[], K: null as Kamera | null, dreh: 0, vd: 0, zieht: false, lx: 0, lt: 0 }).current;
  useEffect(() => schau(), []); useEffect(() => { z.seit = performance.now() / 1000; api.current?.wach(5200 + (f.current.verz ?? 0) * 1000); }, [akt]); useEffect(() => { api.current?.wach(1600); if (ruht()) api.current?.jetzt(); });
  const bild = (t: number, dt: number, el: HTMLCanvasElement): Bild => {
    const q = f.current, fest = ruht(), a = t - z.seit - (q.verz ?? 0), A = fest ? undefined : q.akt, still = ruhig(q.area, LAUNE[q.mood], q.t, q), dunkel = !!el.closest('.arena') || document.documentElement.dataset.mode === 'dark';
    let zeit = 1, yaw = Math.sin((t + z.v0) * .42) * .2, pitch = .06 + Math.sin((t + z.v0) * .31) * .03, halb = 1, zy = 0, zx = 0, nahKopf = 0, an = 1, blitz = 0, ort = eben, roll = 0, B = still, wach = 1;
    if (fest) { yaw = q.area === 'konz' || q.area === 'arith' ? .1 : .12; pitch = .06; }
    if (A === 'in') { // Erst nur Augen im Schwarzen, dann der Schrei, dann fährt die Kamera um ihn herum
      const k = aus((a - 1.1) / 2.1); an = a < 1.08 ? 0 : sanft((a - 1.08) / .4); wach = sanft((a - .32) / .3); yaw = .95 * (1 - k) - .28 * buckel((a - 1.6) / 2.6) + yaw * sanft((a - 3) / 1.5); halb = a < 1.08 ? .62 - a * .06 : .62 + .38 * aus((a - 1.08) / 1.5); nahKopf = 1 - aus((a - 1.1) / 1.6); pitch = -.16 * (1 - k) + pitch * k; blitz = buckel((a - 1.08) / .5) * .7; roll = -.1 * (1 - k); }
    else if (A === 'hit') { const s = a - .42; if (s > 0) { yaw += Math.exp(-s * 2.6) * .55 * sanft(s / .08); halb = 1 - .1 * Math.exp(-s * 4); roll = Math.sin(s * 30) * .05 * Math.exp(-s * 7); blitz = Math.exp(-s * 9) * .9; } }
    else if (A === 'last') { const s = a - .88; if (s < 0) { nahKopf = sanft(a / .8) * .5; halb = 1 - .16 * sanft(a / .85); yaw *= 1 - sanft(a / .5); } else { const k = sanft(s / 2.1); zeit = .28 + .5 * k; yaw = 1.5 * k; nahKopf = .5 * (1 - k); halb = .84 + .2 * k; pitch = -.12 * buckel(s / 2.1); blitz = Math.exp(-s * 4) * 1.3; ort = lage([s * .1, buckel(s / 1.7) * .34, -aus(s / 1.2) * .7], [0, 0, -buckel(s / 1.9) * .4]); } }
    else if (A === 'atk') { const k = buckel((a - .05) / 1.5); yaw = yaw * (1 - k) + .12 * k; halb = 1 - .2 * k; nahKopf = .35 * k; pitch = -.1 * k; roll = Math.sin(a * 34) * .03 * buckel((a - .4) / .6); ort = lage([0, 0, .7 * buckel((a - .25) / .8)]); }
    else if (A === 'rage') { const k = sanft((a - .1) / 1.9); yaw = -.7 + 1.0 * k; pitch = -.2 + .24 * k; halb = .74 + .26 * k; nahKopf = .7 * (1 - k); roll = Math.sin(a * 40) * .02 * Math.exp(-a * 1.3); blitz = buckel((a - .4) / .7) * .5; }
    else if (A === 'won') { const p2 = a / 1.5; if (q.area === 'quanti') { const u = Math.min(1, a / 2.3), w = 1 - u; ort = mal(lage([Math.sin(a * 5.2) * 1.05 * w, Math.sin(a * 7.7) * .75 * w + .3 * w - .28 * u, Math.cos(a * 4.1) * .5 * w]), lage([0, 0, 0], [a * 4 * w, 0, a * 11 * w * w])); } else ort = lage([0, p2 < .3 ? Math.sin(p2 / .3 * Math.PI / 2) * .5 : p2 < .66 ? .5 - .72 * ((p2 - .3) / .36) ** 2 : -.22 + .1 * buckel((p2 - .66) / .34) - .02, 0], [0, 0, .12 * sanft(p2)]); yaw = yaw * .8 + .1; halb = 1.06; }
    else if (A === 'lost' || A === 'loom') { const k = sanft(a / 1.4); halb = 1 - .16 * k; pitch = -.14 * k; nahKopf = .3 * k; }
    if (!fest) {
      z.T += dt * zeit; const k = 1 - Math.exp(-dt * zeit * (q.mood === 'attack' || q.mood === 'hit' ? 15 : 7)); z.m = mischB(z.m, LAUNE[q.mood], k); z.t += (q.t - z.t) * Math.min(1, dt * 5); z.wut += ((q.rage ? 1 : 0) - z.wut) * Math.min(1, dt * 3);
      const [fx, fy] = blickZu(el, t * 1000), frei = t * 1000 - finger.t < 2200; if (t > z.neben) { z.neben = t + 1.4 + Math.random() * 3; z.nx = Math.random() < .4 ? (Math.random() - .5) * 1.4 : 0; z.ny = (Math.random() - .6) * .5; } const bx = frei ? fx : z.nx, by = frei ? fy : z.ny; z.bx += (bx - z.bx) * Math.min(1, dt * 9); z.by += (by - z.by) * Math.min(1, dt * 9);
      for (let i = 0; i < 4; i++) z.arme[i] += ((q.arms?.[i] === false ? 0 : 1) - z.arme[i]) * Math.min(1, dt * 2.6); for (let i = 0; i < 10; i++) z.flecken[i] += (still.flecken[i] - z.flecken[i]) * Math.min(1, dt * 4);
      if (!z.zieht) { z.dreh += z.vd * dt; z.vd *= Math.exp(-dt * 1.6); if (t * 1000 - z.lt > 1200) { const d = Math.round(z.dreh / (2 * Math.PI)) * 2 * Math.PI - z.dreh; z.vd += (d * 9 - z.vd * 4) * dt; } }
      yaw += z.dreh + kipp.x * .3; pitch += kipp.y * .12; const m = { ...z.m }; if (A === 'in' && wach < 1) { m.t = -.05 + (m.t + .05) * wach; m.u = -.05 + (m.u + .05) * wach; } B = { m, t: z.t, T: z.T, wut: Math.max(z.wut, A === 'in' && a < 1.3 ? 1 : 0), arme: z.arme, flecken: z.flecken, bx: z.bx, by: z.by, alb: q.alb === 'gestalt', lit: q.lit ?? .4 };
    }
    const r = bossStuecke(q.area, B), L = LICHT(dunkel, Math.max(B.wut * .55 * an, B.alb ? .3 : 0)), heb = (c: V3): V3 => c.map(v => v * an * (1 + blitz)) as V3;
    if (r.lampen) L.lampen = [...r.lampen, ...(L.lampen ?? [])]; else if (an < 1) L.lampen = undefined;
    if (an < 1 || blitz) { L.f = heb(L.f); L.oben = heb(L.oben); L.unten = heb(L.unten); L.rand = heb(L.rand); }
    if (ort !== eben) for (const s of r.s) if (s.art !== 'schatten') s.m = mal(ort, s.m);
    z.augen = ort === eben ? r.augen : r.augen.map(o => ({ p: [0, 1, 2].map(i => ort[i] * o.p[0] + ort[4 + i] * o.p[1] + ort[8 + i] * o.p[2] + ort[12 + i]) as V3, n: [0, 1, 2].map(i => ort[i] * o.n[0] + ort[4 + i] * o.n[1] + ort[8 + i] * o.n[2]) as V3 })); if (el.closest('.bossbox')) halb *= .9; const k: Kamera = { yaw, pitch, roll, dist: 8, ziel: [r.kopf[0] * nahKopf + zx, r.kopf[1] * nahKopf + zy, r.kopf[2] * nahKopf * .5], halb: 1.5 * HOCH * halb }; z.K = k; return { k, l: L, s: r.s, t: z.T };
  };
  const danach = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => { if (z.m.schlaff < .55 && !(ruht() && f.current.mood === 'beaten')) return; if (!z.K) return; const e = h / 2 / z.K.halb; for (const [i, o] of z.augen.entries()) { const zu = o.n[0] * Math.sin(z.K.yaw) * Math.cos(z.K.pitch) + o.n[1] * Math.sin(z.K.pitch) + o.n[2] * Math.cos(z.K.yaw) * Math.cos(z.K.pitch); if (zu < .25) continue; const [x, y] = imBild(z.K, w / h, o.p); g.save(); g.translate(x * w, y * h); g.rotate((ruht() ? .6 : t * 3) * (i ? -1 : 1)); g.beginPath(); for (let k = 0; k < 44; k++) { const c = k * .36, r = e * .0036 * k; g.lineTo(Math.cos(c) * r, Math.sin(c) * r); } g.strokeStyle = '#2b1a33'; g.lineWidth = e * .042; g.lineCap = 'round'; g.stroke(); g.restore(); } };
  const zug = p.dreh ? { onPointerDown: (e: PointerEvent) => { z.zieht = true; z.lx = e.clientX; z.lt = performance.now(); z.vd = 0; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ } }, onPointerMove: (e: PointerEvent) => { if (!z.zieht) return; const b = (e.currentTarget as HTMLElement).clientWidth || 200, d = (e.clientX - z.lx) / b * 3.2, n = performance.now(); z.vd = d / Math.max(8, n - z.lt) * 1000; z.dreh += d; z.lx = e.clientX; z.lt = n; api.current?.wach(1200); }, onPointerUp: () => { z.zieht = false; z.lt = performance.now(); }, onPointerCancel: () => { z.zieht = false; } } : {};
  const stumm = p.alb === 'schatten'; return <span class={`boss-art b3 b-${area} bm-${mood} ${p.dreh ? 'griff' : ''} ${p.rage ? 'rg' : ''} ${p.cls ?? ''}`} style={{ '--bw': `${size}px` } as Record<string, string>} role={stumm ? undefined : 'img'} aria-hidden={stumm ? true : undefined} aria-label={stumm ? undefined : p.name ?? 'Boss'} {...zug}><Leinwand cls="b3c" api={api as RefObject<Auftritt | null>} still={ruht} scharf={klein ? 2.5 : 1.75} frisch={`${area}${mood}${size}${p.rage}${p.alb}`} bild={bild} danach={danach} /></span>;
}
export const FLAECHE = { breit: BREIT, hoch: HOCH };
