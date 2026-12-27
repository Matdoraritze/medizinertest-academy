import type { V3 } from './mesh';
import { kamera, kopiere, linse, oeffnen, szene, type Bild, type Kamera } from './wesen';

/*
 * Kino: Was über eine Szene hinausgeht. Erst die Kulisse, dann die Körper, dann die Teilchen, zuletzt die Linse:
 * Druckwellen verbiegen das Bild, Risse laufen durchs Glas, Farben reißen auf. Alles entsteht aus Formeln, es gibt keine Bilddateien.
 */
export interface Grund { /** Farben der Welt, hell nach dunkel */ f: [V3, V3, V3, V3]; /** 0 Nacht, 1 Tag */ hell: number; /** 0 stockdunkel, 1 volles Licht */ licht: number; /** Rotfärbung im Zorn */ wut: number; /** glühende Spalten im Boden, 0 bis 1 */ riss: number; glut: V3; /** Staubring am Boden: x, z, Radius, Stärke */ ring: [number, number, number, number]; /** Lichtsäule über der Mitte */ strahl: number; /** Form der Ferne */ art: number }
export interface Linse { /** Druckwellen: Mitte x, y, Radius, Stärke */ wellen: [number, number, number, number][]; /** Sog zur Mitte */ sog: number; mitte: [number, number]; /** Farbsaum */ bunt: number; blitz: [number, number, number, number]; /** Ränder dunkel */ rand: number; satt: number; /** Risse im Glas: Mitte und Stärke, zwei Stellen */ glas: [number, number, number]; glas2: [number, number, number]; /** Strudel und Wölbung */ dreh: number; beule: number; /** Tinte auf dem Glas */ tinte: number; /** hypnotische Ringe */ ringe: number; /** schwappen */ schwapp: number; /** alles schwarz */ dunkel: number }
export const LINSE = (): Linse => ({ wellen: [], sog: 0, mitte: [.5, .5], bunt: 0, blitz: [1, 1, 1, 0], rand: .5, satt: 1, glas: [.5, .5, 0], glas2: [.5, .5, 0], dreh: 0, beule: 0, tinte: 0, ringe: 0, schwapp: 0, dunkel: 0 });
export interface Szene extends Bild { grund: Grund; teile?: Teile; linse: Linse; /** ohne Linse, für langsame Geräte */ schlicht?: boolean }

/** 0 Blase, 1 Lichtstreif, 2 Splitter, 3 Sandwolke, 4 Perle, 5 Stern, 6 Fisch, 7 Ring, 8 Tinte, 9 Funke */
export type Teil = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
const JE = 15;
/** Sammelt Teilchen für ein Bild. Jedes ist eine kleine Fläche, die immer zur Kamera zeigt. */
export class Teile {
  d: number[] = []; n = 0;
  /** Ort, Größe, Farbe (hell gerechnet), Deckkraft; v streckt das Teilchen entlang seiner Bewegung */
  neu(art: Teil, p: V3, g: number, f: V3, a = 1, o: { r?: number; lang?: number; v?: V3 } = {}) { if (a <= .004 || g <= 0 || this.n > 1400) return; this.n++; this.d.push(art, p[0], p[1], p[2], g, o.r ?? 0, o.lang ?? 1, f[0], f[1], f[2], a, ...(o.v ? [1, o.v[0], o.v[1], o.v[2]] : [0, 0, 0, 0])); }
}

const HP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
const RAUSCH = `float zu(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zu(i),zu(i+vec2(1,0)),f.x),mix(zu(i+vec2(0,1)),zu(i+vec2(1,1)),f.x),f.y);}
float rn2(vec2 p){return rn(p)*.6+rn(p*2.1+7.3)*.28+rn(p*4.3+1.7)*.12;}
vec3 zelle(vec2 p){vec2 i=floor(p),f=fract(p),b=vec2(9.),mr=b;float m=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=g+vec2(zu(i+g),zu(i+g+19.7))*.86+.07-f;float d=dot(r,r);if(d<m){m=d;mr=r;b=i+g;}}
float e=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(float(x),float(y)),r=g+vec2(zu(i+g),zu(i+g+19.7))*.86+.07-f;if(dot(mr-r,mr-r)>.0001)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec3(e,zu(b),zu(b+3.3));}`;
const VOLL = 'attribute vec2 aP;varying vec2 vU;void main(){vU=aP;gl_Position=vec4(aP,.9999,1.);}';
const GRUND = `${HP}varying vec2 vU;uniform vec3 uE,uR,uU,uF,uW1,uW2,uW3,uW4,uGf;uniform vec2 uA;uniform float uT,uH,uWu,uRi,uSt,uAr,uLi;uniform vec4 uRg;
${RAUSCH}
float netz(vec2 p){float a=sin(p.x*1.7+uT*.9+1.6*sin(p.y*1.1-uT*.6)),b=sin(p.y*2.1-uT*.7+1.4*sin(p.x*1.3+uT*.5));return pow(1.-abs(a+b)*.5,5.);}
float kontur(float a,float k){if(uAr<.5)return rn2(vec2(a*2.2+k*5.,k))*.42;if(uAr<1.5){float s=fract(a*1.6+k*.37),w=step(.24,s)*step(s,.52);return max(rn2(vec2(a*3.,k))*.14,w*(.18+.42*zu(vec2(floor(a*1.6+k*.37),k))));}if(uAr<2.5){float z=abs(fract(a*1.9+k*.31)-.5)*2.;return (1.-z)*(.2+.36*zu(vec2(floor(a*1.9+k*.31),k+2.)))+.03;}return pow(rn(vec2(a*5.+k*9.,k)),2.)*.6+rn(vec2(a*22.,k))*.05;}
void main(){vec3 d=normalize(uF+uR*vU.x*uA.x+uU*vU.y*uA.y);float y=d.y,az=atan(d.x,-d.z);
vec3 tief=mix(uW4,vec3(.32,.02,.03),uWu*.62),mitte=mix(uW3,vec3(.5,.05,.05),uWu*.6),hoch=mix(uW2,vec3(.75,.16,.1),uWu*.55);
vec3 c=mix(tief*.5,mitte*.55,smoothstep(-.35,.16,y));c=mix(c,hoch*(.42+.5*uH),smoothstep(.08,.95,y));c=mix(c,uW1,smoothstep(.55,1.15,y)*(.25+.7*uH));
float s=pow(rn(vec2(az*7.+uT*.05,uT*.06)),2.6)+.5*pow(rn(vec2(az*17.-uT*.07,3.)),3.);c+=hoch*s*smoothstep(-.12,.8,y)*(.55+uH);
for(int i=0;i<3;i++){float k=float(i),h=kontur(az+k*2.1,k+1.)*(1.15-k*.26)-.03-k*.012;float m=smoothstep(h+.012,h-.012,y);c=mix(c,mix(mitte*.42,tief*.22,k*.5)*(.8+.9*uH),m*(.62+.14*k));}
vec2 ax=d.xz/max(length(d.xz),.001);float t0=max(-dot(uE.xz,ax)/max(length(d.xz),.001),0.);vec3 q=uE+d*t0;float ke=smoothstep(1.,.0,length(q.xz)/(1.05+max(5.-q.y,0.)*.24))*smoothstep(-1.7,4.,q.y);
float bo=-1.42;if(y<-.002){float t=(bo-uE.y)/y;vec3 P=uE+d*t;float r=length(P.xz),nb=exp(-t*.105);vec2 w=P.xz;float ru=sin(w.y*5.+2.4*rn(w*.8)+w.x*.7)*.5+.5;
vec3 sa=mix(mix(uW3,uW2,.35),tief,.45)*(.34+.3*ru+.34*rn2(w*1.7))*(.75+uH);sa=mix(sa,vec3(.4,.07,.05),uWu*.35);sa+=hoch*netz(w*1.3)*(.34+.6*uH);sa+=(hoch+.25)*smoothstep(3.4,.2,r)*(.16+uSt*.5);
float ab=abs(r*0.+length(w-uRg.xy)-uRg.z);sa+=(uW1*.6+.35)*smoothstep(.7,0.,ab)*uRg.w*(.5+.7*rn(w*5.+uT));
if(uRi>.001){vec3 z=zelle(w*.95+.4*vec2(rn(w*2.),rn(w*2.+5.)));float mk=smoothstep(uRi*8.,uRi*8.-1.6,r),br=.035+.07*smoothstep(4.,0.,r);sa=mix(sa,uGf*(2.1+.5*sin(uT*3.+z.y*6.)),smoothstep(br,br*.3,z.x)*mk);sa+=uGf*smoothstep(.34,0.,z.x)*mk*.75;}
c=mix(c,sa,nb*smoothstep(-.002,-.03,y));}
c+=mix(uW1,vec3(1.),.4)*ke*uSt;c*=uLi;c*=mix(vec3(1.),c/(dot(c,vec3(.3,.59,.11))+.02),.22);if(uRi>.001)c+=uGf*uRi*.16*smoothstep(.3,-.5,y);
gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}`;
const TVS = `attribute vec4 aP;attribute vec4 aE;attribute vec4 aC;uniform mat4 uV,uP;varying vec2 vE;varying vec4 vC;varying float vA;
void main(){float c=cos(aE.z),s=sin(aE.z);vec2 e=aE.xy*vec2(aE.w,1.)*aP.w;vec4 q=uV*vec4(aP.xyz,1.);q.xy+=vec2(e.x*c-e.y*s,e.x*s+e.y*c);gl_Position=uP*q;vE=aE.xy;float k=floor(aC.a);vA=k;vC=vec4(aC.rgb,(aC.a-k)*2.);}`;
const TFS = `${HP}varying vec2 vE;varying vec4 vC;varying float vA;${RAUSCH}
void main(){float r=length(vE),a=0.,ad=0.;vec3 c=vC.rgb;
if(vA<.5){float ri=smoothstep(1.,.88,r)*smoothstep(.62,.95,r),g=smoothstep(.3,.1,length(vE-vec2(-.36,.38)));a=ri*.72+g*.9+.09*step(r,1.);c=mix(c,vec3(1.),g*.9+ri*.25);}
else if(vA<1.5){float u=vE.x*.5+.5;ad=pow(max(1.-abs(vE.y),0.),2.4)*u*u*smoothstep(1.,.86,vE.x);}
else if(vA<2.5){vec2 p=vE;float m=max(max(p.y-.72,-p.y*.5+p.x*.92-.52),-p.y*.6-p.x*.84-.5);a=smoothstep(.03,-.03,m);c*=.55+.6*smoothstep(-.8,.9,p.y-p.x*.5);c+=.5*smoothstep(-.12,-.02,m)*a;}
else if(vA<3.5){float n=rn2(vE*2.2+vC.rg*9.);a=smoothstep(1.,.1,r+n*.55-.2)*.8;c*=.75+.4*n;}
else if(vA<4.5){float z=sqrt(max(1.-r*r,0.));vec3 n=vec3(vE,z);a=smoothstep(1.,.94,r);c=c*(.45+.65*max(dot(n,normalize(vec3(-.5,.7,.6))),0.))+pow(1.-z,2.)*.25+smoothstep(.26,.1,length(vE-vec2(-.34,.4)));}
else if(vA<5.5){float x=abs(vE.x),y=abs(vE.y);ad=clamp(.018/(x*y+.012)-.16*r*4.,0.,1.)*smoothstep(1.,.2,r)+smoothstep(.34,0.,r);}
else if(vA<6.5){float b=abs(vE.y)-.62*(1.-pow(abs(vE.x-.18)/.82,1.8)),t=max(vE.x+.5,abs(vE.y)-(-.42-vE.x)*.95);a=smoothstep(.06,-.03,min(b+step(vE.x,-.62)*9.,max(t,-vE.x-1.)));c=mix(c*1.35,c*.55,smoothstep(.3,-.4,vE.y));c=mix(c,vec3(.02),smoothstep(.12,.07,length(vE-vec2(.62,.1))));}
else if(vA<7.5){ad=smoothstep(.0,.12,1.-r)*smoothstep(.62,.96,r);ad*=ad;}
else if(vA<8.5){float n=rn2(vE*1.8+vC.a*3.+floor(vC.r*40.));a=smoothstep(.95,.35,r+n*.7-.3);c*=.7+.6*n;}
else{ad=smoothstep(1.,.0,r);ad*=ad;}
a*=vC.a;ad*=vC.a;gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545))*(a+ad),a);}`;
const LFS = `${HP}varying vec2 vU;uniform sampler2D uB;uniform vec2 uG,uS;uniform float uT,uAs,uSo,uBu,uRa,uSa,uDr,uBe,uTi,uHy,uSw,uDk;uniform vec2 uMi;uniform vec4 uWl[3],uBl;uniform vec3 uG1,uG2;
${RAUSCH}
vec3 hol(vec2 u){return texture2D(uB,clamp(u,.002,.998)*uS).rgb;}
vec2 sprung(vec2 u,vec3 g,inout float ka,inout float hl){if(g.z<=.001)return vec2(0.);vec2 p=(u-g.xy)*vec2(uAs,1.);float r=length(p),w=atan(p.y,p.x);float rr=pow(r,.55);vec3 z=zelle(vec2(w*2.6+sin(rr*9.)*.12,rr*3.4-1.));float bis=smoothstep(g.z*1.25,g.z*1.25-.3,r);float d=min(z.x*(.25+r*.8),abs(sin(w*8.+zu(vec2(floor(w*2.5),1.))*3.))*r*.34+.004);float k=smoothstep(.0075,.0015,d)*bis*step(.02,g.z)*(.3+.7*smoothstep(.75,.05,r));ka+=k;hl+=((z.y-.5)*.16+smoothstep(.03,.0,d)*.06)*bis+smoothstep(.05,.0,r)*.45*min(g.z*2.,1.);return (vec2(z.y,z.z)-.5)*.05*bis*(.4+.6*smoothstep(.9,.0,r));}
void main(){vec2 u=vU*.5+.5,a=vec2(uAs,1.);
if(uSw>0.)u+=vec2(sin(u.y*9.+uT*3.1),cos(u.x*7.*uAs+uT*2.6))*.012*uSw;
if(uBe!=0.){vec2 p=(u-.5)*a;u+=(u-.5)*uBe*(dot(p,p)*1.6-.16);}
if(uDr!=0.){vec2 p=(u-uMi)*a;float r=length(p),w=uDr*exp(-r*2.6);p=mat2(cos(w),sin(w),-sin(w),cos(w))*p;u=uMi+p/a;}
float we=0.;for(int i=0;i<3;i++){vec4 w=uWl[i];if(w.w>.001){vec2 p=(u-w.xy)*a;float r=length(p),d=(r-w.z)/.085,f=exp(-d*d)*w.w*smoothstep(.05,.24,w.z);u-=p/max(r,.001)/a*f*.085*d;we+=f*smoothstep(.0,1.2,d)*.35;}}
float ka=0.,hl=0.;u+=sprung(u,uG1,ka,hl)+sprung(u,uG2,ka,hl);
vec3 c;vec2 zu2=u-uMi;if(uSo>.004){c=vec3(0.);float g=0.;for(int i=0;i<9;i++){float k=float(i)/8.,w=1.-k*.55;vec2 v=u-zu2*uSo*k;c+=w*vec3(hol(v+zu2*uBu*.5).r,hol(v).g,hol(v-zu2*uBu*.5).b);g+=w;}c/=g;}
else if(uBu>.0015)c=vec3(hol(u+zu2*uBu).r,hol(u).g,hol(u-zu2*uBu).b);else c=hol(u);
if(uHy>0.){vec2 p=(vU*.5+.5-uMi)*a;float r=length(p),b=fract(r*5.5-uT*1.5+atan(p.y,p.x)*.159);vec3 f=.55+.45*cos(6.283*(floor(r*5.5-uT*1.5+atan(p.y,p.x)*.159)*.21+vec3(0.,.33,.67)));c=mix(c,mix(c*.4,f,smoothstep(.0,.08,b)*smoothstep(.56,.48,b)),uHy*smoothstep(.02,.2,r));}
if(uTi>0.){vec2 p=(vU*.5+.5)*a;float la=max(0.,uTi-.55)*1.3,m=0.;for(int i=0;i<7;i++){float k=float(i);vec2 o=vec2(zu(vec2(k,2.))*uAs,.22+zu(vec2(k,5.))*.7);float g=(.075+.085*zu(vec2(k,8.)))*min(uTi*3.-k*.12,1.);vec2 e=p-o;e.y+=la*(.08+.2*zu(vec2(k,9.)));float s=abs(e.x+.012*sin(e.y*30.))/(g*.32+.001),tr=smoothstep(1.,.2,s)*smoothstep(-la*.5-g,-g*.4,e.y-.0)*step(e.y,0.);m=max(m,max(smoothstep(g*1.12,g*.86,length(e)+g*.34*(rn(e*26.+k)-.5)),tr*step(.001,g)));}m*=smoothstep(1.6,1.05,uTi);c=mix(c,vec3(.035,.012,.06)+.12*smoothstep(.55,.9,rn(p*13.))*vec3(.5,.35,.7),m*.97);}
c=mix(c,vec3(.93,.98,1.),min(ka,1.)*.82);c+=hl*.55;c+=we;
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSa);vec2 q=vU*vec2(.82,.78);c*=1.-uRa*smoothstep(.35,1.35,dot(q,q));c*=1.-uDk;c=mix(c,uBl.rgb,uBl.a);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
const SVS = `attribute vec4 aP;attribute vec4 aZ;uniform float uX,uAs;uniform vec2 uI;varying vec2 vT;varying float vK;varying vec3 vN;
void main(){vec2 a=vec2(uAs,1.),m=(aP.zw-uI)*a;float r=length(m),v=.75+aZ.x*.9+1.1/(r*2.2+.5),t=max(uX-r*.09,0.),e=t*t*(3.-1.2*min(t,1.));vec2 o=m+normalize(m+1e-4)*e*v*.62+vec2(0.,-1.05*t*t*(.5+aZ.y));vec2 p=(aP.xy-aP.zw)*a*(1.-min(uX*9.,1.)*.012);
vec3 x=normalize(vec3(aZ.xy-.5,aZ.z*.5-.25)+1e-3);float w=e*(5.+7.*aZ.z)*(aZ.y>.5?1.:-1.),c=cos(w),s=sin(w);vec3 q=vec3(p,0.);q=q*c+cross(x,q)*s+x*dot(x,q)*(1.-c);vec3 n=vec3(0.,0.,1.);vN=n*c+cross(x,n)*s+x*x.z*(1.-c);
float z=q.z+e*(aZ.x-.25)*1.5,k=1./max(1.6-z,.12)*1.6;vec2 g=(uI*a+o*1.+q.xy-vec2(.5)*a)*k/a*2.;gl_Position=vec4(g,clamp(.5-z*.2,-.99,.99),1.);vT=aP.xy;vK=aZ.w;}`;
const SFS = `${HP}varying vec2 vT;varying float vK;varying vec3 vN;uniform sampler2D uB;uniform float uX;
void main(){vec3 c=texture2D(uB,vT).rgb;float l=.62+.38*abs(vN.z);if(!gl_FrontFacing)c=mix(c,vec3(.75,.86,.9),.55);c=c*l+pow(abs(vN.z),30.)*.12*min(uX*4.,1.);c=mix(c,vec3(1.),smoothstep(.07,.0,vK)*min(uX*14.,1.)*.75);gl_FragColor=vec4(c,1.);}`;

type P = { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null };
interface Werk { grund: P; teil: P; linse: P; scherbe: P; voll: WebGLBuffer; tb: WebGLBuffer; ti: WebGLBuffer; sb: WebGLBuffer; sn: number; bild: WebGLTexture; bw: number; bh: number; fest: WebGLTexture; key: string }
const werke = new WeakMap<WebGLRenderingContext, Werk>();
function werk(gl: WebGLRenderingContext): Werk {
  const alt = werke.get(gl); if (alt) return alt;
  const bau = (v: string, f: string, attr: string[]): P => { const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`Kino: ${gl.getShaderInfoLog(x)}`); gl.attachShader(p, x); } attr.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); const m = new Map<string, WebGLUniformLocation | null>(); return { p, u: n => { if (!m.has(n)) m.set(n, gl.getUniformLocation(p, n)); return m.get(n)!; } }; };
  const tex = () => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const voll = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, voll); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const w: Werk = { grund: bau(VOLL, GRUND, ['aP']), teil: bau(TVS, TFS, ['aP', 'aE', 'aC']), linse: bau(VOLL, LFS, ['aP']), scherbe: bau(SVS, SFS, ['aP', 'aZ']), voll, tb: gl.createBuffer()!, ti: gl.createBuffer()!, sb: gl.createBuffer()!, sn: 0, bild: tex(), bw: 0, bh: 0, fest: tex(), key: '' }; werke.set(gl, w); return w;
}
const vollbild = (gl: WebGLRenderingContext, w: Werk) => { gl.bindBuffer(gl.ARRAY_BUFFER, w.voll); for (let i = 0; i < 4; i++) gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };

function maleGrund(gl: WebGLRenderingContext, w: Werk, s: Szene, b: number, h: number) {
  const { p, u } = w.grund, g = s.grund, c = kamera(s.k), v = c.v, f = s.k.dist / s.k.halb; gl.useProgram(p); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  gl.uniform3f(u('uE'), ...c.ort); gl.uniform3f(u('uR'), v[0], v[4], v[8]); gl.uniform3f(u('uU'), v[1], v[5], v[9]); gl.uniform3f(u('uF'), -v[2], -v[6], -v[10]); gl.uniform2f(u('uA'), b / h / f, 1 / f); g.f.forEach((x, i) => gl.uniform3f(u(`uW${i + 1}`), ...x)); gl.uniform3f(u('uGf'), ...g.glut);
  gl.uniform1f(u('uT'), s.t % 600); gl.uniform1f(u('uH'), g.hell); gl.uniform1f(u('uLi'), g.licht); gl.uniform1f(u('uWu'), g.wut); gl.uniform1f(u('uRi'), g.riss); gl.uniform1f(u('uSt'), g.strahl); gl.uniform1f(u('uAr'), g.art); gl.uniform4f(u('uRg'), ...g.ring); vollbild(gl, w); gl.enable(gl.DEPTH_TEST);
}
let feld = new Float32Array(0), zahl = 0;
function maleTeile(gl: WebGLRenderingContext, w: Werk, s: Szene, b: number, h: number) {
  const T = s.teile; if (!T?.n) return; const v = kamera(s.k).v, need = T.n * 4 * 12; if (feld.length < need) feld = new Float32Array(need * 1.5 | 0); let o = 0;
  for (let i = 0; i < T.n; i++) { const d = i * JE, D = T.d; let r = D[d + 5]; if (D[d + 11]) { const [x, y, z] = [D[d + 12], D[d + 13], D[d + 14]]; r += Math.atan2(v[1] * x + v[5] * y + v[9] * z, v[0] * x + v[4] * y + v[8] * z); }
    for (const [ex, ey] of ECK) { feld[o++] = D[d + 1]; feld[o++] = D[d + 2]; feld[o++] = D[d + 3]; feld[o++] = D[d + 4]; feld[o++] = ex; feld[o++] = ey; feld[o++] = r; feld[o++] = D[d + 6]; feld[o++] = D[d + 7]; feld[o++] = D[d + 8]; feld[o++] = D[d + 9]; feld[o++] = D[d] + Math.min(.4999, Math.max(0, D[d + 10]) * .5); } }
  const { p, u } = w.teil; gl.useProgram(p); gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.uniformMatrix4fv(u('uV'), false, v); gl.uniformMatrix4fv(u('uP'), false, linse(s.k, b, h));
  gl.bindBuffer(gl.ARRAY_BUFFER, w.tb); gl.bufferData(gl.ARRAY_BUFFER, feld.subarray(0, o), gl.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, w.ti); if (zahl < T.n || !gl.getBufferParameter(gl.ELEMENT_ARRAY_BUFFER, gl.BUFFER_SIZE)) { zahl = Math.max(1500, T.n); const ix = new Uint16Array(zahl * 6); for (let i = 0; i < zahl; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); }
  gl.drawElements(gl.TRIANGLES, T.n * 6, gl.UNSIGNED_SHORT, 0); gl.depthMask(true);
}
const ECK = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function maleLinse(gl: WebGLRenderingContext, w: Werk, s: Szene, b: number, h: number) {
  const L = s.linse; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, w.bild); if (w.bw !== b || w.bh !== h) { gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, b, h, 0); w.bw = b; w.bh = h; } else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, b, h);
  const { p, u } = w.linse; gl.useProgram(p); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.uniform1i(u('uB'), 0); gl.uniform2f(u('uS'), 1, 1); gl.uniform1f(u('uT'), s.t % 600); gl.uniform1f(u('uAs'), b / h); gl.uniform1f(u('uSo'), L.sog); gl.uniform1f(u('uBu'), L.bunt); gl.uniform1f(u('uRa'), L.rand); gl.uniform1f(u('uSa'), L.satt); gl.uniform1f(u('uDr'), L.dreh); gl.uniform1f(u('uBe'), L.beule); gl.uniform1f(u('uTi'), L.tinte); gl.uniform1f(u('uHy'), L.ringe); gl.uniform1f(u('uSw'), L.schwapp); gl.uniform1f(u('uDk'), L.dunkel); gl.uniform2f(u('uMi'), L.mitte[0], 1 - L.mitte[1]);
  const we = new Float32Array(12); L.wellen.slice(0, 3).forEach((x, i) => we.set([x[0], 1 - x[1], x[2], x[3]], i * 4)); gl.uniform4fv(u('uWl'), we); gl.uniform4f(u('uBl'), ...L.blitz); gl.uniform3f(u('uG1'), L.glas[0], 1 - L.glas[1], L.glas[2]); gl.uniform3f(u('uG2'), L.glas2[0], 1 - L.glas2[1], L.glas2[2]); vollbild(gl, w); gl.enable(gl.DEPTH_TEST);
}
const rechne = (gl: WebGLRenderingContext, s: Szene, b: number, h: number) => { const w = werk(gl); maleGrund(gl, w, s, b, h); szene(s, b, h); maleTeile(gl, w, s, b, h); if (!s.schlicht) maleLinse(gl, w, s, b, h); };

/* ── Zerspringen: Ein stehendes Bild wird in Scherben geschnitten, die auseinanderfliegen ── */
export type Scherbe = [number, number][];
/** Zerlegt das Rechteck 0 bis 1 in Scherben, dicht um den Einschlag, größer nach außen */
export function scherben(n: number, ix: number, iy: number, asp: number, saat = 7): Scherbe[] {
  let z = saat; const r = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }, k: [number, number][] = []; r(); for (let i = 0; i < n; i++) { const w = i * 2.39996 + r() * .5, d = (.03 + (i / n) ** .85 * 1.05) * (.86 + r() * .28); k.push([ix * asp + Math.cos(w) * d, iy + Math.sin(w) * d]); }
  const o: Scherbe[] = []; k.forEach((c, i) => { let p: Scherbe = [[0, 0], [asp, 0], [asp, 1], [0, 1]]; for (let j = 0; j < n && p.length; j++) { if (j === i) continue; const q = k[j], mx = (c[0] + q[0]) / 2, my = (c[1] + q[1]) / 2, nx = q[0] - c[0], ny = q[1] - c[1], s = (a: [number, number]) => (a[0] - mx) * nx + (a[1] - my) * ny, e: Scherbe = []; p.forEach((a, t) => { const b = p[(t + 1) % p.length], da = s(a), db = s(b); if (da <= 0) e.push(a); if (da * db < 0) { const u = da / (da - db); e.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } }); p = e; } if (p.length > 2) o.push(p.map(([x, y]) => [x / asp, y])); });
  return o;
}
export interface Bruch { /** Schlüssel des angehaltenen Bildes */ key: string; /** malt das angehaltene Bild, wenn es noch nicht da ist */ fest: () => HTMLCanvasElement | null; /** 0 heil, dann Zeit seit dem Bruch */ x: number; mitte: [number, number] }
function maleBruch(gl: WebGLRenderingContext, B: Bruch, b: number, h: number, cv: HTMLCanvasElement) {
  const w = werk(gl), key = `${B.key}|${b}|${h}`; if (w.key !== key) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, w.fest); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); w.key = key;
    const d: number[] = []; scherben(b < h ? 120 : 76, B.mitte[0], 1 - B.mitte[1], b / h).forEach((p, i) => { const m = p.reduce((s, a) => [s[0] + a[0] / p.length, s[1] + a[1] / p.length], [0, 0]), z = [.13, .57, .91].map(k => (Math.sin((i + 1) * 127.1 * k) * 43758.5) % 1).map(Math.abs); p.forEach((a, t) => { const e = p[(t + 1) % p.length]; for (const [q, k] of [[m, 1], [a, 0], [e, 0]] as const) d.push(q[0], q[1], m[0], m[1], z[0], z[1], z[2], k); }); });
    gl.bindBuffer(gl.ARRAY_BUFFER, w.sb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); w.sn = d.length / 8; }
  const { p, u } = w.scherbe; gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, w.fest); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.frontFace(gl.CCW); gl.uniform1i(u('uB'), 0); gl.uniform1f(u('uX'), B.x); gl.uniform1f(u('uAs'), b / h); gl.uniform2f(u('uI'), B.mitte[0], 1 - B.mitte[1]);
  gl.bindBuffer(gl.ARRAY_BUFFER, w.sb); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.drawArrays(gl.TRIANGLES, 0, w.sn);
}
const festBild = new Map<string, HTMLCanvasElement>();
/** Rechnet eine Filmszene. bruch legt das zerspringende Standbild darüber. */
export function kino(ziel: CanvasRenderingContext2D, s: Szene & { bruch?: Bruch }, b: number, h: number): boolean {
  const B = s.bruch; let cv: HTMLCanvasElement | undefined;
  if (B) { const key = `${B.key}|${b}|${h}`; cv = festBild.get(key); if (!cv) { cv = B.fest() ?? undefined; if (cv) { festBild.clear(); festBild.set(key, cv); } } if (cv && B.x <= 0) { ziel.drawImage(cv, 0, 0, b, h); return true; } }
  const k = oeffnen(b, h); if (!k) return false; rechne(k.gl, s, b, h); if (B && cv) maleBruch(k.gl, B, b, h, cv); return kopiere(ziel, b, h);
}
/** Übersetzt die Programme im Voraus */
export const kinoWarm = () => { const k = oeffnen(4, 4); if (k) werk(k.gl); };
export type { Kamera };
