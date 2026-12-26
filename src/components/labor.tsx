import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { gas, ggw, ggwSchritt, osm, PLATZT, STOFF, tempo, type GasS, type GgwS, type LaborId, type OsmS } from '../core/labor';
import { clamp, mix } from '../lib/ease';
import { Rng } from '../lib/rng';
import { reduced } from '../state/settings';
import { Icon } from './icons';

/** Ein Versuch rechnet mit step und malt mit draw. ruhe() springt sofort in den Endzustand (für „Weniger Bewegung“). */
interface Sim<S> { set(s: S): void; step(dt: number): void; draw(c: CanvasRenderingContext2D, w: number, h: number, f: Farben): void; ruhe(): void; live(): Record<string, number>; /** alle Teilchen, für die Tests */ teilchen(): P[] }
type Farben = Record<'card' | 'ink' | 'ink2' | 'line' | 'soft' | 'c1' | 'c2' | 'c3' | 'c7' | 'c8' | 'gold' | 'brand', string>;
const farben = (el: Element): Farben => { const s = getComputedStyle(el); return Object.fromEntries(['card', 'ink', 'ink2', 'line', 'soft', 'c1', 'c2', 'c3', 'c7', 'c8', 'gold', 'brand'].map(k => [k, s.getPropertyValue(`--${k}`).trim()])) as Farben; };
/** Mischt zwei Farben. Zeichenflächen verstehen color-mix() nicht überall, deshalb hier von Hand. */
const teile = (h: string) => { const x = h.length === 4 ? [...h.slice(1)].map(c => c + c).join('') : h.slice(1, 7); return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)); };
const mi = (a: string, t: number, b: string) => { const A = teile(a), B = teile(b); return `#${A.map((v, i) => Math.round(mix(B[i], v, clamp(t))).toString(16).padStart(2, '0')).join('')}`; };
interface P { x: number; y: number; vx: number; vy: number; k: number }
const kreis = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
/** Geschwindigkeit nach Maxwell in zwei Richtungen: Einheit 1 entspricht 300 K */
const wurf = (rng: Rng) => { const u = () => { let s = 0; for (let i = 0; i < 6; i++) s += rng.next(); return (s - 3) * 1.42; }; return { vx: u(), vy: u() }; };
const stoss = (l: P[], r: number) => { for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dy = b.y - a.y, d = dx * dx + dy * dy, m = 4 * r * r; if (d >= m || d < 1e-6) continue; const q = Math.sqrt(d), nx = dx / q, ny = dy / q, v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, o = (2 * r - q) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (v <= 0) continue; a.vx -= v * nx; a.vy -= v * ny; b.vx += v * nx; b.vy += v * ny; } };

/* 1. Gas: Boden und Wände fest, Kolben oben. Raum 100 breit, 0 bis 100 hoch, 60 Liter füllen alles. */
const VMAX = 60, JE = 34;
function gasSim(s0: GasS): Sim<GasS> {
  const rng = new Rng(11), l: P[] = [], hits: { x: number; y: number; a: number; t: number }[] = []; let s = gas(s0), v = s.V, p = s.p, T = s.T; const R = 1.9, hoch = () => 100 * v / VMAX;
  const zahl = () => { const n = Math.round(s.n * JE); while (l.length < n) l.push({ x: rng.next() * 92 + 4, y: rng.next() * (hoch() - 6) + 3, ...wurf(rng), k: 0 }); l.length = n; }; zahl();
  return {
    set(n) { s = gas(n); zahl(); }, live: () => ({ p, V: v, T }), teilchen: () => l,
    step(dt) {
      const e = 1 - Math.exp(-dt * 4); v += (s.V - v) * e; p += (s.p - p) * e; T += (s.T - T) * e; const f = 34 * tempo(T) * dt, H = hoch(); let m = 0; for (const q of l) m += q.vx * q.vx + q.vy * q.vy; const norm = Math.sqrt(2 / (m / l.length || 1)); // Energie je Teilchen passt immer zur Temperatur
      for (const q of l) { q.vx *= mix(1, norm, .1); q.vy *= mix(1, norm, .1); q.x += q.vx * f; q.y += q.vy * f; if (q.x < R) { q.x = R; q.vx = Math.abs(q.vx); hits.push({ x: 0, y: q.y, a: 0, t: 0 }); } if (q.x > 100 - R) { q.x = 100 - R; q.vx = -Math.abs(q.vx); hits.push({ x: 100, y: q.y, a: 0, t: 0 }); } if (q.y < R) { q.y = R; q.vy = Math.abs(q.vy); hits.push({ x: q.x, y: 0, a: 1, t: 0 }); } if (q.y > H - R) { q.y = Math.max(R, H - R); q.vy = -Math.abs(q.vy); hits.push({ x: q.x, y: H, a: 1, t: 0 }); } }
      stoss(l, R); for (const h of hits) h.t += dt; while (hits.length && hits[0].t > .28) hits.shift();
    },
    ruhe() { v = s.V; p = s.p; T = s.T; const H = hoch(); for (const q of l) q.y = R + (q.y * 7.3 + q.x * 3.1) % Math.max(1, H - 2 * R); for (let i = 0; i < 6; i++) stoss(l, R); for (const q of l) { q.y = clamp(q.y, R, H - R); q.x = clamp(q.x, R, 100 - R); } hits.length = 0; },
    draw(c, w, h, f) {
      const B = Math.min(w * .6, 230), x0 = (w - B) / 2, k = B / 100, y1 = h - 26, H = (h - 70) / 100, X = (x: number) => x0 + x * k, Y = (y: number) => y1 - y * H, top = Y(hoch()), warm = clamp((T - 200) / 250);
      c.fillStyle = mi(f.c2, warm * .26, mi(f.c1, (1 - warm) * .18, f.card)); c.fillRect(x0, top, B, y1 - top);
      // Heizung unter dem Boden
      c.fillStyle = mi(f.c2, warm, f.c1); c.beginPath(); c.roundRect(x0 + B * .12, y1 + 9, B * .76, 9, 4.5); c.fill();
      for (const q of hits) { c.globalAlpha = 1 - q.t / .28; c.strokeStyle = f.brand; c.lineWidth = 3; c.beginPath(); const x = X(q.x), y = Y(q.y); if (q.a) { c.moveTo(x - 7, y); c.lineTo(x + 7, y); } else { c.moveTo(x, y - 7); c.lineTo(x, y + 7); } c.stroke(); } c.globalAlpha = 1;
      const r = R * k; for (const q of l) { const u = clamp(Math.hypot(q.vx, q.vy) * tempo(T) / 2.6); c.strokeStyle = c.fillStyle = mi(f.c2, u, f.c1); const x = X(q.x), y = Y(q.y), t = tempo(T) * 5.5; c.globalAlpha = .3; c.lineWidth = r * 1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(clamp(x - q.vx * t, x0 + r, x0 + B - r), clamp(y + q.vy * t, top + r, y1 - r)); c.stroke(); c.globalAlpha = 1; kreis(c, x, y, r); c.fill(); }
      c.strokeStyle = f.ink; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0 - 2, 22); c.lineTo(x0 - 2, y1 + 2); c.lineTo(x0 + B + 2, y1 + 2); c.lineTo(x0 + B + 2, 22); c.stroke();
      c.fillStyle = f.ink; c.fillRect(x0 + 1, top - 11, B - 2, 11); c.fillRect(w / 2 - 4, Math.min(top - 14, 8), 8, Math.max(8, top - 16)); // Kolben mit Stange
      if (s.fest === 'V') { c.fillStyle = f.gold; for (const x of [x0 - 9, x0 + B - 5]) { c.beginPath(); c.roundRect(x, top - 17, 14, 22, 4); c.fill(); } } // Riegel
      else { const n = Math.max(1, Math.round(p / 25)), bh = Math.min(9, (top - 16) / n); for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? f.c7 : mi(f.c7, .76, f.ink); c.beginPath(); c.roundRect(w / 2 - B * .24, top - 12 - (i + 1) * bh, B * .48, bh - 1, 2); c.fill(); } }
    },
  };
}

/* 2. Osmose: Zelle in der Mitte, Lösung ringsum. Koordinaten in Pixeln eines 350 × 280 großen Bildes. */
const OW = 350, OH = 280, R0 = 78;
function osmSim(s0: OsmS): Sim<OsmS> {
  const rng = new Rng(5), innen: P[] = [], aussen: P[] = [], wasser: P[] = []; let s = s0, z = osm(s), v = Math.min(PLATZT, z.v), t = 0, tot = 0, dv = 0; const frei = (k: number, drin = false): P => { for (;;) { const x = rng.next() * OW, y = rng.next() * OH, d = Math.hypot(x - OW / 2, y - OH / 2); if (drin ? d < R0 * .82 : d > R0 * 1.35) return { x, y, ...wurf(rng), k }; } };
  const rad = () => R0 * Math.sqrt(v), dichte = 26 / (Math.PI * R0 * R0), platz = OW * OH - Math.PI * R0 * R0;
  const fuelle = () => { const n = Math.round(z.osmol / 300 * dichte * platz * .8), art = STOFF[s.stoff].teile; while (aussen.length > n) aussen.splice(rng.int(0, aussen.length - 1), 1); while (aussen.length < n) aussen.push(frei(aussen.length % art)); aussen.forEach((q, i) => { q.k = i % art; }); };
  for (let i = 0; i < 26; i++) innen.push(frei(0, true)); for (let i = 0; i < 95; i++) wasser.push({ x: rng.next() * OW, y: rng.next() * OH, ...wurf(rng), k: 0 }); fuelle();
  const lauf = (q: P, dt: number, f: number, wand: 0 | 1 | -1, r: number) => { // wand 1: bleibt draußen, -1: bleibt drinnen, 0: geht hindurch
    q.vx += (rng.next() - .5) * dt * 9; q.vy += (rng.next() - .5) * dt * 9; const m = Math.hypot(q.vx, q.vy); if (m > 1.8) { q.vx *= .9; q.vy *= .9; } q.x += q.vx * f * dt; q.y += q.vy * f * dt; if (q.x < 4) { q.x = 4; q.vx = Math.abs(q.vx); } if (q.x > OW - 4) { q.x = OW - 4; q.vx = -Math.abs(q.vx); } if (q.y < 4) { q.y = 4; q.vy = Math.abs(q.vy); } if (q.y > OH - 4) { q.y = OH - 4; q.vy = -Math.abs(q.vy); }
    if (!wand || tot) return; const dx = q.x - OW / 2, dy = q.y - OH / 2, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, g = r + wand * 8; if (wand * (d - g) < 0) { q.x = OW / 2 + nx * g; q.y = OH / 2 + ny * g; const a = q.vx * nx + q.vy * ny; if (a * wand < 0) { q.vx -= 2 * a * nx; q.vy -= 2 * a * ny; } } };
  return {
    set(n) { const alt = s; s = n; z = osm(s); if (tot) { tot = 0; v = 1; innen.length = 0; for (let i = 0; i < 26; i++) innen.push(frei(0, true)); } if (alt.stoff !== n.stoff) aussen.length = 0; fuelle(); },
    live: () => ({ v: tot ? -1 : v, dv }), teilchen: () => [...innen, ...aussen],
    step(dt) {
      t += dt; const alt = v; if (tot) tot += dt; else { v += (Math.min(z.v, 2.2) - v) * (1 - Math.exp(-dt * 1.1)); if (v > PLATZT) { tot = .001; v = PLATZT; } } dv = tot ? 0 : (v - alt) / Math.max(dt, .001); const r = rad();
      for (const q of innen) lauf(q, dt, 30, -1, r); for (const q of aussen) lauf(q, dt, 34, STOFF[s.stoff].rein ? 0 : 1, r); for (const q of wasser) { lauf(q, dt, 46, 0, r); if (!tot && Math.abs(dv) > .01) { const dx = OW / 2 - q.x, dy = OH / 2 - q.y, d = Math.hypot(dx, dy) || 1; if (d < r * 1.7) { const k = Math.sign(dv) * Math.min(1, Math.abs(dv) * 3) * 40 * dt; q.x += dx / d * k; q.y += dy / d * k; } } }
    },
    ruhe() { dv = 0; if (z.platzt) { v = PLATZT; tot = 2; } else v = z.v; const r = rad(); for (const q of innen) { const d = Math.hypot(q.x - OW / 2, q.y - OH / 2), k = Math.min(1, (r - 10) / d) * (tot ? 1.5 : 1); q.x = OW / 2 + (q.x - OW / 2) * k; q.y = OH / 2 + (q.y - OH / 2) * k; } if (!STOFF[s.stoff].rein) for (const q of aussen) { const d = Math.hypot(q.x - OW / 2, q.y - OH / 2) || 1, k = Math.max(1, (r + 9) / d); q.x = OW / 2 + (q.x - OW / 2) * k; q.y = OH / 2 + (q.y - OH / 2) * k; } },
    draw(c, w, h, f) {
      const k = Math.min(w / OW, h / OH); c.save(); c.translate((w - OW * k) / 2, (h - OH * k) / 2); c.scale(k, k); const r = rad(), zack = clamp((.88 - v) / .2), blass = tot ? clamp(1 - tot / 1.6) : 1;
      c.fillStyle = mi(f.c1, .55, f.card); for (const q of wasser) { kreis(c, q.x, q.y, 1.9); c.fill(); }
      const rand = () => { c.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * 2 * Math.PI, q = r * (1 + .012 * Math.sin(5 * a + t * 1.3) + zack * .075 * Math.cos(13 * a)); c[i ? 'lineTo' : 'moveTo'](OW / 2 + Math.cos(a) * q, OH / 2 + Math.sin(a) * q); } };
      c.globalAlpha = .28 * blass + .02; c.fillStyle = f.c8; rand(); c.fill(); if (tot) { c.globalAlpha = .1; kreis(c, OW / 2, OH / 2, r + Math.min(60, tot * 40)); c.fill(); } c.globalAlpha = 1;
      const punkt = (q: P, col: string, R: number, ring = false) => { kreis(c, q.x, q.y, R); c.fillStyle = col; c.fill(); if (ring) { c.strokeStyle = f.card; c.lineWidth = 1.2; c.stroke(); } };
      for (const q of innen) punkt(q, mi(f.c8, .78, f.ink), 3.6);
      const cs = s.stoff === 'salz' ? [f.c7, f.c3] : s.stoff === 'zucker' ? [f.gold] : [f.c3]; for (const q of aussen) if (s.stoff === 'harn') { c.fillStyle = cs[0]; c.fillRect(q.x - 3, q.y - 3, 6, 6); } else punkt(q, cs[q.k] ?? cs[0], s.stoff === 'zucker' ? 5 : 3.6);
      c.strokeStyle = f.c8; c.lineWidth = 4.5; c.lineCap = 'round'; if (tot) { c.globalAlpha = clamp(1.3 - tot / 3, .35); const o = Math.min(26, tot * 22); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI, dx = Math.cos(a) * o, dy = Math.sin(a) * o; c.beginPath(); c.arc(OW / 2 + dx, OH / 2 + dy, r, a - .24, a + .24); c.stroke(); } c.globalAlpha = 1; } else { rand(); c.stroke(); }
      if (!tot && Math.abs(dv) > .012) { const rein = dv > 0; c.fillStyle = f.c1; for (const a of [.6, 2.54, 3.74, 5.68]) { c.save(); c.translate(OW / 2 + Math.cos(a) * (r + 2), OH / 2 + Math.sin(a) * (r + 2)); c.rotate(a + (rein ? Math.PI : 0)); c.beginPath(); c.moveTo(20, 0); c.lineTo(4, -10); c.lineTo(4, -4); c.lineTo(-18, -4); c.lineTo(-18, 4); c.lineTo(4, 4); c.lineTo(4, 10); c.closePath(); c.fill(); c.strokeStyle = f.card; c.lineWidth = 1.5; c.stroke(); c.restore(); } }
      c.restore();
    },
  };
}

/* 3. Gleichgewicht: 24 Einheiten N2O4, jede kann in zwei NO2 zerfallen. Breite des Kastens zeigt das Volumen. */
interface Q { a: P; b: P | null; blitz: number }
const EIN = 24;
function ggwSim(s0: GgwS): Sim<GgwS> {
  const rng = new Rng(3); let s = s0, m = { ...ggw(s0), hin: 1, her: 1 }, V = s.V, t = 0; const spur: [number, number][] = [], paar: Q[] = [], breit = () => 30 + 70 * (V - 10) / 40, neu = (): P => ({ x: rng.next() * (breit() - 8) + 4, y: rng.next() * 88 + 6, ...wurf(rng), k: 0 });
  const einheiten = () => Math.round(EIN * (1 + s.plus / 2)), soll = () => Math.round(m.mono / 2 / (1 + s.plus / 2) * einheiten()), anpassen = () => {
    const n = einheiten(); while (paar.length < n) { const a = neu(), b = neu(); paar.push({ a, b, blitz: 0 }); } paar.length = n; };
  const trenne = (q: Q) => { q.b = { x: q.a.x + 2, y: q.a.y, vx: -q.a.vy + .6, vy: q.a.vx, k: 0 }; q.a = { ...q.a, x: q.a.x - 2 }; q.blitz = .5; }, eine = (zufall = false) => { // die beiden nächsten freien Teilchen verbinden sich
    const frei = paar.filter(q => q.b); if (!frei.length) return; const o = frei[rng.int(0, frei.length - 1)], alle = frei.flatMap(q => [[q, 'a'], [q, 'b']] as [Q, 'a' | 'b'][]).filter(([q, k]) => !(q === o && k === 'a')); let best = alle[0], d = 1e9; for (const x of alle) { const p = x[0][x[1]]!, e = Math.hypot(p.x - o.a.x, p.y - o.a.y); if (e < d) { d = e; best = x; } }
    const [q, k] = best, p = q[k]!; if (q !== o) { q[k] = o.b!; } o.a = { x: (o.a.x + p.x) / 2, y: (o.a.y + p.y) / 2, vx: (o.a.vx + p.vx) / 2, vy: (o.a.vy + p.vy) / 2, k: 0 }; o.b = null; o.blitz = zufall ? .3 : .5; };
  const start = () => { paar.length = 0; anpassen(); paar.forEach((q, i) => { if (i >= soll()) q.b = null; }); }; start(); let takt = 0;
  return {
    set(n) { const plus = n.plus - s.plus; if (plus < 0) { s = n; m = { ...m, ...ggw(n) }; start(); return; } s = n; m.mono += plus; anpassen(); }, live: () => ({ dim: m.dim, mono: m.mono, hin: m.hin, her: m.her }), teilchen: () => paar.flatMap(q => (q.b ? [q.a, q.b] : [q.a])),
    step(dt) {
      t += dt; V += (s.V - V) * (1 - Math.exp(-dt * 3.5)); m = { ...m, ...ggwSchritt(m, { ...s, V }, dt) }; if (!spur.length || t - spur[spur.length - 1][0] > .12) { spur.push([t, m.mono]); while (spur[0][0] < t - 14) spur.shift(); }
      const jetzt = paar.filter(q => q.b).length, z = soll(); if (z > jetzt) { const d = paar.filter(q => !q.b); trenne(d[rng.int(0, d.length - 1)]); } else if (z < jetzt) eine();
      takt += dt * Math.min(9, m.hin * 14); if (takt > 1) { takt = 0; const d = paar.filter(q => !q.b); if (d.length && z > 0) { trenne(d[rng.int(0, d.length - 1)]); eine(true); } } // auch im Gleichgewicht läuft beides weiter
      const f = 26 * tempo(s.T) * dt, B = breit(), alle: P[] = []; for (const q of paar) { q.blitz = Math.max(0, q.blitz - dt); alle.push(q.a); if (q.b) alle.push(q.b); }
      for (const q of alle) { q.x += q.vx * f; q.y += q.vy * f; const r = 3; if (q.x < r) { q.x = r; q.vx = Math.abs(q.vx); } if (q.x > B - r) { q.x = B - r; q.vx = -Math.abs(q.vx); } if (q.y < r + 1) { q.y = r + 1; q.vy = Math.abs(q.vy); } if (q.y > 99 - r) { q.y = 99 - r; q.vy = -Math.abs(q.vy); } } stoss(alle, 2.4);
    },
    ruhe() { const alt = m.mono; m = { ...m, ...ggw(s) }; V = s.V; const g = ggwSchritt(m, s, .0001); m.hin = g.hin; m.her = g.her; start(); if (!spur.length) spur.push([0, alt]); t += 4; for (let i = 0; i <= 20; i++) spur.push([t + i / 5, mix(m.mono, alt, Math.exp(-i / 4))]); t += 4; while (spur[0][0] < t - 14) spur.shift(); },
    draw(c, w, h, f) {
      const H = h - 98, B = w - 32, k = B / 100, ky = H / 100, bw = breit() * k, c0 = m.mono / V, x0 = 16, y0 = 14, braun = '#a4551e';
      c.fillStyle = mi(braun, clamp(c0 / .075) * .62, f.card); c.fillRect(x0, y0, bw, H); c.fillStyle = f.ink; c.beginPath(); c.roundRect(x0 + bw, y0 - 2, 10, H + 4, 3); c.fill(); if (bw + 24 < B) c.fillRect(x0 + bw + 10, y0 + H / 2 - 4, B - bw - 10, 8);
      const X = (q: P) => x0 + q.x * k, Y = (q: P) => y0 + q.y * ky, r = 6.2; for (const q of paar) {
        if (q.blitz > 0) { c.globalAlpha = q.blitz * .9; c.strokeStyle = f.gold; c.lineWidth = 3; kreis(c, X(q.a), Y(q.a), 11 + (.5 - q.blitz) * 16); c.stroke(); c.globalAlpha = 1; }
        const eins = (x: number, y: number, col: string) => { kreis(c, x, y, r); c.fillStyle = col; c.fill(); c.strokeStyle = f.ink; c.lineWidth = 1.4; c.stroke(); }, hell = mi(f.c1, .34, '#fff');
        if (q.b) { eins(X(q.a), Y(q.a), braun); eins(X(q.b), Y(q.b), braun); } else { const a = Math.atan2(q.a.vy, q.a.vx), dx = Math.cos(a) * r * .85, dy = Math.sin(a) * r * .85; eins(X(q.a) - dx, Y(q.a) - dy, hell); eins(X(q.a) + dx, Y(q.a) + dy, hell); } }
      c.strokeStyle = f.ink; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0 + B, y0 - 2); c.lineTo(x0 - 2, y0 - 2); c.lineTo(x0 - 2, y0 + H + 2); c.lineTo(x0 + B, y0 + H + 2); c.stroke();
      // Verlauf der NO2-Menge
      const gy = h - 12, gh = 50, top = Math.max(.7, ...spur.map(q => q[1] * 1.2)), GB = B - 44, SX = (a: number) => x0 + GB * (1 - (t - a) / 14), SY = (n: number) => gy - gh * clamp(n / top); c.strokeStyle = f.line; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, gy); c.lineTo(x0 + GB, gy); c.stroke(); c.strokeStyle = braun; c.lineWidth = 3; c.beginPath(); spur.forEach(([a, n], i) => c[i ? 'lineTo' : 'moveTo'](SX(a), SY(n))); c.stroke(); if (spur.length) { const [a, n] = spur[spur.length - 1]; kreis(c, SX(a), SY(n), 4.5); c.fillStyle = braun; c.fill(); }
    },
  };
}

export const SIMS = { gas: gasSim, osmose: osmSim, gleichgewicht: ggwSim };
type State = GasS | OsmS | GgwS;
/** Zeichenfläche eines Versuchs. live meldet Messwerte einige Male je Sekunde. */
export function Versuch({ id, s, live, label }: { id: LaborId; s: State; live?: (v: Record<string, number>) => void; label: string }) {
  const cv = useRef<HTMLCanvasElement>(null), sim = useRef<Sim<State>>(null as never), [pause, setPause] = useState(false), stand = useRef({ pause: false, live }), mal = useRef(() => {}); stand.current = { pause, live };
  if (!sim.current) sim.current = (id === 'gas' ? gasSim(s as GasS) : id === 'osmose' ? osmSim(s as OsmS) : ggwSim(s as GgwS)) as Sim<State>;
  useLayoutEffect(() => {
    const el = cv.current!, c = el.getContext('2d'); if (!c) return; let raf = 0, last = 0, w = 0, h = 0, f = farben(el), seit = 0, sicht = true;
    const draw = () => { const d = Math.min(3, devicePixelRatio || 1); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); sim.current.draw(c, w, h, f); }; mal.current = () => { sim.current.ruhe(); draw(); stand.current.live?.(sim.current.live()); };
    const fit = () => { const r = el.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); w = r.width; h = r.height; el.width = Math.round(w * d); el.height = Math.round(h * d); draw(); };
    const loop = (t: number) => { raf = requestAnimationFrame(loop); const dt = Math.min(.04, (t - last) / 1000); last = t; if (stand.current.pause || !sicht || reduced()) return; sim.current.step(dt); draw(); if (t - seit > 160) { seit = t; stand.current.live?.(sim.current.live()); } };
    const ro = new ResizeObserver(fit), mo = new MutationObserver(() => { f = farben(el); draw(); }), io = new IntersectionObserver(e => { sicht = e[0].isIntersecting; }); ro.observe(el); io.observe(el); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] }); if (reduced()) sim.current.ruhe(); fit(); raf = requestAnimationFrame(t => { last = t; loop(t); });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); io.disconnect(); };
  }, []);
  const key = JSON.stringify(s), erst = useRef(true); useEffect(() => { if (erst.current) { erst.current = false; return; } sim.current.set(s); if (reduced()) mal.current(); }, [key]);
  return <div class="lab-b"><canvas ref={cv} role="img" aria-label={label} />{!reduced() && <button type="button" class="lab-p" aria-label={pause ? 'Teilchen weiter bewegen' : 'Teilchen anhalten'} onClick={() => setPause(!pause)}><Icon n={pause ? 'play' : 'pause'} s={20} /></button>}</div>;
}
