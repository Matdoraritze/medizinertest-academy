import { useEffect, useRef } from 'preact/hooks';
import { malFisch, rgb, type Kleid, type RGB } from '../lib/fisch';
import { beiStrom } from '../lib/strom';
import { geraet } from '../lib/wesen';
import { feierStufe, reduced } from '../state/settings';
import { tangPfad } from './tang';

const PI = Math.PI, misch = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t) as RGB, W255: RGB = [255, 255, 255], DUNKEL: RGB = [24, 26, 56], zu = (a: number, b: number, k: number) => a + (b - a) * k, rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** Drei Fischarten in den Farben der Welt, in der sie schwimmen */
function kleider(el: Element): { l: Kleid[]; wasser: RGB } {
  const s = getComputedStyle(el), v = (n: string) => rgb(s.getPropertyValue(n) || '#4db3bd'), a = v('--wa'), b = v('--wb'), w1 = v('--w1'), w3 = v('--w3');
  return { wasser: misch(v('--w2'), w3, .35), l: [{ k: a, r: misch(a, DUNKEL, .26), b: b, f: misch(a, DUNKEL, .12), s: W255 }, { k: misch(w3, [60, 130, 230], .5), r: misch(w3, DUNKEL, .35), b: misch(w1, W255, .4), f: b }, { k: b, r: misch(b, a, .55), b: misch(b, W255, .7), f: misch(a, b, .3) }] };
}
interface F { x: number; y: number; z: number; vx: number; vy: number; dreh: number; neig: number; taumel: number; ph: number; lid: number; zwinker: number; wie: 'frei' | 'neugier' | 'flucht'; seit: number; satt: number; tx: number; ty: number; tempo: number; kl: Kleid }
interface B { x: number; y: number; vx: number; vy: number; r: number; l: number; max: number }
const blase = (g: CanvasRenderingContext2D, b: B, a: number) => { g.globalAlpha = a; g.lineWidth = Math.max(1, b.r * .16); g.strokeStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke(); g.fillStyle = '#ffffff30'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x - b.r * .35, b.y - b.r * .38, b.r * .2, 0, 7); g.fill(); g.globalAlpha = 1; };

export interface LebenP { /** Zahl der neugierigen Fische */ fische?: number; /** Wasser, in dem sie bleiben, 0 oben bis 1 unten */ oben?: number; unten?: number }
/**
 * Leben in einer Szene: Das Seegras weicht dem Finger aus. Hältst du still, kommen Fische näher und schauen dich an. Tippst du, fliehen sie.
 */
export function Leben({ fische = 0, oben = .42, unten = .8 }: LebenP) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, sc = cv.parentElement!, g = cv.getContext('2d'), still = reduced(); if (!g) return;
    /* ── Seegras ── */
    const tang = [...sc.querySelectorAll<SVGGElement>('[data-tang]')].map(e => { const [x, y, h, k, n] = e.dataset.tang!.split(',').map(Number); return { e, x, y, h, k, n, p: [...e.children] as SVGPathElement[], b: 0, v: 0, ziel: 0, svg: e.ownerSVGElement! }; });
    let rafT = 0, vorT = 0, bis = 0; const ruhe = () => { for (const s of tang) s.ziel = 0; };
    const wieg = (now: number) => { rafT = 0; const dt = Math.min(.034, vorT ? (now - vorT) / 1000 : .016); vorT = now; if (now > bis) ruhe(); let an = false; for (const s of tang) { s.v += ((s.ziel - s.b) * (s.ziel ? 90 : 34) - s.v * (s.ziel ? 13 : 2.9)) * dt; s.b += s.v * dt; if (Math.abs(s.b) < .25 && Math.abs(s.v) < 1.2 && !s.ziel) { if (s.b) { s.b = s.v = 0; } else continue; } else an = true; const [st, bl] = tangPfad(s.x, s.y, s.h, s.k, s.n, s.b); s.p[0]?.setAttribute('d', st); s.p[1]?.setAttribute('d', bl); } if (an) rafT = requestAnimationFrame(wieg); else vorT = 0; };
    const los = () => { if (!rafT && !document.hidden) { vorT = 0; rafT = requestAnimationFrame(wieg); } };
    const streif = (cx: number, cy: number) => { if (!tang.length) return; const m = new Map<SVGSVGElement, DOMPoint | null>(); let nah = false; for (const s of tang) { if (!m.has(s.svg)) { const c = s.svg.getScreenCTM(); m.set(s.svg, c ? new DOMPoint(cx, cy).matrixTransform(c.inverse()) : null); } const q = m.get(s.svg); if (!q) continue; const t = (s.y - q.y) / s.h, R = 44 * s.k; if (t < .06 || t > 1.12) { s.ziel = 0; continue; } const u = Math.pow(Math.min(1, t), 1.7), ruhX = s.x + Math.sin(t * 4.2) * 10 * s.k, dx = ruhX - q.x, da = ruhX + s.b * u - q.x; if (Math.abs(dx) < R || Math.abs(da) < R * .5) { const r = (Math.sign(s.ziel || dx || 1)) as 1 | -1, w = r * (r * dx > 0 ? R - Math.abs(dx) : R + Math.abs(dx)); s.ziel = Math.max(-92, Math.min(92, w / Math.max(.3, u))); if (Math.abs(dx) > R * 1.5) s.ziel = 0; else nah = true; } else s.ziel = 0; } if (nah) { bis = performance.now() + 420; los(); } };
    /* ── Fische und Blasen ── */
    let W = 0, H = 0, d = 1, raf = 0, vor = 0, da = false, aktiv = performance.now(), fokus: [number, number] | null = null; const S = kleider(cv), l: F[] = [], bl: B[] = [], anzahl = geraet() >= 2 ? Math.min(2, fische) : fische;
    const mess = () => { W = cv.clientWidth; H = cv.clientHeight; d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * d); cv.height = Math.round(H * d); if (still) bild(performance.now()); };
    const ziel = (f: F) => { f.tx = f.x < W / 2 ? rnd(W * .6, W * 1.12) : rnd(-W * .12, W * .4); f.ty = H * rnd(oben, unten); f.tempo = rnd(13, 27); f.seit = performance.now(); };
    const setz = () => { for (let i = 0; i < anzahl; i++) { const f: F = { x: W * (.14 + .72 * ((i * .618) % 1)), y: H * (oben + (unten - oben) * ((i * .41 + .2) % 1)), z: .1 + i % 3 * .1, vx: i % 2 ? 14 : -14, vy: 0, dreh: i % 2 ? .3 : PI - .3, neig: 0, taumel: 0, ph: i * 2, lid: 1, zwinker: rnd(1, 5), wie: 'frei', seit: 0, satt: 0, tx: 0, ty: 0, tempo: 20, kl: S.l[i % S.l.length] }; ziel(f); l.push(f); } };
    const spritz = (x: number, y: number, n: number, vx = 0, vy = 0) => { for (let i = 0; i < n && bl.length < 70; i++) bl.push({ x: x + rnd(-7, 7), y: y + rnd(-5, 5), vx: vx * rnd(.1, .4) + rnd(-26, 26), vy: vy * rnd(.1, .4) - rnd(10, 50), r: rnd(1.4, 4.6), l: 0, max: rnd(.8, 1.9) }); };
    const flieh = (von: [number, number] | null, vx = 0, vy = 0) => { const t = performance.now(); for (const f of l) { const a = von ? Math.atan2(f.y - von[1], f.x - von[0]) + rnd(-.35, .35) : Math.atan2(vy, vx || rnd(-1, 1)), v = von ? rnd(480, 760) : Math.hypot(vx, vy) * rnd(.6, 1.15); f.vx = Math.cos(a) * v * (von ? 1 : 1) + (von ? 0 : rnd(-90, 90)); f.vy = Math.sin(a) * v * (von ? .55 : 1); if (!von) f.taumel = rnd(4, 8) * (Math.random() < .5 ? -1 : 1); f.wie = 'flucht'; f.seit = t; f.satt = t + rnd(4000, 9000); spritz(f.x, f.y, von ? 5 : 3, -f.vx * .3, -f.vy * .3); } wach(); };
    const schritt = (now: number, dt: number) => {
      const ruh = now - aktiv, unterm = document.body.classList.contains('locked');
      l.forEach((f, i) => {
        const alter = (now - f.seit) / 1000; let zz = .06 + (i % 3) * .1, zd: number, lm = 0;
        if (f.wie === 'frei') {
          if (ruh > 2300 + i * 950 && now > f.satt && i < 3 && !unterm) { f.wie = 'neugier'; f.seit = now; }
          const dx = f.tx - f.x, dy = f.ty - f.y, e = Math.hypot(dx, dy); if (e < 16 || alter > 14) ziel(f); f.vx = zu(f.vx, dx / (e || 1) * f.tempo, dt * 1.3); f.vy = zu(f.vy, dy / (e || 1) * f.tempo * .7 + Math.sin(now / 900 + i) * 3, dt * 1.3); zd = f.vx > 0 ? .28 : PI - .28;
        } else if (f.wie === 'neugier') {
          const P = fokus ?? [W * .32, H * zu(oben, unten, .62)], o = ([[-30, 2], [36, -20], [2, 38]] as const)[i % 3], tx = Math.max(30, Math.min(W - 30, P[0] + o[0])), ty = Math.max(H * (oben - .06) + 20, Math.min(H * (unten + .06), P[1] + o[1] - (fokus ? 40 : 0))), dx = tx - f.x, dy = ty - f.y, e = Math.hypot(dx, dy), nah = e < 34, zag = .5 + .5 * Math.sin(now / 520 + i * 2);
          f.vx = zu(f.vx, dx * 1.05 * (nah ? .8 : .35 + zag), dt * 2.4); f.vy = zu(f.vy, dy * 1.05 * (nah ? .8 : .35 + zag) + Math.sin(now / 640 + i * 2) * 5, dt * 2.4); const v = Math.hypot(f.vx, f.vy), mx = 84; if (v > mx) { f.vx *= mx / v; f.vy *= mx / v; } zz = zu(.95, .5, Math.min(1, e / 150)); zd = nah ? PI / 2 + Math.sin(now / 1100 + i) * .34 : f.vx > 0 ? .75 : PI - .75; lm = nah ? 1 : 0; if (alter > 13 + i * 2 || ruh < 200 && alter > .6) { f.wie = 'frei'; f.satt = now + rnd(9000, 16000); ziel(f); }
        } else { const k = Math.exp(-dt * 2.3); f.vx *= k; f.vy *= k; zz = .1; zd = f.vx > 0 ? .05 : PI - .05; if (Math.random() < dt * 9 && alter < .6) spritz(f.x, f.y, 1); if (alter > 1.5) { f.wie = 'frei'; ziel(f); } }
        f.x += f.vx * dt; f.y += f.vy * dt; if (f.wie !== 'flucht') f.y = Math.max(H * (oben - .08), Math.min(H * (unten + .08), f.y)); if (f.x < -W * .3) { f.x = -W * .3; } if (f.x > W * 1.3) f.x = W * 1.3;
        f.z = zu(f.z, zz, Math.min(1, dt * (f.wie === 'flucht' ? 3.4 : 1.1))); f.dreh = zu(f.dreh, zd, Math.min(1, dt * (f.wie === 'flucht' ? 11 : 2.6))); const v = Math.hypot(f.vx, f.vy); f.taumel *= Math.exp(-dt * 1.5); f.neig = zu(f.neig, Math.max(-.5, Math.min(.5, f.vy / Math.max(30, Math.abs(f.vx)))) * (f.vx > 0 ? 1 : -1) * Math.abs(Math.cos(f.dreh)), Math.min(1, dt * 5)) + f.taumel * dt; f.ph += dt * (4.5 + v * .06); f.zwinker -= dt; if (f.zwinker < 0) f.zwinker = rnd(1.8, 5.5); f.lid = zu(f.lid, f.zwinker < .13 ? .08 : 1, Math.min(1, dt * 30));
        if (lm && Math.random() < dt * .5) spritz(f.x + 2, f.y - 4, 1);
      });
      for (const b of bl) { b.l += dt; b.vx *= Math.exp(-dt * 1.8); b.vy = zu(b.vy, -34 - b.r * 6, dt * 1.7); b.x += (b.vx + Math.sin(b.l * 6 + b.r * 9) * 9) * dt; b.y += b.vy * dt; } for (let i = bl.length; i--;) if (bl[i].l > bl[i].max) bl.splice(i, 1);
    };
    const gross = () => Math.min(1.5, Math.max(.86, W / 390));
    const bild = (now: number) => {
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); const G = gross();
      for (const f of [...l].sort((a, b) => a.z - b.z)) { const L = zu(12.5, 33, f.z) * G; if (f.x < -L * 2 || f.x > W + L * 2) continue; let bx = 0, by = 0; if (f.wie === 'neugier' && fokus) { const dx = fokus[0] - f.x, dy = fokus[1] - f.y, e = Math.hypot(dx, dy) || 1; bx = dx / e; by = dy / e; } malFisch(g, { x: f.x, y: f.y, l: L, dreh: f.dreh, neig: f.neig, ph: f.ph, lid: f.lid, mund: f.wie === 'neugier' && f.z > .7 ? Math.max(0, Math.sin(now / 260 + f.ph * .1)) : f.wie === 'flucht' ? .8 : 0, blick: [bx, by], dunst: Math.max(0, .62 - f.z * .85) }, f.kl, S.wasser); }
      for (const b of bl) blase(g, b, Math.min(1, (b.max - b.l) * 2.4) * .8);
    };
    const lauf = (now: number) => { raf = 0; if (!da || document.hidden) return; raf = requestAnimationFrame(lauf); const lebhaft = l.some(f => f.wie !== 'frei') || bl.length; if (now - vor < (lebhaft ? 14 : 31) || document.body.classList.contains('locked')) return; const dt = Math.min(.05, vor ? (now - vor) / 1000 : .016); vor = now; schritt(now, dt); bild(now); };
    const wach = () => { if (!raf && da && l.length && !still && !document.hidden) { vor = 0; raf = requestAnimationFrame(lauf); } };
    mess(); if (anzahl) { setz(); if (still) bild(1000); } const ro = new ResizeObserver(mess); ro.observe(cv); if (still) return () => ro.disconnect();
    const io = new IntersectionObserver(([e]) => { da = e.isIntersecting; wach(); }); io.observe(cv); document.addEventListener('visibilitychange', wach);
    const ort = (x: number, y: number): [number, number] | null => { const r = cv.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom ? [x - r.left, y - r.top] : null; };
    let lx = 0, ly = 0; const zeig = (e: PointerEvent) => { const p = ort(e.clientX, e.clientY); if (e.type === 'pointerdown' || Math.hypot(e.clientX - lx, e.clientY - ly) > 7) { aktiv = performance.now(); lx = e.clientX; ly = e.clientY; fokus = p; } if (da && p) streif(e.clientX, e.clientY); if (e.type === 'pointerdown' && p) flieh(p); }, tast = (e: TouchEvent) => { const t = e.touches[0]; if (t && da && ort(t.clientX, t.clientY)) streif(t.clientX, t.clientY); }, weg = (e: PointerEvent) => { if (e.pointerType !== 'mouse') fokus = null; };
    addEventListener('pointermove', zeig, { passive: true }); addEventListener('pointerdown', zeig, { passive: true }); addEventListener('touchmove', tast, { passive: true }); addEventListener('pointerup', weg, { passive: true });
    const strom = beiStrom(v => { aktiv = performance.now(); if (!da) return; if (Math.abs(v) > .35) { for (const s of tang) s.v += v * 26 * (s.x % 3 ? 1 : -1) * s.k; los(); } if (Math.abs(v) > 1.1 && l.some(f => f.wie !== 'flucht')) flieh(null, 0, -Math.max(-620, Math.min(620, v * 260))); });
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(rafT); ro.disconnect(); io.disconnect(); strom(); document.removeEventListener('visibilitychange', wach); removeEventListener('pointermove', zeig); removeEventListener('pointerdown', zeig); removeEventListener('touchmove', tast); removeEventListener('pointerup', weg); };
  }, []);
  return <canvas class="leben" ref={ref} aria-hidden="true" />;
}

/** Schnelles Scrollen reißt Blasen und kleine Fische über den ganzen Bildschirm mit. Nach gut einer Sekunde ist das Wasser wieder klar. */
export function Stroemung() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, g = cv.getContext('2d'); if (!g) return; const bl: (B & { f?: Kleid; dr: number; ne: number })[] = []; let raf = 0, vor = 0, W = 0, H = 0, d = 1, weg = 0, S = kleider(cv), wasser = 0;
    const lauf = (now: number) => { const dt = Math.min(.04, vor ? (now - vor) / 1000 : .016); vor = now; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      for (const b of bl) { b.l += dt; const k = Math.exp(-dt * 2.4); b.vx *= k; b.vy = b.vy * k - 26 * (1 - k); b.x += (b.vx + Math.sin(b.l * 7 + b.r * 5) * 22) * dt; b.y += b.vy * dt; const a = Math.min(1, b.l * 9) * Math.min(1, (b.max - b.l) * 2.6); if (b.f) { b.ne += b.dr * dt * k; g.globalAlpha = Math.max(0, a); malFisch(g, { x: b.x, y: b.y, l: b.r, dreh: b.vx > 0 ? .2 : PI - .2, neig: b.ne, ph: now / 60, lid: 1, mund: .9, blick: [0, 0], dunst: 0 }, b.f, S.wasser); g.globalAlpha = 1; } else { g.globalAlpha = Math.max(0, a) * .62; g.lineWidth = Math.max(1.2, b.r * .15); g.strokeStyle = wasser ? '#c8eef5' : '#2a8d9c'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke(); g.fillStyle = wasser ? '#c8eef526' : '#ffffff8c'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x - b.r * .34, b.y - b.r * .36, b.r * .22, 0, 7); g.fill(); g.globalAlpha = 1; } }
      for (let i = bl.length; i--;) if (bl[i].l > bl[i].max || bl[i].y < -40 || bl[i].y > H + 40) bl.splice(i, 1); if (bl.length) raf = requestAnimationFrame(lauf); else { raf = 0; cv.style.display = 'none'; } };
    // Einstellungen gelten sofort, auch wenn die Fläche schon da ist
    const strom = beiStrom((v, dy) => { const q = Math.abs(v); if (q < 1.5 || reduced() || document.body.classList.contains('locked')) return; const voll = feierStufe(), max = (geraet() >= 2 ? 26 : 64) * (voll < 2 ? .5 : 1); if (!raf) { cv.style.display = 'block'; W = cv.clientWidth; H = cv.clientHeight; d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; wasser = document.documentElement.dataset.mode === 'dark' ? 1 : 0; S = kleider(cv); vor = 0; raf = requestAnimationFrame(lauf); }
      const n = Math.min(5, Math.round(q * 1.3)), rand = v > 0 ? 1 : 0; for (let i = 0; i < n && bl.length < max; i++) bl.push({ x: rnd(0, W), y: Math.random() < .6 ? zu(rnd(-10, H * .5), rnd(H * .5, H + 10), rand) : rnd(0, H), vx: rnd(-50, 50), vy: -v * rnd(230, 520), r: rnd(2.5, 10) * (Math.random() < .12 ? 1.7 : 1), l: 0, max: rnd(.7, 1.5), dr: 0, ne: 0 });
      weg += Math.abs(dy); if (weg > 520 && voll > 1) { weg = 0; if (bl.filter(b => b.f).length < 3) bl.push({ x: rnd(W * .1, W * .9), y: rand ? rnd(H * .6, H) : rnd(0, H * .4), vx: rnd(-150, 150), vy: -v * rnd(260, 430), r: rnd(11, 16), l: 0, max: 1.5, f: S.l[Math.floor(Math.random() * 3)], dr: rnd(5, 9) * (Math.random() < .5 ? -1 : 1), ne: 0 }); } });
    return () => { strom(); cancelAnimationFrame(raf); };
  }, []);
  return <canvas class="stroemung" ref={ref} aria-hidden="true" />;
}
