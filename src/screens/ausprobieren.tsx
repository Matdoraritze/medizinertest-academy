import { Gefaess } from '../components/gefaess';
import { Icon } from '../components/icons';
import { Head } from '../components/ui';
import { FAELLE } from '../core/faelle';
import { KURVEN } from '../core/kurven';
import { LABORE } from '../core/labor';
import { REISEN } from '../core/reisen';
import { THEATER } from '../core/theater';
import { WANDEL } from '../core/wandel';
import { fmt } from '../lib/format';
import { play } from '../lib/sound';
import { useStore } from '../state/store';

const Zeile = ({ icon, t, s, to, tag }: { icon: string; t: string; s: string; to: string; tag?: string }) => <a class="alt" href={`#${to}`} data-w="see" onClick={() => play('tap')}><Icon n={icon} s={28} /><span><b>{t}</b><small>{s}</small></span>{tag && <span class="tag">{tag}</span>}<Icon n="chev" s={18} /></a>;
/** Alles, was man anfassen, entscheiden oder zeichnen kann */
export function Ausprobieren() {
  const { p } = useStore(), n = (pre: string, l: { id: string }[]) => l.filter(x => p.rec[`${pre}:${x.id}`] !== undefined).length, pct = (k: string) => (p.rec[k] === undefined ? undefined : `${fmt(p.rec[k])} %`), f = n('fall', FAELLE), k = n('kurve', KURVEN), w = n('krank', WANDEL), b = n('buehne', THEATER);
  return <div class="page probier"><Head title="Ausprobieren" back="/bibliothek" sub="Anfassen, entscheiden, vorhersagen" />
    <section class="aus-r"><div class="aus-b"><Gefaess ort="lunge" o2={98} still /><h2>Körperreise</h2><p>Du bist ein rotes Blutkörperchen.</p></div>{REISEN.map(r => <Zeile key={r.id} icon="path" t={r.title} s={r.sub} to={`/reise/${r.id}`} tag={pct(`reise:${r.id}`)} />)}</section>
    <section class="tg"><h2>Hineinschauen</h2><div class="alts"><Zeile icon="xray" t="Röntgenblick" s="Knochen, Organe und Gefäße unter dem Finger" to="/roentgen" tag={pct('roentgen')} /><Zeile icon="klein" t="Reise ins Kleine" s="Vom Menschen bis zum Atomkern" to="/klein" tag={pct('klein')} /><Zeile icon="halb" t="Gesund und krank" s={w ? `${w} von ${WANDEL.length} angesehen` : `${WANDEL.length} Vergleiche zum Schieben`} to="/wandel" /><Zeile icon="maske" t="Lottes Theater" s={b ? `${b} von ${THEATER.length} Stücken gesehen` : 'Sie spielt Enzym, Nervenzelle und mehr'} to="/theater" /></div></section>
    <section class="tg"><h2>Rätsel</h2><div class="alts"><Zeile icon="search" t="Fall-Detektiv" s={f ? `${f} von ${FAELLE.length} gelöst` : `${FAELLE.length} Fälle, je fünf Hinweise`} to="/faelle" /><Zeile icon="edit" t="Kurve zeichnen" s={k ? `${k} von ${KURVEN.length} gezeichnet` : 'Verlauf malen, dann den echten sehen'} to="/kurven" /><Zeile icon="formel" t="Formeln umstellen" s="Jedes Zeichen wandert an seinen Platz" to="/formeln" tag={pct('formeln')} /></div></section>
    <section class="tg"><h2>Labore</h2><div class="alts">{LABORE.map(l => <Zeile key={l.id} icon="flask" t={l.title} s={l.sub} to={`/labor/${l.id}`} tag={pct(`labor:${l.id}`)} />)}</div></section></div>;
}
