import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { KleinBild } from '../components/klein';
import { useZeigen } from '../components/player';
import { FachZeile } from '../components/fachtext';
import { inline } from '../components/rich';
import { DayNext } from '../components/tag';
import { Tauchraum } from '../components/tauchraum';
import { Btn, Head } from '../components/ui';
import { BIS, DINGE, laenge, punkte, stufeBei, STUFEN, VON } from '../core/klein';
import { fmt } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { drillDone, useStore } from '../state/store';
import { DrillEnd } from './calc';

/** Zoom, der sich auch selbst fahren kann */
function useZoom(start: number): [number, (z: number) => void, (ziel: number, ms: number) => void] {
  const [Z, set] = useState(start), cur = useRef(start), raf = useRef(0); useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const setz = (z: number) => { cancelAnimationFrame(raf.current); cur.current = z; set(z); };
  return [Z, setz, (ziel, ms) => { cancelAnimationFrame(raf.current); if (reduced()) return setz(ziel); const a = cur.current, t0 = performance.now(), f = (t: number) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; cur.current = a + (ziel - a) * e; set(cur.current); if (k < 1) raf.current = requestAnimationFrame(f); }; raf.current = requestAnimationFrame(f); }];
}
const Regler = ({ Z, setZ, text, aus }: { Z: number; setZ: (z: number) => void; text: string; aus?: boolean }) => { const p = (VON - Z) / (VON - BIS) * 100; return <label class="slider kl-r"><span><b>Zoom</b></span><input type="range" min={0} max={1000} disabled={aus} value={Math.round(p * 10)} aria-valuetext={text} style={{ '--p': `${p}%` } as Record<string, string>} onInput={e => setZ(VON - +e.currentTarget.value / 1000 * (VON - BIS))} /></label>; };

/** Mit einer Bewegung vom Menschen bis zum Atomkern */
export function Klein() {
  const { p } = useStore(), [Z, setZ, fahr] = useZoom(VON), i = stufeBei(Z), s = STUFEN[i], war = useRef(i), best = p.rec.klein, [los, setLos] = useState(false);
  useEffect(() => { if (war.current !== i) { play(i > war.current ? 'bubble' : 'tick'); war.current = i; } }, [i]);
  const geh = (k: number) => { play('linse'); setLos(true); fahr(STUFEN[k].S, k > 9 || i > 9 ? 3200 : 1700); };
  return <div class="page rg kl" data-w="natwi"><Head title="Reise ins Kleine" back="/ausprobieren" sub="Zieh nach oben, dann geht es hinein" />
    <div class="rg-g"><div class="rg-l"><KleinBild Z={Z} setZ={z => { setLos(true); setZ(z); }} label="Zoombild. Mit den Pfeiltasten hoch und runter fährst du hinein und heraus." /><Regler Z={Z} setZ={z => { setLos(true); setZ(z); }} text={`${s.n}, Bild ${laenge(10 ** Z)} breit`} /></div>
      <div class="rg-t"><div class="rg-w" aria-live={los ? 'polite' : 'off'}><div key={s.id}><h2>{s.n}</h2><p class="kl-g">{s.g}</p><p><FachZeile t={s.t} titel={s.n} /></p></div></div>
        <div class="bild-b"><button type="button" class="round" aria-label="Eine Stufe größer" disabled={i === 0} onClick={() => geh(i - 1)}><Icon n="left" s={22} /></button><span>{i + 1} von {STUFEN.length}</span><button type="button" class="round" aria-label="Eine Stufe kleiner" disabled={i === STUFEN.length - 1} onClick={() => geh(i + 1)}><Icon n="right" s={22} /></button></div>
        <Btn full to="/klein/schaetzen">{best === undefined ? 'Größen schätzen' : `Größen schätzen, Rekord ${fmt(best)} %`}</Btn></div></div></div>;
}

const RUNDEN = 8, BALKEN = .5;
export function KleinRaten() { const [n, set] = useState(0); return <Raten key={n} neu={() => set(n + 1)} />; }
function Raten({ neu }: { neu: () => void }) {
  const [l] = useState(() => new Rng(newSeed()).shuffle(DINGE).slice(0, RUNDEN)), [i, setI] = useState(0), [Z, setZ, fahr] = useZoom(-2.4), [tipp, setT] = useState<number | null>(null), [erg, setE] = useState<number[]>([]), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), t0 = useRef(Date.now());
  const d = l[i], wert = 10 ** Z * BALKEN, da = tipp !== null, pkt = erg.reduce((a, b) => a + b, 0), text = laenge(wert, 1); useZeigen(da); useEffect(() => scrollTo(0, 0), [!!end]);
  const pruef = () => { const k = punkte(wert, d.m); setT(wert); setE([...erg, k]); play(k === 1 ? 'right' : k ? 'pearl' : 'wrong'); fahr(Math.log10(d.m / BALKEN), 1300); };
  const weiter = () => { play('tap'); if (i + 1 < RUNDEN) { setI(i + 1); setT(null); fahr(-2.4, 900); return; } const s = Math.round(pkt / RUNDEN * 100); play(s >= 75 ? 'pass' : 'pearl'); setEnd(drillDone('klein', s, { xp: Math.round(pkt * 3), n: RUNDEN, ok: erg.filter(x => x === 1).length, secs: Math.min(900, (Date.now() - t0.current) / 1000) })); };
  const w$ = useRef(weiter); w$.current = weiter; useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key !== 'Enter' || end || (e.target as HTMLElement).closest('button,a') || document.querySelector('.sheet')) return; if (da) w$.current(); else pruef(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  if (end) return <DrillEnd title={`${fmt(pkt)} von ${RUNDEN}`} sub="Volle Punkte gibt es, wenn du höchstens um das Dreifache danebenliegst." {...end} mood={pkt / RUNDEN >= .75 ? 'wow' : 'happy'} stats={[]} actions={<><DayNext /><Btn full kind="soft" onClick={neu}>Noch acht schätzen</Btn><Btn full kind="ghost" to="/klein">Zur Reise ins Kleine</Btn></>}><section class="card rs-w"><h2>Die echten Größen</h2><ol>{l.map((x, k) => <li key={k}><b>{x.q}{erg[k] === 1 ? ' Getroffen' : ''}</b><p>{inline(x.ex)}</p></li>)}</ol></section></DrillEnd>;
  const k = da ? erg[erg.length - 1] : 0, f = da ? Math.max(tipp / d.m, d.m / tipp) : 1;
  return <Tauchraum w="natwi" h="Größen schätzen" cls="rgs" raus="/klein" frag={i > 0} v={(i + (da ? 1 : 0)) / RUNDEN} tag={<span class="tag">{i + 1} von {RUNDEN}</span>} dock={da ? <Btn full onClick={weiter}>{i + 1 < RUNDEN ? 'Weiter' : 'Zum Ergebnis'}</Btn> : <Btn full onClick={pruef}>{text}, so groß</Btn>}>
    <main class="play-main"><h2 class="rg-q">{d.q}</h2><KleinBild Z={Z} setZ={setZ} aus={da} schilder={false} balken={BALKEN} label="Zoombild mit Balken. Pfeiltasten hoch und runter ändern die Länge." /><Regler Z={Z} setZ={setZ} text={text} aus={da} />
      <div class={`rg-f ${da ? (k ? 'ok' : 'no') : ''}`} role="status">{da ? <><b>{k === 1 ? 'Getroffen' : k ? 'Knapp daneben' : 'Weit daneben'}. Du: {laenge(tipp, 1)}{f >= 1.5 ? `, ${fmt(f < 10 ? Math.round(f) : +f.toPrecision(1))}-mal zu ${tipp > d.m ? 'groß' : 'klein'}` : ''}</b><p><FachZeile t={d.ex} /></p></> : <p>Zoome, bis der Balken unten so lang ist.</p>}</div></main></Tauchraum>;
}
