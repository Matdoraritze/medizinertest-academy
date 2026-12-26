import { useState } from 'preact/hooks';
import { AreaIcon, Icon, Pearl } from '../components/icons';
import { Btn, Head, Seg, Switch } from '../components/ui';
import { AREA, AREAS } from '../core/areas';
import { DAILY } from '../core/game';
import { NEEDS_MEMO } from '../core/rounds';
import type { AreaId } from '../core/types';
import { fromKey } from '../lib/date';
import { play } from '../lib/sound';
import { dueReviews, today, useStore } from '../state/store';

export function Training() {
  const S = useStore(), { p } = S, due = dueReviews().length, all = S.review.size, d = DAILY[fromKey(today()).getDay()], done = p.dailyDone === today();
  const [areas, setAreas] = useState<AreaId[]>(['natwi', 'quanti']), [diff, setDiff] = useState<0 | 1 | 2 | 3>(0), [n, setN] = useState(10), [timed, setTimed] = useState(false);
  // Merk- und Rasteraufgaben laufen einzeln, weil sie eine eigene Einprägephase haben
  const solo = (a: AreaId) => NEEDS_MEMO.includes(a) || a === 'konz', isSolo = areas.length === 1 && solo(areas[0]);
  const tog = (a: AreaId) => { play('tap'); if (solo(a)) setAreas([a]); else { const z = areas.filter(x => !solo(x)); setAreas(z.includes(a) ? z.filter(x => x !== a) : [...z, a]); } };
  return <div class="page train"><Head title="Training" sub="Kurze Runden für zwischendurch" />
    <div class="tcards">
      <a class={`tcard t-rev ${due ? '' : 'calm'}`} href={due ? '#/play/review' : '#/play/wrong'}><Icon n="loop" s={30} /><b>{due ? `${due} fällig` : 'Wiederholen'}</b><small>{due ? 'Fehler auffrischen, bevor sie verblassen' : all ? `Nichts fällig, ${all} gespeicherte Fehler` : 'Hier landen Aufgaben, die du falsch hattest'}</small></a>
      <a class={`tcard t-day ${done ? 'calm' : ''}`} href="#/play/daily"><Icon n="calendar" s={30} /><b>{d.name}</b><small>{d.text}</small>{done ? <span class="tag">Heute geschafft</span> : <span class="tag"><Pearl s={14} /> +15</span>}</a>
      <a class="tcard t-blitz" href="#/play/blitz"><Icon n="bolt" s={30} /><b>Blitzrunde</b><small>90 Sekunden, so viele wie möglich</small>{p.best.blitz > 0 && <span class="tag">Rekord {p.best.blitz}</span>}</a>
    </div>
    <div class="alts drills">
      <a class="alt" href="#/tempo" style={{ '--h': 350 } as Record<string, number>}><span class="ai"><Icon n="clock" /></span><span><b>Tempotraining</b><small>Zeitfresser erkennen und überspringen</small></span><Icon n="chev" s={18} /></a>
      <a class="alt" href="#/kopfrechnen" style={{ '--h': 262 } as Record<string, number>}><span class="ai"><Icon n="arith" /></span><span><b>Kopfrechnen</b><small>Überschlagen, Brüche, Prozente, Zehnerpotenzen</small></span><Icon n="chev" s={18} /></a>
      <a class="alt" href="#/merken" style={{ '--h': 75 } as Record<string, number>}><span class="ai"><Icon n="brain" /></span><span><b>Merktechniken</b><small>Gedächtnispalast, Merk-Sprint, Eselsbrücken</small></span><Icon n="chev" s={18} /></a>
    </div>
    {all > 0 && <a class="alt" href="#/play/wrong" style={{ '--h': 20 } as Record<string, number>}><span class="ai"><Icon n="loop" /></span><span><b>Alle Fehler wiederholen</b><small>{all} {all === 1 ? 'Aufgabe ist' : 'Aufgaben sind'} noch nicht sicher</small></span><Icon n="chev" s={18} /></a>}
    <section class="card free"><h2>Freies Training</h2>
      <p class="lab">Bereiche</p><div class="chips ar">{AREAS.map(a => <button type="button" key={a.id} aria-pressed={areas.includes(a.id)} class={areas.includes(a.id) ? 'on' : ''} style={{ '--h': a.hue } as Record<string, number>} onClick={() => tog(a.id)}><AreaIcon a={a.id} s={18} />{a.short}</button>)}</div>
      {isSolo && <p class="mut sm">{AREA[areas[0]].short} hat eine eigene Einprägephase und läuft deshalb allein.</p>}
      <p class="lab">Schwierigkeit</p><Seg label="Schwierigkeit" opts={[[0, 'Gemischt'], [1, 'Leicht'], [2, 'Mittel'], [3, 'Schwer']]} v={diff} set={setDiff} />
      {!isSolo && <><p class="lab">Aufgaben</p><Seg label="Anzahl" opts={[[5, '5'], [10, '10'], [15, '15'], [20, '20']]} v={n} set={setN} /><div class="row set"><span><b>Mit Uhr</b><small>Zeit pro Aufgabe wie im TMSnat</small></span><Switch label="Mit Uhr" on={timed} set={setTimed} /></div></>}
      <Btn full disabled={!areas.length} to={areas.length ? `/play/free/${areas.join(',')}/${diff}/${n}/${timed ? 1 : 0}` : undefined}>{areas.length ? 'Training starten' : 'Wähle einen Bereich'}</Btn></section></div>;
}
