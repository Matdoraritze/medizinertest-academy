import { useMemo, useRef, useState } from 'preact/hooks';
import { BriefBlatt } from '../components/brief';
import { Flasche } from '../components/flasche';
import { LiveLotte } from '../components/lotte';
import { Tauchraum } from '../components/tauchraum';
import { Btn, Bubbles } from '../components/ui';
import { alsGelesen, brief, gelesen, istSonntag, sonntage } from '../core/post';
import { merke } from '../core/sammlung';
import { back } from '../lib/router';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { patch, state, today } from '../state/store';
import { Gone } from './lesson';

/** Flaschenpost: entkorken, ausrollen, mitlesen */
export function PostScreen({ so }: { so: string }) {
  const S = state(), gibt = istSonntag(so) && sonntage(S.days, today()).includes(so), b = useMemo(() => (gibt ? brief(S.p, S.days, S.attempts, so) : null), [so]), alt = useRef(gelesen(S.p, so)).current, [phase, set] = useState<'zu' | 'knall' | 'brief'>(alt || reduced() ? 'brief' : 'zu'), [fertig, setFertig] = useState(alt);
  if (!b) return <Gone text="Diese Flasche ist noch unterwegs." to="/" />;
  const merk = () => { if (!gelesen(state().p, so)) patch({ rec: alsGelesen(state().p, so) }); setFertig(true); };
  const auf = () => { if (phase !== 'zu') return; play('korken'); set('knall'); setTimeout(() => { play('wisch'); set('brief'); }, 1150); };
  return <Tauchraum w="see" h="Flaschenpost" v={phase === 'brief' ? (fertig ? 1 : .6) : .2} raus={alt ? '/trophaeen' : '/'} cls="po-raum" dock={phase === 'zu' ? <Btn full onClick={auf}>Flasche öffnen</Btn> : phase === 'brief' && fertig ? <Btn full onClick={() => { merke('post'); back(alt ? '/trophaeen' : '/'); }}>{alt ? 'Zurück zur Sammlung' : 'Brief behalten'}</Btn> : undefined}>
    {phase === 'brief' ? <div class="po-auf"><BriefBlatt b={b} schreibt={!alt} onFertig={merk} /></div>
      : <div class={`po-szene ${phase}`} onClick={auf}><h2>Post für dich</h2><p>Diese Flasche hat Lotte losgeschickt.</p><div class="po-fl"><Flasche w={118} offen={phase === 'knall'} /><Bubbles n={phase === 'knall' ? 16 : 6} /></div><LiveLotte mood={phase === 'knall' ? 'begeistert' : 'neugierig'} size={120} morph={S.p.avatar.morph} item={S.p.avatar.item} /></div>}</Tauchraum>;
}
