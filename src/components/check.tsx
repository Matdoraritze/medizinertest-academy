import { useMemo, useState } from 'preact/hooks';
import type { LearnCard } from '../core/types';
import { Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { Figure } from './figure';
import { Icon } from './icons';
import { inline, Rich, type Setz } from './rich';

/** Kurze Zwischenfrage: Man darf so lange raten, bis es stimmt. Die richtige Antwort steht in c.a. */
export function Check({ c, ok, seed, page, setz }: { c: Omit<Extract<LearnCard, { k: 'check' }>, 'k'>; ok: () => void; seed: number; page?: boolean; /** Fachwörter in der Erklärung antippbar machen */ setz?: Setz }) {
  const o = useMemo(() => new Rng(seed * 131 + 5).shuffle(c.opts.map((t, i) => ({ t, ok: i === c.a }))), [c]), [no, setNo] = useState<number[]>([]), [yes, setYes] = useState(false);
  const T = page ? 'div' : 'article'; return <T class="lc"><span class="tag">Kurz geprüft</span>{c.fig && <Figure f={c.fig} />}<Rich text={c.q} cls="ckq" /><div class="opts">{o.map((x, i) => <button type="button" key={i} class={`opt ${yes && x.ok ? 'ok' : no.includes(i) ? 'no' : yes ? 'off' : ''}`} disabled={yes || no.includes(i)} onClick={() => { if (x.ok) { play('right'); setYes(true); ok(); } else { play('wrong'); setNo([...no, i]); } }}><span class="ol">{yes && x.ok ? <Icon n="check" s={18} w={3} /> : no.includes(i) ? <Icon n="x" s={18} w={3} /> : 'ABCDE'[i]}</span><span class="ot">{inline(x.t)}</span></button>)}</div>
    {yes ? <div class="exr"><Icon n="check" w={3} /><Rich text={c.ex} setz={setz} /></div> : no.length > 0 && <p class="mut">{no.length > 1 ? 'Geh in Ruhe zurück zur Erklärung und versuche es dann noch einmal.' : 'Noch nicht. Überleg noch einmal, was die letzte Karte gesagt hat.'}</p>}</T>;
}
