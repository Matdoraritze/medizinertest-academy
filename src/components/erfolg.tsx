import { useEffect, useRef, useState } from 'preact/hooks';
import type { Week } from '../core/week';
import { CLAUDE } from '../lib/host';
import { fromKey, longDate } from '../lib/date';
import { fmt, plural } from '../lib/format';
import { play } from '../lib/sound';
import { saveBlob } from '../state/backup';
import { useStore } from '../state/store';
import { Icon } from './icons';
import { LotteBild, MORPHS } from './lotte';
import { lotteFoto } from './lotte3d';
import { lotteStep } from '../core/grow';
import { kann3d } from './buehne';
import { Btn, Sheet } from './ui';

/** Die Erfolgskarte: ein Bild der Woche, ohne Namen, auf dem Gerät gezeichnet */
const B = 1080, H = 1350, HD = "'Gabarito Variable', system-ui, sans-serif", TXT = "'Atkinson Hyperlegible Next Variable', system-ui, sans-serif";

/** lotte: gezeichnetes Bild oder ein fertiges Bild aus dem 3D-Raum */
async function zeichne(W: Week, serie: number, lotte: string | HTMLCanvasElement): Promise<Blob | null> {
  await Promise.all([document.fonts.load(`750 120px ${HD}`), document.fonts.load(`400 40px ${TXT}`)]).catch(() => undefined);
  const c = document.createElement('canvas'); c.width = B; c.height = H; const g = c.getContext('2d'); if (!g) return null;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#bfeaf0'); bg.addColorStop(.26, '#7fcbd5'); bg.addColorStop(.27, '#1b6f80'); bg.addColorStop(1, '#06293b'); g.fillStyle = bg; g.fillRect(0, 0, B, H);
  // Wasserlinie
  g.fillStyle = '#1b6f80'; g.beginPath(); g.moveTo(0, 360); for (let x = 0; x <= B; x += 270) g.quadraticCurveTo(x + 68, 322, x + 135, 350), g.quadraticCurveTo(x + 202, 378, x + 270, 350); g.lineTo(B, 440); g.lineTo(0, 440); g.fill();
  if (lotte instanceof HTMLCanvasElement) g.drawImage(lotte, B - 384, 24, 352, 352); else if (lotte) { const img = new Image(); img.src = lotte; try { await img.decode(); g.drawImage(img, B - 372, 44, 320, 320); } catch { /* ohne Bild geht es auch */ } }
  const text = (t: string, x: number, y: number, size: number, col: string, fam = HD, w = 750, align: CanvasTextAlign = 'left') => { g.font = `${w} ${size}px ${fam}`; g.fillStyle = col; g.textAlign = align; g.fillText(t, x, y); };
  text('Meine Woche', 72, 176, 100, '#06293b'); text(`${fromKey(W.from).getDate()}. bis ${longDate(W.to)}`, 74, 240, 40, '#0f4350', TXT, 400);
  const kacheln: [string, string][] = [[fmt(W.n), W.n === 1 ? 'Aufgabe gelöst' : 'Aufgaben gelöst'], [W.n ? `${Math.round(W.ok / W.n * 100)} %` : '0 %', 'richtig'], [fmt(Math.round(W.secs / 60)), 'Minuten gelernt'], [`${W.active} von 7`, 'Tagen aktiv']];
  kacheln.forEach(([z, t], i) => { const x = 72 + (i % 2) * 484, y = 456 + Math.floor(i / 2) * 224; g.fillStyle = '#ffffff1f'; g.beginPath(); g.roundRect(x, y, 452, 196, 40); g.fill(); text(z, x + 36, y + 112, 92, '#fff'); text(t, x + 38, y + 164, 36, '#c4f1f6', TXT, 400); });
  // Balken je Tag
  const max = Math.max(1, ...W.per.map(d => d.n)), unten = 1120;
  W.per.forEach((d, i) => { const x = 92 + i * 134, h = d.n ? Math.max(24, d.n / max * 150) : 10; g.fillStyle = d.n ? '#7ff0e0' : '#ffffff3d'; g.beginPath(); g.roundRect(x, unten - h, 92, h, Math.min(20, h / 2)); g.fill(); text(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][i], x + 46, unten + 52, 34, '#c4f1f6', TXT, 400, 'center'); });
  if (serie > 0) text(`${plural(serie, 'Tag', 'Tage')} in Folge`, 72, 1262, 52, '#ffd663');
  text('Medizinertest Academy', B - 72, 1262, 34, '#c4f1f6', TXT, 400, 'right');
  return await new Promise(r => c.toBlob(r, 'image/png'));
}

export function Erfolg({ W, cls = 'btn b-soft full' }: { W: Week; cls?: string }) {
  const { p } = useStore(), [auf, set] = useState(false), [bild, setBild] = useState<{ blob: Blob; url: string } | null>(null), [note, setNote] = useState(''), lotte = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!auf) return; let weg = false, url = '';
    const m = p.avatar.morph in MORPHS ? p.avatar.morph : 'rosa', raum = kann3d() ? lotteFoto('stolz', m, MORPHS[m], p.avatar.item, lotteStep(p), 704) : null, svg = lotte.current?.querySelector('svg'); let src = '';
    if (svg) { const k = svg.cloneNode(true) as SVGElement; k.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); k.setAttribute('width', '320'); k.setAttribute('height', '320'); src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(k))}`; }
    void zeichne(W, p.streak.cur, raum ?? src).then(blob => { if (weg || !blob) return; if (CLAUDE) { const f = new FileReader(); f.onload = () => !weg && setBild({ blob, url: String(f.result) }); f.readAsDataURL(blob); } else { url = URL.createObjectURL(blob); setBild({ blob, url }); } play('card1'); });
    return () => { weg = true; if (url) URL.revokeObjectURL(url); setBild(null); setNote(''); };
  }, [auf]);
  const speichern = async () => { if (!bild) return; const n = await saveBlob(`meine-woche-${W.from}.png`, bild.blob); setNote(n ? 'Bild gesichert.' : ''); };
  return <><button type="button" class={cls} onClick={() => set(true)}><Icon n="star" s={20} />Erfolgskarte</button>
    {auf && <Sheet label="Erfolgskarte" onClose={() => set(false)}><h2>Deine Erfolgskarte</h2><span ref={lotte} class="sr" aria-hidden="true"><LotteBild still size={320} morph={p.avatar.morph} item={p.avatar.item} mood="joy" /></span>
      {bild ? <img class="erfolg" src={bild.url} alt={`Meine Woche: ${W.n} Aufgaben, ${W.ok} davon richtig, an ${W.active} von 7 Tagen gelernt.`} width={B} height={H} /> : <p class="mut">Die Karte wird gezeichnet …</p>}
      <p class="mut sm">{CLAUDE ? 'Halte das Bild gedrückt, um es zu sichern.' : 'Ohne deinen Namen. Nichts wird hochgeladen.'}</p>
      {!CLAUDE && <Btn full disabled={!bild} onClick={speichern}>Bild sichern</Btn>}<p class="sr" role="status">{note}</p>{note && <p class="okmsg">{note}</p>}<Btn full kind="soft" onClick={() => set(false)}>Schließen</Btn></Sheet>}</>;
}
