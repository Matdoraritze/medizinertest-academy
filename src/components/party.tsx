import { useEffect, useState } from 'preact/hooks';
import { SHOP, type Trophy } from '../core/game';
import { levelOf, nextTitle, titleOf } from '../core/engine';
import { GROW } from '../core/grow';
import { play } from '../lib/sound';
import { feierStufe } from '../state/settings';
import { dropParty, nextParty, useStore, type Celebration } from '../state/store';
import { Icon, Pearl } from './icons';
import { Lotte } from './lotte';
import { Bubbles, Btn } from './ui';

export const Medal = ({ t, got = true, size = 64 }: { t: Trophy; got?: boolean; size?: number }) => <span class={`medal t${t.tier} ${got ? '' : 'nope'}`} style={{ '--s': `${size}px` } as Record<string, string>}><Icon n={!got && t.secret ? 'lock' : t.icon} s={size * .46} /></span>;
/** Zeigt Feiern nacheinander: Stufe, Puls, Fundstück als Vollbild – Trophäe und Tagesziel als Hinweis oben */
export function PartyHost() {
  const S = useStore(), [calm, setCalm] = useState(true), c = S.hold || calm ? undefined : nextParty(), small = c?.k === 'trophy' || c?.k === 'goal';
  // Erst das Ergebnis wirken lassen, dann feiern
  useEffect(() => { if (S.hold) { setCalm(true); return; } const id = setTimeout(() => setCalm(false), feierStufe() >= 2 ? 2600 : 1500); return () => clearTimeout(id); }, [S.hold]);
  useEffect(() => {
    if (!c) return; play(c.k === 'level' ? 'level' : c.k === 'streak' ? 'pass' : c.k === 'grow' ? 'grow' : 'trophy');
    if (small) { const id = setTimeout(dropParty, 4200); return () => clearTimeout(id); }
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dropParty(); } }; addEventListener('keydown', k, true); return () => removeEventListener('keydown', k, true);
  }, [c]);
  if (!c) return null;
  if (c.k === 'trophy') return <div aria-live="polite"><button type="button" class="toast" onClick={dropParty}><Medal t={c.t} size={52} /><span><small>Trophäe freigeschaltet</small><b>{c.t.name}</b></span></button></div>;
  if (c.k === 'goal') return <div aria-live="polite"><button type="button" class="toast" onClick={dropParty}><span class="medal t1" style={{ '--s': '52px' } as Record<string, string>}><Icon n="target" s={24} /></span><span><small>Tagesziel erreicht</small><b>Stark! +10 Perlen</b></span></button></div>;
  return <div class="party" role="dialog" aria-modal="true" aria-label="Glückwunsch"><Bubbles n={26} burst /><div class="party-in" key={S.party.length}><Big c={c} /><Btn full kind="white" onClick={dropParty} autoFocus>Weiter</Btn></div></div>;
}
function Big({ c }: { c: Celebration }) {
  const { p } = useStore(), L = <Lotte mood="wow" size={170} morph={p.avatar.morph} item={p.avatar.item} />;
  if (c.k === 'level') { const t = titleOf(c.level), neu = titleOf(c.level - 1) !== t, un = SHOP.filter(i => i.level === c.level), nx = nextTitle(c.level); return <>{L}<div class="lvl-badge"><span>{c.level}</span></div><h1>Stufe {c.level}</h1><p>{neu ? <>Neuer Titel: <b>{t}</b></> : nx ? `Noch ${nx[0] - c.level} bis „${nx[1]}“` : t}</p><p class="gain"><Pearl /> +20 Perlen</p>{un.length > 0 && <p class="gain">Neu im Shop: {un.map(i => i.name).join(', ')}</p>}</>; }
  if (c.k === 'streak') return <><div class="beat" aria-hidden="true"><svg viewBox="0 0 300 100"><path pathLength={1} d="M0 60H90q8-14 16 0L118 68 134 10 152 88 164 60q10-18 22 0H300" /></svg></div><div class="huge">{c.n}</div><h1>{c.n === 1 ? 'Dein Puls schlägt' : `${c.n} Tage in Folge`}</h1><p>{c.n === 1 ? 'Lerne morgen wieder, dann wächst deine Serie.' : c.n % 7 === 0 ? `${c.n / 7} ${c.n === 7 ? 'volle Woche' : 'volle Wochen'}. So entsteht Routine.` : 'Regelmäßig schlägt viel auf einmal.'}</p></>;
  if (c.k === 'find') { const f = c.find; return <><div class="chest"><span class="shell"><svg viewBox="0 0 160 120" width="190"><path class="sh-top" d="M14 62C14 24 46 6 80 6s66 18 66 56Z" /><path class="sh-l" d="M80 8v52M52 14l12 46M108 14 96 60M28 32l24 28M132 32l-24 28" /><path class="sh-bot" d="M14 64h132c0 30-30 48-66 48S14 94 14 64Z" /></svg></span><span class="treasure">{f.kind === 'pearls' ? <Pearl s={56} /> : f.kind === 'defi' ? <span class="medal t2" style={{ '--s': '72px' } as Record<string, string>}><Icon n="defi" s={36} /></span> : <Lotte size={90} item={f.item.id.split(':')[1]} morph={p.avatar.morph} />}</span></div><h1>Fundstück!</h1><p>{f.kind === 'pearls' ? <><b>{f.n} Perlen</b> lagen in der Muschel.</> : f.kind === 'defi' ? <>Ein <b>Defi</b>. Er rettet deine Serie, wenn du einen Tag auslässt.</> : <><b>{f.item.name}</b> für Lotte. Anlegen kannst du es im Shop.</>}</p></>; }
  if (c.k === 'grow') { const g = GROW[c.step]; return <><div class="grown"><Lotte still step={Math.max(0, c.step - 1)} size={210} morph={p.avatar.morph} /><Lotte mood="joy" step={c.step} size={210} morph={p.avatar.morph} item={p.avatar.item} /></div><h1>{c.step === 1 ? 'Lotte ist geschlüpft!' : c.step === 4 ? 'Lotte ist ausgewachsen!' : 'Lotte ist gewachsen!'}</h1><p>{g.text}</p><p>{c.step === 1 ? 'Ab jetzt wächst sie mit dem, was du sicher kannst.' : 'Das liegt an dem, was du inzwischen sicher kannst.'}</p></>; }
  return null;
}
export const levelInfo = (xp: number) => { const l = levelOf(xp); return { ...l, title: titleOf(l.level) }; };
