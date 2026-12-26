import { settings } from '../state/settings';
/** Gemeinsame Tonanlage: Effekte und Klangwelt laufen über einen Begrenzer, etwas Hall kommt aus dem Rechner. Keine Audiodateien. */
export interface Desk { ctx: AudioContext; fx: GainNode; wet: GainNode; amb: GainNode; noise: AudioBuffer }
let desk: Desk | null | undefined;
export function mixer(): Desk | null {
  if (desk !== undefined) return desk;
  try {
    const ctx = new AudioContext(), out = ctx.createDynamicsCompressor(), fx = ctx.createGain(), wet = ctx.createGain(), amb = ctx.createGain(), hall = ctx.createConvolver();
    out.threshold.value = -12; out.ratio.value = 6; out.connect(ctx.destination);
    // Kurzer, dunkler Nachhall wie unter Wasser
    const n = Math.round(ctx.sampleRate * 1.3), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .35; d[i] = l * (1 - i / n) ** 3.2; } }
    hall.buffer = ir; wet.gain.value = .55; fx.connect(out); wet.connect(hall).connect(out); amb.gain.value = 0; amb.connect(out);
    const len = ctx.sampleRate * 4, noise = ctx.createBuffer(1, len, ctx.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    desk = { ctx, fx, wet, amb, noise };
  } catch { desk = null; }
  return desk;
}
/** Browser erlauben Ton erst nach einer Berührung. */
export const wake = () => { const m = mixer(); if (m && m.ctx.state !== 'running' && !document.hidden) void m.ctx.resume().catch(() => { }); return m; };
export const wantsSound = () => settings().sound;
