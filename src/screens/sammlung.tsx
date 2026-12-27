import { useState } from 'preact/hooks';
import { BossArt } from '../components/bosses';
import { kann3d } from '../components/buehne';
import { KartenBild } from '../components/karten';
import { Flasche } from '../components/flasche';
import { Icon } from '../components/icons';
import { Medal } from '../components/party';
import { Plakatwand } from '../components/plakat';
import { Pokal3D, pokalBild } from '../components/pokal';
import { Bar, Btn, Head, Seg, Sheet } from '../components/ui';
import { albSterne } from '../core/alb';
import { hatKarte, KARTEN, SELTEN, type Karte } from '../core/album';
import { AREA, AREAS } from '../core/areas';
import { BOSSES } from '../core/boss';
import { TROPHIES, type Trophy } from '../core/game';
import { brief, gelesen, sonntage } from '../core/post';
import { PLAKATE } from '../core/plakate';
import { merke, reiter, type Reiter } from '../core/sammlung';
import { ENTRY } from '../content/lexikon';
import type { AreaId } from '../core/types';
import { longDate } from '../lib/date';
import { fmt, plural, soft } from '../lib/format';
import { play } from '../lib/sound';
import { today, useStore } from '../state/store';

/** Sammlung: Pokale, besiegte Bosse und Meeresbewohner. Alles wird durch Lernen verdient. */
export function Sammlung() {
  const { p, days } = useStore(), [tab, set] = useState<Reiter>(reiter);
  const pokale = TROPHIES.filter(x => p.trophies[x.id]).length, figuren = AREAS.filter(a => p.lessons[`${a.id}/boss`]?.passed).length, karten = KARTEN.filter(k => hatKarte(p, k.id)).length;
  const briefe = sonntage(days, today()); const stand = { pokale: `${pokale} von ${TROPHIES.length} Pokalen`, vitrine: `${figuren} von ${AREAS.length} Figuren`, album: `${karten} von ${KARTEN.length} Karten`, plakate: `${PLAKATE.length} Plakate`, post: plural(briefe.length, 'Brief', 'Briefe') }[tab];
  return <div class="page sammlung"><Head title="Sammlung" sub={stand} back="/profil" />
    <Seg label="Teil der Sammlung" v={tab} set={(t: Reiter) => { merke(t); set(t); }} opts={[['pokale', 'Pokale'], ['vitrine', 'Vitrine'], ['album', 'Album'], ['plakate', 'Plakate'], ['post', 'Post']]} />
    {tab === 'pokale' ? <Pokale /> : tab === 'vitrine' ? <Vitrine /> : tab === 'album' ? <Album /> : tab === 'plakate' ? <Plakatwand /> : <Post l={briefe} />}</div>;
}

/** Alle Briefe aus der Flaschenpost, der neueste zuerst */
function Post({ l }: { l: string[] }) {
  const S = useStore(); if (!l.length) return <p class="mut">Jeden Sonntag treibt eine Flasche mit einem Brief von Lotte an. Die erste kommt am Ende deiner ersten Lernwoche.</p>;
  return <ul class="po-l">{l.slice(0, 60).map(so => { const da = gelesen(S.p, so), b = da ? brief(S.p, S.days, S.attempts, so) : null; return <li key={so}><a href={`#/post/${so}`}><Flasche w={26} leer={da} /><span><b>{longDate(so)}</b><small>{b ? `Mit Zeichnung: ${ENTRY.get(b.bild)?.title}` : 'Noch verkorkt'}</small></span><Icon n="chev" s={18} /></a></li>; })}</ul>;
}
const Abzeichen = ({ t, got }: { t: Trophy; got: boolean }) => kann3d() ? <span class={`cup ${got ? '' : 'nope'}`}><img src={pokalBild(got ? t.tier : 0)} alt="" width={84} height={84} /><span class={`cup-i t${t.tier}`}><Icon n={!got && t.secret ? 'lock' : t.icon} s={16} /></span></span> : <Medal t={t} got={got} size={72} />;
function Pokale() {
  const { p } = useStore(), [t, set] = useState<Trophy | null>(null);
  return <><div class="tgrid">{TROPHIES.map(x => { const g = !!p.trophies[x.id], [a, b] = x.prog(p, today()), hid = x.secret && !g; return <button type="button" key={x.id} class={g ? 'got' : ''} onClick={() => set(x)}><Abzeichen t={x} got={g} /><b>{hid ? 'Geheim' : soft(x.name)}</b>{!g && !hid ? <Bar v={a / b} /> : null}</button>; })}</div>
    {t && <Sheet label={t.name} onClose={() => set(null)}><div class="center">{kann3d() ? <Pokal3D key={t.id} stufe={p.trophies[t.id] ? t.tier : 0} label={t.secret && !p.trophies[t.id] ? 'Geheimer Pokal' : `Pokal „${t.name}“`} /> : <Medal t={t} got={!!p.trophies[t.id]} size={120} />}{t.secret && !p.trophies[t.id] ? <><h2>Geheime Trophäe</h2><p class="mut">Sie zeigt sich, wenn es so weit ist.</p></> : <><h2>{t.name}</h2><p>{t.text}</p>{p.trophies[t.id] ? <p class="mut">Erreicht am {longDate(p.trophies[t.id])}</p> : <p class="mut">{fmt(Math.min(...t.prog(p, today())))} von {fmt(t.prog(p, today())[1])}</p>}</>}</div><Btn full kind="soft" onClick={() => set(null)}>Schließen</Btn></Sheet>}</>;
}

function Vitrine() {
  const { p } = useStore(), [a, set] = useState<AreaId | null>(null), da = (id: AreaId) => !!p.lessons[`${id}/boss`]?.passed;
  return <><ul class="vitrine">{AREAS.map(x => { const g = da(x.id), alb = g && albSterne(p, x.id) > 0; return <li key={x.id} class={`${g ? 'got' : ''} ${alb ? 'alb' : ''}`}><button type="button" onClick={() => { play(g ? 'figure' : 'tap'); set(x.id); }} aria-label={g ? `${BOSSES[x.id].name}, Figur` : `Leerer Platz: ${x.name}`}><span class="vi-f">{g ? <BossArt area={x.id} mood="beaten" t={x.id === 'quanti' ? 0 : 1} size={112} name={BOSSES[x.id].name} patches={Array(10).fill(true)} still /> : <span class="vi-q" aria-hidden="true">?</span>}</span><b>{g ? BOSSES[x.id].name : soft(x.short)}</b></button></li>; })}</ul>
    {a && <Sheet label={da(a) ? BOSSES[a].name : 'Leerer Platz'} onClose={() => set(null)}><div class="center">{da(a) ? <><div class="vi-g"><BossArt area={a} mood="beaten" t={a === 'quanti' ? 0 : 1} size={200} name={BOSSES[a].name} patches={Array(10).fill(true)} dreh /></div><h2>{BOSSES[a].name}</h2><p>Besiegt im Bereich {AREA[a].name}.</p>{albSterne(p, a) > 0 && <p class="mut">Auch als Albtraum besiegt, deshalb der goldene Sockel.</p>}</> : <><h2>{AREA[a].name}</h2><p class="mut">Hier steht die Figur, sobald du das Finale dieses Bereichs schaffst.</p></>}</div>
      <a class="btn b-main full" href={`#/lernen/${a}`}>Zum Bereich</a><Btn full kind="soft" onClick={() => set(null)}>Schließen</Btn></Sheet>}</>;
}

function Album() {
  const { p } = useStore(), [k, set] = useState<Karte | null>(null);
  // Entdeckte zuerst, dann nach Seltenheit
  const liste = [...KARTEN].sort((a, b) => Number(hatKarte(p, b.id)) - Number(hatKarte(p, a.id)) || a.s - b.s);
  return <><ul class="album">{liste.map(x => { const g = hatKarte(p, x.id), [a, b] = x.prog(p); return <li key={x.id}><button type="button" onClick={() => { play(g ? `card${x.s}` as 'card1' : 'tap'); set(x); }} aria-label={g ? `${x.name}, ${SELTEN[x.s]}` : `Noch unentdeckt, ${SELTEN[x.s]}. ${x.wie}`}><KartenBild id={x.id} zu={!g} />{!g && <Bar v={Math.min(1, a / b)} />}</button></li>; })}</ul>
    {k && <Sheet label={hatKarte(p, k.id) ? k.name : 'Noch unentdeckt'} onClose={() => set(null)}>{hatKarte(p, k.id) ? <div class="kd"><KartenBild id={k.id} /><i lang="la">{k.latein}</i><p>{k.fakt}</p></div> : <div class="kd"><KartenBild id={k.id} zu /><p>{k.wie}</p><p class="mut">{fmt(Math.min(...k.prog(p)))} von {fmt(k.prog(p)[1])}</p></div>}<Btn full kind="soft" onClick={() => set(null)}>Schließen</Btn></Sheet>}</>;
}
