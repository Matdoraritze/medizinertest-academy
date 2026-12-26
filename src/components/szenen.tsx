import { useEffect, useState } from 'preact/hooks';
import { AREA } from '../core/areas';
import { BOSSES } from '../core/boss';
import { nextTitle, titleOf } from '../core/engine';
import { SHOP } from '../core/game';
import type { AreaId } from '../core/types';
import { play } from '../lib/sound';
import { feierStufe } from '../state/settings';
import { useStore } from '../state/store';
import { BossArt } from './bosses';
import { Zaehlen } from './feier';
import { Pearl } from './icons';
import { Lotte } from './lotte';
import { Bubbles } from './ui';
import { Fish, Scene, WORLD } from './world';

/* Die großen Momente. Jede Szene füllt den Bildschirm und geht mit „Weiter“, Eingabetaste oder Escape. */

const Schwarm = ({ n, cls = '' }: { n: number; cls?: string }) => <svg class={`sz-fish ${cls}`} viewBox="0 0 400 300" aria-hidden="true">{Array.from({ length: n }, (_, i) => <g key={i} style={{ animationDelay: `${(i * 137 % 900) / 1000}s` }}><Fish x={24 + (i * 83) % 350} y={20 + (i * 59) % 260} s={.7 + (i % 3) * .2} c="sz-1" flip={i % 2 === 0} /></g>)}</svg>;

/** Level-Aufstieg: ein Tauchgang in eine neue Tiefe */
export function Tauchgang({ level }: { level: number }) {
  const { p } = useStore(), t = titleOf(level), neu = titleOf(level - 1) !== t, un = SHOP.filter(i => i.level === level), nx = nextTitle(level), on = feierStufe() >= 2;
  return <>
    {on && <><Bubbles n={26} burst /><Schwarm n={feierStufe() === 3 ? 14 : 8} cls="hoch" /></>}
    <div class="tg-l"><Lotte mood="wow" size={160} morph={p.avatar.morph} item={p.avatar.item} /></div>
    <p class="tg-m">Tiefe <b><Zaehlen to={level * 5} ton={false} /> m</b></p>
    <h1>Stufe {level}</h1>
    <p class="tg-t">{neu ? <>Neuer Titel: <b>{t}</b></> : nx ? `Noch ${nx[0] - level} bis „${nx[1]}“` : t}</p>
    <p class="gain"><Pearl /> +20 Perlen</p>{un.length > 0 && <p class="gain">Neu im Shop: {un.map(i => i.name).join(', ')}</p>}</>;
}

/** Ein Wal zieht vorbei: für 30 und 100 Tage */
const Wal = ({ gold }: { gold?: boolean }) => <svg class={`sz-wal ${gold ? 'gold' : ''}`} viewBox="0 0 230 110" width="230" height="110" aria-hidden="true">
  <path class="wa-b" d="M8 62C10 32 50 14 100 16c46 2 76 20 92 38 6-4 10-12 11-22 0-9 6-16 22-20-7 8-8 14-5 22-12-2-16 5-16 14-1 14-8 24-20 24-18 20-52 32-92 30C42 100 7 88 8 62Z" />
  <path class="wa-u" d="M9 66c22 8 60 12 96 9 30-3 56-9 72-14-14 24-48 40-86 41-44 0-78-14-82-36Z" />
  <path class="wa-l" d="M30 78c22 10 52 12 82 8M40 87c20 7 42 8 62 5" /><path class="wa-f" d="M92 74c-4 16-16 24-32 24 10-8 14-16 14-26Z" /><circle class="wa-e" cx="42" cy="54" r="4" /></svg>;
/** 7, 30 und 100 Tage in Folge (und jedes volle Jahr) */
export const JUBILAEUM = (n: number) => n === 7 || n === 30 || n === 100 || (n > 0 && n % 365 === 0);
export function Jubilaeum({ n }: { n: number }) {
  const on = feierStufe() >= 2, gross = n >= 100, lichter = n === 7 ? 7 : n === 30 ? 30 : 40;
  return <>
    {on && n >= 30 && <Wal gold={gross} />}
    <div class="ju-z">{on && <div class={`ju-l ${n === 7 ? 'sieben' : ''}`} aria-hidden="true">{Array.from({ length: lichter }, (_, i) => <i key={i} style={{ '--a': `${i * 360 / lichter}deg`, animationDelay: `${.5 + i * (n === 7 ? .18 : .04)}s` } as Record<string, string>} />)}</div>}<div class="huge">{n}</div></div>
    <h1>Tage in Folge</h1>
    <p>{n === 7 ? 'Eine ganze Woche, jeden Tag. So entsteht Routine.' : n === 30 ? 'Ein Monat ohne Lücke. Ein Wal schaut vorbei.' : gross && n < 365 ? 'Hundert Tage. Der goldene Wal kommt nur für dich.' : 'Ein ganzes Jahr. Das schaffen sehr wenige.'}</p></>;
}

/** Ein Bereich ist fertig: Seine Welt bekommt Farbe */
export function Erwacht({ area }: { area: AreaId }) {
  const on = feierStufe() >= 2;
  useEffect(() => { if (!on) return; const t = setTimeout(() => play('bubble'), 1500); return () => clearTimeout(t); }, []);
  return <>
    <div class="er-w" data-w={area}><Scene w={area} rays wide>{on && <Bubbles n={14} burst />}</Scene>{on && <Schwarm n={feierStufe() === 3 ? 16 : 10} cls="rein" />}</div>
    <h1>Alles erwacht</h1><p><b>{WORLD[area]}</b> leuchtet jetzt in allen Farben. Du hast jede Lektion in {AREA[area].name} geschafft.</p></>;
}

/** Der besiegte Boss kommt als Figur in die Vitrine */
export function Figur({ area }: { area: AreaId }) {
  const B = BOSSES[area], [da, set] = useState(!feierStufe());
  useEffect(() => { const t = setTimeout(() => { set(true); play('figure'); }, 500); return () => clearTimeout(t); }, []);
  return <>
    <div class={`fg-v ${da ? 'da' : ''}`}><BossArt area={area} mood="beaten" t={area === 'quanti' ? 0 : 1} size={210} name={B.name} patches={Array(10).fill(true)} still /><i class="fg-s" aria-hidden="true" /></div>
    <h1>Neu in deiner Vitrine</h1><p><b>{B.name}</b>, als Figur. Du findest sie unter Profil, Sammlung.</p></>;
}

/** Tagesziel: Der Ring schließt sich und wird zur Perle */
export const Zielring = () => <span class="zr" aria-hidden="true"><svg viewBox="0 0 52 52" width="52" height="52"><circle class="zr-bg" cx="26" cy="26" r="21" /><circle class="zr-fg" cx="26" cy="26" r="21" transform="rotate(-90 26 26)" /></svg><span class="zr-p"><Pearl s={34} /></span></span>;
