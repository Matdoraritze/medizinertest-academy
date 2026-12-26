import { useEffect, useState } from 'preact/hooks';
import { play } from '../lib/sound';
import { onSettings, setSettings, settings, type Settings } from '../state/settings';
import { Seg, Switch } from './ui';
import { Slider } from './wkit';

export const BEDS: [Settings['amb'], string, string][] = [['aus', 'Aus', ''], ['tiefe', 'Tiefe', 'Dunkles Rauschen, ferne Rufe. Gut für lange Texte.'], ['riff', 'Riff', 'Leises Knistern und Perlen. Gut für kurze Runden.'], ['regen', 'Regen', 'Gleichmäßiger Regen auf dem See. Gut gegen Lärm nebenan.']];
export function useSettings(): Settings { const [, re] = useState(0); useEffect(() => onSettings(() => re(x => x + 1)), []); return settings(); }
/** Klangwelt wählen: ein Tipp genügt, sie spielt sofort und beim Lernen weiter. */
export function SoundPick() {
  const s = useSettings(), b = BEDS.find(x => x[0] === s.amb)!;
  return <div class="soundpick"><Seg label="Klangwelt" opts={BEDS.map(x => [x[0], x[1]])} v={s.amb} set={v => setSettings({ amb: v, ...(v !== 'aus' && !s.sound ? { sound: true } : {}) })} />
    <p class="mut sm">{b[2] || 'Drei ruhige Kulissen zum Konzentrieren. In Prüfungen bleibt es immer still.'}</p>
    {s.amb !== 'aus' && <Slider label="Lautstärke" v={Math.round(s.vol * 100)} set={v => setSettings({ vol: v / 100 })} min={5} max={100} step={5} show={`${Math.round(s.vol * 100)} %`} />}</div>;
}
export const SoundSettings = () => { const s = useSettings(); return <section class="card"><h2>Klang</h2><div class="row set"><span><b>Töne</b><small>Rückmeldung bei Antworten und Belohnungen</small></span><Switch label="Töne" on={s.sound} set={v => { setSettings({ sound: v }); play('right'); }} /></div>{s.sound && <><p class="lab">Klangwelt im Hintergrund</p><SoundPick /></>}{'vibrate' in navigator && <div class="row set"><span><b>Vibration</b></span><Switch label="Vibration" on={s.vibrate} set={v => { setSettings({ vibrate: v }); play('tap'); }} /></div>}</section>; };
