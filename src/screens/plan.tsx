import { useMemo, useState } from 'preact/hooks';
import { AreaIcon, Icon } from '../components/icons';
import { Me } from '../components/player';
import { Btn, Head } from '../components/ui';
import { Fish, Rays, Scene, Waterline } from '../components/world';
import { lessonsOf } from '../content';
import { AREA } from '../core/areas';
import { isGap, type PlanWeek } from '../core/engine';
import { karte, lage, type Karte } from '../core/karte';
import { diffDays, longDate, shortDate } from '../lib/date';
import { fmt, plural } from '../lib/format';
import { play } from '../lib/sound';
import { patch, today, useStore } from '../state/store';

const WAS: Record<PlanWeek['phase'], string> = { Aufbau: 'Lektion für Lektion den Stoff legen', Vertiefung: 'Lücken schließen, erste Simulationen', Prüfungsmodus: 'Unter echten Bedingungen üben', Endspurt: 'Nur noch wiederholen, gut schlafen' };
/** Ein Stück Seil. Die Bögen wechseln die Seite und gehen glatt ineinander über. */
const Seil = ({ i }: { i: number }) => <svg class="tk-s" viewBox="0 0 40 72" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d={i % 2 ? 'M20 0C6 22 6 50 20 72' : 'M20 0C34 22 34 50 20 72'} /></svg>;
const Hier = ({ y, k }: { y: number; k: Karte }) => <span class="tk-me" style={{ top: `${y}px` }}><Me size={74} mood={k.diff !== null && k.diff < -1 ? 'focus' : 'happy'} /></span>;
const inhalt = (w: PlanWeek) => [w.lessons.length ? plural(w.lessons.length, 'Lektion', 'Lektionen').replace(' ', '\u00a0') : '', w.exams ? 'Simulation' : '', !w.lessons.length && !w.exams ? 'Wiederholen' : ''].filter(Boolean).join(', ');

/** Tauchkarte: oben der erste Tag, unten am Grund der Testtag. Jede Station ist eine Woche. */
export function Plan() {
  const { p } = useStore(), t = today(), k = useMemo(() => karte(p, t), [p.lessons, p.exam, p.created, p.rec, t]), left = p.exam ? diffDays(t, p.exam) : null, per = k.weeks[0].lessons.length / 6, [auf, setAuf] = useState(0), [alle, setAlle] = useState(false);
  const kurz = k.weeks.length > 20 && !alle ? k.weeks.length - 4 : 0, zeigt = (i: number) => !kurz || i < 12 || i >= kurz, bei = k.z < 0 ? -1 : Math.min(k.weeks.length - 1, Math.floor(k.z));
  const teile = k.weeks.reduce<{ ph: PlanWeek['phase']; w: number[] }[]>((a, w, i) => { const l = a[a.length - 1]; if (l?.ph === w.phase) l.w.push(i); else a.push({ ph: w.phase, w: [i] }); return a; }, []), hoch = Math.min(260, 60 + k.past.length * 26);
  return <div class="page plan"><Head title="Tauchkarte" sub={left !== null && left > 0 ? `Noch ${left} ${left === 1 ? 'Tag' : 'Tage'} bis zum Testtag` : 'Dein Weg bis zum Testtag'} back="/profil" />
    <section class="card"><label class="field"><span>Dein Testtermin</span><input type="date" value={p.exam} min={t} onChange={e => { patch({ exam: e.currentTarget.value }); setAuf(0); }} /></label><p class="mut sm">Der erste TMSnat ist für den 8. und 9. Mai 2027 geplant. Den verbindlichen Termin findest du auf <a class="link" href="https://www.tms-info.org/" target="_blank" rel="noopener">tms-info.org</a>. Checkliste und Zeitplan stehen unter <a class="link" href="#/pruefungstag">Prüfungstag</a>.</p></section>
    <a class="alt" href="#/montag"><Icon n="film" s={28} /><span><b>Diese Woche als Film</b><small>Zehn Sekunden, Tag für Tag</small></span><Icon n="chev" s={18} /></a>
    <div class="tk-w"><Waterline /><Rays />
      <div class="tk-k"><p class="tk-z"><b>{k.done}</b> von {k.all} Lektionen</p><p>{lage(k, fmt(Math.max(.2, per), 1))}</p>{k.done < k.all && per > 2.5 && <p>Das ist ein straffes Tempo. Beginne mit den Bereichen, die im Test am meisten zählen: Naturwissenschaften, Quanti, Grundverständnis, Text und Diagramme.</p>}</div>
      {k.past.length > 0 && <div class="tk-v" style={{ height: `${hoch}px` }}><svg class="tk-s" viewBox={`0 0 40 ${hoch}`} aria-hidden="true"><path d={`M20 0V${hoch}`} />{k.past.map((w, i) => <circle key={w.from} class={w.n ? 'on' : ''} cx="20" cy={(i + .5) / k.past.length * hoch} r={Math.min(7, hoch / k.past.length / 2.6)} />)}</svg>{k.z < 0 && <Hier k={k} y={(1 + k.z) * hoch - 37} />}<p><b>Schon getaucht</b><small>{plural(k.past.length, 'Woche', 'Wochen')} seit dem {shortDate(p.created)}</small></p></div>}
      <p class="tk-h"><span>Heute</span></p>
      {teile.map((g, gi) => <section key={g.ph} class="tk-t"><h2>{g.ph}<small>{WAS[g.ph]}</small></h2><ol>{g.w.map(i => { const w = k.weeks[i], on = auf === i; if (!zeigt(i)) return i === 12 ? <li key="mehr" class="tk-m"><Seil i={i} /><Btn kind="soft" onClick={() => setAlle(true)}>{`Weitere ${kurz - 12} Wochen zeigen`}</Btn></li> : null;
        return <li key={w.from} class={on ? 'on' : ''}>{bei === i && <Hier k={k} y={(k.z - i) * 72 - (i ? 0 : 6)} />}{bei !== i && i % 5 === 3 && <svg class="tk-f" viewBox="0 0 90 50" aria-hidden="true"><Fish x={52} y={20} c="kw" s={.9} flip={gi % 2 > 0} /><Fish x={28} y={36} c="kw" s={.6} flip={gi % 2 > 0} /></svg>}
          <button type="button" class={`tk-b ${i % 2 ? 'l' : 'r'}`} aria-expanded={on} onClick={() => { play('tap'); setAuf(on ? -1 : i); }}><Seil i={i} /><i class="tk-p">{w.lessons.length || <Icon n={w.exams ? 'clipboard' : 'loop'} s={17} />}</i><span><b>{i ? `Woche ${i + 1}` : 'Diese Woche'}</b><small>{shortDate(w.from)} bis {shortDate(w.to)} · {inhalt(w)}</small></span><Icon n="chev" s={18} /></button>
          {on && <Woche w={w} />}</li>; })}</ol></section>)}
      <div class="tk-e" data-w="tief"><Scene w="tief" wide /><p><b>{p.exam ? 'Testtag' : 'Dein Testtag'}</b><span>{p.exam ? longDate(p.exam) : 'Trag oben deinen Termin ein, dann passt sich der Plan an.'}</span></p></div>
    </div></div>;
}
function Woche({ w }: { w: PlanWeek }) {
  const { p } = useStore();
  return <ul class="tk-i">{w.lessons.map(l => <li key={l.area + l.id} style={{ '--h': AREA[l.area].hue } as Record<string, number>}><a href={`#/lernen/${l.area}`}><AreaIcon a={l.area} s={20} /><span>{l.title}<small>{AREA[l.area].short}{lessonsOf(l.area).some(x => x.id === l.id && isGap(p, l.area, x)) ? ', Lücke aus der Einstufung' : ''}</small></span></a></li>)}
    {w.exams > 0 && <li><a href="#/exam"><Icon n="clipboard" s={20} /><span>{w.phase === 'Prüfungsmodus' ? 'Volle Simulation' : 'Kompakt-Simulation'}</span></a></li>}
    <li class="x"><Icon n="loop" s={20} /><span>{w.phase === 'Endspurt' ? 'Nur noch wiederholen, gut schlafen' : `An ${w.reviewDays} Tagen Fehler auffrischen`}</span></li></ul>;
}
