import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { useZeigen } from '../components/player';
import { FachZeile } from '../components/fachtext';
import { inline } from '../components/rich';
import { Leuchte } from '../components/roentgen';
import { DayNext } from '../components/tag';
import { Tauchraum } from '../components/tauchraum';
import { Btn, Head, Seg } from '../components/ui';
import { liegt, LAGEN, mitte, naehe, ORTE, type Lage, type Ort } from '../core/roentgen';
import { fmt } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { drillDone, useStore } from '../state/store';
import { DrillEnd } from './calc';

/** Finger über den Körper, darunter erscheint, was man sonst nicht sieht */
export function Roentgen() {
  const { p } = useStore(), [lage, setL] = useState<Lage>('knochen'), [o, setO] = useState<Ort | null>(null), [ziel, setZ] = useState<{ x: number; y: number; n: number } | null>(null), [ganz, setG] = useState(0), [selbst, setS] = useState(false), raf = useRef(0), da = useRef<string | null>(null), best = p.rec.roentgen;
  const orte = ORTE[lage], at = orte.findIndex(x => x.id === o?.id), n = orte.length, hin = (k: number) => { const z = orte[(k + n) % n], [x, y] = mitte(z); setS(true); play('bubble'); setZ({ x, y, n: (ziel?.n ?? 0) + 1 }); };
  const alles = () => { const zu = ganz > .5; play(zu ? 'wisch' : 'linse'); cancelAnimationFrame(raf.current); if (reduced()) return setG(zu ? 0 : 1); const t0 = performance.now(), f = (t: number) => { const k = Math.min(1, (t - t0) / 1300); setG(zu ? 1 - k : k); if (k < 1) raf.current = requestAnimationFrame(f); }; raf.current = requestAnimationFrame(f); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return <div class="page rg" data-w="see"><Head title="Röntgenblick" back="/ausprobieren" sub="Fahre mit dem Finger über den Körper" />
    <div class="rg-g"><div class="rg-l"><Seg label="Was soll sichtbar werden?" v={lage} set={l => { play('tap'); setL(l); }} opts={LAGEN.map(l => [l.id, l.n])} />
      <Leuchte lage={lage} ganz={ganz} ziel={ziel} vorfuehren schild={o?.n} onOrt={(x, _x, _y, hand) => { if (hand) { setS(true); if (x && x.id !== da.current) play('tick'); } da.current = x?.id ?? null; setO(x); }} /></div>
      <div class="rg-t"><div class="rg-w" aria-live={selbst ? 'polite' : 'off'}>{o ? <div key={o.id}><h2>{o.n}</h2><p><FachZeile t={o.t} titel={o.n} /></p></div> : <p class="mut">Hier liegt gerade nichts mit Namen. Schieb die Lupe weiter.</p>}</div>
        <div class="bild-b"><button type="button" class="round" aria-label="Vorige Stelle" onClick={() => hin(at < 0 ? n - 1 : at - 1)}><Icon n="left" s={22} /></button><span>{at < 0 ? `${n} Stellen` : `${at + 1} von ${n}`}</span><button type="button" class="round" aria-label="Nächste Stelle" onClick={() => hin(at + 1)}><Icon n="right" s={22} /></button></div>
        <button type="button" class="link rg-a" aria-pressed={ganz > .5} onClick={alles}><Icon n="xray" s={20} />{ganz > .5 ? 'Nur unter der Lupe' : 'Ganz durchleuchten'}</button>
        <p class="mut sm">Du schaust den Menschen von vorn an. Seine rechte Seite ist links im Bild.</p>
        <Btn full to="/roentgen/suche">{best === undefined ? 'Suchspiel starten' : `Suchspiel, Rekord ${fmt(best)} %`}</Btn></div></div></div>;
}

const RUNDEN = 8;
/** Acht Stellen, gemischt aus allen Lagen */
function ziehe(): { lage: Lage; o: Ort }[] { const r = new Rng(newSeed()), je: Record<Lage, number> = { knochen: 3, organe: 2, tief: 1, gefaesse: 2 }; return r.shuffle(LAGEN.flatMap(l => r.shuffle(ORTE[l.id].filter(o => o.q)).slice(0, je[l.id]).map(o => ({ lage: l.id, o })))); }
export function RoentgenSuche() { const [n, set] = useState(0); return <Suche key={n} neu={() => set(n + 1)} />; }
function Suche({ neu }: { neu: () => void }) {
  const [l] = useState(ziehe), [i, setI] = useState(0), [fehl, setF] = useState<string[]>([]), [da, setDa] = useState<'gut' | 'gezeigt' | null>(null), [pkt, setP] = useState(0), [erg, setE] = useState<boolean[]>([]), [ziel, setZ] = useState<{ x: number; y: number; n: number } | null>(null), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), t0 = useRef(Date.now()), wo = useRef<{ x: number; y: number; o: Ort | null }>({ x: 0, y: 0, o: null });
  const { lage, o } = l[i]; useEffect(() => scrollTo(0, 0), [!!end]); useZeigen(!!da || fehl.length > 0);
  const pruef = () => { const w = wo.current; if (naehe(o, w.x, w.y) < .1) { play('right'); setDa('gut'); setP(pkt + (fehl.length ? .5 : 1)); setE([...erg, !fehl.length]); return; } play('wrong'); if (fehl.length) { const [x, y] = mitte(o); setDa('gezeigt'); setE([...erg, false]); setZ({ x, y, n: (ziel?.n ?? 0) + 1 }); return; } setF([w.o && w.o.id !== o.id ? `Hier ${liegt(w.o.a)} ${w.o.a}.` : 'Hier noch nicht.']); };
  const weiter = () => { play('tap'); if (i + 1 < RUNDEN) { setI(i + 1); setF([]); setDa(null); return; } const s = Math.round(pkt / RUNDEN * 100), ok = erg.filter(Boolean).length; play(s >= 75 ? 'pass' : 'pearl'); setEnd(drillDone('roentgen', s, { xp: Math.round(pkt * 3), n: RUNDEN, ok, secs: Math.min(900, (Date.now() - t0.current) / 1000) })); };
  const weiter$ = useRef(weiter); weiter$.current = weiter; useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key !== 'Enter' || end || (e.target as HTMLElement).closest('button,a') || document.querySelector('.sheet')) return; if (da) weiter$.current(); else pruef(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  if (end) return <DrillEnd title={`${fmt(pkt)} von ${RUNDEN}`} sub="Halbe Punkte gibt es im zweiten Versuch." {...end} mood={pkt / RUNDEN >= .75 ? 'wow' : 'happy'} stats={[]} actions={<><DayNext /><Btn full kind="soft" onClick={neu}>Noch acht suchen</Btn><Btn full kind="ghost" to="/roentgen">Zum Röntgenblick</Btn></>}><section class="card rs-w"><h2>Deine Stellen</h2><ol>{l.map((x, k) => <li key={k}><b>{x.o.n}{erg[k] ? ', gleich gefunden' : ''}</b><p>{inline(x.o.t)}</p></li>)}</ol></section></DrillEnd>;
  return <Tauchraum w="see" h="Röntgenblick: Suchspiel" cls="rgs" raus="/roentgen" frag={i > 0} v={(i + (da ? 1 : 0)) / RUNDEN} tag={<span class="tag">{i + 1} von {RUNDEN}</span>} dock={da ? <Btn full onClick={weiter}>{i + 1 < RUNDEN ? 'Weiter' : 'Zum Ergebnis'}</Btn> : <Btn full onClick={pruef}>Hier ist es</Btn>}>
    <main class="play-main"><h2 class="rg-q">Wo {liegt(o.a)} {o.a}?</h2><Leuchte lage={lage} ziel={ziel} schild={da ? o.n : null} ton={da === 'gut' ? 'gut' : null} onOrt={(x, a, b) => { wo.current = { x: a, y: b, o: x }; }} />
      <div class={`rg-f ${da === 'gut' ? 'ok' : da || fehl.length ? 'no' : ''}`} role="status">{da ? <><b>{da === 'gut' ? 'Gefunden' : 'Hier ist die Stelle'}</b><p><FachZeile t={o.t} titel={o.n} /></p></> : fehl.length ? <><b>{fehl[0]}</b><p>{o.h}</p></> : <p>Schieb die Lupe an die richtige Stelle.</p>}</div></main></Tauchraum>;
}
