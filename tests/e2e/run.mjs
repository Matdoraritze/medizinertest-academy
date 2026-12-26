// End-to-End-Prüfung gegen den fertigen Build: npm run build && npm run e2e [Szenario …]
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { answer, boot, check, DESKTOP, IPHONE, learn, nav, open, party, practice, test } from './lib.mjs';
import { serve } from './server.mjs';

const E = await boot(), T0 = Date.now(), fails = []; let checks = 0;
const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const { emptyProfile } = await E.load('/src/core/model.ts'), { lessonsOf } = await E.load('/src/content/index.ts'), { AREAS } = await E.load('/src/core/areas.ts');
const day = new Date().toISOString().slice(0, 10), json = o => ({ name: 'sicherung.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(o)) });
/** Profil, in dem alle Lektionen bestanden sind */
const full = () => { const p = emptyProfile(day); Object.assign(p, { onboarded: true, name: 'Test', xp: 5000, pearls: 900, exam: '2027-05-08' }); AREAS.forEach(a => lessonsOf(a.id).forEach(l => { p.lessons[`${a.id}/${l.id}`] = { learn: true, practice: 1, best: .8, stars: 1, passed: true, tries: 1 }; })); return { app: 'medizinertest-academy', format: 1, created: new Date().toISOString(), settings: { mode: 'auto', sound: false, motion: 'less', size: 'normal', timer: true, vibrate: false }, kv: { profile: p }, attempts: [], exams: [], review: [], days: [] }; };
const importIt = async (p, data) => { await nav(p, '#/einstellungen'); await p.locator('input[type=file]').setInputFiles(json(data)); await p.locator('.sheet .btn', { hasText: 'Ersetzen' }).click(); await p.locator('.okmsg').waitFor(); };
/** Meldet Elemente, die über den Bildschirmrand ragen – auch wenn die Seite sie abschneidet */
const wideNow = p => p.evaluate(() => { const w = Math.min(document.documentElement.clientWidth, screen.width); if (document.documentElement.scrollWidth > w) return `Seite ${document.documentElement.scrollWidth}`; const e = [...document.querySelectorAll('.view *')].find(x => { const r = x.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (r.right > w + 1 || r.left < -1) && !x.closest('.strip,.fld *,.tbl-s,.bubbles,.water,.waves,.bub,svg,.party,.zoom'); }); if (!e) return ''; const r = e.getBoundingClientRect(); return `${e.tagName}.${e.className} ${Math.round(r.left)}–${Math.round(r.right)}`; });
const wide = async p => { const a = await wideNow(p); if (!a) return ''; await p.waitForTimeout(450); return wideNow(p); };
const fits = async (p, name) => { const o = await wide(p); ok(!o, `${name} (${o})`); };
const ROUTES = ['/', '/lernen', ...AREAS.map(a => `/lernen/${a.id}`), '/training', '/exam', '/profil', '/shop', '/aquarium', '/trophaeen', '/analyse', '/plan', '/einstellungen', '/themen', '/lexikon', '/lexikon/osmose', '/lexikon/quatsch', '/kopfrechnen', '/tempo', '/merken', '/merken/bruecken', '/play/calc/mal', '/play/tempo/natwi', '/play/palast/bilder', '/play/sprint', '/lernen/gibtsnicht', '/quatsch', '/lesson/natwi/gibtsnicht', '/exam/run/x', '/exam/result/x'];
const routes = async (name, opts, prep) => { const errs = [], p = await open(E, opts, { errs }); if (prep) await prep(p); for (const r of ROUTES) { await nav(p, `#${r}`); await p.waitForTimeout(60); const n = (await p.locator('.view').innerText()).length, o = await wide(p); ok(n > 30, `${name} ${r}: leere Seite`); ok(!o, `${name} ${r}: läuft über (${o})`); } report(name, errs); await p.context().close(); };
const report = (name, errs) => { const e = [...new Set(errs)].filter(x => !/Service Worker registration blocked/.test(x)); ok(!e.length, `${name} Konsole: ${e.join(' | ').slice(0, 600)}`); };

/** Stellt die Uhr der Seite vor, damit Runden nicht in Echtzeit ablaufen müssen */
const skip = (p, secs) => p.evaluate(s => { const o = Date.now; Date.now = () => o.call(Date) + s * 1000; }, secs);

/** Liest einen Bestwert aus dem gespeicherten Lernstand */
const record = (p, key) => p.evaluate(k => new Promise(r => { const q = indexedDB.open('medizinertest-academy'); q.onerror = () => r('kein Zugriff'); q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').get('profile'); g.onsuccess = () => { r(g.result?.rec?.[k]); q.result.close(); }; }; }), key);

const S = {
  async 'trainer-rechnen'() {
    const errs = [], p = await open(E, IPHONE, { errs });
    // Kopfrechnen: tippen, Fehlversuch, Überschlagen
    await nav(p, '#/kopfrechnen'); ok(await p.locator('.kind').count() === 6, 'Kopfrechnen: Übungen fehlen'); await p.locator('.kind .link').first().click(); ok(await p.locator('.tricks li').count() === 6, 'Tricks fehlen'); await p.locator('.kind a').first().click(); await p.locator('.intro .btn').click();
    const type = async s => { for (const k of s) await p.locator('.keys button', { hasText: k === '−' ? '+/−' : k }).first().click(); };
    for (let i = 0; i < 5; i++) { const a = await p.locator('.calc-q').getAttribute('data-a'); await type(a.replace('.', ',').replace('-', '−')); await p.waitForTimeout(380); }
    const pts = +await p.locator('.score').innerText(); ok(pts >= 9, `Kopfrechnen: nur ${pts} Punkte nach fünf richtigen`);
    const a = await p.locator('.calc-q').getAttribute('data-a'), bad = (a.replace(/\D/g, '')[0] === '1' ? '2' : '1').repeat(a.length); for (let k = 0; k < 2; k++) { for (const z of bad) { if (await p.locator('.slot.end').count()) break; await p.keyboard.press(z); } await p.waitForTimeout(k ? 60 : 420); }
    ok(await p.locator('.slot.end').count() === 1, 'Kopfrechnen: Lösung nach zwei Fehlern fehlt'); ok((await p.locator('.calc-t').innerText()).length > 5, 'Kopfrechnen: Trick fehlt'); await skip(p, 61); await p.waitForSelector('.result'); ok((await p.locator('.res-top h1').innerText()) === `${pts} Punkte`, 'Kopfrechnen: Punktzahl am Ende falsch'); ok(await p.locator('.ana li').count() >= 1, 'Kopfrechnen: Fehler werden nicht erklärt'); ok(await record(p, 'calc:mal') === pts, `Kopfrechnen: Rekord nicht gespeichert (${await record(p, 'calc:mal')})`);
    await nav(p, '#/play/calc/schaetzen'); await p.locator('.intro .btn').click(); await p.locator('.ests button').first().waitFor(); const e = Number(await p.locator('.calc-q').getAttribute('data-a')), F = await E.load('/src/lib/format.ts'); await p.locator('.ests button').filter({ hasText: new RegExp(`^${F.fmt(e).replace(/\./g, '\\.')}$`) }).click(); await p.waitForTimeout(400); ok(await p.locator('.score').innerText() === '1', 'Überschlagen zählt nicht'); report('Kopfrechnen', errs); await p.context().close();
  },
  async 'trainer-tempo'() {
    const errs = [], p = await open(E, IPHONE, { errs });
    // Tempo: eine Aufgabe verbummeln, zwei lösen, eine überspringen
    await nav(p, '#/play/tempo/natwi'); await p.locator('.intro .btn').click(); await answer(E, p); await p.locator('.dock .b-main').click(); await p.waitForTimeout(80); await p.locator('.dock .btn').first().click(); await p.waitForTimeout(80); ok(await p.locator('.strip .s').count() === 1, 'Tempo: Übersprungene Aufgabe ist nicht markiert'); await skip(p, 150); await p.waitForTimeout(400); ok(await p.locator('.pace.hot').count() === 1, 'Tempo: Zeitfresser wird nicht gemeldet'); await answer(E, p, false); await p.locator('.dock .b-main').click(); await p.waitForTimeout(80); await answer(E, p); await p.waitForTimeout(300); await skip(p, 600); await p.waitForSelector('.result');
    ok((await p.locator('.res-top h1').innerText()) === '2 von 9', `Tempo: ${await p.locator('.res-top h1').innerText()}`); ok(await p.locator('.spent li').count() === 9, 'Tempo: Zeitübersicht fehlt'); ok(await p.locator('.spent .no').count() === 1, 'Tempo: falsche Aufgabe fehlt'); ok(await record(p, 'tempo:natwi') === 2, 'Tempo: Rekord fehlt'); report('Tempo', errs); await p.context().close();
  },
  async 'trainer-palast'() {
    const errs = [], p = await open(E, IPHONE, { errs });
    // Gedächtnispalast mit eigener Route
    await nav(p, '#/merken'); await p.locator('.pal .link').click(); await p.locator('.redit input').first().fill('Briefkasten'); await p.locator('.sheet .btn').last().click(); ok((await p.locator('.stops li').first().innerText()).includes('Briefkasten'), 'Route nicht gespeichert'); await p.locator('.palk a').first().click(); await p.locator('.intro .btn').click(); ok((await p.locator('.stop h2').innerText()) === 'Briefkasten', 'Eigener Ort fehlt im Palast');
    const words = []; for (let i = 0; i < 10; i++) { words.push(await p.locator('.scene h1').innerText()); await p.locator('.dock .b-main').click(); await p.waitForTimeout(90); } await p.locator('.intro .btn').first().click(); for (let i = 0; i < 10; i++) { const w = i === 3 ? await p.locator('.rchips button:not(.gone)').filter({ hasNotText: words[3] }).first().innerText() : words[i]; await p.locator('.rchips button:not(.gone)').filter({ hasText: new RegExp(`^${w}$`) }).click(); if (i === 3) await p.locator('.dock .btn').click(); else await p.waitForTimeout(620); }
    await p.waitForSelector('.result'); ok((await p.locator('.res-top h1').innerText()) === '9 von 10', `Palast: ${await p.locator('.res-top h1').innerText()}`); ok((await p.locator('.ana').innerText()).includes(words[3]), 'Palast: verlorenes Bild fehlt'); await nav(p, '#/'); await party(p);
    await nav(p, '#/play/palast/patienten'); await p.locator('.intro .btn').click(); for (let i = 0; i < 5; i++) { await p.locator('.dock .b-main').click(); await p.waitForTimeout(80); } await p.locator('.intro .btn').first().click(); for (let i = 0; i < 40 && !await p.locator('.result').count(); i++) { const b = p.locator('.dock .btn'); if (await b.count()) await b.click(); else { const o = p.locator('.rchips button:enabled'); if (await o.count()) await o.first().click(); } await p.waitForTimeout(260); } ok(/von 15/.test(await p.locator('.res-top h1').innerText()), 'Patienten-Palast endet nicht'); report('Palast', errs); await p.context().close();
  },
  async 'trainer-merken'() {
    const errs = [], p = await open(E, IPHONE, { errs });
    // Merk-Sprint
    await nav(p, '#/play/sprint'); await p.locator('.intro .btn').click(); await p.waitForSelector('.persons'); await p.locator('.dock .btn').click(); for (let k = 0; k < 20 && !await p.locator('.result').count(); k++) { await answer(E, p); await check(p); await p.locator('.fb .btn').last().click(); await p.waitForTimeout(60); } ok(/Stufe 1 geschafft/.test(await p.locator('.res-top h1').innerText()), 'Merk-Sprint: Stufe nicht geschafft'); ok(await record(p, 'sprint') === 1, 'Merk-Sprint: Stufe nicht gespeichert'); await p.locator('.acts .btn').first().click(); ok(/Stufe 2/.test(await p.locator('.intro h1').innerText()), 'Merk-Sprint: nächste Stufe fehlt'); await nav(p, '#/'); await party(p);
    // Eselsbrücken: eigene anlegen, abfragen, löschen
    await nav(p, '#/merken/bruecken'); await p.locator('.bracts .btn').last().click(); await p.locator('.sheet input').first().fill('Darmabschnitte'); await p.locator('.sheet input').last().fill('Du jagst ihn'); await p.locator('.sheet .btn').last().click(); ok((await p.locator('.brs li').first().innerText()).includes('Du jagst ihn'), 'Eigene Eselsbrücke fehlt'); await p.locator('.seg button', { hasText: 'Eigene' }).click(); ok(await p.locator('.brs li').count() === 1, 'Filter „Eigene“ falsch'); await p.locator('.bracts .btn').first().click(); await p.locator('.dock .btn').click(); await p.locator('.dock .btn').first().click(); await p.locator('.dock .btn').click(); await p.locator('.dock .btn').last().click(); await p.waitForSelector('.result'); ok((await p.locator('.res-top h1').innerText()) === '0 von 1', 'Abfrage zählt den ersten Versuch falsch'); await p.locator('.acts .btn').click(); await p.locator('.brs .link').click(); ok(await p.locator('.brs .link').count() === 0, 'Löschen geht nicht');
    report('Merken', errs); await p.context().close();
  },
  async aquarium() {
    const errs = [], p = await open(E, IPHONE, { errs }), d = full(); d.kv.profile.count.lessons = 7; for (const a of AREAS) if (a.id !== 'quanti') delete d.kv.profile.lessons[`${a.id}/boss`]; const t = day; d.days = [{ day: t, n: 5, ok: 4, xp: 30, secs: 100, lessons: 0 }]; await importIt(p, d);
    await nav(p, '#/'); ok(await p.locator('.feed').count() === 1, 'Futterhinweis fehlt'); await p.locator('.feed').click(); await p.waitForSelector('.tank'); const pearls = async () => +(await p.locator('.head .pearls').innerText()).replace(/\D/g, ''), a0 = await pearls();
    ok(await p.locator('.thing').count() === 3, `Becken: ${await p.locator('.thing').count()} statt 3 Dinge (Seegras, Baron Blubb, Lotte)`); await p.locator('.t-say .btn', { hasText: 'Füttern' }).click(); ok(/Lecker/.test(await p.locator('.t-say h2').innerText()), 'Füttern ohne Wirkung'); { const g = await pearls() - a0; ok(g >= 3 && g % 5 === 3, `Futterperlen falsch: +${g}`); } /* Trophäen, die beim ersten Speichern fällig werden, bringen Vielfache von 15 */ await p.locator('.t-btns .link').last().click(); ok(/satt/.test(await p.locator('.t-say h2').innerText()), 'Zweites Füttern möglich');
    await p.locator('.dk', { hasText: 'Schatztruhe' }).locator('.lkn').waitFor(); ok(await p.locator('.dk', { hasText: 'Schatztruhe' }).locator('.btn').count() === 0, 'Gesperrtes ist käuflich');
    for (const [n, c] of [['Tontopf', 60], ['Anker', 110], ['Seerose', 90]]) { const b = await pearls(); await p.locator('.dk', { hasText: n }).locator('.btn').click(); ok(await pearls() === b - c, `${n}: Preis falsch abgebucht`); ok(await p.locator('.t-say h2').innerText() === n, `${n}: Tatsache fehlt`); }
    ok(await p.locator('.thing').count() === 6, 'Gekauftes fehlt im Becken'); await p.locator('.t-acts .btn').click(); const pot = p.locator('[data-thing=topf]'), bb = await pot.boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.mouse.move(bb.x + 100, bb.y + 20, { steps: 5 }); await p.mouse.up(); const b2 = await pot.boundingBox(); ok(b2.x > bb.x + 40, `Verschieben geht nicht (${bb.x} → ${b2.x})`);
    await p.locator('[data-thing=lotte]').focus(); const l0 = await p.locator('[data-thing=lotte]').evaluate(e => e.style.left); await p.keyboard.press('ArrowLeft'); ok(await p.locator('[data-thing=lotte]').evaluate(e => e.style.left) !== l0, 'Pfeiltasten verschieben nicht'); await p.locator('.t-acts .btn').click(); const x = await pot.evaluate(e => e.style.left); await p.reload(); await p.waitForSelector('.tank'); ok(await pot.evaluate(e => e.style.left) === x, 'Position nach Neuladen verloren');
    await p.locator('[data-thing=lotte]').click(); ok((await p.locator('.t-say').innerText()).length > 40, 'Lotte schweigt'); await p.locator('[data-thing=boss-quanti]').click(); ok(await p.locator('.t-say .btn', { hasText: 'Revanche' }).count() === 1, 'Mitbewohner ohne Revanche'); await p.locator('.t-btns .link').first().click(); ok(await p.locator('[data-thing=boss-quanti]').count() === 0, 'Mitbewohner bleibt'); await p.locator('.mates .out a').click(); ok(await p.locator('[data-thing=boss-quanti]').count() === 1, 'Mitbewohner kommt nicht zurück');
    await p.locator('.dk', { hasText: 'Anker' }).locator('.btn').click(); ok(await p.locator('[data-thing=anker]').count() === 0, 'Weglegen geht nicht'); await nav(p, '#/profil'); ok(/Quellbecken/.test(await p.locator('.links').innerText()), 'Profil zeigt die Beckenstufe nicht'); report('Aquarium', errs); await p.context().close();
  },
  async 'seiten-iphone'() { await routes('iPhone', IPHONE); },
  async 'seiten-klein'() { await routes('320 px groß', { ...IPHONE, viewport: { width: 320, height: 568 }, colorScheme: 'dark' }, async p => { await importIt(p, { ...full(), settings: { mode: 'dark', motion: 'less', size: 'gross', sound: false, timer: true, vibrate: false } }); }); },
  async 'seiten-desktop'() { await routes('Desktop', DESKTOP, p => importIt(p, full())); await routes('Tablet', { viewport: { width: 820, height: 1180 }, hasTouch: true }); },
  async lektion() {
    const errs = [], p = await open(E, IPHONE, { errs });
    await nav(p, '#/lesson/quanti/' + lessonsOf('quanti')[1].id); ok(await p.getByText('Bestehe zuerst').count(), 'Lektion 2 ist nicht gesperrt');
    await nav(p, '#/'); await p.locator('.dive-hero .btn').click(); await learn(p); await practice(E, p, 2); ok(await p.getByText('Übung geschafft').count(), 'Übungsergebnis fehlt');
    await p.locator('.acts .btn').first().click(); await p.locator('.intro .btn').click(); let n = await test(E, p, 4); await p.locator('.dock .btn').last().click(); await p.waitForSelector('.result.again');
    ok(/Noch nicht ganz/.test(await p.locator('h1').innerText()), 'Durchgefallen wird nicht gemeldet'); await party(p);
    await p.locator('.tl li button').first().click(); ok(await p.locator('.sheet .opt.ok').count(), 'Lösungsansicht zeigt nichts Richtiges'); await p.locator('.sheet .btn').last().click();
    await p.locator('.acts .btn', { hasText: 'nacharbeiten' }).click(); await practice(E, p); await p.locator('.acts .btn').first().click(); await p.locator('.intro .btn').click(); n = await test(E, p, 0); await p.locator('.dock .btn').last().click(); await p.waitForSelector('.result.good');
    ok(n >= 6, 'Test zu kurz'); ok(await p.getByText('ist jetzt offen').count(), 'Freischaltung fehlt'); await p.waitForTimeout(1600); await party(p);
    const xp = async () => (await p.locator('.lv').innerText()).replace(/\s+/g, ' '); await nav(p, '#/'); const a = await xp(); await p.reload(); await p.waitForSelector('.home'); ok(a === await xp() && !/ 0 XP/.test(a), `Fortschritt nach Neuladen: ${a} / ${await xp()}`);
    await nav(p, '#/lernen/natwi'); await p.waitForTimeout(200); ok(await p.locator('.nodew.passed').count() === 1 && await p.locator('.nodew.open, .nodew.cur').count() >= 1, 'Pfad zeigt Fortschritt nicht'); report('Lektion', errs); await p.context().close();
  },
  async simulation() {
    const errs = [], p = await open(E, IPHONE, { errs }), run = async right => { for (let k = 0; k < 9; k++) { await p.waitForTimeout(120); if (await p.locator('.exres').count()) return; const b = p.locator('.intro .btn'); if (await b.count()) await b.first().click(); await p.waitForSelector('.strip'); const n = await p.locator('.strip button').count(); for (let i = 0; i < n; i++) { await p.locator('.strip button').nth(i).click(); await answer(E, p, right || i % 2 === 0); } await p.locator('.dock .btn').last().click(); await p.locator('.sheet .btn', { hasText: /abgeben/ }).click(); } };
    const start = async () => { await nav(p, '#/exam'); await p.locator('.ex', { hasText: 'Standortcheck' }).click(); await p.locator('.sheet .btn').first().click(); };
    await start(); await p.locator('.intro .btn').click(); await answer(E, p, true); ok(!await p.locator('.fb,.opt.ok,.opt.no').count(), 'Simulation verrät Lösungen'); await p.waitForTimeout(1300); const id = p.url();
    await p.reload(); await p.waitForSelector('.strip, .intro'); ok(p.url() === id, 'Simulation nach Neuladen verloren'); ok(await p.locator('.opt.sel').count() === 1, 'Antwort nach Neuladen verloren'); ok(/8:5\d/.test(await p.locator('.clock').innerText()), `Uhr läuft nicht weiter: ${await p.locator('.clock').innerText()}`);
    await nav(p, '#/'); await p.waitForTimeout(100); ok(await p.locator('.dive-hero', { hasText: 'Simulation fortsetzen' }).count(), 'Startseite bietet Fortsetzen nicht an'); await p.locator('.dive-hero .btn').click();
    await run(false); await p.waitForTimeout(1600); await party(p); ok(await p.getByText('Typische Denkfehler').count() + await p.getByText('Stärken').count() > 0, 'Auswertung unvollständig');
    await start(); await run(true); await p.waitForSelector('.exres'); await p.waitForTimeout(1600); await party(p); ok(/100/.test(await p.locator('.sum .ring').innerText()), 'Volle Punktzahl nicht erkannt'); ok(await p.locator('.cmp em').count() > 0, 'Vergleich zur vorigen Simulation fehlt');
    await nav(p, '#/exam'); ok(await p.locator('.hist li').count() === 2, 'Verlauf unvollständig'); await p.waitForTimeout(100); ok(await p.locator('.chart').count() === 1, 'Entwicklungskurve fehlt'); report('Simulation', errs); await p.context().close();
  },
  async sicherung() {
    const errs = [], p = await open(E, DESKTOP, { errs }); await nav(p, '#/play/free/quanti/1/5/0'); await practice(E, p, 1); await nav(p, '#/profil'); await p.waitForTimeout(100); const before = await p.locator('.tiles').first().innerText();
    await nav(p, '#/einstellungen'); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.btn', { hasText: 'Sicherung speichern' }).click()]); const file = await d.path(), data = JSON.parse(readFileSync(file, 'utf8')); ok(data.attempts.length >= 5 && data.kv.profile.name === 'Mia', 'Sicherungsdatei unvollständig');
    await p.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"fremd"}') }); ok(await p.locator('.warn', { hasText: 'keine Sicherung' }).count() || (await p.locator('.warn').first().waitFor(), true), 'Falsche Datei wird nicht gemeldet');
    await p.locator('.link.red').click(); ok(await p.locator('.sheet .b-bad').isDisabled(), 'Löschen ohne Bestätigung möglich'); await p.locator('.sheet input').fill('löschen'); await p.locator('.sheet .b-bad').click(); await p.waitForSelector('.onb'); ok(true, '');
    for (let i = 0; i < 4; i++) await p.locator('.onb .btn').click(); await importIt(p, data); await nav(p, '#/profil'); await p.waitForTimeout(150); const after = await p.locator('.tiles').first().innerText(); ok(before === after, `Import stellt nicht alles her: ${before} / ${after}`); ok(await p.locator('h1', { hasText: 'Mia' }).count(), 'Name fehlt nach Import'); report('Sicherung', errs); await p.context().close();
  },
  async offline() {
    const dir = mkdtempSync(join(tmpdir(), 'mta-')); cpSync('dist', dir, { recursive: true }); const srv = await serve(0, dir), errs = [], p = await open({ ...E, srv }, IPHONE, { sw: 'allow', errs });
    await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => (await caches.keys()).length === 1 && !!navigator.serviceWorker.controller);
    // neue Version: Hinweis erscheint, wird erst auf Wunsch aktiv
    writeFileSync(join(dir, 'sw.js'), readFileSync(join(dir, 'sw.js'), 'utf8').replace(/mta-[0-9a-f]{12}/, 'mta-neueversion')); await p.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); }); await p.waitForSelector('.upd'); await p.locator('.upd .btn').click(); await p.waitForFunction(async () => (await caches.keys()).join() === 'mta-neueversion'); await p.waitForSelector('.home');
    await srv.close(); await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.home'); await nav(p, '#/lesson/natwi/mathe'); await learn(p); await answer(E, p, true); await check(p); ok(await p.locator('.fb.ok').count(), 'Offline-Aufgabe geht nicht');
    await p.waitForTimeout(300); const fonts = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status !== 'unloaded').map(f => `${f.family} ${f.status}`); }); ok(fonts.length >= 2 && fonts.every(f => / loaded$/.test(f)), `Schrift offline: ${fonts.join()}`); const q = await p.context().newPage(); await q.goto(srv.url + '#/exam'); await q.waitForSelector('.ex'); ok(true, ''); report('Offline', errs.filter(e => !/Failed to load|ERR_INTERNET|net::/.test(e))); await p.context().close(); rmSync(dir, { recursive: true });
  },
  async liveoffline() {
    const errs = [], p = await open(E, IPHONE, { sw: 'allow', errs }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => (await caches.keys()).length === 1 && !!navigator.serviceWorker.controller);
    await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.home'); ok(await p.evaluate(() => fetch('./gibt-es-nicht.txt?' + Date.now()).then(() => false, () => true)), 'Verbindung war nicht getrennt');
    await nav(p, '#/lesson/natwi/mathe'); await learn(p); await practice(E, p, 0); ok(await p.locator('.result').count(), 'Übung offline nicht möglich'); await nav(p, '#/'); const a = await p.locator('.lv').innerText(); await p.reload(); await p.waitForSelector('.home'); ok(a === await p.locator('.lv').innerText() && !/^1\s+Neugier\s+0 XP/.test(a), `Offline-Fortschritt nicht gespeichert: ${a}`);
    ok(await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').length >= 2; }), 'Schrift offline nicht da'); report('Live offline', errs.filter(e => !/Failed to load|ERR_INTERNET|net::|Content Security/.test(e))); await p.context().close();
  },
  async runden() {
    const errs = [], p = await open(E, IPHONE, { errs }); await importIt(p, full());
    for (const h of ['#/play/free/natwi,mednat,arith/3/5/0', '#/play/free/text/0/5/0', '#/play/free/muster/2/5/0', '#/play/free/schlauch/3/5/1', '#/play/skill/diagramme/' + Object.keys((await E.load('/src/content/index.ts')).CONTENT.diagramme.skills)[0], '#/play/daily']) { await nav(p, h); await p.waitForTimeout(80); if (await p.locator('.intro .btn').count()) await p.locator('.intro .btn').first().click(); await practice(E, p, 1); ok(await p.locator('.result').count(), `${h} ohne Ergebnis`); await fits(p, `${h} läuft über`); await p.waitForTimeout(1600); await party(p); }
    for (const a of ['fakten', 'figuren']) { await nav(p, `#/play/free/${a}/1/5/0`); await p.waitForSelector('.memo .dock .btn'); await p.locator('.memo .dock .btn').click(); await practice(E, p, 1); ok(await p.locator('.result').count(), `${a} ohne Ergebnis`); await p.waitForTimeout(1600); await party(p); }
    await nav(p, '#/play/blitz'); await p.locator('.intro .btn').click(); for (let i = 0; i < 6; i++) { await answer(E, p, i !== 2); await p.waitForTimeout(i === 2 ? 1300 : 550); } const sc = await p.locator('.score').innerText(); ok(sc === '5', `Blitzrunde zählt falsch: ${sc} statt 5`);
    await nav(p, '#/shop'); await p.locator('.item', { hasText: 'Wildtyp' }).locator('.btn').click(); ok(await p.locator('.item.sel', { hasText: 'Wildtyp' }).count(), 'Kauf nicht ausgerüstet'); await p.locator('.item', { hasText: 'OP-Grün' }).locator('.btn').click(); ok(await p.evaluate(() => document.documentElement.dataset.skin === 'op'), 'Design nicht aktiv'); await p.reload(); await p.waitForSelector('.shop'); ok(await p.evaluate(() => document.documentElement.dataset.skin === 'op'), 'Design nach Neuladen weg'); report('Runden', errs); await p.context().close();
  },
};
// Jeder Boss: einmal gewinnen (mit Fehlern und Zugabe), einmal verlieren
const G = await E.load('/src/lib/grid.ts');
/** Kämpft bis zum Ende; plan(k) sagt, ob Antwort k richtig sein soll */
const fight = async (p, area, plan, extra = false) => {
  for (let k = 0, i = 0; i < 90; i++) {
    await p.waitForSelector('.b-end, .b-fx, .b-pick, .bossrun .dock .btn, .memo .btn, .memo .board, .result');
    if (await p.locator('.result').count()) return k;
    if (await p.locator('.b-end').count()) { const more = p.locator('.b-acts .btn', { hasText: /Restliche|Letzte/ }); if (extra && await more.count()) { extra = false; await more.click(); } else await p.locator('.b-acts .btn', { hasText: 'Zur Auswertung' }).click(); continue; }
    if (await p.locator('.b-fx').count()) { if (k < 3) await fits(p, `Boss ${area}: Treffer läuft über`); await p.locator('.b-acts .btn').click({ timeout: 1500 }).catch(() => { }); await p.waitForTimeout(40); continue; }
    if (await p.locator('.b-pick').count()) { if (!k) await fits(p, `Boss ${area}: Auswahl läuft über`); await p.waitForTimeout(280); await p.locator('.b-pick button:enabled').last().click(); continue; }
    if (await p.locator('.memo .board').count()) { const [seed, rule, diff] = (await p.locator('.board').getAttribute('data-grid')).split('|'), g = G.makeGrid(+seed, rule, +diff); if (plan(k)) for (const [n, x] of g.hits.flat().entries()) if (x) await p.locator('.board button').nth(n).dispatchEvent('pointerdown'); k++; await p.locator('.memo .btn').last().click(); await p.locator('.memo .btn', { hasText: 'Weiter' }).click(); await p.waitForTimeout(60); continue; }
    if (await p.locator('.memo .btn').count()) { await p.locator('.memo .btn').last().click(); await p.waitForTimeout(60); continue; }
    const filler = await p.getByText('lenkt dich ab').count(); await answer(E, p, plan(k)); if (!filler) k++; await p.locator('.dock .btn').last().click(); await p.waitForTimeout(40);
  }
  throw new Error(`Boss ${area} endet nicht`);
};
for (const a of AREAS) S[`boss-${a.id}`] = async () => {
  const errs = [], p = await open(E, IPHONE, { errs }), name = (await E.load('/src/core/boss.ts')).BOSSES[a.id].name, d = full(); d.kv.profile.lessons[`${a.id}/boss`] = undefined; delete d.kv.profile.lessons[`${a.id}/boss`]; await importIt(p, d);
  await nav(p, `#/lesson/${a.id}/boss`); ok((await p.locator('.intro h1').innerText()) === name, `${name}: Vorstellung fehlt`); await fits(p, `${name}: Vorstellung läuft über`); await p.locator('.intro .btn').first().click(); await fight(p, a.id, () => false); ok(/war stärker/.test(await p.locator('.res-top h1').innerText()), `${name}: Niederlage wird nicht gemeldet`); await p.waitForTimeout(1500); await party(p);
  await p.locator('.acts .btn', { hasText: 'Revanche' }).click(); await p.locator('.intro .btn').first().click(); await fight(p, a.id, k => k !== 2, true); ok(/ist besiegt/.test(await p.locator('.res-top h1').innerText()), `${name}: Sieg wird nicht gemeldet`); ok(await p.getByText('zieht in dein Aquarium').count(), `${name}: Einzug fehlt`); await fits(p, `${name}: Ergebnis läuft über`); await p.waitForTimeout(1500); await party(p);
  await nav(p, '#/'); await nav(p, `#/lesson/${a.id}/boss`); await p.locator('.intro .btn', { hasText: 'normaler Test' }).click(); await p.waitForSelector(a.id === 'konz' || a.id === 'fakten' || a.id === 'figuren' ? '.memo' : '.strip'); report(`Boss ${a.id}`, errs); await p.context().close();
};
// Jede Lektion jedes Bereichs: alle Lernkarten durchklicken, Übung und Test öffnen
for (const a of AREAS) S[`lektionen-${a.id}`] = async () => {
  const errs = [], p = await open(E, IPHONE, { errs }); await importIt(p, full());
  for (const l of lessonsOf(a.id)) { const n = `${a.id}/${l.id}`;
    if (l.id !== 'boss') { await nav(p, `#/lesson/${n}/learn`); await learn(p, async k => { const o = await wide(p); ok(!o, `${n} Karte ${k + 1} läuft über (${o})`); }); await p.waitForSelector('.play:not(.learn)'); ok(await p.locator('.play-main').innerText().then(t => t.length > 15), `${n}: Übung leer`); await fits(p, `${n}: Übung läuft über`); }
    await nav(p, `#/lesson/${n}/test`); await p.locator('.intro .btn').last().click(); await p.waitForSelector('.play.test'); ok(await p.locator('.play-main').innerText().then(t => t.length > 15), `${n}: Test leer`); await fits(p, `${n}: Test läuft über`); }
  report(`Lektionen ${a.id}`, errs); await p.context().close();
};
const want = process.argv.slice(2), todo = Object.entries(S).filter(([k]) => !want.length || want.some(w => k === w || k.startsWith(`${w}-`))), out = [];
const worker = async () => { for (let j; (j = todo.shift());) { const t = Date.now(); let m = 'ok'; const b = fails.length; try { await j[1](); } catch (e) { fails.push(`${j[0]}: ${String(e.message).split('\n').slice(0, 5).join(' ').slice(0, 400)}`); } if (fails.length > b) m = 'FEHLER'; out.push(`${m.padEnd(7)}${j[0]} (${((Date.now() - t) / 1000).toFixed(1)} s)`); } };
await Promise.all([1, 2, 3, 4].map(worker)); await E.end();
console.log(out.join('\n')); console.log(`\n${checks} Prüfungen in ${((Date.now() - T0) / 1000).toFixed(0)} s, ${fails.length} Fehler`); fails.forEach(f => console.log(' –', f)); process.exit(fails.length ? 1 : 0);
