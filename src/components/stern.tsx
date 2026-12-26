import { play } from '../lib/sound';
import { merke, useStore } from '../state/store';
import { Icon } from './icons';

/** Merkaufgaben und Abfragen zu einer Liste ergeben ohne ihre Vorgeschichte keinen Sinn */
export const merkbar = (id: string) => !/^(fakten|figuren|konz)\//.test(id);
/** Stern an einer Aufgabe: gemerkt liegt sie in der Merkliste */
export function Stern({ id }: { id: string }) {
  const an = useStore().p.stern.includes(id); if (!merkbar(id)) return null;
  return <button type="button" class={`stern ${an ? 'an' : ''}`} aria-pressed={an} aria-label={an ? 'Aufgabe ist gemerkt, antippen zum Entfernen' : 'Aufgabe merken'} onClick={() => { play(an ? 'tap' : 'pearl'); merke(id); }}><Icon n="star" s={24} fill={an} w={2.2} /></button>;
}
