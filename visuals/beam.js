// 손전등 빛. 렌즈 앞이 가장 밝고 멀어질수록 퍼지며 옅어진다.
import { fullscreenShader } from './shader.js';

const BEAM = `precision highp float;uniform vec2 res,o,d;uniform vec4 k;uniform float p,t;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=vec2(gl_FragCoord.x,res.y*.5-gl_FragCoord.y)*2.-o;float a=dot(q,d),s=q.x*d.y-q.y*d.x,z=a/k.x,w=mix(k.y,k.z,max(z,0.)),x=abs(s)/w;
float soft=mix(.16,.62,clamp(z,0.,1.)),edge=1.-smoothstep(1.-soft,1.+soft*.75,x),core=exp(-x*x*2.6),far=(1.-smoothstep(.7,1.55,z))/(1.+1.5*max(z,0.));
float haze=.86+.28*(n(q/(k.w*52.)+vec2(t*.05,t*.08))*.65+n(q/(k.w*21.)-vec2(t*.07,0.))*.35);
float beam=smoothstep(-3.*k.w,9.*k.w,a)*far*(edge*(.4+.6*core)+.12*exp(-x*x*.55))*haze;
float r=length(vec2(s,a*2.1))/k.w,g=.5*exp(-r*r/620.)+.2*exp(-length(q)/(k.w*34.));
float i=clamp(p*(beam*.98+g),0.,1.);vec3 c=mix(vec3(.922,.8,.463),vec3(1.,.965,.86),clamp(core*(1.-z)*.5+g*1.2,0.,1.));
i+=(h(gl_FragCoord.xy)-.5)/170.*step(.004,i);gl_FragColor=vec4(c*i,i*.55);}`;

// const beam = createBeam(canvas); beam.resize(390, 844); beam.draw({ ... });
export function createBeam(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false });
  const flat = gl ? null : canvas.getContext('2d');
  let slots = null, width = 0, height = 0;
  const setup = () => {
    const program = gl && fullscreenShader(gl, BEAM);
    slots = program && Object.fromEntries(['res', 'o', 'd', 'k', 'p', 't'].map(n => [n, gl.getUniformLocation(program, n)]));
  };
  setup();
  // 다른 앱에 다녀오면 휴대폰이 그림판을 거둬 갈 때가 있다
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); slots = null; });
  canvas.addEventListener('webglcontextrestored', setup);
  return {
    // 번짐이라 반만 한 크기로 그려도 차이가 없다
    resize(w, h) { width = w; height = h; canvas.width = w * .5; canvas.height = h * .5; },
    // from 렌즈 자리, to 빛이 닿을 자리(둘 다 [x, y] px), radius 닿는 반지름, power 밝기 0~1,
    // time 빛결이 흔들리는 시간(초), unit 화면 배율(폭 / 390)
    draw({ from, to, radius = 60, power = .8, time = 0, unit = 1 }) {
      const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy) || 1, ux = dx / length, uy = dy / length;
      if (slots) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(slots.res, width, height);
        gl.uniform2f(slots.o, from[0], from[1]);
        gl.uniform2f(slots.d, ux, uy);
        gl.uniform4f(slots.k, length, 30 * unit, radius * .98, unit);
        gl.uniform1f(slots.p, power);
        gl.uniform1f(slots.t, time);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else if (flat) {
        const w = 30 * unit, r = radius, [x, y] = from;
        flat.setTransform(.5, 0, 0, .5, 0, 0);
        flat.clearRect(0, 0, width, height);
        const g = flat.createLinearGradient(x, y, to[0], to[1]);
        g.addColorStop(0, `rgba(245,226,170,${power * .7})`);
        g.addColorStop(1, `rgba(235,204,118,${power * .22})`);
        flat.fillStyle = g; flat.beginPath();
        flat.moveTo(x - uy * w, y + ux * w); flat.lineTo(to[0] - uy * r, to[1] + ux * r);
        flat.lineTo(to[0] + uy * r, to[1] - ux * r); flat.lineTo(x + uy * w, y - ux * w); flat.fill();
      }
    }
  };
}
