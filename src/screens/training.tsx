import { useState } from 'preact/hooks';
import { AreaIcon, Icon, Pearl } from '../components/icons';
import { Kopf, Weiter } from '../components/kopf';
import { Btn, Head, Seg, Switch } from '../components/ui';
import { AREA, AREAS } from '../core/areas';
import { TRAPS } from '../core/coach';
import { DAILY } from '../core/game';
import { KUR_DAYS, kurOpen } from '../core/kur';
import { NEEDS_MEMO } from '../core/rounds';
import type { AreaId } from '../core/types';
import { fromKey } from '../lib/date';
import { play } from '../lib/sound';
import { dueReviews, today, useStore } from '../state/store';

const Row = ({ icon, t, s, to, tag }: { icon: string; t: string; s: string; to: string; tag?: string }) => <a class="alt" href={`#${to}`} data-w="see"><Icon n={icon} s={28} /><span><b>{t}</b><small>{s}</small></span>{tag && <span class="tag">{tag}</span>}<Icon n="chev" s={18} /></a>;
export function Training() {
  const S = useStore(), { p } = S, day = today(), due = dueReviews().length, all = S.review.size, d = DAILY[fromKey(day).getDay()], done = p.dailyDone === day, k = p.kur;
  return <div class="page train"><Kopf w={d.areas[0]} title="Training" sub="Kurze Runden für zwischendurch">
      <a class="feat t-day kopf-u" href="#/play/daily"><span class="feat-t"><b>{d.name}</b><small>{d.text}</small><span class="gain">{done ? <><Icon n="check" s={20} w={2.6} /> Heute geschafft</> : <><Pearl s={18} /> 15 Perlen</>}</span></span><Weiter /></a></Kopf>
    <section class="tg"><h2>Gegen deine Fehler</h2><div class="alts">
      <Row icon="loop" t="Fehler auffrischen" s={due ? 'Kurz bevor du sie wieder vergisst' : all ? `Heute nichts fällig, ${all} gespeichert` : 'Hier landet, was du falsch hattest'} to={due || !all ? '/play/review' : '/play/wrong'} tag={due ? `${due} fällig` : undefined} />
      <Row icon="hook" t="Fallen-Trainer" s="Falsche Antworten entlarven" to="/play/fallen" />
      <Row icon="pill" t="Fehlerkur" s={k ? `${TRAPS[k.trap].name}, Tag ${Math.min(KUR_DAYS, k.days.length + (kurOpen(k, day) ? 1 : 0))} von ${KUR_DAYS}` : 'Fünf Tage gegen deinen häufigsten Fehler'} to="/kur" />
      <Row icon="star" t="Merkliste" s="Mit Stern gemerkt und zuletzt gelöst" to="/merkliste" tag={p.stern.length ? `${p.stern.length}` : undefined} /></div></section>
    <section class="tg"><h2>Tempo und Nerven</h2><div class="alts">
      <Row icon="skip" t="Wahr oder falsch" s="Aussagen nach links oder rechts wischen" to="/play/wahr" />
      <Row icon="bolt" t="Blitzrunde" s="90 Sekunden, so viele wie möglich" to="/play/blitz" tag={p.best.blitz ? `Rekord ${p.best.blitz}` : undefined} />
      <Row icon="clock" t="Tempotraining" s="Zeitfresser erkennen und überspringen" to="/tempo" />
      <Row icon="sound" t="Stresstraining" s="Voller Saal, knappe Zeit, ruhiger Kopf" to="/play/stress" /></div></section>
    <section class="tg"><h2>Handwerk</h2><div class="alts">
      <Row icon="arith" t="Kopfrechnen" s="Überschlagen, Brüche, Zehnerpotenzen" to="/kopfrechnen" />
      <Row icon="brain" t="Merktechniken" s="Gedächtnispalast, Merk-Sprint, Eselsbrücken" to="/merken" />
      <Row icon="gear" t="Eigene Runde" s="Bereich, Schwierigkeit und Länge selbst wählen" to="/training/frei" /></div></section></div>;
}
let keep: { areas: AreaId[]; diff: 0 | 1 | 2 | 3; n: number; timed: boolean } = { areas: ['natwi', 'quanti'], diff: 0, n: 10, timed: false };
/** Runde selbst zusammenstellen; die letzte Auswahl bleibt stehen */
export function FreeTraining() {
  const [o, setO] = useState(keep), { areas, diff, n, timed } = o, set = (c: Partial<typeof keep>) => setO(keep = { ...keep, ...c });
  // Merk- und Rasteraufgaben laufen einzeln, weil sie eine eigene Einprägephase haben
  const solo = (a: AreaId) => NEEDS_MEMO.includes(a) || a === 'konz', isSolo = areas.length === 1 && solo(areas[0]);
  const tog = (a: AreaId) => { play('tap'); if (solo(a)) set({ areas: [a] }); else { const z = areas.filter(x => !solo(x)); set({ areas: z.includes(a) ? z.filter(x => x !== a) : [...z, a] }); } };
  return <div class="page"><Head title="Eigene Runde" back="/training" sub="Stell dir dein Training selbst zusammen" />
    <section class="card free"><p class="lab">Bereiche</p><div class="chips ar">{AREAS.map(a => <button type="button" key={a.id} aria-pressed={areas.includes(a.id)} class={areas.includes(a.id) ? 'on' : ''} style={{ '--h': a.hue } as Record<string, number>} onClick={() => tog(a.id)}><AreaIcon a={a.id} s={18} />{a.short}</button>)}</div>
      {isSolo && <p class="mut sm">{AREA[areas[0]].short} hat eine eigene Einprägephase und läuft deshalb allein.</p>}
      <p class="lab">Schwierigkeit</p><Seg label="Schwierigkeit" opts={[[0, 'Gemischt'], [1, 'Leicht'], [2, 'Mittel'], [3, 'Schwer']]} v={diff} set={v => set({ diff: v })} />
      {!isSolo && <><p class="lab">Aufgaben</p><Seg label="Anzahl" opts={[[5, '5'], [10, '10'], [15, '15'], [20, '20']]} v={n} set={v => set({ n: v })} /><div class="row set"><span><b>Mit Uhr</b><small>Zeit pro Aufgabe wie im TMSnat</small></span><Switch label="Mit Uhr" on={timed} set={v => set({ timed: v })} /></div></>}
      <Btn full disabled={!areas.length} to={areas.length ? `/play/free/${areas.join(',')}/${diff}/${n}/${timed ? 1 : 0}` : undefined}>{areas.length ? 'Training starten' : 'Wähle einen Bereich'}</Btn></section></div>;
}
