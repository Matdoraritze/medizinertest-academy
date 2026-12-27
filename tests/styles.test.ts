import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const files = readdirSync('src/styles').map(f => [f, readFileSync(`src/styles/${f}`, 'utf8')] as const), all = files.map(f => f[1]).join('\n'), frames = [...all.matchAll(/@keyframes ([\w-]+)/g)].map(m => m[1]);
const WORDS = new Set('none both infinite ease linear alternate forwards backwards reverse ease-in ease-out ease-in-out alternate-reverse running paused normal'.split(' '));
const used = new Set([...all.matchAll(/animation(?:-name)?:([^;}]*)/g)].flatMap(m => m[1].replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, '').split(/[\s,]+/)).filter(w => /^[a-z][\w-]*$/.test(w) && !WORDS.has(w)));

test('Jeder Animationsname ist nur einmal vergeben', () => { expect(frames.filter((n, i) => frames.indexOf(n) !== i)).toEqual([]); });
test('Jede benutzte Animation ist definiert und jede definierte benutzt', () => { expect([...used].filter(n => !frames.includes(n) && !['var', 'cubic-bezier', 'steps', 'calc'].includes(n))).toEqual([]); expect(frames.filter(n => !used.has(n))).toEqual([]); });
test('Keine farbigen Streifen links, kein Milchglas', () => { expect(all).not.toMatch(/border-left:\s*[3-9]px/); expect(all).not.toMatch(/backdrop-filter/); });
/** Alle Bausteine mit ihren Klassennamen, damit eine Kampfklasse nie eine fremde Seite trifft */
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith('.tsx') ? [`${d}/${e.name}`] : []);
test('Ungeschützte Klassen der Bosskämpfe kommen nur in Bosskämpfen vor', () => {
  const css = readFileSync('src/styles/bosses.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '').replace(/@media[^{]*\{/g, '').replace(/:(?:not|is)\([^)]*\)/g, '');
  const top = new Set([...css.matchAll(/([^{}]+)\{/g)].flatMap(m => m[1].split(',')).map(s => /^\s*\.([\w-]+)[^\s>+~]*\s*$/.exec(s)?.[1]).filter((x): x is string => !!x)), own = /(kino|boss|boss3d|bosses|bossfight|arena|world|lesson|finale|blackout|alb)\.tsx$/;
  const hits = walk('src').filter(f => !own.test(f)).flatMap(f => { const t = readFileSync(f, 'utf8'), names = new Set([...t.matchAll(/(?:class|cls)=(?:"([^"]*)"|\{`([^`]*)`)/g)].flatMap(m => (m[1] ?? m[2]).split(/[^\w-]+/))); return [...top].filter(c => names.has(c) && !(c === 'b-hero' && f.endsWith('learn.tsx'))).map(c => `${f}: ${c}`); });
  expect(top.size).toBeGreaterThan(20); expect(hits).toEqual([]);
});
