import { useEffect, useState } from 'preact/hooks';
import { AreaIcon, Icon } from '../components/icons';
import { Me } from '../components/player';
import { inline } from '../components/rich';
import { Tauchraum } from '../components/tauchraum';
import { DayNext } from '../components/tag';
import { Btn } from '../components/ui';
import { merksatz, type Aussage } from '../content/aussagen';
import { dayNum } from '../core/bilder';
import { heutige, lektOf, merksaetze } from '../core/aussagen';
import { newSeed } from '../lib/rng';
import { play } from '../lib/sound';
import { ausMerken, drillDone, patch, state, today } from '../state/store';
import { DrillEnd } from './calc';

const FRAGEN = ['Was weißt du davon noch?', 'Und davon?', 'Zum Schluss: Was ist hier hängen geblieben?'];
/** Abendfrage: erst aus dem Kopf holen, dann aufdecken und ehrlich abhaken. Was fehlte, kommt morgen zuerst. */
export function Abendfrage() {
  const [th] = useState(() => { const s = state(); return heutige(s.p, s.attempts, today()).map(k => merksaetze(s.p, k, newSeed())); }), [i, setI] = useState(0), [auf, setAuf] = useState(false), [ja, setJa] = useState<Set<string>>(new Set()), [end, set] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), [t0] = useState(Date.now());
  useEffect(() => scrollTo(0, 0), [i, !!end]);
  if (!th.length) return <div class="play ctr-p"><main class="play-main"><div class="center"><Me mood="happy" size={150} /><h1>Heute gibt es nichts zu fragen</h1><p class="mut">Die Abendfrage greift auf, was du am selben Tag gelernt oder geübt hast.</p><Btn full to="/">Zur Startseite</Btn></div></main></div>;
  const alle: Aussage[] = th.flat();
  if (end) { const weg = alle.filter(a => !ja.has(a.id)); return <DrillEnd title={`${ja.size} von ${alle.length}`} sub={weg.length ? 'Was dir gefehlt hat, kommt morgen in „Wahr oder falsch“ zuerst dran.' : 'Alles noch da. Der Schlaf macht den Rest.'} {...end} mood={weg.length ? 'happy' : 'wow'} stats={[]} actions={<DayNext />} />; }
  const { area, l } = lektOf(th[i][0]), next = () => { if (i + 1 < th.length) { setAuf(false); setI(i + 1); play('tap'); return; } ausMerken(alle.map(a => [a.id, ja.has(a.id)])); patch({ rec: { ...state().p.rec, 'abend:frage': dayNum(today()) } }); play('pass'); set(drillDone('abendfrage', ja.size, { xp: 10, n: 0, ok: 0, secs: Math.min(600, (Date.now() - t0) / 1000) })); };
  const tog = (id: string) => { const s = new Set(ja); if (s.has(id)) s.delete(id); else s.add(id); play('tap'); setJa(s); };
  return <Tauchraum w={area} h="Abendfrage" cls="af" v={(i + (auf ? .6 : 0)) / th.length} raus="/" tag={<span class="tag">{i + 1} von {th.length}</span>} dock={auf ? <Btn full onClick={next}>{i + 1 < th.length ? 'Nächstes Thema' : 'Fertig'}</Btn> : <Btn full onClick={() => { play('bubble'); setAuf(true); }}>Aufdecken</Btn>}>
    <main class="play-main" key={`${i}${auf}`}>{!auf ? <div class="af-f"><span class="af-m" aria-hidden="true"><AreaIcon a={area} s={44} /></span><h2>{l.title}</h2><p class="af-q">{FRAGEN[Math.min(i, i + 1 === th.length && i > 0 ? 2 : i)]}</p><p>Sag es laut oder in Gedanken. Erst dann aufdecken.</p></div>
      : <div class="af-a"><h2>{l.title}</h2><p>Tippe an, was du gewusst hast.</p><ul>{th[i].map(a => <li key={a.id}><button type="button" aria-pressed={ja.has(a.id)} onClick={() => tog(a.id)}><i aria-hidden="true">{ja.has(a.id) && <Icon n="check" s={18} w={3} />}</i><span>{inline(merksatz(a))}</span></button></li>)}</ul></div>}</main></Tauchraum>;
}
