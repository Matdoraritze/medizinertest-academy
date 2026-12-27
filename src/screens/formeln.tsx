import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { FormelBild } from '../components/formel';
import { Icon } from '../components/icons';
import { useZeigen } from '../components/player';
import { DayNext } from '../components/tag';
import { Tauchraum } from '../components/tauchraum';
import { Btn, Head } from '../components/ui';
import { alsText, FORMEL, FORMELN, frage, probe, stelleUm, type Formel } from '../core/formeln';
import { fmt } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { drillDone, useStore } from '../state/store';
import { DrillEnd } from './calc';
import { Gone } from './lesson';

const zeigt = (f: Formel) => `${alsText(f, f.l)} = ${alsText(f, f.r)}`;
/** Alle Formeln zur Auswahl */
export function Formeln() {
  const { p } = useStore(), best = p.rec.formeln;
  return <div class="page fo"><Head title="Formeln umstellen" back="/ausprobieren" sub="Sieh zu, wie jedes Zeichen wandert" />
    <Btn full to="/formeln/ueben">{best === undefined ? 'Selbst umstellen' : `Selbst umstellen, Rekord ${fmt(best)} %`}</Btn>
    <ul class="fo-l">{FORMELN.map(f => <li key={f.id}><a href={`#/formeln/${f.id}`} onClick={() => play('tap')}><b>{zeigt(f)}</b><span>{f.t}</span><Icon n="chev" s={18} /></a></li>)}</ul></div>;
}
/** Läuft die Schritte von selbst durch, bis zum letzten */
function useLauf(n: number, key: string, start: number): [number, (i: number) => void, () => void] {
  // Der Stand gehört zu einem bestimmten Weg: Wechselt der Weg, gilt sofort wieder der Anfang, nie ein Schritt, den es dort nicht gibt
  const [st, setSt] = useState({ key, i: start }), [an, los] = useState(false), i = Math.max(0, Math.min(st.key === key ? st.i : start, n - 1)), set = (k: number) => setSt({ key, i: k });
  useEffect(() => { if (!an) return; if (i >= n - 1) { los(false); return; } const t = setTimeout(() => { play('wisch'); set(i + 1); }, i === 0 ? 420 : 1650); return () => clearTimeout(t); }, [an, i, n, key]);
  return [i, k => { los(false); set(k); }, () => { if (reduced()) { set(n - 1); return; } set(0); los(true); }];
}
export function FormelScreen({ id }: { id: string }) {
  const f = FORMEL.get(id), [x, setX] = useState<string | undefined>(), l = useMemo(() => (f ? (x ? stelleUm(f, x) : stelleUm(f, f.l.o[0]).slice(0, 1)) : []), [f, x]), [i, geh, los] = useLauf(l.length, `${id}${x}`, 0);
  useEffect(() => { if (x) los(); }, [x]);
  if (!f) return <Gone text="Diese Formel gibt es nicht." to="/formeln" />;
  const s = l[i], fertig = !!x && i === l.length - 1, k = FORMELN.indexOf(f), naechste = FORMELN[(k + 1) % FORMELN.length];
  return <div class="page fo" data-w={f.w}><Head title={f.t} back="/formeln" sub={f.satz} />
    <div class="fo-s"><FormelBild f={f} l={l} i={i} ziel={x} waehl={q => { play('tap'); if (q === x) los(); else setX(q); }} />
      <p class="fo-o" role="status">{!x ? 'Tippe an, was allein stehen soll' : i ? s.op : zeigt(f)}</p>
      {x && l.length > 1 && <div class="bild-b"><button type="button" class="round" aria-label="Schritt zurück" disabled={i === 0} onClick={() => { play('tick'); geh(i - 1); }}><Icon n="left" s={22} /></button><span>{i ? `Schritt ${i} von ${l.length - 1}` : 'Anfang'}</span><button type="button" class="round" aria-label={fertig ? 'Noch einmal von vorn' : 'Nächster Schritt'} onClick={() => { if (fertig) { play('tap'); los(); } else { play('wisch'); geh(i + 1); } }}><Icon n={fertig ? 'loop' : 'right'} s={22} /></button></div>}</div>
    {fertig && <p class="fo-p"><b>Probe mit Zahlen</b> {probe(f, x, s)}</p>}
    <ul class="fo-n">{[...f.l.o, ...f.r.o, ...f.r.u].filter(q => q !== 'zwei').map(q => <li key={q}><b>{f.b[q][0].replace('²', '')}</b><span>{f.b[q][1]}</span><span>{f.b[q][2]}</span></li>)}</ul>
    <Btn full kind="soft" to={`/formeln/${naechste.id}`}>Nächste: {naechste.t}</Btn></div>;
}

const RUNDEN = 8;
export function FormelUeben() { const [n, set] = useState(0); return <Ueben key={n} neu={() => set(n + 1)} />; }
function Ueben({ neu }: { neu: () => void }) {
  const [l] = useState(() => { const r = new Rng(newSeed()); return r.shuffle(FORMELN).slice(0, RUNDEN).map(f => frage(f, r)); }), [i, setI] = useState(0), [w, setW] = useState<number | null>(null), [ok, setOk] = useState<boolean[]>([]), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), t0 = useRef(Date.now());
  const q = l[i], da = w !== null, way = useMemo(() => stelleUm(q.f, q.x), [q]), [st, , los] = useLauf(way.length, String(i), 0), gut = ok.filter(Boolean).length; useZeigen(da); useEffect(() => scrollTo(0, 0), [!!end]);
  const waehl = (k: number) => { if (da) return; setW(k); setOk([...ok, q.o[k].ok]); play(q.o[k].ok ? 'right' : 'wrong'); los(); };
  const weiter = () => { play('tap'); if (i + 1 < RUNDEN) { setI(i + 1); setW(null); return; } const s = Math.round(gut / RUNDEN * 100); play(s >= 75 ? 'pass' : 'pearl'); setEnd(drillDone('formeln', s, { xp: gut * 3, n: RUNDEN, ok: gut, secs: Math.min(900, (Date.now() - t0.current) / 1000) })); };
  const w$ = useRef({ weiter, waehl }); w$.current = { weiter, waehl }; useEffect(() => { const f = (e: KeyboardEvent) => { if (end || document.querySelector('.sheet')) return; const n = 'abcd'.indexOf(e.key.toLowerCase()), m = '1234'.indexOf(e.key); if (!da && (n >= 0 || m >= 0)) w$.current.waehl(Math.max(n, m)); else if (da && e.key === 'Enter' && !(e.target as HTMLElement).closest('button,a')) w$.current.weiter(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  if (end) return <DrillEnd title={`${gut} von ${RUNDEN}`} sub="Was mal steht, wandert als geteilt auf die andere Seite. Und umgekehrt." {...end} mood={gut >= 6 ? 'wow' : 'happy'} stats={[]} actions={<><DayNext /><Btn full kind="soft" onClick={neu}>Noch acht umstellen</Btn><Btn full kind="ghost" to="/formeln">Alle Formeln</Btn></>}>{ok.includes(false) && <section class="card rs-w"><h2>Noch einmal ansehen</h2><ol>{l.map((z, k) => (ok[k] ? null : <li key={k}><b><a href={`#/formeln/${z.f.id}`}>{z.f.t}</a></b><p>Aus {zeigt(z.f)} wird {z.o.find(o => o.ok)!.t}.</p></li>))}</ol></section>}</DrillEnd>;
  return <Tauchraum w={q.f.w} h="Formeln umstellen" cls="rgs" raus="/formeln" frag={i > 0} v={(i + (da ? 1 : 0)) / RUNDEN} tag={<span class="tag">{i + 1} von {RUNDEN}</span>} dock={da ? <Btn full onClick={weiter}>{i + 1 < RUNDEN ? 'Weiter' : 'Zum Ergebnis'}</Btn> : undefined}>
    <main class="play-main"><h2 class="rg-q">Stelle nach {q.f.b[q.x][0].replace('²', '')} um</h2><div class="fo-s"><FormelBild key={i} f={q.f} l={way} i={st} ziel={q.x} aus h={150} max={46} /><p class="fo-o" role="status">{da ? (st ? way[st].op : q.o[w].ok ? 'Richtig' : `Richtig ist ${'ABCD'[q.o.findIndex(o => o.ok)]}`) : q.f.t}</p></div>
      <div class="opts">{q.o.map((o, k) => <button type="button" key={k} class={`opt ${da ? (o.ok ? 'ok' : k === w ? 'no' : '') : ''}`} disabled={da} onClick={() => waehl(k)}><span class="ol" aria-hidden="true">{'ABCD'[k]}</span><span class="ot">{o.t}</span></button>)}</div></main></Tauchraum>;
}
