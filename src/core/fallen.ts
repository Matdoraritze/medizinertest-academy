import { newSeed, Rng } from '../lib/rng';
import { trapTasks } from './kur';
import { getTask, templates } from './tasks';
import type { AreaId, Diff, Opt, Task, Trap } from './types';

/** Lotte hat eine falsche Antwort gegeben. dx: mögliche Gründe, genau einer stimmt. */
export interface Fall { task: Task; lotte: number; dx: { t: string; ok: boolean }[] }

/** Begründungen, die auf fast jede falsche Antwort passen, taugen nicht als falscher Grund */
const VAGUE = /steht (nicht|nichts|so nicht)|davon steht|nichts im text|keine (angabe|aussage)|nicht (belegt|genannt|erwähnt)|umgekehrt|vertauscht|genau das gegenteil|ausdrücklich aus|widerspricht dem text|^nein[.,]|^falsch/i;
const words = (s: string) => s.toLowerCase().replace(/[*^_~{}]/g, '').split(/[^a-zäöüß0-9,]+/).filter(x => x.length >= 5 || /\d/.test(x));
/** Verrät die Begründung schon durch gleiche Wörter, zu welcher Antwort sie gehört? */
const leaks = (o: Opt, others: Opt[]) => words(o.t).some(w => o.why!.toLowerCase().includes(w) && !others.some(z => z.why!.toLowerCase().includes(w)));
/** Von Hand aussortiert: Hier würde mehr als ein Grund auf Lottes Antwort passen, oder der Grund verrät sich selbst */
export const SKIP = new Set('natwi/m-punkte natwi/m-median natwi/m-logregel natwi/m-std natwi/p-flaschenzug natwi/p-presse natwi/w-brechung natwi/w-total natwi/c-teilchen natwi/c-bindung natwi/s-redox natwi/s-edel natwi/s-welche natwi/mo-mut natwi/gm-ov natwi/gm-sd natwi/bw-moment natwi/bw-arbeit natwi/bw-pirouette natwi/h-sigma natwi/h-qz natwi/ph-vit natwi/gt-palin natwi/gt-primer natwi/gt-gel natwi/ev-verwandt natwi/ev-darwin natwi/si-leit natwi/z-rhesus mednat/l-narkose mednat/r-schild mednat/p-bili mednat/e-parab mednat/logik mednat/g-blutgr mednat/g-reihen mednat/kaskade quanti/einheit-konz quanti/relabs quanti/anion diagramme/steigung arith/ablauf'.split(' '));

export function makeFall(task: Task, r: Rng, want: Trap[] = [], only = false): Fall | null {
  if (task.statements || SKIP.has(task.tpl) || task.options.some(o => o.fig)) return null;
  const wrong = task.options.map((o, i) => ({ o, i })).filter(x => !x.o.ok && x.o.why), uniq = new Set(wrong.map(x => x.o.why)); if (uniq.size < 3) return null;
  const cand = wrong.filter(x => { const rest = wrong.filter(y => y !== x && y.o.why !== x.o.why && !VAGUE.test(y.o.why!)); return !!x.o.trap && new Set(rest.map(y => y.o.why)).size >= 2 && !VAGUE.test(x.o.why!) && !leaks(x.o, rest.map(y => y.o)) && (!only || want.includes(x.o.trap)); }); if (!cand.length) return null;
  const rank = (t?: Trap) => { const k = want.indexOf(t!); return k < 0 ? 9 : k; }, best = r.shuffle(cand).sort((a, b) => rank(a.o.trap) - rank(b.o.trap))[0];
  const others = [...new Set(wrong.filter(y => y !== best && y.o.why !== best.o.why && !VAGUE.test(y.o.why!)).map(y => y.o.why!))];
  return { task, lotte: best.i, dx: r.shuffle([{ t: best.o.why!, ok: true }, ...r.shuffle(others).slice(0, 3).map(t => ({ t, ok: false }))]) };
}
const FROM: AreaId[] = ['natwi', 'mednat', 'natwi', 'quanti', 'natwi', 'arith', 'natwi', 'diagramme'];
/** Eine Runde: vor allem mittlere und schwere Aufgaben, gern mit den Fallen, in die man selbst oft tappt */
export function fallRound(o: { n?: number; want?: Trap[]; recent?: Map<string, number>; seed?: number; diffs?: Diff[] } = {}): Fall[] {
  const { n = 8, want = [], recent, diffs = [1, 2, 2, 2, 3, 2, 3, 3] } = o, r = new Rng(o.seed ?? newSeed()), out: Fall[] = [], used = new Set<string>(), skills = new Map<string, number>();
  for (let k = 0; k < n; k++) {
    // Jede zweite Aufgabe geht gezielt gegen eine eigene Falle
    const mine = want.length > 0 && k % 2 === 1, areas = mine ? [...new Set(FROM)] : [FROM[k % FROM.length], 'natwi' as AreaId], d = diffs[k % diffs.length];
    const list = [...new Set(areas)].flatMap((a, i) => templates(a).filter(t => !used.has(t.id)).map(t => ({ t, c: Math.abs(t.diff - d) * 5 + (mine ? 0 : i * 40) + (recent?.get(t.id) ?? 0) * 6 + (skills.get(t.skill) ?? 0) * 4 + r.next() * 5 }))).sort((a, b) => a.c - b.c);
    let got: Fall | null = null;
    for (const pass of mine ? [true, false] : [false]) { for (const { t } of list) { got = makeFall(getTask(`${t.id}#${r.int(1, 999_999_999)}`), r, want, pass); if (got) break; } if (got) break; }
    if (!got) break; out.push(got); used.add(got.task.tpl); skills.set(got.task.skill, (skills.get(got.task.skill) ?? 0) + 1);
  }
  return out;
}
/** Für die Fehlerkur: nur Fälle, in denen genau diese Falle zuschnappt */
export function trapFalls(t: Trap, n: number, seed?: number): Fall[] {
  const r = new Rng(seed ?? newSeed()), out: Fall[] = [];
  for (const task of trapTasks(t, 400, { seed: r.int(1, 999_999_999), diffs: [1, 2, 2, 3] })) { const f = makeFall(task, r, [t], true); if (f) out.push(f); if (out.length >= n) break; }
  // Bei seltenen Fallen füllen andere Fälle die Runde auf
  return out.length < n ? [...out, ...fallRound({ n: n - out.length, seed: r.int(1, 999_999_999) }).filter(f => !out.some(o => o.task.tpl === f.task.tpl))] : out;
}
