import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { DekoArt } from '../components/deko';
import { Flasche } from '../components/flasche';
import { AreaIcon, Icon } from '../components/icons';
import { LiveLotte } from '../components/lotte';
import { useDay } from '../components/tag';
import { Tauchraum } from '../components/tauchraum';
import { Btn } from '../components/ui';
import { Port, Rays, Waterline } from '../components/world';
import { dayNum } from '../core/bilder';
import { vorschau, type Wochentag } from '../core/montag';
import { shortDate, weekday } from '../lib/date';
import { ease } from '../lib/ease';
import { malFisch, rgb, type Kleid } from '../lib/fisch';
import { plural } from '../lib/format';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { dayInput, patch, state } from '../state/store';

const DAUER = 10, SCHWARM: Kleid = { k: rgb('#7fc4d1'), r: rgb('#3f8596'), b: rgb('#d8f2f4'), f: rgb('#5aa7b6') };
/** Was im Bullauge des Tages zu sehen ist */
const Fenster = ({ t }: { t: Wochentag }) => t.dazu.some(d => d.k === 'post') ? <span class="mf-d"><Flasche w={74} /></span> : <span class="mf-d"><Port w={t.was.area ?? (t.was.k === 'simulation' || t.was.k === 'test' ? 'tief' : 'see')} size={176} />{t.was.k !== 'lektion' && <Icon n={t.was.icon} s={64} />}{t.dazu.some(d => d.k === 'truhe') && <i class="mf-t"><DekoArt id="schatz" size={96} /></i>}</span>;
/** Montagsfilm: Lotte taucht am Seil durch die Woche. Zehn Sekunden, danach steht alles noch einmal als Liste da. */
export function Montagsfilm() {
  const V = useMemo(() => vorschau(dayInput(), state().days, [...state().review.values()]), []), { v } = useDay(), p = state().p, still = reduced(), S = useMemo(() => V.tage.filter(t => !t.vorbei), [V]), N = S.length + 1, [fertig, setF] = useState(still), [stand, setStand] = useState(0), [runde, setR] = useState(0);
  const welt = useRef<HTMLDivElement>(null), grund = useRef<HTMLDivElement>(null), lot = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), seil = useRef<HTMLElement>(null), next = v.steps[v.cur];
  useEffect(() => { patch({ rec: { ...state().p.rec, montag: dayNum(V.from) } }); }, []);
  useEffect(() => {
    if (fertig) return; const g = cv.current!.getContext('2d')!; let raf = 0, vor = 0, t = 0, W = 0, H = 0, d = 1, st = -1, weich = 0, y0 = 0;
    const bl = Array.from({ length: 46 }, (_, i) => ({ x: (i * .7549) % 1, y: (i * .5698) % 1, r: 1.4 + (i * 7 % 10) * .55, z: .5 + (i * 3 % 7) / 7 })), sw = Array.from({ length: 11 }, (_, i) => ({ x: -(i * .7549 % 1) * .7, y: (i * .5698 % 1 - .5) * .26, g: 8 + (i * 5) % 7 }));
    const c = cv.current!, mess = () => { W = c.clientWidth; H = c.clientHeight; d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; }; mess(); const ro = new ResizeObserver(mess); ro.observe(c);
    const lauf = (now: number) => {
      if (!welt.current) return; raf = requestAnimationFrame(lauf); if (document.hidden) { vor = 0; return; } const echt = Math.min(.3, vor ? (now - vor) / 1000 : 0), dt = Math.min(.04, echt); vor = now; t += echt; if (t >= DAUER) { play('pearl'); setF(true); return; }
      // Jede Station hält kurz an, dazwischen reißt es Lotte nach unten
      const q = t / DAUER * N, i = Math.min(N - 1, Math.floor(q)), y = Math.min(N - 1, i + ease((q - i - .56) / .44)), tempo = dt ? (y - y0) / dt : 0; y0 = y; weich += (tempo - weich) * Math.min(1, dt * 7); if (Math.round(y) !== st) { st = Math.round(y); setStand(st); play(st ? 'wisch' : 'drip', 0, -st); }
      welt.current!.style.transform = `translate3d(0,${(-y * 100 / (N + .001)).toFixed(3)}%,0)`; grund.current!.style.transform = `translate3d(0,${(-y / (N - 1) * 75).toFixed(3)}%,0)`; seil.current!.style.backgroundPositionY = `${(-y * H).toFixed(1)}px`; lot.current!.style.transform = `translate3d(${(Math.sin(t * 1.3) * 10).toFixed(1)}px,${(weich * -13).toFixed(1)}px,0) rotate(${(Math.sin(t * 1.7) * 4 + weich * 5).toFixed(1)}deg) scaleY(${(1 + Math.min(.16, weich * .06)).toFixed(3)})`;
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.strokeStyle = '#d9f6fa'; g.lineCap = 'round'; for (const b of bl) { b.y -= (weich * .62 * b.z + .03) * dt; if (b.y < -.1) { b.y += 1.2; b.x = Math.random(); } const L = Math.max(0, weich) * 34 * b.z; g.globalAlpha = .22 + .3 * b.z; g.lineWidth = L > 5 ? b.r * .8 : 1.2; g.beginPath(); if (L > 5) { g.moveTo(b.x * W, b.y * H); g.lineTo(b.x * W, b.y * H + L); } else g.arc(b.x * W, b.y * H, b.r, 0, 7); g.stroke(); } g.globalAlpha = 1;
      const zug = (t - DAUER * .42) / 2.6; if (zug > 0 && zug < 1.2) for (const f of sw) malFisch(g, { x: (zug * 2 + f.x) * W, y: (.62 + f.y - weich * .1) * H, l: f.g, dreh: .15, neig: -.05, ph: t * 14 + f.g, lid: 1, mund: 0, blick: [1, 0], dunst: .3 }, SCHWARM, [20, 92, 112]);
    };
    raf = requestAnimationFrame(lauf); return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [runde, fertig]);
  const ende = () => { play('tap'); setF(true); };
  return <Tauchraum w="see" h="Montagsfilm: deine Woche" v={fertig ? 1 : stand / N} raus="/" cls={`mf tief ${fertig ? 'aus' : ''}`} bild={<div class="mf-g" ref={grund} />} dock={fertig ? <div class="raf-k">{!still && <Btn kind="soft" onClick={() => { play('tap'); setStand(0); setR(runde + 1); setF(false); }}><Icon n="loop" s={20} /> Noch einmal</Btn>}<Btn to={next?.to ?? '/'}>{next ? 'Los geht’s' : 'Zur Startseite'}</Btn></div> : <Btn kind="soft" full onClick={ende}>Überspringen</Btn>}>
    {fertig ? <main class="mf-e"><h2>{V.lektionen ? `${plural(V.lektionen, 'neue Lektion', 'neue Lektionen')}` : 'Eine Woche zum Festigen'}</h2><p>{shortDate(V.from)} bis {shortDate(V.to)}{V.left > 0 ? `, noch ${plural(V.left, 'Tag', 'Tage')} bis zum Test` : ''}</p>
      <ol class="mf-l">{V.tage.map(t => <li key={t.day} class={`${t.vorbei ? 'vorbei' : ''} ${t.heute ? 'heute' : ''}`}><b>{weekday(t.day)}</b><span>{t.was.t}<small>{t.dazu.length ? t.dazu.map(d => d.t).join(', ') : t.was.s}</small></span>{t.was.area ? <AreaIcon a={t.was.area} s={22} /> : <Icon n={t.was.icon} s={22} />}</li>)}</ol></main>
      : <main class="mf-m" aria-hidden="true"><div class="mf-w" ref={welt} style={{ height: `${N * 100}%` }}>
          <section class="mf-0" style={{ height: `${100 / N}%` }}><div class="mf-h"><Waterline /><Rays /></div><div class="mf-x"><small>{shortDate(V.from)} bis {shortDate(V.to)}</small><strong>Deine Woche</strong></div></section>
          {S.map((t, i) => <section key={t.day} class={`${i % 2 ? 'l' : 'r'} ${stand === i + 1 ? 'da' : ''}`} style={{ height: `${100 / N}%` }}><em>{weekday(t.day)}</em><Fenster t={t} /><div class="mf-x"><small>{t.heute ? 'Heute' : t.name}</small><strong>{t.was.t}</strong><ul>{t.dazu.map(d => <li key={d.t}><Icon n={d.icon} s={20} />{d.t}</li>)}</ul></div></section>)}<svg class="mf-b" viewBox="0 0 400 90" preserveAspectRatio="none"><path class="b0" d="M0 90V40C60 14 120 30 190 20s130 4 210 22V90Z" /><path class="b1" d="M0 90V58C70 40 130 60 210 48s140 8 190 2V90Z" /></svg></div>
        <i class="mf-s" ref={seil} /><canvas ref={cv} /><div class="mf-lo" ref={lot}><LiveLotte mood={stand === 0 ? 'neugierig' : stand === N - 1 ? 'begeistert' : 'froh'} size={132} morph={p.avatar.morph} item={p.avatar.item} /></div></main>}</Tauchraum>;
}
