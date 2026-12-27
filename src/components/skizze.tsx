import { ENTRY } from '../content/lexikon';
import { skizze } from '../content/skizzen';
import { useZeichnen } from '../lib/zeichnen';

/** Zeichnung zu einem Fachwort. Sie entsteht beim Öffnen Strich für Strich. */
export function Skizze({ id }: { id: string }) {
  const s = skizze(id), ref = useZeichnen<HTMLDivElement>(id, !!s, 1700); if (!s) return null;
  return <div class="skz" ref={ref}><svg viewBox="0 0 280 130" role="img" aria-label={`Zeichnung zu ${ENTRY.get(id)?.title ?? id}`}>{s.map((x, i) => ('t' in x ? <text key={i} x={x.x} y={x.y} text-anchor={x.a}>{x.t}</text> : <path key={i} class={`skp-${x.c}`} d={x.d} />))}</svg></div>;
}
