import { kann3d } from './buehne';
import type { RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { GEFUEHL } from '../core/gefuehle';
import { MOEBEL, ORT, SICHT, fensterLicht, moebel, raum, schatten, vorHoehle, type Lage3 } from '../core/hoehle-form';
import { STUECK, gestellt, PLAETZE, type Platz } from '../core/hoehle';
import { SITZT, SPRUCH, besuch, nameVon } from '../core/besuch';
import { residents } from '../core/boss';
import type { Wer } from '../core/boss-form';
import { dayNum } from '../core/bilder';
import { isPassed } from '../core/engine';
import { lotteStep } from '../core/grow';
import { lotteStuecke } from '../core/lotte-form';
import { himmel } from '../core/himmel';
import { kipp } from '../lib/kippen';
import type { V3 } from '../lib/mesh';
import { play } from '../lib/sound';
import { foto, geraet, imBild, lage, lin, wasserlicht, type Bild, type Kamera, type Lampe } from '../lib/wesen';
import { reduced } from '../state/settings';
import { patch, state, today } from '../state/store';
import { bossDa, kleinerBoss, useBoss } from './boss3d';
import { MORPHS } from './lotte';
import { Leinwand } from './leinwand';
import { blickZu } from '../lib/blick';
import { regie, useGebaut, useLeib, zeichneZusatz } from './lotte3d';

/* ── In Häppchen bauen ── */
const fertig = new Set<string>(), reihe: (() => unknown)[] = []; let laeuft = false;
const weiter = () => { const f = reihe.shift(); if (!f) { laeuft = false; return; } f(); setTimeout(weiter, 0); };
/** Führt die Bauschritte nacheinander aus und meldet, wenn alles steht */
export function useBauen(key: string, schritte: () => (() => unknown)[]): boolean {
  const [ok, set] = useState(fertig.has(key));
  useEffect(() => { if (fertig.has(key)) { set(true); return; } set(false); let weg = false; reihe.push(...schritte(), () => { fertig.add(key); if (!weg) set(true); }); if (!laeuft) { laeuft = true; setTimeout(weiter, 20); } return () => { weg = true; }; }, [key]);
  return ok;
}
const hell = (h: string): V3 => lin(h), nachtVon = (h: number) => Math.max(0, Math.min(1, (6 - h) / 14));
/** Uhrzeit, Mond und Meer von jetzt */
export function jetztLage(): Pick<Lage3, 'std' | 'min' | 'mond' | 'nacht' | 'himmel'> { const d = new Date(), z = himmel(d, false); return { std: d.getHours(), min: d.getMinutes() + d.getSeconds() / 60, mond: z.mond?.phase ?? mondPhase(d), nacht: nachtVon(z.h), himmel: hell(z.farben.mitte) }; }
const mondPhase = (d: Date) => { const t = (d.getTime() / 864e5 - 10962.6) / 29.530588; return t - Math.floor(t); };

/* ── Kleine Bilder für die Auswahl ── */
const bilder = new Map<string, string>();
export function MoebelBild({ id, w = 104, h = 92 }: { id: string; w?: number; h?: number }) {
  const da = useBauen(`bild:${id}`, () => [() => { const s = STUECK.get(id)!, z: Lage3 = { t: 1.3, stoss: 0, an: true, std: 10, min: 9, mond: .2, nacht: 0, pokale: 7, himmel: [.45, .82, .95] }, [y, e] = SICHT[s.platz], r = MOEBEL[id](z, lage([0, 0, 0], [0, s.platz === 'regal' || s.platz === 'bild' ? -.3 : -.38, 0])), lat = id === 'laternen'; const c = foto({ k: { yaw: 0, pitch: s.platz === 'teppich' ? .85 : .28, dist: 11, ziel: [lat ? .8 : 0, y, 0], halb: e * (lat ? 1.75 : 1) }, l: { ...wasserlicht(1, .1), lampen: r.licht ? [r.licht] : [] }, s: r.s, t: 1.3 }, w * 2, h * 2); if (c) bilder.set(id, c.toDataURL()); }]);
  return da && bilder.has(id) ? <img src={bilder.get(id)} width={w} height={h} alt="" draggable={false} /> : !kann3d() ? null : <span class="mb-leer" style={{ width: `${w}px`, height: `${h}px` }} />;
}

/** Wie sich Lotte an jedem Platz fühlt, und welcher Ton dazugehört */
const DORT: Record<Platz | 'fenster', [gefuehl: string, ton: 'bubble' | 'lamp' | 'takt' | 'card1' | 'drip' | 'pearl']> = { bett: ['schlafend', 'bubble'], teppich: ['kichernd', 'bubble'], lampe: ['staunend', 'lamp'], tisch: ['konzentriert', 'card1'], regal: ['neugierig', 'takt'], pflanze: ['verliebt', 'drip'], bild: ['geruehrt', 'card1'], spiel: ['begeistert', 'bubble'], fenster: ['sehnsucht', 'drip'] };
const FENSTER: V3 = [.15, 3.5, -3.6], VORM_FENSTER: V3 = [.15, 2.75, -1.6];
/** Zwei Plätze für Besuch: rechts und links von Lotte, frei im Wasser oder unten im Sand */
const GASTPLATZ: { frei: V3; sand: V3; von: number }[] = [{ frei: [-1.7, 3.05, .8], sand: [-1.5, .7, 2.05], von: -5.4 }, { frei: [1.85, 2.8, 1.25], sand: [1.62, .7, 2.05], von: 5.4 }], KLEIN = .48;
export const heuteDa = (): Wer[] => besuch(state().p, dayNum(today()), geraet() < 2 ? 2 : 1);
export interface Zimmer { /** ein Gast sagt etwas */ gast(i: number): string; /** sieht dorthin und fährt näher heran */ zeige(p: Platz | null): void; /** Lotte macht dieses Gesicht vor */ gesicht(g: string): void }
export function Hoehle({ api, name }: { api?: RefObject<Zimmer | null>; name: string }) {
  const { p } = state(), lotteDa = useGebaut(), da = useBauen('hoehle', () => [...vorHoehle(), ...PLAETZE.map(([k]) => () => { const g = gestellt(p, k); if (g) MOEBEL[g.id]({ t: 0, stoss: 0, an: true, std: 0, min: 0, mond: 0, nacht: 0, pokale: 1, himmel: [1, 1, 1] }, lage()); })]);
  const [wo, setWo] = useState<Platz | 'fenster' | null>(null), [vor, setVor] = useState<string | null>(null), r = useRef(regie()), box = useRef<HTMLDivElement>(null), pal = MORPHS[p.avatar.morph] ?? MORPHS.rosa, step = lotteStep(p), jetzt = performance.now() / 1000;
  const spaet = new Date().getHours() >= 22 || new Date().getHours() < 5, g = vor ?? (wo ? DORT[wo][0] : spaet ? 'verschlafen' : 'froh'), leib = useLeib({ gefuehl: g, r });
  const z = useRef({ o: [...ORT.teppich.lotte] as V3, v: [0, 0, 0] as V3, yaw: 0, pitch: 0, zieh: null as null | { x: number; y: number; a: number; b: number; weg: number }, ziel: [0, 2.75, 0] as V3, halb: 4.1, blick: null as Platz | null, stoss: {} as Record<string, number>, seit: {} as Record<string, number>, ids: {} as Record<string, string>, lage: jetztLage(), um: 0, k: null as Kamera | null, an: !p.rec['h:dunkel'], hell: p.rec['h:dunkel'] ? 0 : 1 }).current;
  // Neues fällt weich an seinen Platz
  for (const [k] of PLAETZE) { const id = gestellt(p, k)?.id ?? ''; if (z.ids[k] === undefined) z.ids[k] = id; else if (z.ids[k] !== id) { z.ids[k] = id; z.seit[k] = jetzt; z.stoss[k] = jetzt + .34; } }
  // Besuch: besiegte Bosse, klein und friedlich
  const [gaeste] = useState(heuteDa), [red, setRed] = useState<{ i: number; n: number; x: number; y: number } | null>(null), redZeit = useRef(0), G = useRef(gaeste.map((_, i) => ({ o: [GASTPLATZ[i].von, 3.4, .6] as V3, v: [0, 0, 0] as V3, hop: -9, seit: 0, bx: 0, by: 0 }))).current, zaehl = useRef<number[]>([]); useBoss(gaeste[0] ?? 'natwi', !gaeste[0]); useBoss(gaeste[1] ?? gaeste[0] ?? 'natwi', !gaeste[1]); useEffect(() => () => clearTimeout(redZeit.current), []);
  const sagt = (i: number) => { const w = gaeste[i], b = box.current, k = z.k; if (!w || !b || !k) return ''; play('bubble'); const n = zaehl.current[i] ?? 0; zaehl.current[i] = n + 1; G[i].hop = performance.now() / 1000; const [x, y] = imBild(k, b.clientWidth / b.clientHeight, [G[i].o[0], G[i].o[1] + .62, G[i].o[2]]); setRed({ i, n: n % SPRUCH[w].length, x: Math.max(.3, Math.min(.7, x)), y: Math.max(.24, y) }); clearTimeout(redZeit.current); redZeit.current = window.setTimeout(() => setRed(null), 6500); return `${nameVon(w)}: ${SPRUCH[w][n % SPRUCH[w].length]}`; };
  const zeit = useRef(0); useEffect(() => () => clearTimeout(zeit.current), []);
  if (api) api.current = { gast: sagt, zeige: k => { z.blick = k; }, gesicht: f => { clearTimeout(zeit.current); setWo(null); setVor(f); r.current.akt = 'hop'; r.current.seit = performance.now() / 1000; zeit.current = window.setTimeout(() => setVor(null), 5200); } };
  const geh = (k: Platz | 'fenster') => { play(DORT[k][1]); clearTimeout(zeit.current); setVor(null); z.stoss[k] = performance.now() / 1000; if (k === 'lampe') { z.an = !z.an; patch({ rec: { ...state().p.rec, 'h:dunkel': z.an ? 0 : 1 } }); } setWo(k); zeit.current = window.setTimeout(() => setWo(null), k === 'bett' ? 9000 : 6500); };
  const tipp = (e: MouseEvent) => {
    const b = box.current!.getBoundingClientRect(), k = z.k; if (!k) return; const x = e.clientX - b.left, y = e.clientY - b.top, d = (q: V3) => { const [a, c] = imBild(k, b.width / b.height, q); return Math.hypot(a * b.width - x, c * b.height - y); };
    const gi = G.findIndex((q, i) => bossDa(gaeste[i]) && d(q.o) < 44); if (gi >= 0) { sagt(gi); return; } setRed(null);
    const l = [z.o[0], z.o[1] + .35, z.o[2]] as V3; if (d(l) < 46) { play('bubble'); r.current.akt = (['hop', 'wig', 'loop'] as const)[Math.floor(performance.now() / 700) % 3]; r.current.seit = performance.now() / 1000; r.current.zwinker = r.current.seit; return; }
    const n = [...PLAETZE.filter(([q]) => gestellt(p, q)).map(([q]) => [q, d(ORT[q].griff)] as [Platz | 'fenster', number]), ['fenster', d(FENSTER)] as [Platz | 'fenster', number]].sort((u, v) => u[1] - v[1])[0]; if (n && n[1] < 74) geh(n[0]);
  };
  const bild = (t: number, dt: number, el: HTMLCanvasElement): Bild => {
    const still = reduced(); if (t - z.um > 5) { z.um = t; z.lage = jetztLage(); } z.hell += ((z.an ? 1 : 0) - z.hell) * Math.min(1, dt * 7 + (still ? 1 : 0)); const asp = el.clientWidth / Math.max(1, el.clientHeight);
    // Lotte schwimmt mit etwas Schwung hin
    const a: V3 = wo === 'fenster' ? VORM_FENSTER : ORT[wo ?? 'teppich'].lotte; for (let i = 0; i < 3; i++) { if (still) { z.o[i] = a[i]; continue; } z.v[i] += ((a[i] - z.o[i]) * 9 - z.v[i] * 4.6) * dt; z.o[i] += z.v[i] * dt; }
    // Kamera: Finger, Neigung, gewählter Platz
    if (!z.zieh) { z.yaw *= Math.exp(-dt * 1.6); z.pitch *= Math.exp(-dt * 1.6); } const f = z.blick ? ORT[z.blick].griff : null, zi: V3 = f ? [f[0] * .62, 2.75 + (f[1] - 2.75) * .5, f[2] * .3] : [0, 2.75, 0], hz = f ? 3.05 : 4.1, e = still ? 1 : 1 - Math.exp(-dt * 4.2); for (let i = 0; i < 3; i++) z.ziel[i] += (zi[i] - z.ziel[i]) * e; z.halb += (hz / Math.min(1, Math.max(.8, asp / .86)) - z.halb) * e;
    const k: Kamera = { yaw: Math.max(-.33, Math.min(.33, z.yaw + kipp.x * .2)), pitch: Math.max(.02, Math.min(.34, .13 + z.pitch + kipp.y * .09)), dist: 15, ziel: z.ziel, halb: z.halb }; z.k = k;
    const L: Omit<Lage3, 'stoss'> = { ...z.lage, t: still ? 1.3 : t, an: z.hell > .5, pokale: residents(q => isPassed(p, q, 'boss')).length }, s = raum({ ...L, stoss: 0 }), li: Lampe[] = []; let lampe: Lampe | undefined;
    for (const [q] of PLAETZE) { const id = z.ids[q]; if (!id) continue; const st = z.stoss[q] ? t - z.stoss[q] : 9, neu = z.seit[q] ? t - z.seit[q] : 9, fall = still ? 0 : Math.max(0, 1 - neu / .34) ** 2 * (q === 'lampe' ? -2 : 3), m = moebel(q, id, { ...L, stoss: still || st < 0 ? 0 : Math.exp(-st * 1.9) }, fall); s.push(...m.s); if (m.licht) { if (q === 'lampe') lampe = m.licht; else li.push(m.licht); } }
    if (lotteDa) { const H = leib.H(t, dt, el), dreh = Math.max(-.8, Math.min(.8, z.v[0] * .35)) + (wo === 'fenster' ? 2.5 : wo === 'tisch' ? .5 : wo === 'regal' ? .5 : wo === 'bild' ? -.5 : 0); s.push(schatten(z.o[0], z.o[2], .72, .55, Math.max(.06, .34 - (z.o[1] - 1.2) * .12)), ...lotteStuecke({ ...H, dreh: H.dreh + dreh }, pal, MORPHS[p.avatar.morph] ? p.avatar.morph : 'rosa', p.avatar.item, step, lage(z.o, [Math.max(-.4, Math.min(.4, z.v[2] * .12)), 0, Math.max(-.35, Math.min(.35, -z.v[0] * .1))], .64))); }
    // Gäste schwimmen herein, schaukeln und schauen dem Finger nach
    G.forEach((q, i) => { const w = gaeste[i]; if (!bossDa(w)) return; q.seit ||= t; const P = GASTPLATZ[i], sitz = SITZT[w], a = sitz ? P.sand : P.frei, T = still ? 1.2 : t; for (let j = 0; j < 3; j++) { if (still) { q.o[j] = a[j]; continue; } q.v[j] += ((a[j] + (sitz ? 0 : [Math.sin(T * .5 + i * 2) * .16, Math.sin(T * .8 + i) * .13, Math.cos(T * .4 + i) * .12][j]) - q.o[j]) * 2.6 - q.v[j] * 2.6) * dt; q.o[j] += q.v[j] * dt; }
      const [fx, fy] = still ? [0, 0] : blickZu(el, t * 1000); q.bx += (fx - q.bx) * Math.min(1, dt * 7); q.by += (fy - q.by) * Math.min(1, dt * 7); const h = t - q.hop, hop = still || h > .9 ? 0 : Math.sin(h / .9 * Math.PI); s.push(schatten(q.o[0], q.o[2], .5, .36, sitz ? .3 : .14), ...kleinerBoss(w, T, q.bx - (i ? .25 : -.25), q.by, lage([q.o[0], q.o[1] + hop * .34, q.o[2]], [0, (i ? -.34 : .34) + q.bx * .3 + Math.max(-.7, Math.min(.7, q.v[0] * .5)) + hop * hop * .5, Math.max(-.3, Math.min(.3, -q.v[0] * .12))], KLEIN * (1 + hop * .08)))); });
    const n = z.lage.nacht, dkl = n * .5 + (1 - z.hell) * .22 * (1 - n * .3), w = wasserlicht(1 - n * .85, .12); return { k, l: { ...w, f: w.f.map(v => v * (.82 - dkl * .75)) as V3, oben: w.oben.map(v => v * (1 - dkl * .8)) as V3, unten: w.unten.map(v => v * (1 - dkl * .5)) as V3, lampen: [...(lampe && z.hell > .5 ? [lampe] : []), fensterLicht({ ...L, stoss: 0 }), ...li].slice(0, 3) }, s, t };
  };
  return <div class={`hoehle ${da ? 'da' : ''}`} ref={box} role="img" aria-label={name} onClick={e => { if ((z.zieh?.weg ?? 0) < 8) tipp(e); z.zieh = null; }}
    onPointerDown={e => { z.zieh = { x: e.clientX, y: e.clientY, a: z.yaw, b: z.pitch, weg: 0 }; }} onPointerMove={e => { const q = z.zieh; if (!q || !e.buttons) return; q.weg = Math.max(q.weg, Math.abs(e.clientX - q.x)); if (q.weg < 8) return; if (!r.current.zieht) try { box.current!.setPointerCapture(e.pointerId); r.current.zieht = true; } catch { /* Zeiger schon weg */ } z.yaw = Math.max(-.36, Math.min(.36, q.a - (e.clientX - q.x) / 420)); z.pitch = Math.max(-.12, Math.min(.2, q.b + (e.clientY - q.y) / 700)); }} onPointerUp={() => { r.current.zieht = false; const q = z.zieh; setTimeout(() => { if (z.zieh === q) z.zieh = null; }, 40); }} onPointerCancel={() => { z.zieh = null; r.current.zieht = false; }}>
    {da && <Leinwand api={leib.api} still={leib.ruht} frisch={`${PLAETZE.map(([k]) => gestellt(p, k)?.id).join()}|${wo}|${g}|${lotteDa}|${p.avatar.morph}${p.avatar.item}|${gaeste.map(w => bossDa(w)).join()}`} bild={bild} danach={(c, w, h, t) => { const zu = GEFUEHL[g]?.z, k = z.k; if (!zu || !k || !step) return; const [x, y] = imBild(k, w / h, z.o), hh = h / k.halb * .64 * 2.87; c.save(); c.translate(x * w - hh / 2, y * h - hh / 2); zeichneZusatz(c, hh, hh, leib.ruht() ? 1.35 : t - leib.z.seitGefuehl, zu, pal.line, leib.z, step); c.restore(); }} />}
    {red && <p class="besuch-s" key={`${red.i}${red.n}`} ref={e => { const f = e?.parentElement; if (!e || !f) return; /* Oben und seitlich bleibt Luft, auch wenn der Gast unter der Decke schwebt */ const b = e.offsetWidth / 2 + 8; e.style.top = `${Math.max(e.offsetHeight + 8, red.y * f.clientHeight)}px`; e.style.left = `${Math.max(b, Math.min(f.clientWidth - b, red.x * f.clientWidth))}px`; }} style={{ left: `${red.x * 100}%`, top: `${red.y * 100}%` }} aria-hidden="true"><b>{nameVon(gaeste[red.i])}</b>{SPRUCH[gaeste[red.i]][red.n]}</p>}
  </div>;
}
