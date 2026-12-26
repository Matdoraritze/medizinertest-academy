import type { ComponentChildren } from 'preact';

/** Zahl und Einheit sowie Rechenzeichen bleiben in einer Zeile. */
const UNIT = /(\d) (?=(?:%|‰|°C|€|Ω|kg|IE|min|h|bar|mmHg|kcal|mol|[kcdmµnM]?(?:g|m|l|s|Pa|J|W|V|A|N|Hz|K)[²³]?)(?:\/[a-zA-Z²³]+)?(?![A-Za-zäöüß]))/g;
const glue = (s: string) => s.replace(UNIT, '$1\u00a0').replace(/([\d)²³]) ([:·=≈+−]) (?=[\d(−])/g, '$1\u00a0$2 ');
const RE = /\*\*(.+?)\*\*|\*([^*\n]+?)\*|~([^~\n]+?)~|\^([^^\n]+?)\^/;
/** Auszeichnung im Fließtext: **fett**, *kursiv*, ~tief~, ^hoch^ */
/** Setzt der Fachwort-Teil ein: So bleibt die Textdarstellung ohne Nachschlagewerk nutzbar */
export type Setz = (s: string) => ComponentChildren[];
export function inline(s: string, setz?: Setz): ComponentChildren[] {
  const out: ComponentChildren[] = [], roh = (x: string) => { if (setz) out.push(...setz(x)); else out.push(x); }; let rest = glue(s), k = 0;
  for (;;) {
    const m = RE.exec(rest); if (!m) { if (rest) roh(rest); return out; }
    if (m.index) roh(rest.slice(0, m.index));
    out.push(m[1] ? <strong key={k++}>{inline(m[1], setz)}</strong> : m[2] ? <em key={k++}>{inline(m[2], setz)}</em> : m[3] ? <sub key={k++}>{m[3]}</sub> : <sup key={k++}>{m[4]}</sup>);
    rest = rest.slice(m.index + m[0].length);
  }
}
const lines = (s: string, setz?: Setz) => s.split('\n').flatMap((l, i) => (i ? [<br key={`b${i}`} />, ...inline(l, setz)] : inline(l, setz)));
interface Li { d: number; ord: boolean; t: string }
function list(items: Li[], setz?: Setz): ComponentChildren {
  const d = items[0].d, groups: { t: string; sub: Li[] }[] = [];
  items.forEach(i => { if (i.d <= d || !groups.length) groups.push({ t: i.t, sub: [] }); else groups[groups.length - 1].sub.push(i); });
  const inner = groups.map((g, i) => <li key={i}>{inline(g.t, setz)}{g.sub.length ? list(g.sub, setz) : null}</li>);
  return items[0].ord ? <ol>{inner}</ol> : <ul>{inner}</ul>;
}
export function Rich({ text, cls, setz }: { text: string; cls?: string; setz?: Setz }) {
  const blocks = text.split(/\n{2,}/).map((b, i) => {
    const ls = b.split('\n'), parts: ComponentChildren[] = []; let buf: string[] = [], li: Li[] = [];
    const flush = () => { if (buf.length) parts.push(<p>{lines(buf.join('\n'), setz)}</p>); if (li.length) parts.push(list(li, setz)); buf = []; li = []; };
    ls.forEach(l => { const m = /^(\s*)(-|\d+\.)\s+(.*)$/.exec(l); if (m) { if (buf.length) flush(); li.push({ d: m[1].length, ord: m[2] !== '-', t: m[3] }); } else { if (li.length) flush(); buf.push(l); } });
    flush();
    return <div class="blk" key={i}>{parts}</div>;
  });
  return <div class={`rich ${cls ?? ''}`}>{blocks}</div>;
}
export const T = ({ t }: { t: string }) => <>{lines(t)}</>;
/** Gleiche Auszeichnung für Beschriftungen in SVG */
export function SvgT({ t }: { t: string }) {
  const out: ComponentChildren[] = []; let k = 0, shift = 0;
  const put = (s: string, dy: number, small: boolean, bold = false) => { const rel = dy - shift; shift = dy; out.push(<tspan key={k++} dy={rel ? `${rel}em` : undefined} font-size={small ? '.74em' : undefined} font-weight={bold ? 700 : undefined}>{s}</tspan>); };
  let rest = t;
  for (;;) { const m = RE.exec(rest); if (!m) { if (rest) put(rest, 0, false); break; } if (m.index) put(rest.slice(0, m.index), 0, false); if (m[1] || m[2]) put(m[1] ?? m[2], 0, false, !!m[1]); else if (m[3]) put(m[3], .3, true); else put(m[4], -.42, true); rest = rest.slice(m.index + m[0].length); }
  return <>{out}</>;
}
const UP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻', '–': '⁻', n: 'ⁿ' }, LOW: Record<string, string> = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋', '−': '₋' };
const map = (t: string, m: Record<string, string>) => ([...t].every(c => m[c]) ? [...t].map(c => m[c]).join('') : t);
/** Reiner Text ohne Auszeichnung; Hoch- und Tiefstellungen bleiben als Unicode-Zeichen lesbar. */
export const plain = (s: string) => s.replace(/\^([^^\n]+?)\^/g, (_, t: string) => map(t, UP)).replace(/~([^~\n]+?)~/g, (_, t: string) => map(t, LOW)).replace(/\*/g, '');
