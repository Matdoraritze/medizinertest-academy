import { useEffect, useRef, useState } from 'preact/hooks';
import { reduced } from '../state/settings';
import { kann3d } from './buehne';
import { Rays } from './world';

/*
 * Das eine Licht der App. Rechnet, was Sonnenlicht im Wasser tut: Strahlen von oben links und ein Lichtnetz auf dem Meeresboden,
 * das dort hell ist, wo zwei wandernde Wellenflächen das Licht bündeln. Weiß mit Deckkraft über der gezeichneten Szene.
 */
const VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 u;uniform float t,a,b,k,s;uniform vec3 c;
vec2 h(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),w=f*f*(3.-2.*f);return mix(mix(dot(h(i),f),dot(h(i+vec2(1,0)),f-vec2(1,0)),w.x),mix(dot(h(i+vec2(0,1)),f-vec2(0,1)),dot(h(i+1.),f-1.),w.x),w.y);}
float netz(vec2 p){p+=.8*vec2(n(p*.7+t*.10),n(p*.7+9.-t*.08));float x=abs(n(p+vec2(t*.15,-t*.09))),y=abs(n(p*1.4-vec2(t*.12,t*.07)+4.));return pow(clamp(1.-x*2.6,0.,1.),5.)*.7+pow(clamp(1.-y*2.6,0.,1.),5.)*.5;}
void main(){float o=0.,d=(b-u.y)/b;
if(d>0.){float z=1./(d+.16);o+=netz(vec2((u.x-.5)*a*z*2.1,z*2.6))*smoothstep(0.,.3,d)*.62*k;}
float q=u.x-(1.-u.y)*.42*a/(a+.4);o+=smoothstep(-.05,.55,n(vec2(q*5.5,t*.07))+.45*n(vec2(q*13.,t*.11+5.)))*pow(u.y,1.5)*.42*s;
o+=netz(vec2(u.x*a*3.6,u.y*3.6))*.11*k*u.y;
vec2 g=vec2(u.x*a+sin(t*.2+u.y*6.)*.012,u.y+t*.008)*15.,i=floor(g),r=h(i)*.34;float m=length(fract(g)-.5-r);o+=step(.86,fract(h(i+3.).x*7.))*smoothstep(.055,.0,m)*.5*smoothstep(.0,.25,u.y);
o=clamp(o,0.,.85);gl_FragColor=vec4(c*o,o);}`;
interface Pr { /** Höhe des Meeresbodens, 0 bis 1 von unten */ boden?: number; /** Stärke des Lichtnetzes */ netz?: number; /** Stärke der Strahlen */ strahl?: number; /** Standbild, zum Beispiel am Abend */ still?: boolean }
function Wasserlicht({ boden = .36, netz = 1, strahl = 1, still }: Pr) {
  const ref = useRef<HTMLCanvasElement>(null), [neu, setNeu] = useState(0);
  useEffect(() => {
    const cv = ref.current; if (!cv) return; const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) return;
    const sh = (ty: number, src: string) => { const x = gl.createShader(ty)!; gl.shaderSource(x, src); gl.compileShader(x); return x; }, pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = (k: string) => gl.getUniformLocation(pr, k), uT = U('t'), uA = U('a'), uC = U('c'), uK = U('k'), uS = U('s'); gl.uniform1f(U('b'), boden);
    let raf = 0, da = false, letzte = 0, zeit = 14 + Math.random() * 30, langsam = 0;
    const farbe = () => { const nacht = document.documentElement.dataset.mode === 'dark'; gl.uniform3f(uC, ...(nacht ? [.72, .93, 1] : [1, .985, .9]) as [number, number, number]); gl.uniform1f(uK, netz * (nacht ? .5 : 1)); gl.uniform1f(uS, strahl * (nacht ? .45 : 1)); };
    const mal = () => { gl.uniform1f(uT, zeit); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const halt = () => { cancelAnimationFrame(raf); raf = 0; };
    // Halbe Bildrate reicht für Wasser. Kommt das Gerät nicht mit, bleibt das Licht als Bild stehen.
    const lauf = (now: number) => { raf = requestAnimationFrame(lauf); /* unter einem Blatt steht das Licht */ if (document.body.classList.contains('locked')) { letzte = 0; return; } const d = now - letzte; if (d < 32) return; if (letzte && d > 90) { if (++langsam > 24) { halt(); return; } } else if (langsam) langsam--; letzte = now; zeit += Math.min(.05, d / 1000); mal(); };
    const los = () => { halt(); if (!da || document.hidden) return; mal(); if (!still && !reduced() && langsam <= 24) { letzte = 0; raf = requestAnimationFrame(lauf); } };
    const fit = () => { const r = cv.getBoundingClientRect(); if (r.width < 2) return; cv.width = Math.min(900, Math.round(r.width * .8)); cv.height = Math.round(cv.width * r.height / r.width); gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(uA, r.width / r.height); farbe(); mal(); };
    const ro = new ResizeObserver(fit), io = new IntersectionObserver(([e]) => { da = e.isIntersecting; los(); }), mo = new MutationObserver(() => { farbe(); los(); });
    ro.observe(cv); io.observe(cv); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-motion'] }); fit(); cv.dataset.ready = '1';
    const weg = (e: Event) => { e.preventDefault(); halt(); }, zurueck = () => setNeu(x => x + 1); cv.addEventListener('webglcontextlost', weg); cv.addEventListener('webglcontextrestored', zurueck); document.addEventListener('visibilitychange', los);
    return () => { halt(); ro.disconnect(); io.disconnect(); mo.disconnect(); cv.removeEventListener('webglcontextlost', weg); cv.removeEventListener('webglcontextrestored', zurueck); document.removeEventListener('visibilitychange', los); };
  }, [neu, still, boden, netz, strahl]);
  useEffect(() => { const cv = ref.current; return () => { cv?.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext(); }; }, []);
  return <canvas ref={ref} class="licht" aria-hidden="true" />;
}
export const Licht = (p: Pr) => (kann3d() ? <Wasserlicht {...p} /> : <Rays />);
