import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import type { BM, Wer } from '../core/boss-form';
import { lotteStep } from '../core/grow';
import { BRUCH, DAUER, EINSCHLAG, RUF, szeneVon, type Dreh, type Spiel, type Szenenakt } from '../core/regie';
import { blickZu, schau } from '../lib/blick';
import { comicBild } from '../lib/comic';
import { kino, kinoWarm, type Bruch } from '../lib/kino';
import { kipp } from '../lib/kippen';
import { auftritt, geraet, imBild, lin, type Auftritt } from '../lib/wesen';
import { state } from '../state/store';
import { reduced } from '../state/settings';
import { useBoss } from './boss3d';
import { kann3d } from './buehne';
import { MORPHS } from './lotte';
import { useGebaut } from './lotte3d';

/** Bereitet auf dem Startbild alles vor, damit der Auftritt ohne Ruckler beginnt */
export function KinoWarm({ wer }: { wer: Wer }) { useBoss(wer); useGebaut(); useEffect(() => { if (reduced() || !kann3d()) return; const id = setTimeout(kinoWarm, 700); return () => clearTimeout(id); }, []); return null; }
export interface KinoP { wer: Wer; name: string; akt: Szenenakt; /** zählt mit jeder neuen Szene hoch, damit zwei gleiche Akte nacheinander neu beginnen */ nr: number | string; druck: number; stufe?: number; wut?: boolean; alb?: boolean; arme?: boolean[]; flecken?: boolean[]; /** wie weit der Boss einer Auswahl unten Platz macht, 0 bis 1 */ wahl?: number; lit?: number; /** Sekunden, bis die Szene beginnt */ verz?: number }
/** Leinwand eines Bosskampfs: Boss, Lotte und Welt in einem Bild über den ganzen Schirm. Bleibt stehen, während der Text darüber wechselt. */
export function Kino(p: KinoP) {
  const cv = useRef<HTMLCanvasElement>(null), f = useRef(p), api = useRef<Auftritt | null>(null); f.current = p;
  const z = useRef({ akt: p.akt, nr: p.nr, seit: performance.now() / 1000, druck: p.druck, wahl: p.wahl ?? 0, bx: 0, by: 0, T: Math.random() * 40, farben: null as Spiel['farben'] | null, comic: null as { key: string; cv: HTMLCanvasElement | null } | null }).current;
  // Ein neuer Akt beginnt bei null. Nur der Sieg läuft weiter, wenn die Scherben schon fliegen
  if (z.akt !== p.akt || z.nr !== p.nr) { const jetzt = performance.now() / 1000, a = jetzt - z.seit; z.seit = z.akt === 'last' && p.akt === 'won' && a > BRUCH ? z.seit + BRUCH : jetzt; z.akt = p.akt; z.nr = p.nr; }
  useEffect(() => schau(), []);
  useEffect(() => { api.current?.wach((DAUER[p.akt] + (p.verz ?? 0) + 4) * 1000); }, [p.akt, p.nr]);
  useLayoutEffect(() => {
    const el = cv.current!, stil = getComputedStyle(el), ganz = () => Math.min(1.6, Math.sqrt(1.6e6 / Math.max(1, innerWidth * innerHeight))); z.farben = [1, 2, 3, 4].map(i => lin(stil.getPropertyValue(`--w${i}`).trim() || '#12707f')) as Spiel['farben'];
    const spiel = (q: KinoP, a: number, t: number, asp: number): Spiel => { const { p: P } = state(), morph = P.avatar.morph in MORPHS ? P.avatar.morph : 'rosa'; return { wer: q.wer, akt: q.akt, a, t, asp, druck: z.druck, stufe: Math.max(1, Math.min(6, q.stufe ?? 1)), wut: !!q.wut, alb: !!q.alb, arme: q.arme, flecken: q.flecken, bx: z.bx, by: z.by, wahl: z.wahl, lit: q.lit, lotte: { pal: MORPHS[morph], morph, item: P.avatar.item, step: Math.max(1, lotteStep(P)) }, farben: z.farben! }; };
    /** Das Standbild entsteht schon beim Anlauf, damit beim Einschlag nichts ruckelt */
    const heft = (q: KinoP, w: number, h: number): HTMLCanvasElement | null => { const key = `${q.wer}|${q.nr}|${w}|${h}`; if (z.comic?.key === key) return z.comic.cv; const s = szeneVon(spiel(q, EINSCHLAG.last + .001, 10, w / h)), roh = document.createElement('canvas'); roh.width = w; roh.height = h; const g = roh.getContext('2d'), da = !!g && kino(g, s, w, h); z.comic = { key, cv: da ? comicBild(roh, w, h, s.mitte ?? [.5, .4], RUF[q.wer]) : null }; return z.comic.cv; };
    let letzte: Dreh | null = null;
    api.current = auftritt(el, (t, dt) => {
      const q = f.current, a = Math.max(0, t - z.seit - (q.verz ?? 0)), w = el.width, h = el.height; z.T += dt; const k = Math.min(1, dt * 5); z.druck += (q.druck - z.druck) * k; z.wahl += ((q.wahl ?? 0) - z.wahl) * Math.min(1, dt * 4);
      const [fx, fy, frei] = blickZu(el, t * 1000); z.bx += ((frei ? fx : Math.sin(z.T * .7) * .3) - z.bx) * k; z.by += ((frei ? fy : 0) - z.by) * k;
      if (q.akt === 'last' && a > .3 && a < EINSCHLAG.last) heft(q, w, h);
      const s = szeneVon(spiel(q, a, z.T, w / h)); s.k.yaw += kipp.x * .22; s.schlicht = geraet() >= 2; letzte = s;
      if (s.x === undefined || (q.akt === 'last' && s.x > 2.2)) return s;
      const bruch: Bruch = { key: `${q.wer}${q.nr}`, fest: () => heft(q, w, h), x: s.x, mitte: s.mitte ?? [.5, .4] }; return { ...s, bruch };
    }, { maler: kino as never, scharf: ganz(), danach: (g, w, h, t) => { if (letzte && (letzte.x === undefined || letzte.x > 1)) spiralen(g, letzte, w, h, t); } });
    api.current?.wach(9000); return () => { api.current?.ende(); api.current = null; z.comic = null; };
  }, []);
  return <div class="bkino" role="img" aria-label={p.name} data-akt={p.akt} data-stufe={p.akt === 'hit' ? p.stufe : undefined}><canvas ref={cv} class="bkino-c" aria-hidden="true" /></div>;
}
/** Benommen: In den Augen drehen sich Spiralen */
function spiralen(g: CanvasRenderingContext2D, s: Dreh, w: number, h: number, t: number) {
  if (s.schlaff < .55) return; const K = s.k; s.augen.forEach((o, i) => { const zu = o.n[0] * Math.sin(K.yaw) * Math.cos(K.pitch) + o.n[1] * Math.sin(K.pitch) + o.n[2] * Math.cos(K.yaw) * Math.cos(K.pitch); if (zu < .3) return; const [x, y] = imBild(K, w / h, o.p), e = h / 2 / K.halb * .84; g.save(); g.translate(x * w, y * h); g.rotate(t * 3 * (i ? -1 : 1)); g.beginPath(); for (let k = 0; k < 44; k++) { const c = k * .36, r = e * .0036 * k; g.lineTo(Math.cos(c) * r, Math.sin(c) * r); } g.strokeStyle = '#2b1a33'; g.lineWidth = e * .042; g.lineCap = 'round'; g.stroke(); g.restore(); });
}
export type { BM };
