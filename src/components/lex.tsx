import { useMemo, useState } from 'preact/hooks';
import { ENTRY, KIND, lexFor, type Entry } from '../content/lexikon';
import type { Task } from '../core/types';
import { play } from '../lib/sound';
import { Icon } from './icons';
import { fachSetz } from './fachtext';
import { inline, Rich } from './rich';
import { Skizze } from './skizze';

/** Ein Eintrag aus dem Nachschlagewerk; Querverweise wechseln direkt in der Karte. */
export function LexCard({ start, onClose }: { start: Entry; onClose?: () => void }) {
  const [trail, set] = useState([start]), e = trail[trail.length - 1];
  return <div class="lexc" aria-live="polite"><div class="lexc-t"><span class={`tag k-${e.kind}`}>{KIND[e.kind]}</span><small>{e.field}</small>{onClose && <button type="button" class="round plain" aria-label="Eintrag schließen" onClick={onClose}><Icon n="x" s={18} /></button>}</div>
    <h3>{inline(e.title)}</h3>{e.formula && <p class="lexf">{inline(e.formula)}</p>}<Skizze key={e.id} id={e.id} /><Rich text={e.body} setz={fachSetz(e.title, 4, x => set([...trail, x]), [e.id, ...e.see])} />
    {(e.see.length > 0 || trail.length > 1) && <div class="lexs">{trail.length > 1 && <button type="button" class="bk" onClick={() => { play('tap'); set(trail.slice(0, -1)); }}><Icon n="left" s={16} />Zurück</button>}{e.see.map(i => ENTRY.get(i)!).map(x => <button type="button" key={x.id} onClick={() => { play('tap'); set([...trail, x]); }}><span>{inline(x.title)}</span></button>)}</div>}</div>;
}
/** Passende Einträge unter einer Lösung */
export function LexHint({ task: t }: { task: Task }) {
  const list = useMemo(() => (['natwi', 'mednat', 'quanti', 'diagramme'].includes(t.area) ? lexFor(`${t.explain} ${t.options[t.answer].t} ${t.stem}`) : []), [t.id]), [open, set] = useState<Entry | null>(null);
  if (!list.length) return null;
  return <div class="lexh"><span class="lab"><Icon n="book" s={17} />Nachschlagen</span><div class="lexs">{list.map(e => <button type="button" key={e.id} aria-expanded={open === e} class={open === e ? 'on' : ''} onClick={() => { play('tap'); set(open === e ? null : e); }}><span>{inline(e.title)}</span></button>)}</div>{open && <LexCard key={open.id} start={open} onClose={() => set(null)} />}</div>;
}
