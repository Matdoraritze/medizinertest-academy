import { useEffect, useRef, useState } from 'preact/hooks';
import { kann3d } from '../components/buehne';
import { DekoArt } from '../components/deko';
import { MoebelBild, jetztLage, useBauen } from '../components/hoehle3d';
import { Pearl } from '../components/icons';
import { Leinwand } from '../components/leinwand';
import { Me } from '../components/player';
import { Btn, Head } from '../components/ui';
import { SICHT, truheStuecke, vorTruhe } from '../core/hoehle-form';
import { geoeffnet, inhalt, nummer, truhen, TRUHE_TAGE, type Stueck3 } from '../core/hoehle';
import { kipp } from '../lib/kippen';
import type { V3 } from '../lib/mesh';
import { play } from '../lib/sound';
import { imBild, lin, wasserlicht, type Auftritt, type Bild, type Kamera } from '../lib/wesen';
import { reduced } from '../state/settings';
import { hold, oeffneTruhe, patch, state, today, useStore } from '../state/store';

type Phase = 'sand' | 'zu' | 'auf' | 'da';
interface Korn { x: number; y: number; vx: number; vy: number; r: number; a: number; c: string }
const SAND = ['#f3e2b4', '#e2c78d', '#cfae72', '#fdf2d0'];
/** Halbe Bildhöhe, damit die Truhe auf schmalen Schirmen ganz zu sehen ist */
const HALB = (asp: number) => 2.75 * Math.max(1, .78 / asp);
/** Sand über der Truhe: ein Hügel, einmal gemalt, dann mit dem Finger weggewischt. Nur eine Ecke der Truhe schaut heraus. */
function maleSand(w: number, h: number, e: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!, u = h / 2 / HALB(w / h), X = (x: number) => w / 2 + x * u, Y = (y: number) => h / 2 - (y - 1.35) * u, r = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  g.beginPath(); g.moveTo(X(-3.4), Y(-.75)); g.bezierCurveTo(X(-2.6), Y(-.35), X(-2.15), Y(.5), X(-1.62), Y(1.12)); g.bezierCurveTo(X(-1.2), Y(1.62), X(-.62), Y(1.96), X(-.05), Y(1.93)); g.bezierCurveTo(X(.55), Y(1.9), X(.9), Y(1.6), X(1.28), Y(1.36)); g.bezierCurveTo(X(1.8), Y(.95), X(2.3), Y(-.1), X(3.4), Y(-.75)); g.closePath(); g.save(); g.clip();
  const f = g.createLinearGradient(0, Y(1.95), 0, Y(-.75)); f.addColorStop(0, '#f8eac2'); f.addColorStop(.4, '#ead39c'); f.addColorStop(1, '#d9bf88'); g.fillStyle = f; g.fillRect(0, 0, w, h);
  const s = g.createRadialGradient(X(-.7), Y(1.3), 0, X(-.2), Y(.6), 2.9 * u); s.addColorStop(0, '#fffae270'); s.addColorStop(.55, '#fffae200'); s.addColorStop(1, '#6b4c2660'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.lineCap = 'round'; for (let i = 0; i < 13; i++) { const y = 1.66 - i * .19; g.beginPath(); for (let x = -3.2; x <= 3.2; x += .1) { const v = y - .05 * x * x * (1 - i / 22) - .1 * Math.sin(x * 2.1 + i * 1.3) - .035 * Math.sin(x * 5.3 - i); if (x < -3.1) g.moveTo(X(x), Y(v)); else g.lineTo(X(x), Y(v)); } g.lineWidth = (1.4 + r(i) * 2) * e; g.strokeStyle = i % 2 ? '#a07b40' : '#fff6d6'; g.globalAlpha = .2; g.stroke(); }
  for (let i = 0; i < 5600; i++) { g.globalAlpha = .18 + r(i + 5) * .5; g.fillStyle = r(i) > .55 ? '#fffbe6' : r(i) > .2 ? '#a8854c' : '#7d5f35'; const q = (.5 + r(i + 9) * 1.1) * e; g.fillRect(X(-3.4 + r(i + 1) * 6.8), Y(1.95 - r(i + 2) * 2.7), q, q); }
  for (let i = 0; i < 9; i++) { g.globalAlpha = .9; g.fillStyle = ['#e9a39a', '#f7e8d6', '#8fa3a8'][i % 3]; g.beginPath(); g.ellipse(X(-1.7 + r(i + 40) * 3.6), Y(.9 - r(i + 50) * 1.1), (3 + r(i) * 4) * e, (2 + r(i + 3) * 2) * e, r(i) * 3, 0, 7); g.fill(); }
  g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, Y(.05), 0, Y(-.72)); m.addColorStop(0, '#000'); m.addColorStop(1, '#0000'); g.fillStyle = m; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; return c;
}
/** Geschlossene Truhe für Geräte ohne 3D */
const ZuTruhe = () => <svg width={220} height={220} viewBox="0 0 100 104" aria-hidden="true"><path d="M8 58h84v36a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6Z" fill="#8a5329" /><path d="M8 58C8 36 24 26 50 26s42 10 42 32Z" fill="#a86a38" /><path d="M20 33h9v67h-9ZM71 33h9v67h-9Z" fill="#5f3617" /><path d="M8 55h84v6H8Z" fill="#5f3617" /><rect x="42" y="52" width="16" height="18" rx="3" fill="#ffd257" /><circle cx="50" cy="59" r="3" fill="#5f3617" /></svg>;
/** Jede Truhe ist ein eigener Durchgang */
export function TruheScreen() { const [n, set] = useState(0); return <Truhe key={n} weiter={() => set(n + 1)} />; }
function Truhe({ weiter }: { weiter: () => void }) {
  const S = useStore(), [fall] = useState(() => { const l = truhen(state().p, state().days, today()); return { da: l.length > 0, n: geoeffnet(state().p) + 1, in: inhalt(state().p) }; }), [ph, setPh] = useState<Phase>('sand'), [gefunden, setG] = useState<{ perlen: number; stueck: Stueck3 | null } | null>(null), raum = kann3d(), gebaut = useBauen('truhe', vorTruhe), noch = truhen(S.p, S.days, today()).length;
  const api = useRef<Auftritt | null>(null), z = useRef({ ph: 'sand' as Phase, seit: 0, sand: null as HTMLCanvasElement | null, sw: 0, sh: 0, frei: new Set<number>(), weg: 0, korn: [] as Korn[], last: null as [number, number] | null, rausch: 0, ruettel: 0, tipps: 0, licht: 0, auf: 0, vauf: 0, k: null as Kamera | null, lage: jetztLage(), perlen: Array.from({ length: 26 }, (_, i) => ({ a: i * 2.4, v: 2.3 + (i * 37 % 19) / 11, h: 4.4 + (i * 53 % 23) / 9, r: .07 + (i % 4) * .014, c: i % 4 })), knirsch: 0 }).current;
  const phase = (n: Phase) => { z.ph = n; z.seit = performance.now() / 1000; setPh(n); api.current?.wach(1e5); if (reduced()) setTimeout(() => api.current?.jetzt(), 0); };
  const freilegen = () => { if (z.ph !== 'sand') return; play('splash'); z.weg = reduced() ? 1 : Math.max(z.weg, .001); phase('zu'); };
  const oeffnen = () => { if (z.ph !== 'zu') return; const i = oeffneTruhe(); if (!i) return; z.tipps = 3; play('comeback'); setTimeout(() => play(i.stueck ? 'card3' : 'perfect'), 420); phase('auf'); setTimeout(() => { setG(i); setPh('da'); }, reduced() ? 60 : 2500); };
  const klopf = () => { if (z.ph !== 'zu') return; z.tipps++; z.ruettel = 1; if (z.tipps >= 3) { oeffnen(); return; } play('shell'); try { navigator.vibrate?.(30); } catch { /* egal */ } api.current?.jetzt(); };
  useEffect(() => { hold(true); return () => hold(false); }, []);
  useEffect(() => { if (gefunden?.stueck) patch({ rec: { ...state().p.rec, [`h:${gefunden.stueck.platz}`]: state().p.rec[`h:${gefunden.stueck.platz}`] ?? nummer(gefunden.stueck) } }); }, [gefunden]);
  const wisch = (e: PointerEvent) => {
    if (z.ph !== 'sand' || !z.sand) return; const cv = e.currentTarget as HTMLElement, b = cv.getBoundingClientRect(), q = z.sw / b.width, x = (e.clientX - b.left) * q, y = (e.clientY - b.top) * q, g = z.sand.getContext('2d')!, [lx, ly] = z.last ?? [x, y], l = Math.hypot(x - lx, y - ly), n = Math.max(1, Math.ceil(l / (9 * q)));
    g.globalCompositeOperation = 'destination-out'; for (let i = 1; i <= n; i++) { const X = lx + (x - lx) * i / n, Y = ly + (y - ly) * i / n, R = (30 + Math.random() * 7) * q, f = g.createRadialGradient(X, Y, 0, X, Y, R); f.addColorStop(0, '#000'); f.addColorStop(.68, '#000d'); f.addColorStop(1, '#0000'); g.fillStyle = f; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); for (let k = 0; k < 5; k++) { const a = Math.random() * 7; g.beginPath(); g.arc(X + Math.cos(a) * R * .9, Y + Math.sin(a) * R * .9, (2 + Math.random() * 5) * q, 0, 7); g.fillStyle = '#000'; g.fill(); }
      for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const s = z.sh / 2 / HALB(z.sw / z.sh), u = Math.floor((X + a * R * .6 - z.sw / 2) / s / .3), v = Math.floor((z.sh / 2 - Y - c * R * .6) / s / .3); if (u >= -4 && u < 4 && v >= -4 && v < 1) z.frei.add(v * 40 + u); } }
    g.globalCompositeOperation = 'source-over'; if (l > 1 && !reduced()) for (let i = 0; i < 4; i++) z.korn.push({ x: x / q, y: y / q, vx: (x - lx) / q * 7 + (Math.random() - .5) * 70, vy: (y - ly) / q * 5 - 30 - Math.random() * 60, r: 1 + Math.random() * 2.4, a: 1, c: SAND[i] }); z.last = [x, y]; const now = performance.now(); if (now - z.knirsch > 130 && l > 3) { z.knirsch = now; play('tap'); } if (reduced()) api.current?.jetzt(); if (z.frei.size >= 25) freilegen();
  };
  const bild = (t: number, dt: number, el: HTMLCanvasElement): Bild => {
    const still = reduced(), a = t - z.seit, asp = el.clientWidth / Math.max(1, el.clientHeight); z.ruettel *= Math.exp(-dt * 3.4);
    // Vor dem Öffnen: Sie rappelt von allein, und Licht drückt durch den Spalt
    const von = z.ph === 'zu' && !still ? Math.max(0, Math.sin(a * 1.9)) ** 14 * .5 : 0, zl = z.ph === 'sand' ? 0 : z.ph === 'zu' ? .16 + z.tipps * .2 + von * .2 : 1, ziel = z.ph === 'sand' ? 0 : z.ph === 'zu' ? .012 + z.tipps * .022 + (z.ruettel + von) * .03 : 1; if (still) { z.licht = zl; z.auf = ziel; } else { z.licht += (zl - z.licht) * Math.min(1, dt * 5); if (z.ph !== 'auf' && z.ph !== 'da' || a > .22) { z.vauf += ((ziel - z.auf) * 62 - z.vauf * 8.4) * dt; z.auf += z.vauf * dt; } }
    const auf = z.ph === 'auf', q = auf ? (still ? 9 : a) : 0, perlen = auf && q < 2.6 ? z.perlen.flatMap(k => { const s = q - .34; if (s < 0) return []; const y = 1.1 + k.h * s - 3.2 * s * s; return y < .05 ? [] : [{ p: [Math.cos(k.a) * k.v * s * .8, y, .3 + Math.sin(k.a) * k.v * s * .55] as V3, r: k.r, c: k.c }]; }) : [];
    const f = fall.in.stueck, st = Math.max(0, Math.min(1, (q - .55) / 1.1)), s1 = 1 - (1 - st) ** 3, nah = z.ph === 'zu' ? Math.min(1, a / 1.6) * .28 : auf ? .28 * (1 - Math.min(1, q / .8)) : 0, k: Kamera = { yaw: kipp.x * .22 + (still ? 0 : Math.sin(t * .35) * .05), pitch: .22 + kipp.y * .05, dist: 10, ziel: [0, 1.35 + (auf ? Math.min(1, q) * .55 : 0), 0], halb: (1 + ((auf ? Math.min(1, q) * .35 : 0) - nah) / 2.75) * HALB(asp) }; z.k = k;
    const r = truheStuecke({ t, auf: Math.max(0, z.auf), ruettel: still ? 0 : z.ruettel + von, schloss: auf ? q : 0, licht: z.licht, perlen, z: { ...z.lage, t, stoss: 0, an: true, pokale: 3 }, fund: auf && f && q > .5 ? { id: f.id, platz: f.platz, y: 1.1 + s1 * 2, gr: (.18 + s1 * .82) * 1.15 / SICHT[f.platz][1], dreh: still ? -.3 : -.3 + (1 - s1) * 5 + Math.sin(t * .8) * .35 } : undefined });
    const w = wasserlicht(.6, .5), d = 1 - z.licht * .28; return { k, l: { ...w, f: w.f.map(v => v * d) as V3, oben: w.oben.map(v => v * d) as V3, nebel: lin('#0c3550'), nah: 9.4, fern: 19, dichte: 1, lampen: r.lampen }, s: r.s, t };
  };
  const danach = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    const e = w / Math.max(1, (g.canvas as HTMLCanvasElement).clientWidth), still = reduced();
    if (z.licht > .02 && z.k) { const [x, y] = imBild(z.k, w / h, [0, 1.06, .2]), X = x * w, Y = y * h, n = z.ph === 'auf' || z.ph === 'da' ? 1 : .32; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .27 + (still ? 0 : Math.sin(t * .5 + i * 2) * .07), l = h * (.5 + .22 * ((i * 7) % 5) / 4) * n * z.licht, b = .045 + .03 * ((i * 3) % 4) / 3, f = g.createRadialGradient(X, Y, 0, X, Y, l || 1); f.addColorStop(0, `rgba(255,224,150,${.34 * z.licht})`); f.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = f; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a - b) * l, Y + Math.sin(a - b) * l); g.lineTo(X + Math.cos(a + b) * l, Y + Math.sin(a + b) * l); g.closePath(); g.fill(); } g.restore(); }
    if (!z.sand || z.sw !== w || z.sh !== h) { if (!z.frei.size && z.ph === 'sand') { z.sand = maleSand(w, h, e); z.sw = w; z.sh = h; } }
    if (z.sand && z.weg < 1) { if (z.weg > 0) z.weg = Math.min(1, z.weg + .035); g.save(); g.globalAlpha = 1 - z.weg; g.shadowColor = 'rgba(40,24,8,.55)'; g.shadowBlur = 9 * e; g.shadowOffsetY = 5 * e; g.drawImage(z.sand, 0, z.weg * h * .3, w, h); g.restore(); }
    if (z.korn.length) { for (const k of z.korn) { k.vy += 9; k.x += k.vx / 30; k.y += k.vy / 30; k.a -= .035; g.globalAlpha = Math.max(0, k.a); g.fillStyle = k.c; g.beginPath(); g.arc(k.x * e, k.y * e, k.r * e, 0, 7); g.fill(); } g.globalAlpha = 1; z.korn = z.korn.filter(k => k.a > 0).slice(-160); }
  };
  if (!fall.da) return <div class="gone"><Me mood="sehnsucht" size={150} /><h1>Gerade wartet keine Truhe</h1><p>Lerne an {TRUHE_TAGE} Tagen einer Woche je mindestens 5 Aufgaben. Dann liegt eine am Meeresgrund, und sie wartet, bis du sie öffnest.</p><Btn to="/hoehle">Zu Lottes Zuhause</Btn></div>;
  const i = gefunden, st = i?.stueck;
  return <div class={`truhe ph-${ph}`} data-phase={ph}><Head title={`Schatztruhe ${fall.n}`} back="/hoehle" />
    <div class={`tr-b ${gebaut ? 'da' : ''}`} onPointerDown={e => { z.last = null; if (z.ph === 'sand') { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* egal */ } wisch(e); } }} onPointerMove={e => { if (e.buttons) wisch(e); }} onPointerUp={() => { z.last = null; }} onClick={klopf}>
      {raum ? gebaut && <Leinwand api={api} still={() => reduced()} bild={bild} danach={danach} frisch={`${ph}${z.tipps}`} /> : <span class={`tr-flach f-${ph}`}>{ph === 'sand' || ph === 'zu' ? <ZuTruhe /> : <DekoArt id="schatz" size={220} />}{ph === 'sand' && <i />}</span>}</div>
    <div class="tr-u" aria-live="polite">{i ? <div class="tr-f"><h2>{st ? st.name : 'Perlen, Perlen, Perlen'}</h2><p>{st ? 'Neu für Lottes Zuhause, dazu' : 'Alle Möbel aus den Truhen hast du schon. Dafür gibt es'} <span class="pearls"><Pearl s={20} />{i.perlen}</span></p>{!raum && st && <MoebelBild id={st.id} />}{noch > 0 ? <Btn full onClick={weiter}>Nächste Truhe</Btn> : <Btn full to="/hoehle">{st ? 'In der Höhle ansehen' : 'Zu Lottes Zuhause'}</Btn>}</div>
      : ph === 'sand' ? <><p>Wisch den Sand weg.</p><Btn full kind="white" onClick={freilegen}>Freilegen</Btn></> : ph === 'zu' ? <><p>Da drin klappert etwas. Klopf dreimal auf die Truhe.</p><Btn full kind="white" onClick={oeffnen}>Öffnen</Btn></> : <p class="sr">Die Truhe geht auf.</p>}</div>
  </div>;
}
