import type { RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { AREA } from '../core/areas';
import { PLAKAT, PLAKATE, plakatText, type Plakat } from '../core/plakate';
import type { AreaId } from '../core/types';
import { CLAUDE } from '../lib/host';
import { beiKippen } from '../lib/kippen';
import { play } from '../lib/sound';
import { saveBlob } from '../state/backup';
import { feierStufe, reduced } from '../state/settings';
import { useStore } from '../state/store';
import type { Profile } from '../core/model';
import { Icon } from './icons';
import { useDialog } from './ui';
import { Waterline } from './world';

/** Filmplakate: elf Bereiche, elf Bosse und Blackout. Gemalt mit tools/plakate, hier liegen nur die fertigen Bilder. */
const BILD = import.meta.glob('../plakate/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const plakatBild = (id: string) => BILD[`../plakate/${id}.webp`];
export const besiegt = (p: Profile, x: Plakat) => x.boss && (x.area === 'finale' ? !!p.rec['finale:won'] : !!p.lessons[`${x.area}/boss`]?.passed);
const Stempel = () => <span class="pl-s" aria-hidden="true">Besiegt</span>;

/** Worauf der Kopf der Bereichsseite schaut, als Anteil der Bildhöhe */
const BLICK: Record<AreaId, number> = { natwi: .32, mednat: .32, quanti: .4, fakten: .5, text: .53, diagramme: .25, arith: .35, muster: .5, schlauch: .43, figuren: .3, konz: .48 };

/** Kopf der Bereichsseite: das Plakat als Titelbild. Antippen zeigt es ganz. */
export function Titelbild({ id }: { id: AreaId }) {
  const [auf, set] = useState(false), src = plakatBild(id), a = AREA[id];
  return <><header class="titelb" style={{ '--f': BLICK[id] } as Record<string, number>}>
    <img class="tb-h" src={src} alt="" width={800} height={1200} />
    <button type="button" class="tb-p" aria-label={`Plakat ansehen: ${a.short}`} onClick={() => { play('tap'); set(true); }}><img src={src} alt="" width={800} height={1200} /></button>
    <nav class="tb-n" aria-label="Bereich"><a class="round" href={a.exam ? '#/lernen' : '#/klassik'} aria-label="Zurück zu allen Bereichen"><Icon n="left" s={22} /></a>{id === 'natwi' ? <a class="round" href="#/themen" aria-label="Themenkarte"><Icon n="map" s={22} /></a> : null}</nav>
    <div class="tb-t"><h1>{a.name}</h1><p>{a.official}</p></div><Waterline />
  </header>{auf && <Schau id={id} zu={() => set(false)} />}</>;
}

/** Vor dem Kampf: erst das Plakat wie im Kino, dann der Boss. Einmal je Besuch, ein Tipp überspringt. */
const gesehen = new Set<string>();
export function Vorspann({ id }: { id: string }) {
  const [an, set] = useState(() => !reduced() && feierStufe() >= 2 && !gesehen.has(id)), [weg, setWeg] = useState(false);
  useEffect(() => {
    if (!an) return; gesehen.add(id); let t2 = 0; const ende = () => { setWeg(true); t2 = window.setTimeout(() => set(false), 520); }, t = window.setTimeout(ende, 1900), k = () => { clearTimeout(t); if (!t2) ende(); };
    addEventListener('keydown', k); return () => { clearTimeout(t); clearTimeout(t2); removeEventListener('keydown', k); };
  }, []);
  return an ? <div class={`vorspann ${weg ? 'weg' : ''}`} aria-hidden="true" onClick={() => { setWeg(true); setTimeout(() => set(false), 520); }}><img src={plakatBild(id)} alt="" width={800} height={1200} /></div> : null;
}

/** Ein Plakat ganz groß. Wischen oder Pfeile blättern, Kippen bewegt es leicht. */
export function Schau({ id, zu }: { id: string; zu: () => void }) {
  const { p } = useStore(), [i, set] = useState(() => PLAKATE.findIndex(x => x.id === id)), [note, setNote] = useState(''), x = PLAKATE[i], ref = useRef<HTMLDivElement>(null) as RefObject<HTMLDivElement>, bild = useRef<HTMLDivElement>(null) as RefObject<HTMLDivElement>, wisch = useRef({ x: 0, y: 0, an: false }), sieg = besiegt(p, x);
  const geh = (d: number) => { play('tap'); setNote(''); set(v => (v + d + PLAKATE.length) % PLAKATE.length); };
  useDialog(ref, zu, { ArrowLeft: () => geh(-1), ArrowRight: () => geh(1) });
  useEffect(() => beiKippen((kx, ky) => { const el = bild.current; if (el) el.style.transform = `perspective(1100px) rotateY(${(kx * 9).toFixed(2)}deg) rotateX(${(-ky * 7).toFixed(2)}deg)`; }), []);
  const sichern = async () => { try { const n = await saveBlob(`plakat-${x.id}.jpg`, await alsBild(x, sieg)); setNote(n ? 'Bild gesichert.' : ''); } catch (e) { setNote((e as Error).message); } };
  const ziel = x.area === 'finale' ? '/play/finale' : `/lernen/${x.area}`;
  return <div class="schau" role="dialog" aria-modal="true" aria-label={plakatText(x)} tabIndex={-1} ref={ref}
    onPointerDown={e => { wisch.current = { x: e.clientX, y: e.clientY, an: true }; }} onPointerUp={e => { const w = wisch.current; if (!w.an) return; w.an = false; const dx = e.clientX - w.x, dy = e.clientY - w.y; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) geh(dx < 0 ? 1 : -1); else if (dy > 90 && dy > Math.abs(dx) * 1.4) zu(); }} onPointerCancel={() => { wisch.current.an = false; }}>
    <button type="button" class="round" aria-label="Schließen" onClick={zu}><Icon n="x" s={22} /></button>
    <div class="sch-b" ref={bild}><img key={x.id} src={plakatBild(x.id)} alt={plakatText(x)} width={800} height={1200} draggable={false} />{sieg && <Stempel />}</div>
    <div class="sch-l"><button type="button" class="round" aria-label="Vorheriges Plakat" onClick={() => geh(-1)}><Icon n="left" s={22} /></button><a class="btn b-soft" href={`#${ziel}`} onClick={zu}>{x.area === 'finale' ? 'Zum Endgegner' : 'Zum Bereich'}</a>{!CLAUDE && <button type="button" class="round" aria-label="Als Bild sichern" onClick={sichern}><Icon n="download" s={22} /></button>}<button type="button" class="round" aria-label="Nächstes Plakat" onClick={() => geh(1)}><span class="um"><Icon n="left" s={22} /></span></button></div>
    <p class="sch-m" role="status">{note || (CLAUDE ? 'Halte das Bild gedrückt, um es zu sichern.' : '')}</p>
  </div>;
}
/** Als JPG, damit es jede Foto-App kennt. Der Stempel kommt mit aufs Bild. */
async function alsBild(x: Plakat, sieg: boolean): Promise<Blob> {
  const im = new Image(); im.src = plakatBild(x.id); await im.decode(); const c = document.createElement('canvas'); c.width = 800; c.height = 1200; const g = c.getContext('2d')!; g.drawImage(im, 0, 0);
  if (sieg) { await document.fonts.load('800 74px "Gabarito Variable"').catch(() => undefined); g.translate(250, 150); g.rotate(-.157); g.font = '800 74px "Gabarito Variable", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText('BESIEGT').width + 56; g.fillStyle = '#0a0d18d9'; g.strokeStyle = g.shadowColor = '#ffd663'; g.lineWidth = 7; g.beginPath(); g.roundRect(-w / 2, -58, w, 116, 18); g.fill(); g.stroke(); g.fillStyle = '#ffd663'; g.fillText('BESIEGT', 0, 5); }
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(Error('Das Bild konnte nicht erstellt werden.'))), 'image/jpeg', .92));
}

/** Reiter in der Sammlung */
export function Plakatwand() {
  const { p } = useStore(), [auf, set] = useState<string | null>(null);
  const Reihe = ({ t, l }: { t: string; l: Plakat[] }) => <section><h2>{t}</h2><ul class="pwand">{l.map(x => <li key={x.id}><button type="button" onClick={() => { play('tap'); set(x.id); }} aria-label={`${plakatText(x)}${besiegt(p, x) ? ' Besiegt.' : ''}`}><img src={plakatBild(x.id)} alt="" width={800} height={1200} loading="lazy" decoding="async" />{besiegt(p, x) && <Stempel />}</button></li>)}</ul></section>;
  return <><Reihe t="Die Welten" l={PLAKATE.filter(x => !x.boss)} /><Reihe t="Die Gegner" l={PLAKATE.filter(x => x.boss)} />{auf && <Schau id={auf} zu={() => set(null)} />}</>;
}
export const plakatDa = (id: string) => !!PLAKAT[id] && !!plakatBild(id);
