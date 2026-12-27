import type { Geo, V3 } from './mesh';

/** Eine kleine 3D-Bühne auf WebGL 1: zeichnet nur, wenn sich etwas ändert, und kann Körper sauber aufschneiden. */
export interface Body { /** Teil, zu dem dieser Körper gehört */ part: string; geo: Geo; color: string; /** Farbe der Schnittfläche */ cap?: string; /** wird beim Aufschneiden mit geschnitten */ cut?: boolean; /** durchscheinend */ alpha?: number; /** nur zu sehen, wenn sein Teil gewählt ist */ ghost?: boolean; /** nur im geschlossenen oder nur im geöffneten Zustand zu sehen */ bei?: 'zu' | 'auf'; /** Wohin das Teil schwebt, wenn das Modell auseinandergezogen wird */ weg?: V3; /** Wann es losfliegt, 0 bis 1 */ wann?: number }
export interface Look { rot: Float32Array; zoom: number; /** Schnittebene: alles jenseits von n·p = d verschwindet */ cut: { n: V3; d: number; /** halb offen oder weiter */ auf?: boolean }; sel?: string | null; bg: V3; /** 0 zusammen, 1 auseinander */ aus?: number; /** Sekunden, für das leise Schweben */ t?: number }
/** Wo ein Teil gerade schwebt */
export const schweb = (b: Pick<Body, 'weg' | 'wann'>, aus = 0, t = 0): V3 => { if (!b.weg || aus <= 0) return [0, 0, 0]; const w = (b.wann ?? 0) * .45, q = Math.max(0, Math.min(1, (aus - w) / .55)), k = q * q * (3 - 2 * q), h = Math.sin(t * .9 + (b.wann ?? 0) * 9) * .022 * k; return [b.weg[0] * k, b.weg[1] * k + h, b.weg[2] * k]; };
export interface View { load(b: Body[], size: number): void; draw(l: Look): void; pick(l: Look, x: number, y: number): string | null; at(l: Look, p: V3): [number, number, number]; resize(w: number, h: number, dpr: number): void; free(): void }

const mix = (a: V3, b: V3, t: number): V3 => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t) as V3;
export const rgb = (hex: string): V3 => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as V3;
const VS = 'attribute vec3 p,n;uniform mat3 r;uniform vec4 s;uniform vec3 o;varying vec3 m,v;void main(){m=p;v=r*n;vec3 q=r*(p+o);float w=1.0-q.z*s.w;gl_Position=vec4(q.x*s.x,q.y*s.y,-q.z*s.z*w,w);}';
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 m,v;uniform vec4 c,cut;uniform vec3 bg,cap;uniform float dim,id;
void main(){if(dot(m,cut.xyz)>cut.w)discard;if(id>0.0){gl_FragColor=vec4(id/255.0,0.0,0.0,1.0);return;}
vec3 k;if(gl_FrontFacing){vec3 n=normalize(v);float d=dot(n,normalize(vec3(-0.45,0.75,0.6)));float f=clamp(n.z,0.0,1.0);k=c.rgb*(0.66+0.4*smoothstep(-0.6,0.9,d));k=mix(k,c.rgb*0.42,pow(1.0-f,2.6)*0.75);k+=0.16*pow(max(d,0.0),14.0);}else{k=cap;}
k=mix(k,bg,dim);gl_FragColor=vec4(k*c.a,c.a);}`;

interface Part { body: Body; vb: WebGLBuffer; ib: WebGLBuffer; idx: Uint16Array; key: string; n: number; color: V3; cap: V3 }
export function createView(canvas: HTMLCanvasElement): View | null {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return null;
  const sh = (t: number, src: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'n'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS) && !gl.isContextLost()) return null;
  gl.useProgram(pr); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enable(gl.DEPTH_TEST);
  const U = Object.fromEntries(['r', 's', 'o', 'c', 'bg', 'cap', 'cut', 'dim', 'id'].map(k => [k, gl.getUniformLocation(pr, k)])) as Record<string, WebGLUniformLocation>;
  let parts: Part[] = [], size = 1, W = 1, H = 1, fb: WebGLFramebuffer | null = null, tex: WebGLTexture | null = null, rb: WebGLRenderbuffer | null = null;
  const drop = () => { parts.forEach(p => { gl.deleteBuffer(p.vb); gl.deleteBuffer(p.ib); }); parts = []; };
  const scale = (l: Look): [number, number, number, number] => { const k = .92 / size * l.zoom, m = Math.min(W, H); return [k * m / W, k * m / H, .3 / size, .16 / size]; };
  /** Dreiecke ganz jenseits des Schnitts gar nicht erst zeichnen: Sonst blieben an steilen Kanten einzelne Pixel stehen */
  const trim = (p: Part, { n, d }: Look['cut']) => {
    const key = `${n}|${d}`; if (p.key === key) return; p.key = key; const v = p.body.geo.pos, out = new Uint16Array(p.idx.length), weg = (i: number) => v[i * 3] * n[0] + v[i * 3 + 1] * n[1] + v[i * 3 + 2] * n[2] > d; let k = 0;
    for (let i = 0; i < p.idx.length; i += 3) { const a = p.idx[i], b = p.idx[i + 1], c = p.idx[i + 2]; if (weg(a) && weg(b) && weg(c)) continue; out[k++] = a; out[k++] = b; out[k++] = c; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, out.subarray(0, k), gl.DYNAMIC_DRAW); p.n = k;
  };
  const run = (l: Look, ids: boolean) => {
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix3fv(U.r, false, l.rot); gl.uniform4f(U.s, ...scale(l)); gl.uniform3f(U.bg, ...l.bg);
    for (const glass of [false, true]) {
      if (glass) { if (ids) break; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.CULL_FACE); }
      parts.forEach((p, i) => {
        const b = p.body; if (ids ? b.ghost : !!b.alpha !== glass) return; if ((b.ghost && l.sel !== b.part) || (b.bei && (b.bei === 'auf') !== !!l.cut.auf)) return;
        gl.uniform4f(U.c, ...p.color, b.alpha ?? 1); gl.uniform3f(U.o, ...schweb(b, l.aus, l.t)); gl.uniform3f(U.cap, ...p.cap); gl.uniform4f(U.cut, ...l.cut.n, b.cut ? l.cut.d : 1e4); if (b.cut) trim(p, l.cut); gl.uniform1f(U.dim, l.sel && l.sel !== b.part ? .74 : 0); gl.uniform1f(U.id, ids ? i + 1 : 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, p.vb); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
      });
    }
    gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE);
  };
  return {
    load(b, s) {
      drop(); size = s;
      for (const body of b) { const { pos, nor, idx } = body.geo, n = pos.length / 3, d = new Float32Array(n * 6); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { d[i * 6 + k] = pos[i * 3 + k]; d[i * 6 + 3 + k] = nor[i * 3 + k]; } const vb = gl.createBuffer()!, ib = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); const all = new Uint16Array(idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, all, gl.STATIC_DRAW); parts.push({ body, vb, ib, idx: all, key: '', n: idx.length, color: rgb(body.color), cap: body.cap ? rgb(body.cap) : mix(rgb(body.color), [1, 1, 1], .34) }); }
    },
    draw(l) { run(l, false); },
    pick(l, x, y) {
      if (!fb) { fb = gl.createFramebuffer(); tex = gl.createTexture(); rb = gl.createRenderbuffer(); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
      run({ ...l, sel: null }, true);
      // Finger sind breiter als ein Punkt: Trifft die Mitte nichts, zählt das Nächste im Umkreis
      const R = Math.round(Math.min(W, H) * .035), n = R * 2 + 1, d = new Uint8Array(n * n * 4); gl.readPixels(Math.round(x * W) - R, Math.round((1 - y) * H) - R, n, n, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      let best = -1, far = 1e9; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = d[(j * n + i) * 4], q = (i - R) ** 2 + (j - R) ** 2; if (v && q < far && q <= R * R) { far = q; best = v - 1; } }
      run(l, false); return best < 0 ? null : parts[best]?.body.part ?? null;
    },
    at(l, p) { const r = l.rot, q = [0, 1, 2].map(i => r[i] * p[0] + r[3 + i] * p[1] + r[6 + i] * p[2]), s = scale(l), w = 1 - q[2] * s[3]; return [(1 + q[0] * s[0] / w) / 2, (1 - q[1] * s[1] / w) / 2, q[2] / size]; },
    resize(w, h, dpr) { W = canvas.width = Math.round(w * dpr); H = canvas.height = Math.round(h * dpr); },
    free() { drop(); if (fb) { gl.deleteFramebuffer(fb); gl.deleteTexture(tex); gl.deleteRenderbuffer(rb); } gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

/* Drehungen als 3×3-Matrix, spaltenweise wie in WebGL */
export const turnX = (a: number) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, c, s, 0, -s, c]); };
export const turnY = (a: number) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 1, 0, s, 0, c]); };
export const turnZ = (a: number) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, -s, c, 0, 0, 0, 1]); };
export const times = (a: Float32Array, b: Float32Array) => { const r = new Float32Array(9); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) r[j * 3 + i] = a[i] * b[j * 3] + a[3 + i] * b[j * 3 + 1] + a[6 + i] * b[j * 3 + 2]; return r; };
/** Rundungsfehler vieler kleiner Drehungen herausrechnen */
export const clean = (m: Float32Array) => { const a: V3 = [m[0], m[1], m[2]], b: V3 = [m[3], m[4], m[5]], n = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; }, x = n(a), d = x[0] * b[0] + x[1] * b[1] + x[2] * b[2], y = n([b[0] - x[0] * d, b[1] - x[1] * d, b[2] - x[2] * d]); return new Float32Array([...x, ...y, x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]); };
