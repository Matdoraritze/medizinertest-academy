import { useEffect, useRef, useState } from 'preact/hooks';
import { Gefaess } from '../components/gefaess';
import { Icon } from '../components/icons';
import { useZeigen } from '../components/player';
import { FachZeile } from '../components/fachtext';
import { inline } from '../components/rich';
import { DayNext } from '../components/tag';
import { Tauchraum } from '../components/tauchraum';
import { Btn } from '../components/ui';
import { REISEN, type Reise } from '../core/reisen';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { drillDone } from '../state/store';
import { DrillEnd } from './calc';
import { Gone } from './lesson';

export function ReiseScreen({ id }: { id: string }) { const [n, set] = useState(0), r = REISEN.find(x => x.id === id); return r ? <Unterwegs key={`${id}${n}`} R={r} neu={() => set(n + 1)} /> : <Gone text="Diese Reise gibt es nicht." to="/ausprobieren" />; }
function Unterwegs({ R, neu }: { R: Reise; neu: () => void }) {
  const [i, setI] = useState(-1), [ord] = useState(() => { const r = new Rng(newSeed()); return R.s.map(() => r.shuffle([0, 1, 2])); }), [weg, setWeg] = useState<number[]>([]), [da, setDa] = useState(false), [gut, setGut] = useState(0), [ab, setAb] = useState(false), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), t0 = useRef(Date.now()), warte = useRef(0);
  useEffect(() => () => clearTimeout(warte.current), []); useEffect(() => scrollTo(0, 0), [i, !!end]); useZeigen(da || weg.length > 0);
  const st = R.s[Math.max(0, i)], vor = i <= 0 ? R.start.o2 : R.s[i - 1].o2, o2 = da ? st.o2 : vor;
  const waehl = (k: number) => { if (da || weg.includes(k)) return; if (k) { play('wrong'); setWeg([...weg, k]); return; } play('right'); setDa(true); if (!weg.length) setGut(gut + 1); };
  const los = () => { setAb(true); play('bubble'); warte.current = window.setTimeout(() => { setAb(false); if (i + 1 < R.s.length) { setWeg([]); setDa(false); setI(i + 1); return; } play(gut / R.s.length >= .8 ? 'pass' : 'pearl'); setEnd(drillDone(`reise:${R.id}`, Math.round(gut / R.s.length * 100), { xp: gut * 3, n: R.s.length, ok: gut, secs: Math.min(900, (Date.now() - t0.current) / 1000) })); }, reduced() ? 0 : 420); };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key !== 'Enter' || !da || end || (e.target as HTMLElement).closest('button,a') || document.querySelector('.sheet')) return; los(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  if (end) return <DrillEnd title={`${gut} von ${R.s.length}`} sub={R.ende} {...end} mood={gut / R.s.length >= .8 ? 'wow' : 'happy'} stats={[]} actions={<><DayNext /><Btn full kind="soft" to={R.practice}>{R.label}</Btn><Btn full kind="ghost" onClick={neu}>Noch einmal reisen</Btn></>}><section class="card rs-w"><h2>Dein Weg</h2><ol>{R.s.map((s, k) => <li key={k}><b>{s.n}</b><p>{inline(s.ex)}</p></li>)}</ol></section></DrillEnd>;
  return <Tauchraum w={R.w} h={R.title} cls={`rs tief ${ab ? 'weiter' : ''}`} raus="/ausprobieren" frag={i > 0} v={(Math.max(0, i) + (da ? 1 : 0)) / R.s.length} tag={<span class="tag"><span>O<sub>2</sub> {o2}&nbsp;%</span></span>} bild={<Gefaess key={Math.max(0, i)} ort={st.ort} o2={o2} />}
    dock={i < 0 ? <Btn full onClick={los}>Losschwimmen</Btn> : da ? <Btn full onClick={los}>{i + 1 < R.s.length ? 'Weiterschwimmen' : 'Ankommen'}</Btn> : undefined}>
    <main class="play-main" key={i}><div class="rs-c">{i < 0 ? <><h2>{R.title}</h2><p>{inline(R.start.t)}</p><p class="mut">{R.s.length} Stationen, an jeder entscheidest du.</p></>
      : <><p class="rs-n">Station {i + 1}</p><h2>{st.n}</h2>{!da && <p>{inline(st.t)}</p>}<h3>{inline(st.q)}</h3><div class="opts">{ord[i].map((k, n) => { const falsch = weg.includes(k), ok = da && k === 0; return (!da || ok) && <button type="button" key={k} disabled={da || falsch} class={`opt ${ok ? 'ok' : falsch ? 'no' : ''}`} onClick={() => waehl(k)}><span class="ol">{ok ? <Icon n="check" s={18} w={3} /> : falsch ? <Icon n="x" s={18} w={3} /> : 'ABC'[n]}</span><span class="ot">{inline(st.o[k][0])}{falsch && !da && <small>{inline(st.o[k][1])}</small>}</span></button>; })}</div>
        {da ? <div class="bild-a ok" role="status"><b>{weg.length ? 'Jetzt stimmt der Weg' : 'Gleich richtig abgebogen'}</b><p><FachZeile t={st.ex} titel={st.n} /></p>{st.last && <p class="rs-la">An Bord: {st.last}</p>}</div> : weg.length > 0 && <div class="bild-a no sr" role="status">{st.o[weg[weg.length - 1]][1]} Versuch es noch einmal.</div>}</>}</div></main></Tauchraum>;
}
