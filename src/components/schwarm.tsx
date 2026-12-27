import { useEffect, useRef } from 'preact/hooks';
import { play } from '../lib/sound';
import { geraet } from '../lib/wesen';

interface Fisch { x: number; y: number; vx: number; vy: number; zx: number; zy: number; ph: number; g: number; f: number; w: number }
/** Punkte, die zusammen eine Schrift ergeben. Liefert ungefähr n Stück, gleichmäßig verteilt. */
export function schriftpunkte(text: string, w: number, h: number, n: number): { p: [number, number][]; d: number } {
  const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); const g = c.getContext('2d', { willReadFrequently: true })!; let gr = h * .96; const setz = () => { g.font = `900 ${gr}px "Gabarito Variable",sans-serif`; }; setz(); const m = g.measureText(text).width; if (m > w * .94) { gr *= w * .94 / m; setz(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + gr * .04); const a = g.getImageData(0, 0, c.width, c.height).data; let voll = 0; for (let i = 3; i < a.length; i += 16) if (a[i] > 128) voll++; voll *= 4;
  const d = Math.max(3, Math.sqrt(voll / n)), p: [number, number][] = []; for (let y = d / 2, z = 0; y < c.height; y += d, z++) for (let x = d / 2 + (z % 2 ? d / 2 : 0); x < c.width; x += d) if (a[(Math.floor(y) * c.width + Math.floor(x)) * 4 + 3] > 128) p.push([x, y]); return { p, d };
}
/** Ein Schwarm schwimmt zu deinem Ergebnis zusammen und stiebt auseinander. Antippen scheucht ihn sofort auf. */
export function Schwarm({ text, onFrei, satt }: { text: string; onFrei: () => void; satt?: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = cv.current!, g = el.getContext('2d')!, W = el.clientWidth, H = el.clientHeight, q = Math.min(2, devicePixelRatio || 1), anz = geraet() > 0 ? 260 : satt ? 560 : 440; el.width = W * q; el.height = H * q;
    const st = getComputedStyle(el), dunkel = document.documentElement.dataset.mode === 'dark', T = [dunkel ? '#dff6fb' : st.getPropertyValue('--w4').trim() || '#0f3a47', dunkel ? '#8fcddb' : st.getPropertyValue('--w3').trim() || '#1f6b7d', st.getPropertyValue('--brand').trim() || '#c62f56'], bw = Math.min(W * .9, 520), fin = el.parentElement!.querySelector('.finale')?.getBoundingClientRect(), eb = el.getBoundingClientRect(), fh = fin?.height ?? H, fy = fin ? fin.top - eb.top : 0, bh = Math.min(fh * .7, bw * .46), ox = (W - bw) / 2, oy = fy + fh * .54 - bh * .5, { p, d } = schriftpunkte(text, bw, bh, anz), L = Math.max(8, Math.min(17, d * 1.75));
    // Fisch als kleines Bild in vier Schwanzstellungen je Farbe
    const S = 4, bilder = T.map(f => Array.from({ length: S }, (_, i) => { const c = document.createElement('canvas'); c.width = Math.ceil(L * 1.5 * q); c.height = Math.ceil(L * .9 * q); const k = c.getContext('2d')!; k.scale(q, q); k.translate(L * .75, L * .45); const s = [0, .16, 0, -.16][i] * L; k.fillStyle = f; k.beginPath(); k.moveTo(L * .5, 0); k.bezierCurveTo(L * .28, -L * .24, -L * .1, -L * .2, -L * .32, s * .35); k.lineTo(-L * .62, s - L * .2); k.quadraticCurveTo(-L * .5, s * .8, -L * .62, s + L * .2); k.lineTo(-L * .32, s * .35); k.bezierCurveTo(-L * .1, L * .2, L * .28, L * .24, L * .5, 0); k.fill(); k.fillStyle = dunkel ? '#0b2a3a' : '#fff'; k.beginPath(); k.arc(L * .28, -L * .05, L * .045, 0, 7); k.fill(); return c; }));
    const l: Fisch[] = p.map(([x, y], i) => { const s = i % 2 ? 1 : -1; return { x: W / 2 + s * (W * .6 + Math.random() * W * .5), y: H * (.15 + Math.random() * .8), vx: -s * 120, vy: 0, zx: ox + x, zy: oy + y, ph: Math.random() * 6.3, g: .85 + Math.random() * .3, f: i % 11 === 0 ? 2 : Math.random() < .3 ? 1 : 0, w: Math.random() * .45 }; });
    let raf = 0, t0 = 0, vor = 0, weg = 0, frei = false, aus = false; const los = (x: number, y: number) => { if (weg) return; weg = vor || 1; play('splash'); for (const f of l) { const a = Math.atan2(f.y - y, f.x - x) + (Math.random() - .5) * .9, v = 380 + Math.random() * 420; f.vx = Math.cos(a) * v; f.vy = Math.sin(a) * v * .8; } if (!frei) { frei = true; onFrei(); } };
    const lauf = (now: number) => {
      if (aus) return; raf = requestAnimationFrame(lauf); t0 ||= now; const dt = Math.min(.04, vor ? (now - vor) / 1000 : .016), t = (now - t0) / 1000; vor = now; if (!weg && t > 3.1) los(W / 2, oy + bh * .5); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); let da = 0;
      for (const f of l) {
        if (weg) { f.vx *= Math.exp(-dt * .35); f.vy *= Math.exp(-dt * .8); f.x += f.vx * dt; f.y += f.vy * dt; } else {
          const an = Math.max(0, t - f.w), dx = f.zx + Math.sin(t * 2.1 + f.ph) * 1.1 - f.x, dy = f.zy + Math.cos(t * 1.7 + f.ph) * .9 - f.y, e = Math.hypot(dx, dy), k = Math.min(1, an / 1.1), wirb = Math.min(1, e / 160) * 260 * (1 - k * .8); const ax = dx * (10 + 26 * k) - f.vx * (4.4 + 5 * k) - dy / (e + 1) * wirb, ay = dy * (10 + 26 * k) - f.vy * (4.4 + 5 * k) + dx / (e + 1) * wirb; f.vx += ax * dt; f.vy += ay * dt; const v = Math.hypot(f.vx, f.vy), mx = 640; if (v > mx) { f.vx *= mx / v; f.vy *= mx / v; } f.x += f.vx * dt; f.y += f.vy * dt;
        }
        if (f.x < -30 || f.x > W + 30 || f.y < -30 || f.y > H + 30) { if (weg) continue; } da++; const v = Math.hypot(f.vx, f.vy), ruhe = Math.min(1, v / 46), a = Math.atan2(f.vy, f.vx), wi = ruhe > .5 ? a : Math.sin(t * 1.3 + f.ph) * .16, b = bilder[f.f][Math.floor(t * (5 + v * .03) + f.ph) % S], c = Math.cos(wi) * f.g, s = Math.sin(wi) * f.g; g.setTransform(q * c, q * s, -q * s, q * c, f.x * q, f.y * q); g.drawImage(b, -L * .75, -L * .45, L * 1.5, L * .9);
      }
      if (weg && !da) { aus = true; cancelAnimationFrame(raf); g.clearRect(0, 0, el.width, el.height); el.style.pointerEvents = 'none'; }
    };
    const tipp = (e: PointerEvent) => { const r = el.getBoundingClientRect(); los(e.clientX - r.left, e.clientY - r.top); }; el.addEventListener('pointerdown', tipp); play('wave'); raf = requestAnimationFrame(lauf);
    return () => { aus = true; cancelAnimationFrame(raf); el.removeEventListener('pointerdown', tipp); };
  }, []);
  return <canvas ref={cv} class="schwarm" aria-hidden="true" />;
}
