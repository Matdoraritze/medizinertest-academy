import { useState } from 'preact/hooks';
import { filmFor } from '../core/films';
import { play } from '../lib/sound';
import { patch, state } from '../state/store';
import { Film } from './film';
import { Icon } from './icons';
import { Btn, Sheet } from './ui';

/** Nach einem Fehler, zu dem es einen Erklärfilm gibt: ansehen, ohne die Runde zu verlassen */
export function FilmHint({ tpl }: { tpl: string }) {
  const f = filmFor(tpl), [open, set] = useState(false);
  if (!f) return null;
  return <><button type="button" class="f-hint" onClick={() => { play('tap'); set(true); }}><Icon n="film" s={26} /><span>{f.title}<small>Kurzer Film zum Schieben</small></span><Icon n="chev" s={18} /></button>
    {open && <Sheet label={f.title} onClose={() => set(false)}><div class="film-sh" data-w={f.w}><h2>{f.title}</h2><Film id={f.id} onEnd={() => { const p = state().p; if (!p.rec[`film:${f.id}`]) patch({ rec: { ...p.rec, [`film:${f.id}`]: 1 } }); }} /><Btn full kind="soft" onClick={() => set(false)}>Zurück zur Aufgabe</Btn></div></Sheet>}</>;
}
