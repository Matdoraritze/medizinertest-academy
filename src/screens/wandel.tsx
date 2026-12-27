import { useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { useZeigen } from '../components/player';
import { FachZeile } from '../components/fachtext';
import { inline } from '../components/rich';
import { Btn, Head } from '../components/ui';
import { Schieber, WandelBild } from '../components/wandel';
import { WANDEL, WANDELN, type Wandel } from '../core/wandel';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { drillDone, useStore } from '../state/store';
import { Gone } from './lesson';

export function Wandeln() {
  const { p } = useStore(), n = WANDEL.filter(w => p.rec[`krank:${w.id}`] !== undefined).length;
  return <div class="page"><Head title="Gesund und krank" back="/ausprobieren" sub={n ? `${n} von ${WANDEL.length} angesehen` : 'Schieb die Kante übers Bild und sieh den Unterschied'} />
    <div class="bilds">{WANDEL.map(w => <a key={w.id} class="bildl" href={`#/wandel/${w.id}`} onClick={() => play('tap')}><span class="bl-th wd-t" aria-hidden="true"><WandelBild id={w.id} krank /><span class="wd-o"><WandelBild id={w.id} krank={false} /></span></span><b>{w.t}</b><small>{w.k}</small>{p.rec[`krank:${w.id}`] !== undefined && <span class="bl-s">Angesehen</span>}</a>)}</div></div>;
}
export function WandelScreen({ id }: { id: string }) { const w = WANDELN.get(id); return w ? <Vergleich key={id} w={w} /> : <Gone text="Diesen Vergleich gibt es nicht." to="/wandel" />; }
function Vergleich({ w }: { w: Wandel }) {
  const [ord] = useState(() => new Rng(newSeed()).shuffle([0, 1, 2])), [weg, setWeg] = useState<number[]>([]), [da, setDa] = useState(false), next = WANDEL[(WANDEL.indexOf(w) + 1) % WANDEL.length]; useZeigen(da);
  const waehl = (k: number) => { if (da || weg.includes(k)) return; if (k) { play('wrong'); setWeg([...weg, k]); return; } play('right'); setDa(true); drillDone(`krank:${w.id}`, weg.length ? 50 : 100, { xp: weg.length ? 2 : 4, n: 1, ok: weg.length ? 0 : 1, secs: 30 }); };
  return <div class="page wdp" data-w={w.w}><Head title={w.t} back="/wandel" sub={`Gesund und mit ${w.m ?? w.k}`} />
    <div class="rg-g"><div class="rg-l"><Schieber id={w.id} krank={w.k} /></div>
      <div class="rg-t"><dl class="wd-d"><div><dt>Gesund</dt><dd><FachZeile t={w.g} titel={w.t} max={2} /></dd></div><div><dt>{w.k}</dt><dd><FachZeile t={w.x} titel={`${w.t} ${w.g}`} max={2} /></dd></div><div><dt>Was das ausmacht</dt><dd><FachZeile t={w.f} titel={`${w.t} ${w.g} ${w.x}`} max={2} /></dd></div></dl>
        <section class="wd-q"><h2>{w.q}</h2><div class="opts">{ord.map((k, n) => { const falsch = weg.includes(k), ok = da && k === 0; return (!da || ok) && <button type="button" key={k} disabled={da || falsch} class={`opt ${ok ? 'ok' : falsch ? 'no' : ''}`} onClick={() => waehl(k)}><span class="ol">{ok ? <Icon n="check" s={18} w={3} /> : falsch ? <Icon n="x" s={18} w={3} /> : 'ABC'[n]}</span><span class="ot">{inline(w.o[k][0])}{falsch && !da && <small>{inline(w.o[k][1])}</small>}</span></button>; })}</div>
          <div role="status">{da && <p class="wd-e"><FachZeile t={w.ex} titel={`${w.t} ${w.g} ${w.x} ${w.f}`} /></p>}</div>{da && <Btn full to={`/wandel/${next.id}`}><span class="dn">Weiter<small>{next.t}: {next.k}</small></span></Btn>}</section></div></div></div>;
}
