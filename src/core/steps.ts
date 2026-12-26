import type { Task } from './types';

/** Zerlegt eine Erklärung mit Rechenweg in einzeln aufdeckbare Schritte. */
export interface Solve { steps: { label?: string; text: string }[]; note: string }

const KEEP = /(^|[\s(„])(z\. B|d\. h|u\. a|bzw|ca|vgl|usw|evtl|Nr|Abb|inkl|ggf|Mio|Mrd|sog|bes|insb)\.$/;
const KEY = /(^|[a-zäöüß,(] )[a-zA-Z]\.$/, ORDINAL = /(^|(?:am|im|vom|zum|der|den|die|das|dem|ab|beim) )\d{1,2}\.$/;
/** Satzgrenzen: Satzzeichen vor Großbuchstabe, Zahl, Auszeichnung oder dem Beginn einer Gleichung („m = …“) */
export function sentences(s: string): string[] {
  const out: string[] = [];
  for (const line of s.split('\n')) {
    let cur = '';
    for (const part of line.replace(/([.!?…]["“*)]{0,3}) +(?=["„*(√]{0,3}(?:[A-ZÄÖÜ0-9½λνπΔρ]|[a-z](?:~[^~]*~)? = ))/g, '$1\u0001').split('\u0001')) {
      cur = cur ? `${cur} ${part}` : part;
      const open = (cur.match(/\(/g) ?? []).length > (cur.match(/\)/g) ?? []).length, bold = ((cur.match(/\*\*/g) ?? []).length & 1) === 1;
      if (open || bold || KEY.test(cur) || KEEP.test(cur) || ORDINAL.test(cur)) continue;
      out.push(cur.trim()); cur = '';
    }
    if (cur.trim()) out.push(cur.trim());
  }
  return out.filter(Boolean);
}
const bare = (s: string) => s.replace(/~[^~]*~|\^[^^]*\^/g, '');
const calc = (s: string) => /[=≈]/.test(s) || /\d/.test(bare(s));
const LABEL = /^([A-ZÄÖÜ][^:=≈·+%()]{2,40}):\s+(?=\S)/;
const NOTE = /^(Probe|Merke|Zum Vergleich|Tipp|Regel|Faustregel|Je |Merksatz|Kontrolle|Deshalb|Kleine |Große |Bei seltenen|Schnellformel|Das Verhältnis der|Der Ausreißer|Muskeln|Der Spiegel)/;

/** „Q = c · m · ΔT = 4,2 · 2 · 5 = 42 kJ“ → Ansatz, Einsetzen, Ergebnis */
function chain(s: string): { label?: string; text: string }[] | null {
  if (/[a-zäöüß]{4,},? [a-zäöüß]{4,}/.test(s.split(/[=≈]/).slice(1, -1).join(' '))) return null;
  const pre = LABEL.exec(s), body = (pre ? s.slice(pre[0].length) : s).replace(/\.$/, ''), out: { label?: string; text: string }[] = [];
  for (const st of body.split(/ → (?=[^→]*[=≈])/)) {
    const p = st.split(/ = | (?=≈ )/);
    if (p.length >= 3 && !/\d/.test(bare(p[1]).replace(/½/g, '')) && /\d/.test(bare(p[2]))) {
      out.push({ label: 'Ansatz', text: `${p[0]} = ${p[1]}` }, { label: 'Zahlen einsetzen', text: `${p[0]} = ${p[2]}` });
      if (p.length > 3) out.push({ label: 'Ausrechnen', text: `${p[0]} = ${p.slice(3).join(' = ').replace(/ = ≈/g, ' ≈')}` });
    } else out.push({ text: st });
  }
  if (out.length < 2 || /[=≈]/.test(body.split(/ → (?=[^→]*[=≈])/)[0]) === false) return null;
  if (pre && !out[0].label) out[0].label = pre[1]; else if (pre) out[0].text = `${pre[1]}: ${out[0].text}`;
  return out;
}
const memo = new Map<string, Solve | null>();
export function stepsOf(t: Pick<Task, 'explain' | 'statements' | 'area'>): Solve | null {
  if (t.statements || !['natwi', 'quanti', 'arith', 'diagramme'].includes(t.area)) return null;
  const hit = memo.get(t.explain); if (hit !== undefined) return hit;
  const seg = sentences(t.explain), last = seg.reduce((m, s, i) => (calc(s) && !NOTE.test(s) ? i : m), -1), head = seg.slice(0, last + 1), note = seg.slice(last + 1).join(' ');
  let r: Solve | null = null;
  if (head.length >= 2 && head.length <= 8 && head.filter(calc).length >= 2 && head.some(s => /[=≈]/.test(s) && /\d/.test(bare(s))))
    r = { steps: head.map(s => { const m = LABEL.exec(s); return m && !/\d/.test(m[1]) ? { label: m[1].replace(/\*/g, ''), text: s } : { text: s }; }), note };
  else if (head.length === 1 && /[=≈]/.test(head[0])) { const c = chain(head[0]); if (c) r = { steps: c, note }; }
  if (memo.size > 400) memo.clear();
  memo.set(t.explain, r); return r;
}
