import { useEffect, useRef, useState } from 'preact/hooks';
import { FachZeile } from '../components/fachtext';
import { Icon } from '../components/icons';
import { Lotte } from '../components/lotte';
import { regie } from '../components/lotte3d';
import { useZeigen } from '../components/player';
import { inline } from '../components/rich';
import { Buehnenbild, useVorhang } from '../components/theater';
import { Btn, Head, useWidth } from '../components/ui';
import { STUECK, THEATER, type Schauspiel } from '../core/theater';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { drillDone, useStore } from '../state/store';
import { Gone } from './lesson';

/** Der Spielplan */
export function Theater() {
  const { p } = useStore(), n = THEATER.filter(s => p.rec[`buehne:${s.id}`] !== undefined).length;
  return <div class="page"><Head title="Lottes Theater" back="/ausprobieren" sub={n ? `${n} von ${THEATER.length} Stücken gesehen` : 'Sie verkleidet sich und spielt es dir vor'} />
    <ul class="th-pl">{THEATER.map(s => <li key={s.id}><a href={`#/theater/${s.id}`} onClick={() => play('tap')}><span class="th-k" aria-hidden="true"><Lotte still probe step={4} nah={.86} size={92} mood="froh" item={s.item} morph={p.avatar.morph} /></span><span><b>{s.title}</b><small>{s.sub}</small><small class="th-r">Lotte als {s.rolle}{p.rec[`buehne:${s.id}`] !== undefined ? ', gesehen' : ''}</small></span><Icon n="chev" s={18} /></a></li>)}</ul></div>;
}
export function TheaterScreen({ id }: { id: string }) { const s = STUECK.get(id); return s ? <Auffuehrung key={id} s={s} /> : <Gone text="Dieses Stück steht nicht auf dem Spielplan." to="/theater" />; }
function Auffuehrung({ s }: { s: Schauspiel }) {
  const { p } = useStore(), [ref, W] = useWidth(340), [zu, setZu] = useVorhang(), [k, setK] = useState(zu ? -1 : 0), [tipp, setTipp] = useState(false), [frage, setF] = useState(false), [ord] = useState(() => new Rng(newSeed()).shuffle([0, 1, 2])), [weg, setWeg] = useState<number[]>([]), [da, setDa] = useState(false), r = useRef(regie()), z = s.szenen[Math.max(0, k)], n = s.szenen.length, next = THEATER[(THEATER.indexOf(s) + 1) % THEATER.length], F = s.frage;
  useEffect(() => { if (!zu && k < 0) setK(0); }, [zu]); useZeigen(da);
  const akt = (a: 'hop' | 'bow') => { r.current.akt = a; r.current.seit = performance.now() / 1000; };
  const geh = (i: number) => { setTipp(false); if (i >= n) { play('wisch'); setZu(true); setF(true); return; } play(i > k ? 'tap' : 'tick'); setK(i); if (i > k) akt('hop'); };
  const waehl = (i: number) => { if (da || weg.includes(i)) return; if (i) { play('wrong'); setWeg([...weg, i]); return; } play('right'); setDa(true); drillDone(`buehne:${s.id}`, weg.length ? 50 : 100, { xp: weg.length ? 2 : 4, n: 1, ok: weg.length ? 0 : 1, secs: 45 }); setTimeout(() => { setZu(false); play('pass'); setTimeout(() => akt('bow'), reduced() ? 0 : 700); }, reduced() ? 0 : 350); };
  return <div class="page thp"><Head title={s.title} back="/theater" sub={`Lotte als ${s.rolle}`} />
    <div class="rg-g"><div ref={ref}><Buehnenbild s={s} k={k} zu={zu} W={W} morph={p.avatar.morph} blumen={da} r={r} satz={da ? 'Danke! Danke! Ihr wart wunderbar.' : tipp ? z.s2 : z.s} onTipp={() => setTipp(!tipp)} /></div>
      {frage ? <section class="wd-q th-q"><h2>{F.q}</h2><div class="opts">{ord.map((i, j) => { const falsch = weg.includes(i), ok = da && i === 0; return (!da || ok) && <button type="button" key={i} disabled={da || falsch} class={`opt ${ok ? 'ok' : falsch ? 'no' : ''}`} onClick={() => waehl(i)}><span class="ol">{ok ? <Icon n="check" s={18} w={3} /> : falsch ? <Icon n="x" s={18} w={3} /> : 'ABC'[j]}</span><span class="ot">{F.o[i][0]}{falsch && !da && <small>{F.o[i][1]}</small>}</span></button>; })}</div>
        <div role="status">{da && <p class="wd-e">{inline(F.ex)}</p>}</div>{da ? <Btn full to={`/theater/${next.id}`}><span class="dn">Nächstes Stück<small>{next.title}</small></span></Btn> : <button type="button" class="link c" onClick={() => { play('wisch'); setF(false); setK(0); setZu(false); }}>Das Stück noch einmal sehen</button>}</section>
        : <div class="rg-t"><div class="th-t" aria-live="polite"><div key={k}><h2>{z.n}</h2><p><FachZeile t={z.t} titel={z.n} /></p></div></div>
          <div class="bild-b"><button type="button" class="round" aria-label="Szene zurück" disabled={k <= 0} onClick={() => geh(k - 1)}><Icon n="left" s={22} /></button><span>Szene {Math.max(1, k + 1)} von {n}</span><button type="button" class="round" aria-label={k === n - 1 ? 'Vorhang zu und Frage' : 'Nächste Szene'} onClick={() => geh(Math.max(0, k) + 1)}><Icon n="right" s={22} /></button></div></div>}</div></div>;
}
