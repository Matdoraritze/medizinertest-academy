import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { inline } from '../components/rich';
import { Weiter } from '../components/kopf';
import { Me } from '../components/player';
import { Tauchraum } from '../components/tauchraum';
import { Btn, Head } from '../components/ui';
import { Scene } from '../components/world';
import { FAELLE, HOCH, punkte, type Fall } from '../core/faelle';
import { fmt } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { drillDone, useStore } from '../state/store';
import { Gone } from './lesson';

const Punkte = ({ n }: { n: number }) => <span class="fd-p" role="img" aria-label={`${n} von ${HOCH} Punkten`}>{Array.from({ length: HOCH }, (_, i) => <i key={i} class={i < n ? 'an' : ''} />)}</span>;
export function Faelle() {
  const { p } = useStore(), da = FAELLE.filter(f => p.rec[`fall:${f.id}`] !== undefined), sum = da.reduce((s, f) => s + p.rec[`fall:${f.id}`], 0), next = FAELLE.find(f => p.rec[`fall:${f.id}`] === undefined);
  return <div class="page"><Head title="Fall-Detektiv" back="/ausprobieren" sub={da.length ? `${da.length} von ${FAELLE.length} gelöst, ${fmt(sum)} von ${FAELLE.length * HOCH} Punkten` : 'Fünf Hinweise. Je früher du es weißt, desto mehr Punkte'} />
    {next && <a class="fd-t" href={`#/faelle/${next.id}`} data-w={next.w} onClick={() => play('tap')}><Scene w={next.w} wide licht={{ boden: .3, netz: .7 }} /><i class="fd-l1" aria-hidden="true" /><Me mood="think" size={112} /><span><small>{da.length ? 'Nächster Fall' : 'Dein erster Fall'}: {next.wer}</small><b>{next.title}</b></span><Weiter /></a>}
    <ul class="fd-l">{FAELLE.map((f, i) => { const b = p.rec[`fall:${f.id}`]; return <li key={f.id}><a href={`#/faelle/${f.id}`} onClick={() => play('tap')}><span class="fd-nr" aria-hidden="true">{i + 1}</span><span><b>{f.title}</b><small>{f.wer}</small></span>{b !== undefined ? <Punkte n={b} /> : <Icon n="chev" s={18} />}</a></li>; })}</ul>
    <p class="mut sm fd-w">Alle Personen sind erfunden. Die Fälle sind zum Lernen da und ersetzen keinen ärztlichen Rat.</p></div>;
}
export function FallScreen({ id }: { id: string }) { const f = FAELLE.find(x => x.id === id); return f ? <Akte key={id} f={f} /> : <Gone text="Diesen Fall gibt es nicht." to="/faelle" />; }
/** Eine Akte: Das Wasser wird mit jedem Hinweis heller */
function Akte({ f }: { f: Fall }) {
  const [auf, setAuf] = useState(1), [o] = useState(() => new Rng(newSeed()).shuffle([0, 1, 2, 3, 4, 5])), [sel, setSel] = useState<number | null>(null), [weg, setWeg] = useState<number[]>([]), [p, setP] = useState<number | null>(null), t0 = useRef(Date.now()), last = useRef<HTMLLIElement>(null);
  const da = p !== null, wert = punkte(auf, weg.length), nr = FAELLE.indexOf(f), next = FAELLE[(nr + 1) % FAELLE.length];
  useEffect(() => { if (auf > 1 && !da) last.current?.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); }, [auf]);
  useEffect(() => { if (da) scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); }, [da]);
  const mehr = () => { play('bubble'); setAuf(Math.min(5, auf + 1)); setSel(null); };
  const sag = () => { if (sel === null) return; if (sel === 0) { setP(wert); play(wert >= 4 ? 'perfect' : 'pass'); drillDone(`fall:${f.id}`, wert, { xp: wert * 2, n: 1, ok: wert >= 3 ? 1 : 0, secs: Math.min(400, (Date.now() - t0.current) / 1000) }); return; } play('wrong'); setWeg([...weg, sel]); setSel(null); if (auf < 5) setAuf(auf + 1); };
  return <Tauchraum w={f.w} h={`Fall ${nr + 1}: ${f.title}`} cls={`fd tief h${da ? 5 : auf}`} raus="/faelle" frag={!da && auf > 1} v={da ? 1 : (auf - 1) / 5} tag={<span class="fd-n"><Punkte n={da ? p : wert} /></span>}
    dock={da ? <Btn full to={`/faelle/${next.id}`}><span class="dn">Nächster Fall<small>{next.title}</small></span></Btn> : sel !== null ? <Btn full onClick={sag}>Das ist meine Lösung</Btn> : auf < 5 ? <Btn full kind="white" onClick={mehr}>Nächster Hinweis</Btn> : <Btn full disabled>Wähle eine Erklärung</Btn>}>
    <main class="play-main"><header class="fd-h"><p>{f.wer}</p><h2>{f.title}</h2><p>{f.intro}</p></header>
      {da && <section class="fd-e" role="status"><div><b class="big">{p}</b><small>von {HOCH} Punkten</small></div><h3>{f.v[0]}</h3><p>{inline(f.ex)}</p><a class="link" href={`#${f.practice}`}>{f.label}</a></section>}
      <ol class="fd-c">{f.h.slice(0, da ? 5 : auf).map((h, i) => <li key={i} ref={i === auf - 1 ? last : undefined}><i aria-hidden="true">{i + 1}</i><div><p>{inline(h.t)}</p>{da && <p class="fd-g">{inline(h.w)}</p>}</div></li>)}</ol>
      {!da && <section class="fd-v"><h3>Was steckt dahinter?</h3><div>{o.map(k => { const x = weg.includes(k); return <button type="button" key={k} disabled={x} aria-pressed={sel === k} class={x ? 'no' : ''} onClick={() => { play('tap'); setSel(sel === k ? null : k); }}>{x && <Icon n="x" s={18} w={3} />}{f.v[k]}</button>; })}</div></section>}
    </main></Tauchraum>;
}
