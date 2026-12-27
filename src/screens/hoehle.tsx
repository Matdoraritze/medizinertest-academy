import { useEffect, useRef, useState } from 'preact/hooks';
import { kann3d } from '../components/buehne';
import { Hoehle, MoebelBild, heuteDa, type Zimmer } from '../components/hoehle3d';
import { Icon } from '../components/icons';
import { Lotte } from '../components/lotte';
import { Bar, Btn, Head, Seg } from '../components/ui';
import { nameVon } from '../core/besuch';
import { lotteStep } from '../core/grow';
import { GEFUEHLE } from '../core/gefuehle';
import { TRUHE_TAGE, PLAETZE, STUECKE, besitz, besitzt, gestellt, lerntage, naechstes, nummer, truhen, type Platz } from '../core/hoehle';
import { weekStart } from '../lib/date';
import { fmt, plural } from '../lib/format';
import { play } from '../lib/sound';
import { patch, today, useStore } from '../state/store';

/** Lottes Höhle: ansehen, einrichten, ihre Gesichter sammeln */
export function HoehleScreen() {
  const S = useStore(), { p } = S, [teil, setTeil] = useState<'raum' | 'gesicht'>('raum'), [platz, setPlatz] = useState<Platz>('bett'), api = useRef<Zimmer | null>(null), leiste = useRef<HTMLDivElement>(null), da = besitz(p), nx = naechstes(p), wartet = truhen(p, S.days, today()).length, tage = lerntage(S.days, weekStart(today())), offen = !!p.rec[`truhe:${+weekStart(today()).replace(/-/g, '')}`], raum = kann3d(), [gaeste] = useState(heuteDa), [wort, setWort] = useState(''), jetzt = gestellt(p, platz);
  // Nur die Leiste schiebt sich, nie die Seite
  useEffect(() => { const l = leiste.current, b = l?.querySelector<HTMLElement>('[aria-checked=true]'); if (!l || !b) return; const L = l.getBoundingClientRect(), R = b.getBoundingClientRect(); l.scrollLeft += R.left - L.left - (L.width - R.width) / 2; }, [platz, teil]);
  const waehl = (k: Platz) => { play('tap'); setPlatz(k); api.current?.zeige(k); };
  const stell = (n: number) => { play(n ? 'card1' : 'tap'); patch({ rec: { ...p.rec, [`h:${platz}`]: n } }); api.current?.zeige(platz); };
  const gesehen = GEFUEHLE.filter(g => p.rec[`gef:${g.id}`]).length;
  return <div class="page hoehle-s"><Head title="Lottes Zuhause" sub={`${da.length} von ${STUECKE.length} Stücken erlernt`} back="/profil" />
    {raum ? <Hoehle api={api} name={`Lottes Höhle mit ${plural(PLAETZE.filter(([k]) => gestellt(p, k)).length, 'Möbelstück', 'Möbelstücken')}. Antippen und Ziehen möglich, Einrichten geht auch mit den Tasten darunter.`} /> : <p class="warn">Dein Gerät kann die Höhle nicht in 3D zeigen. Sammeln und Einrichten klappt trotzdem.</p>}
    {raum && (gaeste.length ? <p class="besuch-z">Zu Besuch: {gaeste.map((w, i) => <button type="button" key={w} onClick={() => setWort(api.current?.gast(i) ?? '')}>{nameVon(w)}</button>)}<span class="sr" role="status">{wort}</span></p> : <p class="mut">Besiegst du einen Boss, kommt er als kleiner Freund zu Besuch.</p>)}
    {wartet ? <Btn full to="/truhe">{wartet > 1 ? `${wartet} Schatztruhen warten` : 'Schatztruhe öffnen'}</Btn> : <div class="truhe-w"><span class="tage" aria-hidden="true">{Array.from({ length: TRUHE_TAGE }, (_, i) => <i key={i} class={i < tage || offen ? 'an' : ''}>{(i < tage || offen) && <Icon n="check" s={16} />}</i>)}</span><p>{offen ? 'Die Truhe dieser Woche hast du geöffnet. Am Montag beginnt die nächste.' : <><b>Schatztruhe der Woche</b> {tage} von {TRUHE_TAGE} Lerntagen, je mindestens 5 Aufgaben</>}</p></div>}
    <Seg label="Bereich" opts={[['raum', 'Einrichten'], ['gesicht', 'Lottes Gesichter']]} v={teil} set={v => { setTeil(v); api.current?.zeige(null); }} />
    {teil === 'raum' ? <section class="einr"><div class="chips" ref={leiste} role="radiogroup" aria-label="Platz in der Höhle">{PLAETZE.map(([k, n]) => <button type="button" role="radio" aria-checked={k === platz} class={k === platz ? 'on' : ''} key={k} onClick={() => waehl(k)}>{n}</button>)}</div>
      <ul class="stuecke">{STUECKE.filter(s => s.platz === platz).map(s => { const hat = besitzt(p, s), an = jetzt === s, [a, b] = s.von(p); return <li key={s.id}><button type="button" class={`stk ${an ? 'on' : ''} ${hat ? '' : 'zu'}`} aria-pressed={hat ? an : undefined} disabled={!hat} onClick={() => stell(an ? 0 : nummer(s))}><MoebelBild id={s.id} /><b>{s.name}</b><small>{hat ? (an ? 'Steht in der Höhle' : 'Hinstellen') : s.weg}</small>{!hat && !s.truhe && <Bar v={Math.min(1, a / b)} label={`${fmt(Math.min(a, b))} von ${fmt(b)}`} />}</button></li>; })}</ul>
      {nx && <p class="mut">Als Nächstes erlernst du: <b>{nx.s.name}</b>. {nx.s.weg}, du stehst bei {fmt(nx.a)} von {fmt(nx.b)}.</p>}</section>
      : <section class="gesichter"><p class="mut">{gesehen} von {GEFUEHLE.length} gesehen. Tippe eins an, dann macht Lotte es dir vor.</p><ul>{GEFUEHLE.map(g => { const s = !!p.rec[`gef:${g.id}`]; return <li key={g.id}><button type="button" class={s ? '' : 'zu'} disabled={!s || !raum} onClick={() => { play('bubble'); api.current?.gesicht(g.id); document.querySelector('.hoehle')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }}><span class="ge-b"><Lotte still probe nah={.72} step={Math.max(1, lotteStep(p))} size={78} mood={g.id} morph={p.avatar.morph} /></span><b>{s ? g.name : 'Noch nicht gesehen'}</b><small>{g.wann}</small></button></li>; })}</ul></section>}
  </div>;
}
