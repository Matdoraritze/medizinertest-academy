import type { Geo, Sdf, V3 } from './mesh';

/*
 * Die Bühne für alles Lebendige: Lotte, die Bosse, ihr Zuhause, die Truhe.
 * Eine einzige unsichtbare Zeichenfläche rechnet jedes Bild und kopiert es an seinen Platz. So reicht ein Grafikkontext für die ganze App,
 * und beim Seitenwechsel ist jede Figur sofort wieder da. Licht kommt wie überall von oben links.
 */
export type M4 = Float32Array;
export const eins = (): M4 => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
export function mal(a: M4, b: M4): M4 { const r = new Float32Array(16); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) r[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return r; }
/** Verschieben, drehen (erst um z, dann x, dann y) und strecken in einem */
export function lage(p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 | number = 1): M4 {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(r[0]), Math.sin(r[0]), Math.cos(r[1]), Math.sin(r[1]), Math.cos(r[2]), Math.sin(r[2])], [a, b, c] = typeof s === 'number' ? [s, s, s] : s;
  return new Float32Array([(cy * cz + sy * sx * sz) * a, cx * sz * a, (-sy * cz + cy * sx * sz) * a, 0, (-cy * sz + sy * sx * cz) * b, cx * cz * b, (sy * sz + cy * sx * cz) * b, 0, sy * cx * c, -sx * c, cy * cx * c, 0, p[0], p[1], p[2], 1]);
}
export const punkt = (m: M4, p: V3): V3 => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
/** Farbe für die Rechnung mit Licht: aus dem Bildschirmwert in echte Helligkeit */
export const lin = (hex: string): V3 => [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as V3;

/** Fertig gewebtes Netz: Ort, Normale, vier Farbanteile (drei Mischfarben, Verschattung), Gewicht, Phase, Glanz, Dünne */
export interface Netz { v: Float32Array; i: Uint16Array }
type Farbig = (p: V3, n: V3) => [number, number?, number?];
interface Webart { /** Anteile der zweiten, dritten und vierten Farbe */ mix?: Farbig; /** Abstandsfunktion für weiche Schatten in Falten */ ao?: Sdf; aoWeite?: number; /** Gewicht für Biegung und Welle */ w?: (p: V3) => number; phase?: number | ((p: V3) => number); glanz?: number | ((p: V3) => number); /** dünne Stellen lassen Licht durch */ duenn?: number | ((p: V3) => number) }
const wert = (f: number | ((p: V3) => number) | undefined, p: V3, sonst: number) => (typeof f === 'function' ? f(p) : f ?? sonst);
const SP = 14;
export function webe(g: Geo, o: Webart = {}): Netz {
  const n = g.pos.length / 3, v = new Float32Array(n * SP), R = o.aoWeite ?? .5;
  for (let k = 0; k < n; k++) {
    const p: V3 = [g.pos[k * 3], g.pos[k * 3 + 1], g.pos[k * 3 + 2]], q: V3 = [g.nor[k * 3], g.nor[k * 3 + 1], g.nor[k * 3 + 2]], m = o.mix?.(p, q) ?? [0]; let ao = 1;
    if (o.ao) { let s = 0; for (const [d, w] of [[.12, .34], [.3, .3], [.6, .22], [1, .14]]) { const h = d * R; s += w * Math.max(0, Math.min(1, (h - o.ao(p[0] + q[0] * h, p[1] + q[1] * h, p[2] + q[2] * h)) / h)); } ao = 1 - s * .92; }
    v.set([...p, ...q, m[0], m[1] ?? 0, m[2] ?? 0, ao, o.w?.(p) ?? 0, wert(o.phase, p, 0), wert(o.glanz, p, .5), wert(o.duenn, p, 0)], k * SP);
  }
  // Jedes Dreieck zeigt mit seiner Vorderseite dorthin, wohin seine Normalen zeigen
  const ix = new Uint16Array(g.idx), P = g.pos, N = g.nor;
  for (let k = 0; k < ix.length; k += 3) { const [a, b, c] = [ix[k] * 3, ix[k + 1] * 3, ix[k + 2] * 3], e = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], f = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]; if ((e[1] * f[2] - e[2] * f[1]) * (N[a] + N[b] + N[c]) + (e[2] * f[0] - e[0] * f[2]) * (N[a + 1] + N[b + 1] + N[c + 1]) + (e[0] * f[1] - e[1] * f[0]) * (N[a + 2] + N[b + 2] + N[c + 2]) < 0) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; } }
  return { v, i: ix };
}
/** Mehrere Netze zu einem: spart Zeichenaufrufe */
export function heften(l: Netz[]): Netz { const v = new Float32Array(l.reduce((s, x) => s + x.v.length, 0)), i = new Uint16Array(l.reduce((s, x) => s + x.i.length, 0)); let a = 0, b = 0; for (const x of l) { v.set(x.v, a); const o = a / SP; for (let k = 0; k < x.i.length; k++) i[b + k] = x.i[k] + o; a += x.v.length; b += x.i.length; } return { v, i }; }

/** haut: Körper. gesicht: Körper mit Mund und Brauen. glied: biegsam entlang einer Kurve. auge, glas (durchsichtig), schein (leuchtet), schatten (weicher Fleck am Boden) */
export type Art = 'haut' | 'gesicht' | 'glied' | 'auge' | 'glas' | 'schein' | 'schatten';
export interface Mund { /** Breite, Mitte x und y */ b: number; x: number; y: number; /** Krümmung: plus lächelt */ k: number; /** Öffnung */ o: number; /** schief */ s: number; /** Zunge 0 bis 1 */ z: number; /** Katzenmund 0 bis 1 */ w: number; /** Strichstärke */ d: number }
export interface Braue { /** Höhe */ y: number; x: number; b: number; /** innen tief: böse, innen hoch: traurig */ n: number; /** Bogen */ k: number; /** Deckkraft */ a: number; /** links höher als rechts */ u: number }
export interface Blick { /** Blickrichtung im Bogenmaß */ x: number; y: number; /** oberes und unteres Lid: 1 offen, 0 Mitte, −1 ganz über das Auge */ t: number; u: number; /** Neigung und Bogen des Lids */ n: number; k: number; /** Pupille: Breite und Höhe */ p: number; q: number }
export interface Stueck {
  netz: Netz; art: Art; m: M4; /** Grundfarbe und bis zu drei Mischfarben */ f: V3[]; glanz?: number; /** Licht, das durch die Haut kommt */ durch?: [number, number, number, number]; gluehen?: number; alpha?: number; weg?: boolean; /** nur ein Teil der Flächen, 0 bis 1 */ teil?: number;
  /** Kurve für Glieder, genau sechs Punkte, und Richtung, die quer liegt */ kurve?: V3[]; quer?: V3; /** Biegung in Richtung, wächst mit dem Gewicht */ bieg?: V3; /** Welle: Richtung, Tempo, Dichte */ welle?: [number, number, number, number, number];
  /** Flecken: Dichte, Größe, Stärke, Leuchten und Farbe */ fleck?: [number, number, number, number]; fleckF?: V3; /** rechte Hälfte in anderer Farbe */ halb?: V3 | null; mund?: Mund; braue?: Braue; wange?: [number, number, number, number]; wangeP?: [number, number, number]; linie?: V3; blick?: Blick; /** Seite des Auges: −1 oder 1 */ seite?: number; /** weiße Augen mit Schlitz wie bei Raubfischen */ raub?: number;
}
export interface Kamera { yaw: number; pitch: number; roll?: number; dist: number; ziel: V3; /** halbe Bildhöhe in Welteinheiten am Ziel */ halb: number; /** was näher liegt, wird abgeschnitten */ nah?: number }
export interface Lampe { p: V3; f: V3; r: number }
export interface Lichter { dir: V3; f: V3; oben: V3; unten: V3; /** Lichtnetz auf der Haut */ netz: number; rand: V3; nebel?: V3; nah?: number; fern?: number; dichte?: number; lampen?: Lampe[] }
/** Licht unter Wasser. tag: 1 heller Tag, 0 Nacht */
export function wasserlicht(tag = 1, netz = .22): Lichter { const m = (a: V3, b: V3): V3 => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * tag) as V3; return { dir: [-.45, .75, .6], f: m([.58, .66, .84], [.8, .76, .68]), oben: m([.3, .36, .5], [.38, .41, .43]), unten: m([.14, .16, .27], [.17, .18, .22]), netz: netz * (.4 + .6 * tag), rand: m([.3, .44, .74], [.3, .5, .55]) }; }
export interface Bild { k: Kamera; l: Lichter; s: Stueck[]; t: number }

const HP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
const VS = `attribute vec3 aP,aN;attribute vec4 aC,aX;uniform mat4 uM,uV,uP;uniform vec3 uBi;uniform vec4 uWe;uniform float uWd,uT;varying vec3 vO,vN,vW;varying vec4 vC,vX;
#ifdef GLIED
uniform vec3 uK[6],uQ;
vec3 kp(int i){return i<0?2.*uK[0]-uK[1]:i>5?2.*uK[5]-uK[4]:uK[i];}
#endif
void main(){vec3 p=aP,n=aN;float w=aX.x;
#ifdef GLIED
float s=clamp(aP.x,0.,1.)*4.9999;int i=int(s);float t=s-float(i);vec3 a=kp(i-1),b=kp(i),c=kp(i+1),d=kp(i+2);
vec3 e=.5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t),T=normalize(.5*((c-a)+2.*(2.*a-5.*b+4.*c-d)*t+3.*(3.*b-a-3.*c+d)*t*t)+1e-5),N=normalize(cross(T,uQ)),B=cross(T,N);
e+=T*(aP.x-clamp(aP.x,0.,1.))*length(c-b)*5.;p=e+N*aP.y+B*aP.z;n=T*aN.x+N*aN.y+B*aN.z;
#endif
p+=uBi*w*w+uWe.xyz*sin(uT*uWe.w-w*uWd+aX.y)*w;vec4 q=uM*vec4(p,1.);vO=aP;vW=q.xyz;vN=mat3(uM)*(n/vec3(dot(uM[0].xyz,uM[0].xyz),dot(uM[1].xyz,uM[1].xyz),dot(uM[2].xyz,uM[2].xyz)));vC=aC;vX=aX;gl_Position=uP*uV*q;}`;
/* Gemeinsames Licht. netz: zwei wandernde Wellen, hell, wo ihre Summe null ist, wie Sonnenlicht am Meeresgrund */
const KOPF = `${HP}varying vec3 vO,vN,vW;varying vec4 vC,vX;uniform vec3 uE,uL,uLf,uO,uU,uR,uF0,uF1,uF2,uF3;uniform vec4 uNe,uDu;uniform vec2 uNf;uniform float uT,uKa,uGl,uGu,uAl,uPx;uniform vec4 uLp[3];uniform vec3 uLq[3];
float netz(vec2 p){p*=1.9;float a=sin(p.x*1.7+uT*.9+1.6*sin(p.y*1.1-uT*.6)),b=sin(p.y*2.1-uT*.7+1.4*sin(p.x*1.3+uT*.5));return pow(1.-abs(a+b)*.5,4.);}
vec3 licht(vec3 base,vec3 n,vec3 v,float ao,float gl,float dn){float d=dot(n,uL),l=smoothstep(-.4,1.,d);vec3 c=base*(mix(uU,uO,n.y*.5+.5)*ao+uLf*l*mix(ao,1.,.45));
c+=base*uDu.rgb*uDu.a*((1.-smoothstep(.0,.62,abs(d-.05)))*.55*ao+dn*pow(clamp(dot(-v,normalize(uL+n*.35))*.5+.5,0.,1.),2.)*1.6);
c+=base*uLf*netz(vW.xz*1.5+vW.y*vec2(.9,.4))*uKa*max(n.y*.75+.25,0.)*l;
for(int i=0;i<3;i++){vec3 e=uLp[i].xyz-vW;float r=length(e),k=uLp[i].w;if(k>0.){float f=max(1.-r/k,0.);c+=base*uLq[i]*f*f*(.35+.65*max(dot(n,e/r),0.))*mix(ao,1.,.3);}}
vec3 h=normalize(uL+v);float g=gl*uGl;c+=uLf*pow(max(dot(n,h),0.),mix(8.,110.,g))*g*g*.9;c+=uR*smoothstep(0.,.45,gl)*pow(1.-max(dot(n,v),0.),3.2)*(.3+.7*(n.y*.5+.5))*mix(.35,1.,ao);return c;}
vec3 fern(vec3 c){float d=length(uE-vW);return mix(c,uNe.rgb,smoothstep(uNf.x,uNf.y,d)*uNe.a);}
vec3 aus(vec3 c){c=c/(1.+max(max(c.r,c.g),c.b)*.12)*1.06;return pow(clamp(c,0.,1.),vec3(.4545));}`;
const HAUT = `${KOPF}
uniform vec4 uFl,uHa;uniform vec3 uFf;
float zuf(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float fleck(vec3 p,float gr){vec3 i=floor(p),f=fract(p);float d=9.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){vec3 g=vec3(float(a),float(b),float(c)),q=i+g;float r=zuf(q);if(r<.55)continue;vec3 o=g+vec3(zuf(q+3.1),zuf(q+7.7),zuf(q+1.9))*.8-f+.1;d=min(d,length(o)/(.45+r*.7));}return 1.-smoothstep(gr*.82,gr,d);}
#ifdef GESICHT
uniform vec4 uMa,uMb,uBa,uBb,uWa;uniform vec3 uWp,uLi;
float bogen(float x,float w,float k){float a=abs(x)*2.-1.;return k*mix(x*x-.45,(a*a-.55)*.75,w);}
float strich(float d,float r){return 1.-smoothstep(r-uPx,r+uPx,d);}
#endif
void main(){vec3 n=normalize(vN),v=normalize(uE-vW);if(!gl_FrontFacing)n=-n;vec3 b=uF0;
#ifdef GESICHT
if(uHa.a>0.)b=mix(b,uHa.rgb,smoothstep(-.012,.012,vO.x));
#else
if(uHa.a>0.)b=mix(b,uHa.rgb,smoothstep(-.012,.012,vO.x));
#endif
float gl=vX.z,gu=uGu;
if(uFl.z>0.){float f=fleck(vO*uFl.x,uFl.y)*uFl.z;
#ifdef GESICHT
f*=max(smoothstep(.34,.5,vO.y),smoothstep(.5,.2,vO.z));
#endif
b=mix(b,uFf,f);gu+=f*uFl.w;}
b=mix(b,uF1,vC.r);b=mix(b,uF2,vC.g);b=mix(b,uF3,vC.b);
#ifdef GESICHT
if(vO.z>.1){vec2 p=vO.xy;float s=sign(p.x);
b=mix(b,uWa.rgb,uWa.a*(1.-smoothstep(.0,1.,length((p-vec2(uWp.x*s,uWp.y))/vec2(uWp.z,uWp.z*.66)))));
vec2 q=p-uMa.yz;q.y-=q.x*uMb.y;float x=q.x/uMa.x,ax=abs(x),kl=min(ax,1.),yk=bogen(sign(x)*kl,uMb.w,uMa.w),bk=(bogen(kl+.02,uMb.w,uMa.w)-bogen(kl-.02,uMb.w,uMa.w))/(.04*uMa.x),st=sqrt(1.+bk*bk),dick=uMb.z;
float e=sqrt(max(1.-x*x,0.)),yo=yk+uMb.x*.2*e,yu=yk-uMb.x*e;
float rand=min(length(vec2((ax-kl)*uMa.x,q.y-yo))/ (ax>1.?1.:st),length(vec2((ax-kl)*uMa.x,q.y-yu))/(ax>1.?1.:st*(1.+uMb.x*1.6*ax)));
float drin=ax<1.?smoothstep(-uPx,uPx,q.y-yu)*smoothstep(-uPx,uPx,yo-q.y)*step(.01,uMb.x):0.;
vec3 maul=mix(vec3(.17,.012,.035),vec3(.34,.03,.07),smoothstep(yu,yo,q.y));float zu=1.-smoothstep(.9,1.,length(vec2(x*1.45,(q.y-yu)/max(uMb.x*.62*fract(uBb.w),.001))));maul=mix(maul,vec3(.83,.24,.3),zu*step(.02,fract(uBb.w)));
b=mix(b,maul,drin);gl=mix(gl,.2,drin);float li=strich(rand,dick);b=mix(b,uLi,li*.94);gl=mix(gl,.25,li);
float z=(abs(p.x)-uBb.x)/uBb.y,za=clamp(z,-1.,1.),yb=uBa.x+uBa.y*za+uBa.z*(1.-za*za)+uBa.w*s;float db=length(vec2((z-za)*uBb.y,p.y-yb)),dk=dick*(1.12-.4*abs(za));b=mix(b,uLi,strich(db,dk)*uBb.z);}
#endif
vec3 c=licht(b,n,v,vC.a,gl,vX.w)+b*gu;c=fern(c);gl_FragColor=vec4(aus(c)*uAl,uAl);}`;
const AUGE = `${KOPF}
uniform vec4 uBl,uLd,uAu;uniform vec3 uLi;
void main(){vec3 n=normalize(vN),v=normalize(uE-vW),d=normalize(vO);
float cx=cos(uBl.x),sx=sin(uBl.x),cy=cos(uBl.y),sy=sin(uBl.y);vec3 F=vec3(sx*cy,sy,cx*cy),R=vec3(cx,0.,-sx),U=cross(F,R);
float fx=dot(d,R),fy=dot(d,U),fz=dot(d,F),a=acos(clamp(fz,-1.,1.));vec2 q=vec2(fx,fy)/max(length(vec2(fx,fy)),1e-4)*a;float aa=uPx/ uAu.w*1.4;
vec3 weiss=mix(vec3(.93,.95,.96),uF3,uAu.x);float ir=mix(1.24,.92,uAu.x);vec3 iris=mix(uF1,uF2,smoothstep(.5,-.75,q.y));iris*=.75+.25*smoothstep(ir,.5,a);
float pu=length(q/vec2(uBl.z,uBl.w));vec3 b=mix(iris,vec3(.006,.004,.01),1.-smoothstep(1.-.12-aa,1.+.02+aa,pu));b=mix(b,uF1*.3,smoothstep(ir-.13,ir-.03,a));b=mix(b,weiss,smoothstep(ir-aa*2.,ir+aa*2.,a));
float ex=d.x,ey=d.y,to=uLd.x+uLd.z*ex*uAu.y+uLd.w*(ex*ex-.35),bo=uLd.y+uLd.w*(ex*ex-.35)*step(uLd.x,uLd.y+.35);float lid=max(smoothstep(-aa,aa,ey-to),smoothstep(-aa,aa,bo-ey))*step(-.35,d.z);
float kante=min(abs(ey-to),abs(ey-bo)),zu=step(to,bo+.02);kante=zu>.5?abs(ey-(to+bo)*.5):kante;
vec3 c=b*(mix(uU,uO,.5)*.7+uLf*(.35+.5*max(dot(n,uL),0.)))+b*uGu*.5;float g1=1.-smoothstep(.25-aa,.25+aa,length(d.xy-vec2(-.3,.36))),g2=1.-smoothstep(.11-aa,.11+aa,length(d.xy-vec2(.32,-.34)));c=mix(c,vec3(1.),g1*.97);c+=vec3(.5)*g2;c+=uR*pow(1.-max(dot(n,v),0.),3.)*.12;
vec3 hl=licht(uF0*.97,n,v,.97,.3,0.)+uF0*uGu;hl=mix(hl,uLi,(1.-smoothstep(uAu.z,uAu.z+aa*1.6,kante))*.95);c=mix(c,hl,max(lid,(1.-smoothstep(uAu.z,uAu.z+aa*1.6,kante))*step(-.2,d.z)));
gl_FragColor=vec4(aus(fern(c))*uAl,uAl);}`;
const GLAS = `${KOPF}
void main(){vec3 n=normalize(vN),v=normalize(uE-vW);if(!gl_FrontFacing)n=-n;float f=pow(1.-max(dot(n,v),0.),2.2),s=smoothstep(.962,.992,dot(n,normalize(vec3(-.62,.66,.42))))*min(1.,uAl*1.3),s2=smoothstep(.985,.995,dot(n,normalize(vec3(.58,-.55,.6))))*min(1.,uAl*1.6);
vec3 c=mix(uF0,uF1,f)*(uO*.6+uLf*.6)+vec3(1.)*(s*.9+s2*.5);float a=clamp(uAl*(.16+.84*f)+s*.85+s2*.4,0.,1.);gl_FragColor=vec4(aus(fern(c))*a,a);}`;
const SCHEIN = `${KOPF}
void main(){vec3 n=normalize(vN),v=normalize(uE-vW);float f=pow(max(abs(dot(n,v)),0.),1.6);float a=uAl*(1.-vX.w)*(uAl<1.?f:1.);vec3 c=mix(uF1,uF0,f)*(1.+uGu);gl_FragColor=vec4(aus(fern(c))*a,a);}`;
const SCHATTEN = `${KOPF}
void main(){float a=(1.-smoothstep(.0,1.,length(vO.xz)))*uAl;gl_FragColor=vec4(uF0*a,a);}`;

interface Prog { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
interface Puffer { v: WebGLBuffer; i: WebGLBuffer; n: number }
interface Kontext { gl: WebGLRenderingContext; cv: HTMLCanvasElement; prog: Map<string, Prog>; puf: WeakMap<Netz, Puffer>; b: number; h: number }
let K: Kontext | null = null, geht = true, weich = false, stufe = 0;
const NAMEN = ['uM', 'uV', 'uP', 'uBi', 'uWe', 'uWd', 'uT', 'uK', 'uQ', 'uE', 'uL', 'uLf', 'uO', 'uU', 'uR', 'uF0', 'uF1', 'uF2', 'uF3', 'uNe', 'uDu', 'uNf', 'uKa', 'uGl', 'uGu', 'uAl', 'uPx', 'uLp', 'uLq', 'uFl', 'uHa', 'uFf', 'uMa', 'uMb', 'uBa', 'uBb', 'uWa', 'uWp', 'uLi', 'uBl', 'uLd', 'uAu'];
function kontext(): Kontext | null {
  if (K && !K.gl.isContextLost()) return K; if (!geht) return null;
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) { if (!K) geht = false; return null; } // im Hintergrund nimmt iOS das 3D manchmal weg und gibt es später wieder her
  // Rechnet der Hauptprozessor statt einer Grafikeinheit, läuft alles mit wenigen Bildern in kleiner Auflösung
  if (!K) { const d = gl.getExtension('WEBGL_debug_renderer_info'); weich = !!d && /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL))); if (weich) stufe = 1; }
  cv.addEventListener('webglcontextlost', e => e.preventDefault()); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  return (K = { gl, cv, prog: new Map(), puf: new WeakMap(), b: 0, h: 0 });
}
function programm(k: Kontext, art: Art, glied: boolean): Prog | null {
  const key = art + (glied ? '+' : ''), old = k.prog.get(key); if (old) return old; const { gl } = k;
  const sh = (ty: number, src: string) => { const x = gl.createShader(ty)!; gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`Bühne ${key}: ${gl.getShaderInfoLog(x)}`); return x; };
  const fs = { haut: HAUT, gesicht: `#define GESICHT\n${HAUT}`, glied: HAUT, auge: AUGE, glas: GLAS, schein: SCHEIN, schatten: SCHATTEN }[art], p = gl.createProgram()!;
  gl.attachShader(p, sh(gl.VERTEX_SHADER, glied ? `#define GLIED\n${VS}` : VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); ['aP', 'aN', 'aC', 'aX'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) throw new Error(`Bühne ${key}: ${gl.getProgramInfoLog(p)}`); return null; }
  const pr = { p, u: Object.fromEntries(NAMEN.map(n => [n, gl.getUniformLocation(p, n)])) }; k.prog.set(key, pr); return pr;
}
function puffer(k: Kontext, n: Netz): Puffer {
  const old = k.puf.get(n); if (old) return old; const { gl } = k, v = gl.createBuffer()!, i = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, n.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, n.i, gl.STATIC_DRAW); const p = { v, i, n: n.i.length }; k.puf.set(n, p); return p;
}
/** Übersetzt die Lichtprogramme im Voraus, je Aufruf eines. So stockt das erste Bild nicht. */
export const aufwaermen = (): (() => unknown)[] => ([['gesicht', false], ['auge', false], ['haut', false], ['haut', true], ['schatten', false], ['schein', false], ['glas', false]] as [Art, boolean][]).map(([a, g]) => () => { const k = kontext(); if (k) programm(k, a === 'haut' && g ? 'glied' : a, g); });
const NULL3: V3 = [0, 0, 0], ZERO12 = new Float32Array(12), ZERO9 = new Float32Array(9);
/** Blickmatrix der Kamera und ihr Ort */
export function kamera(k: Kamera): { v: M4; ort: V3 } {
  const v = mal(lage([0, 0, -k.dist], [0, 0, k.roll ?? 0]), mal(lage(NULL3, [k.pitch, 0, 0]), mal(lage(NULL3, [0, -k.yaw, 0]), lage([-k.ziel[0], -k.ziel[1], -k.ziel[2]]))));
  const o = [-v[12], -v[13], -v[14]]; return { v, ort: [v[0] * o[0] + v[1] * o[1] + v[2] * o[2], v[4] * o[0] + v[5] * o[1] + v[6] * o[2], v[8] * o[0] + v[9] * o[1] + v[10] * o[2]] };
}
/** Wohin ein Punkt der Welt im Bild fällt, 0 bis 1 von links oben */
export function imBild(k: Kamera, asp: number, p: V3): [number, number] { const q = punkt(kamera(k).v, p), w = -q[2] || 1, f = k.dist / k.halb; return [.5 + q[0] * f / asp / w / 2, .5 - q[1] * f / w / 2]; }
/** Öffnet die Bühne in der gewünschten Größe und leert sie */
export function oeffnen(w: number, h: number): { gl: WebGLRenderingContext; cv: HTMLCanvasElement } | null {
  const k = kontext(); if (!k || w < 2 || h < 2) return null; const { gl, cv } = k;
  if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
  gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); return k;
}
/** Abbildung der Kamera auf die Fläche */
export function linse(k: Kamera, w: number, h: number): M4 { const f = k.dist / k.halb, n = k.nah ?? Math.max(.1, k.dist * .12), fe = k.dist * 3 + 12; return new Float32Array([f * h / w, 0, 0, 0, 0, f, 0, 0, 0, 0, -(fe + n) / (fe - n), -1, 0, 0, -2 * fe * n / (fe - n), 0]); }
/** Rechnet ein Bild und kopiert es auf die Zeichenfläche. Liefert false, wenn das Gerät kein 3D kann */
export function male(ziel: CanvasRenderingContext2D, bild: Bild, w: number, h: number): boolean {
  const k = oeffnen(w, h); if (!k) return false; szene(bild, w, h); return kopiere(ziel, w, h);
}
/** Kopiert das fertige Bild an seinen Platz */
export function kopiere(ziel: CanvasRenderingContext2D, w: number, h: number): boolean { if (!K || K.gl.isContextLost()) return false; /* das letzte gute Bild bleibt stehen */ ziel.clearRect(0, 0, w, h); ziel.drawImage(K.cv, 0, K.cv.height - h, w, h, 0, 0, w, h); return true; }
/** Zeichnet alle Körper in die offene Bühne */
export function szene(bild: Bild, w: number, h: number) {
  const k = K!, { gl } = k, { l } = bild, c = kamera(bild.k), P = linse(bild.k, w, h);
  const lp = new Float32Array(ZERO12), lq = new Float32Array(ZERO9); (l.lampen ?? []).slice(0, 3).forEach((x, i) => { lp.set([...x.p, x.r], i * 4); lq.set(x.f, i * 3); });
  const D = Math.hypot(...l.dir), px = 2 * bild.k.halb / h, klar = (a: Art) => a === 'glas' || a === 'schein' || a === 'schatten'; let an: Prog | null = null;
  const zeig = (s: Stueck) => {
    const pr = programm(k, s.art, !!s.kurve); if (!pr) return; const u = pr.u, neu = an !== pr; if (neu) { gl.useProgram(pr.p); an = pr; }
    if (neu) { gl.uniformMatrix4fv(u.uV, false, c.v); gl.uniformMatrix4fv(u.uP, false, P); gl.uniform1f(u.uT, bild.t); gl.uniform3f(u.uE, ...c.ort); gl.uniform3f(u.uL, l.dir[0] / D, l.dir[1] / D, l.dir[2] / D); gl.uniform3f(u.uLf, ...l.f); gl.uniform3f(u.uO, ...l.oben); gl.uniform3f(u.uU, ...l.unten); gl.uniform3f(u.uR, ...l.rand); gl.uniform1f(u.uKa, l.netz); gl.uniform4f(u.uNe, ...(l.nebel ?? NULL3), l.nebel ? l.dichte ?? 1 : 0); gl.uniform2f(u.uNf, l.nah ?? 0, l.fern ?? 1); gl.uniform4fv(u.uLp, lp); gl.uniform3fv(u.uLq, lq); }
    const [f0, f1 = f0, f2 = f1, f3 = f2] = s.f; gl.uniformMatrix4fv(u.uM, false, s.m); gl.uniform3f(u.uF0, ...f0); gl.uniform3f(u.uF1, ...f1); gl.uniform3f(u.uF2, ...f2); gl.uniform3f(u.uF3, ...f3);
    gl.uniform3f(u.uBi, ...(s.bieg ?? NULL3)); const we = s.welle ?? [0, 0, 0, 0, 0]; gl.uniform4f(u.uWe, we[0], we[1], we[2], we[3]); gl.uniform1f(u.uWd, we[4]); gl.uniform4f(u.uDu, ...(s.durch ?? [0, 0, 0, 0] as const)); gl.uniform1f(u.uGl, s.glanz ?? 1); gl.uniform1f(u.uGu, s.gluehen ?? 0); gl.uniform1f(u.uAl, s.alpha ?? 1); gl.uniform1f(u.uPx, px);
    if (s.kurve) { gl.uniform3fv(u.uK, s.kurve.flat()); gl.uniform3f(u.uQ, ...(s.quer ?? [0, 0, 1])); }
    if (s.art === 'haut' || s.art === 'gesicht' || s.art === 'glied') { gl.uniform4f(u.uFl, ...(s.fleck ?? [0, 0, 0, 0])); gl.uniform3f(u.uFf, ...(s.fleckF ?? NULL3)); gl.uniform4f(u.uHa, ...(s.halb ?? NULL3), s.halb ? 1 : 0); }
    if (s.art === 'gesicht') { const m = s.mund!, b = s.braue!; gl.uniform4f(u.uMa, m.b, m.x, m.y, m.k); gl.uniform4f(u.uMb, m.o, m.s, m.d, m.w); gl.uniform4f(u.uBa, b.y, b.n, b.k, b.u); gl.uniform4f(u.uBb, b.x, b.b, b.a, Math.min(.99, m.z)); gl.uniform4f(u.uWa, ...(s.wange ?? [0, 0, 0, 0])); gl.uniform3f(u.uWp, ...(s.wangeP ?? [0, 0, 1])); gl.uniform3f(u.uLi, ...(s.linie ?? NULL3)); }
    if (s.art === 'auge') { const b = s.blick!; gl.uniform4f(u.uBl, b.x, b.y, b.p, b.q); gl.uniform4f(u.uLd, b.t, b.u, b.n, b.k); gl.uniform4f(u.uAu, s.raub ?? 0, s.seite ?? 1, .085, Math.hypot(s.m[0], s.m[1], s.m[2])); gl.uniform3f(u.uLi, ...(s.linie ?? NULL3)); }
    const m = s.m, det = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]); gl.frontFace(det < 0 ? gl.CW : gl.CCW); if (s.art === 'glas') gl.enable(gl.CULL_FACE); else gl.disable(gl.CULL_FACE);
    const b = puffer(k, s.netz); gl.bindBuffer(gl.ARRAY_BUFFER, b.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 56, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 56, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 56, 24); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 56, 40); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.drawElements(gl.TRIANGLES, s.teil === undefined ? b.n : Math.floor(b.n * Math.max(0, Math.min(1, s.teil)) / 3) * 3, gl.UNSIGNED_SHORT, 0);
  };
  gl.disable(gl.BLEND); for (const s of bild.s) if (!s.weg && !klar(s.art) && (s.alpha ?? 1) >= 1) zeig(s);
  gl.enable(gl.BLEND); gl.depthMask(false); for (const s of bild.s) if (!s.weg && (klar(s.art) || (s.alpha ?? 1) < 1)) { if (!klar(s.art)) { gl.depthMask(true); zeig(s); gl.depthMask(false); } else zeig(s); }
  gl.depthMask(true);
}

/* ── Der Takt: eine Schleife für alle sichtbaren Bühnen ── */
export interface Auftritt { /** sofort neu zeichnen, auch wenn nichts läuft */ jetzt(): void; /** für eine Weile volle Bildrate */ wach(ms?: number): void; ende(): void }
interface Platz { cv: HTMLCanvasElement; g: CanvasRenderingContext2D; bild: (t: number, dt: number) => Bild | null; danach?: (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void; still: () => boolean; maler: typeof male; da: boolean; letzte: number; wach: number; b: number; h: number; ganz: number }
const plaetze = new Set<Platz>(); let schleife = 0, vorher = 0, lahm = 0;
/** Wie gut das Gerät mitkommt: 0 volle Schärfe, 3 nur noch Standbilder */
export const geraet = () => stufe;
const SCHARF = [1, .75, .55, .75], mass = (p: Platz) => { const r = p.cv.getBoundingClientRect(), q = Math.min(p.ganz, devicePixelRatio || 1) * SCHARF[stufe], w = Math.round((p.cv.clientWidth || r.width) * q), h = Math.round((p.cv.clientHeight || r.height) * q); if (w !== p.b || h !== p.h) { p.b = w; p.h = h; p.cv.width = w; p.cv.height = h; } };
const zeichne = (p: Platz, now: number) => { const dt = p.letzte ? Math.min(.05, (now - p.letzte) / 1000) : 0; p.letzte = now; if (p.b < 2) return; const b = p.bild(now / 1000, dt); if (!b) return; if (p.maler(p.g, b, p.b, p.h)) p.danach?.(p.g, p.b, p.h, now / 1000); };
const laeuft = (p: Platz) => p.da && !p.still() && stufe < 3;
const tick = (now: number) => {
  schleife = 0; const d = now - vorher; vorher = now; let n = 0;
  // Unter einem Blatt steht die Bühne, außer sie liegt selbst darin
  const blatt = document.body.classList.contains('locked');
  for (const p of plaetze) { if (!laeuft(p) || (blatt && !p.cv.closest('.sheet,.party'))) continue; n++; if (now - p.letzte >= (weich ? 110 : now < p.wach ? 14 : 30)) zeichne(p, now); }
  if (n && !weich) { if (d > 85 && d < 600) { if (++lahm > 26) { lahm = 0; stufe = Math.min(3, stufe + 1); for (const p of plaetze) { mass(p); zeichne(p, now); } } } else if (lahm) lahm = Math.max(0, lahm - .5); }
  if (plaetze.size && [...plaetze].some(laeuft)) los();
};
const los = () => { if (!schleife) { schleife = requestAnimationFrame(tick); } };
export function auftritt(cv: HTMLCanvasElement, bild: Platz['bild'], o: { still?: () => boolean; danach?: Platz['danach']; /** höchste Punktdichte */ scharf?: number; /** eigener Weg vom Bild zur Fläche, zum Beispiel mit Kamera-Effekten */ maler?: typeof male } = {}): Auftritt | null {
  const g = cv.getContext('2d'); if (!g || !kontext()) return null;
  const p: Platz = { cv, g, bild, danach: o.danach, still: o.still ?? (() => false), maler: o.maler ?? male, da: false, letzte: 0, wach: 0, b: 0, h: 0, ganz: o.scharf ?? 2 };
  const jetzt = () => { mass(p); zeichne(p, performance.now()); }, ro = new ResizeObserver(() => { const [b, h] = [p.b, p.h]; mass(p); if (p.b !== b || p.h !== h) jetzt(); }), io = new IntersectionObserver(([e]) => { p.da = e.isIntersecting; if (p.da) { vorher = performance.now(); los(); } }, { rootMargin: '40px' }); plaetze.add(p); ro.observe(cv); io.observe(cv); jetzt();
  return { jetzt, wach(ms = 1200) { p.wach = performance.now() + ms; vorher = performance.now(); los(); }, ende() { plaetze.delete(p); ro.disconnect(); io.disconnect(); } };
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) { vorher = performance.now(); los(); } });
/** Einzelbild als Adresse, zum Beispiel für Regale und Plakate */
export function foto(bild: Bild, w: number, h: number): HTMLCanvasElement | null { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); return g && male(g, bild, w, h) ? cv : null; }
