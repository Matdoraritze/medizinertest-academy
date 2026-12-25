import { author } from '../core/author';
import { getTask, pickTasks } from '../core/tasks';
import type { AreaContent, Diff, Draft, Person, Step } from '../core/types';
import { Rng } from '../lib/rng';

const NAMES = ['Berger Thaler Hügel', 'Bach Teichner Seefeld', 'Wolf Fuchs Haase', 'Eichner Birkner Tannert', 'Rotter Grünewald Weißer', 'Sommer Winter Herbst', 'Kaiser König Herzog', 'Falk Adler Sperling', 'Silber Goldmann Kupfer', 'Montag Freitag Sonntag', 'Nagel Hammer Zanger', 'Steiner Kiesel Felsner', 'Regner Schnee Hagel', 'Nordmann Westphal Ostertag', 'Lang Kurz Breitner', 'Rosner Nelke Lilienthal', 'Hecht Karpf Forell', 'Weizner Roggen Haferkamp', 'Kellner Dachs Bodenstein', 'Sauer Süßmann Bitterlich', 'Klein Groß Mittler', 'Degen Speer Schildt'].map(s => s.split(' '));
const JOBS: [string, string][][] = [
  [['Dachdecker', 'Dachdeckerin'], ['Maurer', 'Maurerin'], ['Fliesenleger', 'Fliesenlegerin']],
  [['Lehrer', 'Lehrerin'], ['Erzieher', 'Erzieherin'], ['Dozent', 'Dozentin']],
  [['Koch', 'Köchin'], ['Bäcker', 'Bäckerin'], ['Metzger', 'Metzgerin']],
  [['Schauspieler', 'Schauspielerin'], ['Musiker', 'Musikerin'], ['Tänzer', 'Tänzerin']],
  [['Pilot', 'Pilotin'], ['Busfahrer', 'Busfahrerin'], ['Lokführer', 'Lokführerin']],
  [['Richter', 'Richterin'], ['Anwalt', 'Anwältin'], ['Notar', 'Notarin']],
  [['Gärtner', 'Gärtnerin'], ['Förster', 'Försterin'], ['Landwirt', 'Landwirtin']],
  [['Informatiker', 'Informatikerin'], ['Ingenieur', 'Ingenieurin'], ['Architekt', 'Architektin']],
  [['Friseur', 'Friseurin'], ['Kosmetiker', 'Kosmetikerin'], ['Schneider', 'Schneiderin']],
  [['Polizist', 'Polizistin'], ['Soldat', 'Soldatin'], ['Detektiv', 'Detektivin']],
  [['Journalist', 'Journalistin'], ['Autor', 'Autorin'], ['Übersetzer', 'Übersetzerin']],
  [['Buchhalter', 'Buchhalterin'], ['Steuerberater', 'Steuerberaterin'], ['Banker', 'Bankerin']],
  [['Verkäufer', 'Verkäuferin'], ['Kassierer', 'Kassiererin'], ['Florist', 'Floristin']],
  [['Biologe', 'Biologin'], ['Chemiker', 'Chemikerin'], ['Physiker', 'Physikerin']],
];
const TRAITS = ['ledig', 'verwitwet', 'geschieden', 'verheiratet', 'nervös', 'schüchtern', 'gesprächig', 'humorvoll', 'ungeduldig', 'hilfsbereit', 'sportlich', 'musikalisch', 'vergesslich', 'misstrauisch', 'gelassen', 'kinderlos', 'alleinerziehend', 'stur', 'höflich', 'neugierig'];
const DIAGS = ['Beinbruch', 'Migräne', 'Asthma', 'Diabetes', 'Grippe', 'Rheuma', 'Blinddarmentzündung', 'Nierensteine', 'Bluthochdruck', 'Leistenbruch', 'Bandscheibenvorfall', 'Gicht', 'Herzinfarkt', 'Lungenentzündung', 'Gallensteine', 'Schilddrüsenüberfunktion', 'Blutarmut', 'Mittelohrentzündung', 'Arthrose', 'Epilepsie', 'Neurodermitis', 'Schlaganfall', 'Tinnitus', 'Gehirnerschütterung', 'Meniskusriss', 'Heuschnupfen', 'Magengeschwür', 'Hepatitis'];

const pc = new Map<string, Person[]>();
export function makePersons(seed: number, n: number): Person[] {
  const key = `${seed}/${n}`, hit = pc.get(key);
  if (hit) return hit;
  const r = new Rng(seed * 41 + n), g = Math.ceil(n / 3);
  const names = r.sample(NAMES, g), jobs = r.sample(JOBS, g), base = r.int(19, 25), gap = n > 9 ? r.int(9, 11) : r.int(12, 15);
  const traitPool = r.sample(TRAITS, Math.ceil(n * .6)), diagPool = r.sample(DIAGS, Math.ceil(n * .75));
  const out: Person[] = [];
  for (let i = 0; i < g; i++) {
    const nm = r.shuffle(names[i]), jb = r.shuffle(jobs[i]), first = r.chance(.5);
    for (let k = 0; k < 3; k++) {
      const sex = (k === 0 ? first : k === 1 ? !first : r.chance(.5)) ? 'm' : 'w';
      out.push({ name: nm[k], age: base + i * gap, sex, job: jb[k][sex === 'm' ? 0 : 1], trait: '', diag: '' });
    }
  }
  const people = out.slice(0, n);
  // jedes Merkmal höchstens zweimal; Paare möglichst mit verschiedenem Geschlecht (typische Verwechslungsfalle)
  const deal = (pool: string[], set: (p: Person, v: string) => void) => {
    const order = r.shuffle(people); const bag = pool.slice();
    order.slice(0, pool.length).forEach((p, i) => set(p, bag[i]));
    const used = new Set<number>();
    order.slice(pool.length).forEach(p => {
      const opt = order.slice(0, pool.length).map((q, i) => ({ q, i })).filter(o => !used.has(o.i) && o.q.age !== p.age);
      const best = opt.filter(o => o.q.sex !== p.sex), c = r.pick(best.length ? best : opt.length ? opt : order.slice(0, pool.length).map((q, i) => ({ q, i })).filter(o => !used.has(o.i)));
      used.add(c.i); set(p, bag[c.i]);
    });
  };
  deal(traitPool, (p, v) => { p.trait = v; }); deal(diagPool, (p, v) => { p.diag = v; });
  pc.set(key, people); if (pc.size > 40) pc.delete(pc.keys().next().value!);
  return people;
}
export const personLine = (p: Person) => `${p.sex === 'm' ? 'Herr' : 'Frau'} ${p.name}, ca. ${p.age} Jahre, ${p.job}, ${p.trait}, ${p.diag}`;

type K = 'name' | 'age' | 'job' | 'trait' | 'diag';
const val = (p: Person, k: K) => (k === 'age' ? `ca. ${p.age} Jahre` : p[k]);
const ASK: Record<K, (s: string) => string> = {
  name: s => `Wie heißt ${s}?`, age: s => `Wie alt ist ${s}?`, job: s => `Welchen Beruf hat ${s}?`,
  trait: s => `Welches Merkmal gehört zu ${s.replace(/^der /, 'dem ').replace(/^die /, 'der ').replace('Patient ', 'Patienten ').replace(/-jährige /, '-jährigen ').replace(/^Herr /, 'Herrn ')}?`,
  diag: s => `Welche Diagnose hat ${s}?`,
};

const qc = new Map<string, Draft[]>();
/** Fragen zu einer Personenliste. Jede Beschreibung trifft auf genau eine Person zu. */
export function questions(seed: number, n: number): Draft[] {
  const key = `${seed}/${n}`, hit = qc.get(key);
  if (hit) return hit;
  const P = makePersons(seed, n), r = new Rng(seed * 43 + n + 1), out: (Draft & { p: Person; k: K; m: number })[] = [];
  const only = (f: (p: Person) => boolean) => P.filter(f).length === 1;
  for (const p of P) {
    const who = p.sex === 'm' ? 'der Patient' : 'die Patientin', herr = `${p.sex === 'm' ? 'Herr' : 'Frau'} ${p.name}`;
    const cl: { s: string; hide: K[]; m: number }[] = [
      { s: herr, hide: ['name'], m: 1 },
      { s: `${p.sex === 'm' ? 'der' : 'die'} ${p.job}`, hide: ['job'], m: 1 },
    ];
    if (only(q => q.diag === p.diag)) cl.push({ s: `die Person mit der Diagnose ${p.diag}`, hide: ['diag'], m: 1 });
    else if (only(q => q.diag === p.diag && q.sex === p.sex)) cl.push({ s: `${who} mit der Diagnose ${p.diag}`, hide: ['diag'], m: 2 });
    else if (only(q => q.diag === p.diag && q.age === p.age)) cl.push({ s: `${who.replace(' ', ` ca. ${p.age}-jährige `)} mit der Diagnose ${p.diag}`, hide: ['diag', 'age'], m: 3 });
    if (only(q => q.trait === p.trait)) cl.push({ s: `die Person mit dem Merkmal „${p.trait}“`, hide: ['trait'], m: 1 });
    else if (only(q => q.trait === p.trait && q.sex === p.sex)) cl.push({ s: `${who} mit dem Merkmal „${p.trait}“`, hide: ['trait'], m: 2 });
    else if (only(q => q.trait === p.trait && q.age === p.age)) cl.push({ s: `${who.replace(' ', ` ca. ${p.age}-jährige `)} mit dem Merkmal „${p.trait}“`, hide: ['trait', 'age'], m: 3 });
    for (const c of cl) for (const k of ['name', 'age', 'job', 'trait', 'diag'] as K[]) {
      if (c.hide.includes(k)) continue;
      const right = val(p, k), seen = new Set([right]), w: Draft['w'] = [];
      const others = P.filter(q => q !== p).map(q => ({ q, c: (q.age === p.age ? 0 : 1) + (q.trait === p.trait || q.diag === p.diag ? 0 : 1) + (k === 'job' && q.sex !== p.sex ? 3 : 0) + r.next() * 1.5 })).sort((a, b) => a.c - b.c);
      for (const { q } of others) {
        if (w.length === 4) break;
        const t = val(q, k); if (seen.has(t) || (k === 'job' && q.sex !== p.sex)) continue;
        seen.add(t); w.push([t, `Das gehört zu ${q.sex === 'm' ? 'Herrn' : 'Frau'} ${q.name} (${k === 'age' ? q.job : `ca. ${q.age} Jahre`}).`, 'person']);
      }
      const fill = k === 'age' ? [-20, 11, 24, -9, 33, 45, -5, 7].map(d => p.age + d).filter(a => a > 16 && a < 88).map(a => `ca. ${a} Jahre`)
        : k === 'job' ? r.shuffle(JOBS.flat()).map(j => j[p.sex === 'm' ? 0 : 1]) : k === 'trait' ? r.shuffle(TRAITS) : k === 'diag' ? r.shuffle(DIAGS) : r.shuffle(NAMES.flat());
      for (const t of fill) { if (w.length === 4) break; if (!seen.has(t)) { seen.add(t); w.push([t, 'Diese Angabe kam in der Liste nicht vor.', 'person']); } }
      const keep = k === 'age' ? [...seen].slice(0, 5).sort((a, b) => +a.slice(4, 6) - +b.slice(4, 6)) : undefined;
      out.push({ p, k, m: c.m, q: ASK[k](c.s), a: right, w, keep, ex: `**${personLine(p)}**`, diff: c.m as Diff });
    }
  }
  // abwechslungsreich: jede Person höchstens zweimal, Fragearten gemischt, schwere Hinweise bevorzugt
  const pool = r.shuffle(out), pick: typeof out = [], pp = new Map<Person, number>(), kk = new Map<string, number>();
  const want = Math.min(20, n * 2);
  while (pick.length < want && pool.length) {
    let bi = 0, bc = Infinity;
    pool.forEach((c, i) => { const v = (pp.get(c.p) ?? 0) * 5 + (kk.get(c.k) ?? 0) * 1.1 + (c.m === 1 ? 1.4 : 0) + (kk.get('m' + c.m) ?? 0) * .3; if (v < bc) { bc = v; bi = i; } });
    const c = pool.splice(bi, 1)[0]; pick.push(c);
    pp.set(c.p, (pp.get(c.p) ?? 0) + 1); kk.set(c.k, (kk.get(c.k) ?? 0) + 1); kk.set('m' + c.m, (kk.get('m' + c.m) ?? 0) + 1);
  }
  const res = pick.map(({ p: _p, k: _k, m: _m, ...d }) => d);
  qc.set(key, res); if (qc.size > 40) qc.delete(qc.keys().next().value!);
  return res;
}

const x = author('fakten');
for (const n of [6, 9, 12, 15]) {
  x.skill(n <= 6 ? 'klein' : n <= 12 ? 'mittel' : 'voll');
  // Saat = Personenliste · 100 + Fragennummer
  x.list.push({ id: `fakten/p${n}`, area: 'fakten', skill: n <= 6 ? 'klein' : n <= 12 ? 'mittel' : 'voll', diff: n <= 6 ? 1 : n <= 12 ? 2 : 3, dynamic: true, make: () => ({ q: '', a: '', w: [], ex: '' }) });
  const t = x.list[x.list.length - 1];
  t.make = r => { const s = r.seed, q = questions(Math.floor(s / 100), n); return q[s % 100 % q.length]; };
}
export const personTasks = (seed: number, n: number, count: number, r: Rng): Step[] =>
  r.sample(Array.from({ length: Math.min(20, n * 2) }, (_, i) => i), count).map(i => ({ t: 'task' as const, task: getTask(`fakten/p${n}#${seed * 100 + i}`) }));

/** Einprägen → (Ablenkung) → Abfragen */
function round(n: number, secs: number, count: number, r: Rng, filler = 0): Step[] {
  const seed = r.int(1, 9_000_000);
  return [{ t: 'persons', seed, n, secs }, ...(filler ? pickTasks('arith', { diffs: Array(filler).fill(1) as Diff[], r }).map(task => ({ t: 'task' as const, task, filler: true })) : []), ...personTasks(seed, n, count, r)];
}
const L = (p: [number, number, number, number?], t: [number, number, number, number?]) => (phase: 'practice' | 'test', r: Rng) => { const [n, s, c, f] = phase === 'practice' ? p : t; return round(n, s, c, r, f); };

export const fakten: AreaContent = {
  templates: x.list,
  skills: { klein: 'Kleine Listen (6)', mittel: 'Mittlere Listen (9–12)', voll: 'Volle Listen (15)' },
  lessons: [
    { id: 'bilder', title: 'Vom Wort zum Bild', sub: 'Sechs Personen, ohne Hetze', skills: [], build: L([6, 180, 6], [6, 150, 8]), learn: [
      { k: 'text', title: 'So läuft der Untertest', body: 'Du bekommst **6 Minuten** für **15 Personen**. Zu jeder gehören Name, Alter, Beruf, ein Merkmal und eine Diagnose.\n\nDann folgen **50 Minuten Textverständnis** – und erst danach **20 Fragen in 7 Minuten**.\n\nAuswendig aufsagen überlebt diese Pause nicht. Bilder schon.' },
      { k: 'text', title: 'Die Bildmethode', body: 'Dein Gehirn merkt sich **Szenen** besser als Wörter. Mach aus jeder Zeile eine kurze, absurde Szene:\n\n„Herr Fuchs, ca. 25, Bäcker, schüchtern, Beinbruch“\n\n→ Ein **Fuchs** mit Bäckermütze versteckt sich **schüchtern** hinter dem Brotregal, sein **Gipsbein** schaut heraus.' },
      { k: 'steps', title: 'Gute Bilder sind …', steps: [['bewegt', 'Es passiert etwas – nicht nur ein Standfoto.'], ['übertrieben', 'Riesig, laut, peinlich, komisch.'], ['verbunden', 'Alle Merkmale berühren sich in **einer** Szene.'], ['deins', 'Das erste Bild, das dir einfällt, ist das beste.']] },
      { k: 'check', q: 'Welche Szene ist für „Frau König, Pilotin, vergesslich, Migräne“ am besten?', opts: ['Eine Königin im Cockpit hält sich den Kopf und sucht den Zündschlüssel', 'Eine Frau mit einer Krone', 'Die Buchstaben K-P-V-M', 'Eine Pilotin vor einem Flugzeug'], a: 0, ex: 'Alle vier Angaben stecken in einer bewegten Szene.' } ] },
    { id: 'gruppen', title: 'Das Dreier-Prinzip', sub: 'Die versteckte Ordnung nutzen', skills: [], build: L([9, 240, 8], [9, 210, 10]), learn: [
      { k: 'text', title: 'Die Liste hat ein System', body: 'Die 15 Personen bilden typischerweise **5 Gruppen zu je 3**:\n\n- gleiches **Alter** (z. B. ca. 25, 35, 45, 55, 65)\n- verwandte **Namen** (Wolf, Fuchs, Haase)\n- verwandte **Berufe** (Koch, Bäcker, Metzger)\n\nMerk dir also nicht 15 Einzelne, sondern **5 Orte mit je 3 Personen**.' },
      { k: 'example', title: 'Gruppe = Ort', q: 'Wolf, Fuchs, Haase · ca. 34 Jahre · Koch, Bäckerin, Metzger', steps: ['Ort: eine Großküche im Wald', 'Am Herd: der Wolf (Koch)', 'Am Ofen: die Füchsin (Bäckerin)', 'An der Theke: der Hase (Metzger)'], result: 'Alter, Namen und Berufe stecken im Ort – pro Person bleiben nur noch 2 Details.' },
      { k: 'check', q: 'Du weißt noch: „Es war jemand aus der Tier-Gruppe.“ Was weißt du damit automatisch?', opts: ['Alter und Berufsfeld', 'Die Diagnose', 'Das Geschlecht', 'Nichts'], a: 0, ex: 'Innerhalb der Gruppe sind Alter gleich und Berufe verwandt. Oft reicht das, um 3 bis 4 Antworten zu streichen.' } ] },
    { id: 'route', title: 'Die Körperroute', sub: 'Feste Orte für feste Gruppen', skills: [], build: L([9, 200, 9], [12, 290, 12]), learn: [
      { k: 'text', title: 'Fünf Stationen', body: 'Die **Loci-Methode**: Lege fünf Stationen fest, die du im Schlaf kennst – für die fünf Altersgruppen von jung nach alt.\n\nZum Beispiel deine Wohnung:\n1. Haustür\n2. Küche\n3. Bad\n4. Sofa\n5. Bett\n\nBenutze **immer dieselben** Stationen. Jung = Haustür, alt = Bett.' },
      { k: 'check', q: 'Warum immer dieselbe Route?', opts: ['Die Orte kosten dann keine Merkkraft mehr', 'Damit sich alte Listen mischen', 'Weil der Test sie vorgibt', 'Damit man langsamer lernt'], a: 0, ex: 'Die Route ist automatisiert. Deine Aufmerksamkeit bleibt für die Bilder.' },
      { k: 'steps', title: 'Zeitplan für 15 Personen', steps: [['0:00 – 0:20', 'Überfliegen: 5 Gruppen, Alter, Namens-Thema'], ['0:20 – 4:20', 'Pro Person 16 Sekunden: ein Bild am Ort'], ['4:20 – 5:20', 'Route im Kopf ablaufen, Lücken nachsehen'], ['5:20 – 6:00', 'Doppelte Merkmale vergleichen: wer ist wer?']] } ] },
    { id: 'doppelt', title: 'Doppelgänger entlarven', sub: 'Gleiche Merkmale, verschiedene Personen', skills: [], build: L([12, 290, 11], [12, 270, 12]), learn: [
      { k: 'text', title: 'Die Lieblingsfalle', body: 'Merkmale und Diagnosen kommen oft **zweimal** vor – meist bei einem Mann und einer Frau.\n\n„**Der** Patient mit dem Merkmal ledig …“ – das kleine Wort **der** entscheidet, welcher der beiden gemeint ist.' },
      { k: 'check', q: 'Zwei Personen sind „nervös“: Frau Bach (25) und Herr Kurz (45). Frage: „Welchen Beruf hat der nervöse Patient?“ – Wer ist gemeint?', opts: ['Herr Kurz', 'Frau Bach', 'Beide', 'Nicht entscheidbar'], a: 0, ex: '„Der Patient“ – männlich.' },
      { k: 'text', title: 'Paare verknüpfen', body: 'Findest du beim Lernen ein doppeltes Merkmal, lass die beiden Personen sich **kurz begegnen**: Frau Bach und Herr Kurz zittern sich nervös die Hände.\n\nSo erinnerst du dich bei der Frage an **beide** – und wählst dann bewusst.' } ] },
    { id: 'pause', title: 'Lernen mit Unterbrechung', sub: 'Erinnern, wenn anderes dazwischenkommt', skills: [], build: L([12, 270, 10, 2], [12, 250, 12, 3]), learn: [
      { k: 'text', title: 'Das eigentliche Problem', body: 'Zwischen Einprägen und Abfrage liegen im Test 50 Minuten Textarbeit. Deshalb kommen ab jetzt **Rechenaufgaben dazwischen**. Sie zählen nicht mit, stören aber dein Gedächtnis – genau wie im Ernstfall.' },
      { k: 'steps', title: 'So übersteht es die Pause', steps: [['Einmal aktiv abrufen', 'In der letzten Minute **nicht** lesen, sondern Route ablaufen und Personen aufsagen.'], ['Lücken sofort füllen', 'Was fehlt, bekommt ein stärkeres Bild.'], ['Dann loslassen', 'Während des Textverständnisses nicht wiederholen – das kostet dort Punkte.']] },
      { k: 'check', q: 'Was festigt am meisten?', opts: ['Aus dem Kopf abrufen', 'Noch einmal lesen', 'Abschreiben', 'Unterstreichen'], a: 0, ex: 'Der Testeffekt: Abrufen stärkt die Erinnerung mehr als erneutes Lesen.' } ] },
    { id: 'voll', title: 'Volle Liste', sub: '15 Personen in 6 Minuten', skills: [], build: L([15, 390, 14], [15, 360, 16]), learn: [
      { k: 'text', title: 'Originalumfang', body: '15 Personen, 6 Minuten, danach 20 Fragen in 7 Minuten – also **21 Sekunden pro Frage**.\n\nWenn du eine Antwort nicht weißt: erst nach **Alter** oder **Gruppe** ausschließen, dann raten. Aus fünf werden so meist zwei.' },
      { k: 'check', q: 'Du erinnerst dich nur: „Es war jemand Junges.“ Gefragt ist der Beruf. Was hilft?', opts: ['Das Berufsfeld der jüngsten Gruppe', 'Das Alphabet', 'Die letzte Antwort noch einmal wählen', 'Nichts'], a: 0, ex: 'Alter → Gruppe → Berufsfeld. Drei Antworten fallen sofort weg.' } ] },
    { id: 'experte', title: 'Expertenmodus', sub: '15 Personen, weniger Zeit, mehr Störung', skills: [], build: L([15, 360, 12, 3], [15, 330, 18, 4]), pass: .6, learn: [
      { k: 'text', title: 'Härter als das Original', body: 'Du trainierst jetzt mit **30 Sekunden weniger** und mehr Ablenkung. Wenn das klappt, fühlt sich der echte Test entspannt an.\n\nTipp: Lass schwache Bilder nicht perfekt werden. Weiter zur nächsten Person, am Ende zurückkommen.' },
      { k: 'check', q: 'Bei Person 6 fällt dir kein Bild ein. Was tust du?', opts: ['Schlichtes Bild nehmen, weiter, am Ende zurückkommen', 'Warten, bis ein gutes Bild kommt', 'Die Person ganz weglassen und nie zurückkommen', 'Von vorn beginnen'], a: 0, ex: 'Zeit ist die knappste Ressource. Jede Person bekommt ihren Anteil.' } ] },
  ],
  boss: { id: 'boss', title: 'Abschlusstest Fakten lernen', sub: '15 Personen, Ablenkung, 20 Fragen', skills: [], pass: .7, build: (_p, r) => round(15, 360, 20, r, 4) },
};
