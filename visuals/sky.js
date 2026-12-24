// 밤하늘. 한 번만 그려서 사진처럼 둔다. 하늘은 움직이지 않고, 별 몇 개만 느리게 깜빡인다.
import { fullscreenShader } from './shader.js';

const SKY = `precision highp float;uniform vec3 r;
float h(vec2 q){vec3 p=fract(vec3(q.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float m(vec2 q){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(q);q=mat2(1.6,1.1,-1.1,1.6)*q+7.3;a*=.5;}return s;}
vec3 c(float y){float k=clamp(y,0.,1.)*6.;vec3 o=vec3(1,4,7);
o=mix(o,vec3(2,6,10),clamp(k,0.,1.));o=mix(o,vec3(3,9,15),clamp(k-1.,0.,1.));o=mix(o,vec3(6,15,24),clamp(k-2.,0.,1.));o=mix(o,vec3(7,20,26),clamp(k-3.,0.,1.));o=mix(o,vec3(10,25,32),clamp(k-4.,0.,1.));o=mix(o,vec3(17,29,35),clamp(k-5.,0.,1.));return o/255.;}
float star(vec2 p,float s,float dens,float y){vec2 i=floor(p/s),o=p-(i+.15+.7*vec2(h(i+3.1),h(i+9.7)))*s;float k=h(i+21.7),b=pow(h(i+5.3),3.2);float d=length(o),z=.42+.5*b;
return step(k,dens*(1.-.75*y))*(smoothstep(z+.55,z-.2,d)*(.16+.8*b)+b*b*.13*exp(-d*d/7.));}
void main(){vec2 p=vec2(gl_FragCoord.x,r.y*r.z-gl_FragCoord.y)/r.z;float y=p.y/r.y;vec2 q=p/390.;
vec2 w=vec2(m(q*2.1+3.),m(q*2.1+11.))-.5;float a=m(vec2(q.x*1.5+q.y*.5,q.y*4.6-q.x*.9)+w*1.5+2.4),t=smoothstep(.47,.78,a);
float veil=t*smoothstep(.02,.3,y)*(1.-.55*smoothstep(.62,1.,y));
float low=smoothstep(.45,.8,m(vec2(q.x*1.1,q.y*9.)+w*.8+31.))*smoothstep(.55,.9,y);
vec3 o=c(y)*(1.-.22*smoothstep(.55,.3,a))+vec3(12,17,20)/255.*veil+vec3(8,12,14)/255.*low;
float s=star(p,31.,.1,y)+star(p+70.,13.,.13,y)*.42;s*=1.-.85*t;s*=1.-.8*smoothstep(1.02,.8,p.x/(r.x*.74))*smoothstep(.09,.12,y)*smoothstep(.27,.24,y);
o+=mix(vec3(.78,.88,1.),vec3(1.,.95,.86),h(floor(p/31.)+2.))*s*.8;
o+=(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+17.)-1.)/255.*1.3;gl_FragColor=vec4(o,1.);}`;

// canvas에 하늘을 그린다. 화면 크기가 바뀌면 다시 부른다.
// 셰이더를 못 쓰는 기기에서는 false를 돌려준다. 그때는 tokens.css의 --sky 그러데이션이 보이게 둔다.
export function paintSky(canvas, width, height) {
  const ratio = Math.min(1.5, window.devicePixelRatio || 1);
  const work = document.createElement('canvas');
  work.width = width * ratio; work.height = height * ratio;
  const gl = work.getContext('webgl', { alpha: false, antialias: false, depth: false });
  const program = gl && fullscreenShader(gl, SKY);
  if (!program) return false;
  gl.viewport(0, 0, work.width, work.height);
  gl.uniform3f(gl.getUniformLocation(program, 'r'), width, height, ratio);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  canvas.width = work.width; canvas.height = work.height;
  canvas.getContext('2d', { alpha: false }).drawImage(work, 0, 0);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}

// 깜빡이는 별을 box 안에 뿌린다. 질문 글자 자리는 비운다. 돌려주는 함수를 부르면 멈추고 지운다.
export function addStars(box, count = 30) {
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const soft = t => t * t * (3 - 2 * t), stars = [];
  for (let k = 0; k < count; k++) {
    const x = 2 + random() * 96, y = 1 + 97 * Math.pow(random(), 1.7), b = random(), period = 4.5 + random() * 5, shift = random();
    if (x > 6 && x < 92 && y > 7 && y < 27) continue;
    const el = document.createElement('i'), size = 1.3 + b * b * 1.5, bright = .45 + b * .5;
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:${size}px;height:${size}px;opacity:${bright};border-radius:50%;background:#e6eef8;pointer-events:none`;
    box.append(el); stars.push({ el, bright, period, shift });
  }
  let timer = 0;
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) timer = setInterval(() => {
    const now = performance.now() / 1000;
    for (const s of stars) {
      const p = (now / s.period + s.shift) % 1;
      const k = p < .22 ? 1 : p < .52 ? 1 - soft((p - .22) / .3) : p < .62 ? 0 : soft((p - .62) / .38);
      s.el.style.opacity = .04 + (s.bright - .04) * k;
    }
  }, 80);
  return () => { clearInterval(timer); stars.forEach(s => s.el.remove()); };
}
