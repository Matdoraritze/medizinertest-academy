import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { CoralArt, kindOf } from '../components/coral';
import { Icon } from '../components/icons';
import { LiveLotte } from '../components/lotte';
import { Tauchraum } from '../components/tauchraum';
import { Btn } from '../components/ui';
import { Scene } from '../components/world';
import { mond, mondPfad } from '../core/himmel';
import { raffer, SPANNE } from '../core/zeitraffer';
import { fromKey, longDate } from '../lib/date';
import { malFisch, rgb, type Kleid } from '../lib/fisch';
import { fmt, plural } from '../lib/format';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { state, today } from '../state/store';
import { Gone } from './lesson';

const DAUER = 10, PI = Math.PI, FARBE: Kleid[] = [['#ff7a4d', '#d9542f', '#ffd9b0', '#ffb347', '#ffffff'], ['#3f7fd6', '#28549c', '#cfe4ff', '#ffd257', ''], ['#ffc84a', '#e39a22', '#fff0c2', '#ff8f5a', ''], ['#e2607c', '#b63d5b', '#ffd7df', '#ffb3c1', '#ffffff']].map(([k, r, b, f, s]) => ({ k: rgb(k), r: rgb(r), b: rgb(b), f: rgb(f), ...(s ? { s: rgb(s) } : {}) }));
/** Plätze in drei Reihen: hinten klein, vorn groß. Die am meisten geübten Themen stehen vorn in der Mitte. */
const PLATZ = (() => { const l: { x: number; y: number; g: number; r: number }[] = []; for (let i = 0; i < 21; i++) { const r = 2 - Math.floor(i / 7), q = i % 7, s = [0, -1, 1, -2, 2, -3, 3][q], w = Math.sin(i * 12.9898) * 43758.5453, z = w - Math.floor(w); l.push({ x: 50 + s * [12.4, 13.4, 14.4][r] + (r === 1 ? 5 : 0) + (z - .5) * 4, y: [35, 21, 5][r] + Math.abs(s) * [1.1, 1.3, .9][r] + (z - .5) * 2, g: [19, 25, 32][r] * (.9 + z * .2), r }); } return l; })();
/** Vier Wochen Lernen wachsen in zehn Sekunden. Der Regler spult vor und zurück. */
export function Zeitraffer() {
  const S = state(), R = useMemo(() => raffer(S.p, S.days, S.attempts, today()), []), still = reduced(), [tag, setTag] = useState(still ? SPANNE : 0), [an, setAn] = useState(!still), ort = useRef(still ? SPANNE : 0), kor = useRef<(HTMLSpanElement | null)[]>([]), cv = useRef<HTMLCanvasElement>(null), buehne = useRef<HTMLDivElement>(null), spielt = useRef(!still); spielt.current = an;
  useEffect(() => {
    if (!R) return; const g = cv.current!.getContext('2d')!; let raf = 0, vor = 0, letzt = -1, W = 0, H = 0, d = 1;
    const k = R.k.map(() => 0), kv = R.k.map(() => 0), ziel = (b: number, i: number) => { const m = R.bilder[b].m[i]; return m < 0 ? 0 : .4 + .6 * Math.min(1, m / .85); }, bl: { x: number; y: number; r: number; l: number; s: number; t: number }[] = [], fi = Array.from({ length: 7 }, (_, i) => ({ x: i % 2 ? 1.2 : -.2, y: .2 + (i * .37 % 1) * .34, t: i * 1.7, da: 0, r: i % 2 ? -1 : 1, kl: FARBE[i % 4], g: 13 + (i * 5) % 9 }));
    const c = cv.current!, mess = () => { W = c.clientWidth; H = c.clientHeight; d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; }; mess(); const ro = new ResizeObserver(mess); ro.observe(c);
    const stell = (i: number) => { const e = kor.current[i]; if (e) e.style.transform = `scale(${Math.max(0, k[i]).toFixed(3)})`; };
    const wechsel = (b: number) => { const B = R.bilder[b], vorw = b === letzt + 1; setTag(b); let n = 0; R.k.forEach((_, i) => { const e = kor.current[i]?.firstElementChild as SVGElement | null; e?.style.setProperty('--v', `${Math.round(Math.max(.05, B.v[i]) * 100)}%`); if (vorw && B.neu[i] && !still) { kv[i] += 2.6; n++; const q = PLATZ[i]; for (let z = 0; z < 4 && bl.length < 90; z++) bl.push({ x: q.x / 100 + (Math.random() - .5) * .08, y: 1 - q.y / 100 - q.g / 900 - Math.random() * .07, r: 2 + Math.random() * 4.5, l: -Math.random() * .3, s: Math.random() * 6, t: .1 + Math.random() * .12 }); } }); if (n && spielt.current) play('bubble', 0, Math.min(14, Math.round(B.themen / Math.max(1, R.themen[1]) * 12))); letzt = b; };
    const lauf = (now: number) => {
      if (!buehne.current) return; raf = requestAnimationFrame(lauf); const echt = Math.min(.3, vor ? (now - vor) / 1000 : 0), dt = Math.min(.04, echt); vor = now; if (spielt.current && !document.hidden) { ort.current = Math.min(SPANNE, ort.current + echt * SPANNE / DAUER); if (ort.current >= SPANNE) { spielt.current = false; setAn(false); play('pearl'); } }
      const b = Math.round(ort.current); if (b !== letzt) wechsel(b); for (let i = 0; i < k.length; i++) { const z = ziel(b, i); if (still) { k[i] = z; stell(i); continue; } if (Math.abs(z - k[i]) < .001 && Math.abs(kv[i]) < .004) continue; kv[i] += ((z - k[i]) * 95 - kv[i] * 11) * dt; k[i] += kv[i] * dt; stell(i); }
      if (still) return; const u = ort.current / SPANNE; buehne.current!.style.transform = `scale(${(1.34 - .34 * (1 - (1 - u) ** 2)).toFixed(4)})`;
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); const frisch = R.bilder[b].v.filter(x => x >= 1).length, soll = Math.min(7, Math.ceil(frisch / 2.4));
      fi.forEach((f, i) => { f.da += ((i < soll ? 1 : 0) - f.da) * dt * 1.4; if (f.da < .02) { f.x = f.r > 0 ? -.15 : 1.15; return; } f.t += dt; f.x += f.r * dt * (.045 + i * .006); if (f.x > 1.16) f.r = -1; if (f.x < -.16) f.r = 1; malFisch(g, { x: f.x * W, y: (f.y + Math.sin(f.t * 1.1) * .012) * H, l: f.g * Math.min(1.5, Math.max(1, W / 390)), dreh: f.r > 0 ? .25 : PI - .25, neig: Math.cos(f.t * 1.1) * .06 * f.r, ph: f.t * 8, lid: (f.t % 4.3) < .12 ? .1 : 1, mund: 0, blick: [f.r, .4], dunst: .12 + (i % 3) * .16 }, f.kl, [96, 186, 200]); });
      for (let i = bl.length; i--;) { const q = bl[i]; q.l += dt; if (q.l < 0) continue; if (q.l > 1.7) { bl.splice(i, 1); continue; } g.globalAlpha = Math.min(1, (1.7 - q.l) * 1.6) * .8; g.strokeStyle = '#fff'; g.lineWidth = 1.3; g.beginPath(); g.arc((q.x + Math.sin(q.l * 6 + q.s) * .008) * W, (q.y - q.l * q.t) * H, q.r, 0, 7); g.stroke(); g.fillStyle = '#ffffff33'; g.fill(); g.globalAlpha = 1; }
    };
    raf = requestAnimationFrame(lauf); return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [R]);
  if (!R) return <Gone text="Für den Zeitraffer braucht dein Riff ein paar Tage. Lerne an zwei verschiedenen Tagen, dann kannst du ihm beim Wachsen zusehen." to="/riff" />;
  const B = R.bilder[tag], ende = !an && tag === SPANNE, max = Math.max(1, ...R.bilder.map(b => b.n)), M = mond(new Date(fromKey(B.day).getTime() + 22 * 36e5)), neu = R.themen[1] - R.themen[0];
  const spul = (v: number) => { ort.current = v; setAn(false); }, los = () => { if (ort.current >= SPANNE) ort.current = 0; setAn(!an); };
  return <Tauchraum w="see" h="Riff im Zeitraffer" v={tag / SPANNE} raus="/riff" cls="raf" bild={<Scene w="see" wide cls="raf-sc" licht={{ boden: .2, netz: .5 }} />}
    dock={<div class="raf-dock"><div class="raf-l"><span aria-hidden="true">{R.bilder.map((b, i) => <i key={b.day} class={`${b.n ? '' : 'nil'} ${i <= tag ? 'an' : ''}`} style={{ height: `${b.n ? 14 + b.n / max * 86 : 6}%` }} />)}</span><label class="slider"><input type="range" min="0" max={SPANNE} step="1" value={tag} aria-label="Tag wählen" aria-valuetext={`${longDate(B.day)}, ${plural(B.themen, 'Thema', 'Themen')}`} style={{ '--p': `${tag / SPANNE * 100}%` } as Record<string, string>} onInput={e => spul(+e.currentTarget.value)} /></label></div>
      <div class="raf-k">{!still && <Btn kind="soft" onClick={los}><Icon n={an ? 'pause' : ende ? 'loop' : 'play'} s={20} /> {an ? 'Anhalten' : ende ? 'Noch einmal' : 'Abspielen'}</Btn>}<Btn to="/riff">Zum Riff</Btn></div></div>}>
    <main class="raf-m"><div class="raf-t" aria-live={an ? 'off' : 'polite'}>{ende ? <><h2>{neu > 0 ? `Von ${R.themen[0]} auf ${plural(R.themen[1], 'Thema', 'Themen')}` : `${plural(R.themen[1], 'Thema', 'Themen')} in deinem Riff`}</h2><p>Gewachsen aus {fmt(R.n)} {R.n === 1 ? 'Aufgabe' : 'Aufgaben'} an {plural(R.aktiv, 'Tag', 'Tagen')}</p></> : <><h2>{tag === SPANNE ? 'Heute' : tag === SPANNE - 1 ? 'Gestern' : `Vor ${SPANNE - tag} Tagen`}</h2><p>{longDate(B.day)}{B.n ? `, ${plural(B.n, 'Aufgabe', 'Aufgaben')}` : ''}</p></>}<svg class="raf-mond" viewBox="-14 -14 28 28" aria-hidden="true"><circle r="12" /><path d={mondPfad(M.phase, 12)} /></svg></div>
      <div class="raf-b"><div class="raf-r" ref={buehne}>{[0, 1, 2].map(r => <div key={r} class={`raf-z z${r}`}><svg viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path d={['M0 90V38C60 14 120 26 190 18s130 4 210 22V90Z', 'M0 90V34C70 30 110 8 200 16s150-6 200 14V90Z', 'M0 90V30C50 12 130 24 210 14s140 12 190 4V90Z'][r]} /></svg></div>)}
        {R.k.map((c, i) => { const q = PLATZ[i]; return <span key={c.area + c.skill} class={`raf-c r${q.r}`} data-w={c.area} style={{ left: `${q.x}%`, bottom: `${q.y}%`, width: `${q.g}%` }} title={c.name}><span ref={e => { kor.current[i] = e; }}><CoralArt kind={kindOf(c.area + c.skill)} m={1} v={1} /></span></span>; })}</div>
        <canvas ref={cv} aria-hidden="true" /><span class="raf-lo"><LiveLotte mood={ende ? 'begeistert' : an ? 'staunend' : 'neugierig'} size={104} morph={S.p.avatar.morph} item={S.p.avatar.item} /></span></div></main></Tauchraum>;
}
