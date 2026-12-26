import { useState } from 'preact/hooks';
import { AreaIcon, Icon, Pearl } from '../components/icons';
import { SoundPick } from '../components/soundpick';
import { Btn, Head, Seg, Switch } from '../components/ui';
import { Scene } from '../components/world';
import { AREA, AREAS } from '../core/areas';
import { DAILY } from '../core/game';
import { NEEDS_MEMO } from '../core/rounds';
import type { AreaId } from '../core/types';
import { fromKey } from '../lib/date';
import { play } from '../lib/sound';
import { dueReviews, today, useStore } from '../state/store';
import { MINS } from './smart';

export function Training() {
  const S = useStore(), { p } = S, due = dueReviews().length, all = S.review.size, d = DAILY[fromKey(today()).getDay()], done = p.dailyDone === today();
  const [areas, setAreas] = useState<AreaId[]>(['natwi', 'quanti']), [diff, setDiff] = useState<0 | 1 | 2 | 3>(0), [n, setN] = useState(10), [timed, setTimed] = useState(false);
  // Merk- und Rasteraufgaben laufen einzeln, weil sie eine eigene Einprägephase haben
  const solo = (a: AreaId) => NEEDS_MEMO.includes(a) || a === 'konz', isSolo = areas.length === 1 && solo(areas[0]);
  const tog = (a: AreaId) => { play('tap'); if (solo(a)) setAreas([a]); else { const z = areas.filter(x => !solo(x)); setAreas(z.includes(a) ? z.filter(x => x !== a) : [...z, a]); } };
  return <div class="page train"><Head title="Training" sub="Kurze Runden für zwischendurch" />
    <a class="feat t-day" href="#/play/daily" data-w={d.areas[0]}><Scene w={d.areas[0]} rays wide /><span class="feat-t"><b>{d.name}</b><small>{d.text}</small><span class="gain">{done ? <><Icon n="check" s={20} w={2.6} /> Heute geschafft</> : <><Pearl s={18} /> 15 Perlen</>}</span></span></a>
    <div class="tcards">
      <a class="tcard t-rev" href={due ? '#/play/review' : '#/play/wrong'}><Icon n="loop" s={32} /><b>{due ? `${due} fällig` : 'Wiederholen'}</b><small>{due ? 'Fehler auffrischen, bevor sie verblassen' : all ? `Nichts fällig, ${all} gespeicherte Fehler` : 'Hier landen Aufgaben, die du falsch hattest'}</small></a>
      <a class="tcard t-blitz" href="#/play/blitz"><Icon n="bolt" s={32} /><b>Blitzrunde</b><small>90 Sekunden, so viele wie möglich</small>{p.best.blitz > 0 && <span class="tag">Rekord {p.best.blitz}</span>}</a>
    </div>
    <section class="nowt"><h2>Nach Zeit trainieren</h2><div class="nowt-c">{MINS.map(m => <a key={m} href={`#/play/zeit/${m}`} aria-label={`Runde für ${m} Minuten`} class="tp"><span>{m}<small>min</small></span></a>)}</div></section>
    <div class="alts drills">
      <a class="alt" href="#/play/stress" data-w="see"><Icon n="sound" s={28} /><span><b>Stresstraining</b><small>Voller Saal, knappe Zeit, ruhiger Kopf</small></span><Icon n="chev" s={18} /></a>
      <a class="alt" href="#/atmen" data-w="see"><Icon n="wind" s={28} /><span><b>Durchatmen</b><small>Eine Minute gegen den Blackout</small></span><Icon n="chev" s={18} /></a>
      <a class="alt" href="#/tempo" data-w="see"><Icon n="clock" s={28} /><span><b>Tempotraining</b><small>Zeitfresser erkennen und überspringen</small></span><Icon n="chev" s={18} /></a>
      <a class="alt" href="#/kopfrechnen" data-w="see"><Icon n="arith" s={28} /><span><b>Kopfrechnen</b><small>Überschlagen, Brüche, Prozente, Zehnerpotenzen</small></span><Icon n="chev" s={18} /></a>
      <a class="alt" href="#/merken" data-w="see"><Icon n="brain" s={28} /><span><b>Merktechniken</b><small>Gedächtnispalast, Merk-Sprint, Eselsbrücken</small></span><Icon n="chev" s={18} /></a>
    {all > 0 && <a class="alt" href="#/play/wrong" data-w="see"><Icon n="loop" s={28} /><span><b>Alle Fehler wiederholen</b><small>{all} {all === 1 ? 'Aufgabe ist' : 'Aufgaben sind'} noch nicht sicher</small></span><Icon n="chev" s={18} /></a>}
    </div>
    <section class="card free"><h2>Freies Training</h2>
      <p class="lab">Bereiche</p><div class="chips ar">{AREAS.map(a => <button type="button" key={a.id} aria-pressed={areas.includes(a.id)} class={areas.includes(a.id) ? 'on' : ''} style={{ '--h': a.hue } as Record<string, number>} onClick={() => tog(a.id)}><AreaIcon a={a.id} s={18} />{a.short}</button>)}</div>
      {isSolo && <p class="mut sm">{AREA[areas[0]].short} hat eine eigene Einprägephase und läuft deshalb allein.</p>}
      <p class="lab">Schwierigkeit</p><Seg label="Schwierigkeit" opts={[[0, 'Gemischt'], [1, 'Leicht'], [2, 'Mittel'], [3, 'Schwer']]} v={diff} set={setDiff} />
      {!isSolo && <><p class="lab">Aufgaben</p><Seg label="Anzahl" opts={[[5, '5'], [10, '10'], [15, '15'], [20, '20']]} v={n} set={setN} /><div class="row set"><span><b>Mit Uhr</b><small>Zeit pro Aufgabe wie im TMSnat</small></span><Switch label="Mit Uhr" on={timed} set={setTimed} /></div></>}
      <Btn full disabled={!areas.length} to={areas.length ? `/play/free/${areas.join(',')}/${diff}/${n}/${timed ? 1 : 0}` : undefined}>{areas.length ? 'Training starten' : 'Wähle einen Bereich'}</Btn></section>
    <section class="card"><h2>Klangwelt</h2><SoundPick /></section></div>;
}
