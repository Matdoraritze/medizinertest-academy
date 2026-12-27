import { describe, expect, it } from 'vitest';
import { ANGRIFFE, BRUCH, DAUER, EINSCHLAG, ORT, RUF, szeneVon, type Spiel, type Szenenakt } from '../src/core/regie';
import type { Wer } from '../src/core/boss-form';
import { scherben } from '../src/lib/kino';
import { druck } from '../src/lib/comic';
import { imBild, lin } from '../src/lib/wesen';
import { MORPHS } from '../src/components/lotte';

const WER = Object.keys(RUF) as Wer[], spiel = (o: Partial<Spiel>): Spiel => ({ wer: 'natwi', akt: 'still', a: 0, t: 3, asp: .46, druck: .4, stufe: 1, wut: false, alb: false, bx: 0, by: 0, wahl: 0, lotte: { pal: MORPHS.rosa, morph: 'rosa', item: 'ohne', step: 4 }, farben: ['#cfeed9', '#55b492', '#1b6f5e', '#0a3835'].map(lin) as Spiel['farben'], ...o });
const zahl = (l: ArrayLike<number>) => { for (let i = 0; i < l.length; i++) if (!Number.isFinite(l[i])) return false; return true; };
/** Alles, was die Grafik bekommt, muss eine echte Zahl sein, sonst bleibt das Bild schwarz */
const sauber = (S: Spiel) => { const s = szeneVon(S), L = s.linse, wo = `${S.wer} ${S.akt} ${S.a}`; expect(zahl([s.k.yaw, s.k.pitch, s.k.roll ?? 0, s.k.dist, s.k.halb, ...s.k.ziel]), `${wo} Kamera`).toBe(true); expect(zahl([...L.wellen.flat(), L.sog, L.bunt, ...L.blitz, L.rand, L.satt, ...L.glas, ...L.glas2, L.dreh, L.beule, L.tinte, L.ringe, L.schwapp, L.dunkel]), `${wo} Linse`).toBe(true); expect(zahl([...s.grund.f.flat(), s.grund.hell, s.grund.licht, s.grund.wut, s.grund.riss, ...s.grund.glut, ...s.grund.ring, s.grund.strahl]), `${wo} Grund`).toBe(true); for (const x of s.s) expect(zahl(x.m), `${wo} Stück ${x.art}`).toBe(true); return s; };

describe('Regie der Bosskämpfe', () => {
  it('kennt jeden Boss mit Ort und eigenem Ruf', () => { expect(WER.length).toBe(12); expect(new Set(Object.values(RUF)).size).toBe(12); for (const w of WER) { expect(ORT[w]).toBeGreaterThanOrEqual(0); expect(RUF[w]).toMatch(/^[A-ZÄÖÜ]{3,9}!$/); } expect(new Set(ANGRIFFE).size).toBe(6); });
  for (const w of WER) it(`rechnet jede Szene von ${w} ohne Fehler`, () => {
    for (const akt of ['still', 'in', 'hit', 'last', 'atk', 'rage', 'won', 'lost'] as Szenenakt[]) for (const asp of [.46, 1.6]) for (let a = 0; a <= Math.max(3, DAUER[akt]); a += .43) sauber(spiel({ wer: w, akt, a, asp, wut: akt === 'atk', alb: akt === 'lost', stufe: 1 + Math.floor(a * 3) % 6 }));
  });
  it('hält die Kamera über dem Boden und das Gesicht nach dem Auftritt im Bild', () => {
    for (const w of WER) for (const asp of [.46, .56, 1.6]) for (const wahl of ({ natwi: [0, 1], schlauch: [0, .4], fakten: [0, 1], figuren: [0, 1], blackout: [0, 1] } as Partial<Record<Wer, number[]>>)[w] ?? [0]) { const s = sauber(spiel({ wer: w, asp, wahl })); expect(s.k.ziel[1] + s.k.dist * Math.sin(s.k.pitch)).toBeGreaterThan(-1.42); const da = s.augen.map(o => imBild(s.k, asp, o.p)); expect(da.some(([x, y]) => x > .02 && x < .98 && y > .02 && y < .75), `${w} ${asp} ${wahl} ${JSON.stringify(da)}`).toBe(true); }
    for (const akt of ['rage', 'lost', 'in'] as Szenenakt[]) for (let a = 0; a < 6; a += .3) { const s = szeneVon(spiel({ akt, a })); expect(s.k.ziel[1] + s.k.dist * Math.sin(s.k.pitch)).toBeGreaterThan(-1.42); }
  });
  it('lässt jede Angriffsstufe größer wirken als die erste', () => { const hell = (stufe: number) => { const s = szeneVon(spiel({ akt: 'hit', a: EINSCHLAG.hit + .1, stufe })); return s.teile!.n; }, eins = hell(1); for (let i = 2; i <= 6; i++) expect(hell(i), `Stufe ${i}`).toBeGreaterThan(eins); });
  it('zerspringt erst nach dem Standbild und endet als Sieg', () => { expect(szeneVon(spiel({ akt: 'last', a: EINSCHLAG.last - .1 })).x).toBeUndefined(); expect(szeneVon(spiel({ akt: 'last', a: BRUCH - .1 })).x).toBe(0); expect(szeneVon(spiel({ akt: 'last', a: BRUCH + .5 })).x).toBeCloseTo(.5); expect(BRUCH - EINSCHLAG.last).toBeGreaterThan(.9); });
  it('blitzt nie öfter als dreimal in einer Sekunde', () => {
    for (const w of WER) for (const akt of ['in', 'atk', 'hit', 'rage'] as Szenenakt[]) { const auf: number[] = []; let war = 0; for (let a = 0; a < DAUER[akt]; a += .02) { const v = szeneVon(spiel({ wer: w, akt, a })).linse.blitz[3]; if (v > .1 && war <= .1) auf.push(a); war = v; } for (let i = 3; i < auf.length; i++) expect(auf[i] - auf[i - 3], `${w} ${akt}`).toBeGreaterThan(1); }
  });
});
describe('Scherben und Comicdruck', () => {
  it('zerlegt das Bild lückenlos', () => { for (const [x, y, asp] of [[.5, .4, .46], [.3, .6, 1.6]] as const) { const l = scherben(asp < 1 ? 120 : 76, x, y, asp), f = l.reduce((s, p) => s + Math.abs(p.reduce((q, [a, b], i) => { const [c, d] = p[(i + 1) % p.length]; return q + a * d - c * b; }, 0)) / 2, 0); expect(l.length).toBeGreaterThan(40); expect(f).toBeCloseTo(1, 3); } });
  it('druckt nur wenige Helligkeiten', () => { const w = 64, d = new Uint8ClampedArray(w * w * 4); for (let i = 0; i < w * w; i++) { const v = (i % w) * 4; d.set([v, v, v, 255], i * 4); } druck(d, w, w, 5); const s = new Set<number>(); for (let y = 8; y < 56; y++) for (let x = 30; x < 60; x++) s.add(d[(y * w + x) * 4] >> 4); expect(s.size).toBeLessThan(9); expect(d.every((v, i) => i % 4 !== 3 || v === 255)).toBe(true); });
});
