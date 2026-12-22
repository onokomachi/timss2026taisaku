/**
 * 陶器の作品の絵を 作る道具（WebGL2 のパストレーサ。自然光・相互反射・やわらかい影）。
 *   node scripts/art/render.cjs [記号 …] [--draft]   → public/art/<記号>.webp（背景は透明・影つき）
 * 形は scenes.cjs（SDF）。作品つき・作品なしの2回 描き、その比を 影の濃さ（alpha）にする。
 * Playwright の Chromium と Python（Pillow・numpy）が 要る。アプリの ビルドには 使わない。
 */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const os = require('os'); const { execFileSync } = require('child_process');
const { SCENES } = require('./scenes.cjs');
const FRAG = (body, bg, sun = "vec3(-1.0,1.25,.75)", amb = "1.") => `#version 300 es
precision highp float; precision highp int;
uniform sampler2D prev; uniform vec2 res; uniform float frame; uniform vec3 camP, camT; uniform float fov; out vec4 o;
uint s; float rnd(){ s=s*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; w=(w>>22u)^w; return float(w)/4294967296.0; }
mat2 rot(float a){ return mat2(cos(a),-sin(a),sin(a),cos(a)); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cyl(vec3 p,float r,float h,float e){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e; return min(max(d.x,d.y),0.)+length(max(d,0.))-e; }
float ell(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float cone(vec3 p,float r,float h){ vec2 n=normalize(vec2(h,r)); return max(dot(vec2(length(p.xz)-r,p.y),n),-p.y); }
// obj: x=距離 y=素材（2=白磁 3=教科の色 4=緑）
vec2 U(vec2 a,vec2 b){ return a.x<b.x?a:b; }
${body}
vec2 map(vec3 p){ vec2 r=vec2(p.y,1.); ${bg ? '' : 'r=U(r,obj(p));'} return r; }
vec3 nrm(vec3 p){ vec2 e=vec2(.0008,-.0008); return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }
float march(vec3 ro,vec3 rd,float mx,out float m){ float t=.004; for(int i=0;i<140;i++){ vec2 h=map(ro+rd*t); if(h.x<.0008){ m=h.y; return t; } t+=h.x*.85; if(t>mx) break; } return -1.; }
vec3 cosd(vec3 n){ float a=6.2831853*rnd(),u=2.*rnd()-1.; return normalize(n+vec3(sqrt(1.-u*u)*vec2(cos(a),sin(a)),u)*.999); }
vec3 sky(vec3 d){ return mix(vec3(.86,.90,.96),vec3(.70,.79,.95),clamp(d.y,0.,1.))*float(${amb}); }
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy); s=uint(px.x)*1973u+uint(px.y)*9277u+uint(frame)*26699u+1u; rnd();rnd();
  vec2 uv=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5*res)/res.y;
  vec3 f=normalize(camT-camP),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
  vec3 ro=camP,rd=normalize(f+fov*(uv.x*r+uv.y*u)); vec3 col=vec3(0),th=vec3(1); float mask=0.;
  vec3 L=normalize(${sun});
  for(int b=0;b<4;b++){
    float m; float t=march(ro,rd,24.,m);
    if(t<0.){ col+=th*sky(rd); break; }
    if(b==0) mask=${bg ? 'smoothstep(9.,6.5,t)' : 'm>1.5?1.:0.'};
    vec3 p=ro+rd*t,n=nrm(p); vec3 alb=m<1.5?vec3(.84,.85,.86):m<2.5?vec3(.90,.90,.90):m<3.5?ACC:vec3(.16,.52,.36);
    float fr=.035+.965*pow(1.-max(dot(n,-rd),0.),5.);
    if(m>1.5&&rnd()<fr){ rd=reflect(rd,n); ro=p+n*.003; continue; }
    th*=alb; vec3 l=normalize(L+.22*(vec3(rnd(),rnd(),rnd())-.5)); float nl=dot(n,l),mm;
    if(nl>0.&&march(p+n*.003,l,24.,mm)<0.) col+=th*vec3(1.55,1.45,1.32)*nl;
    ro=p+n*.003; rd=cosd(n);
  }
  vec4 q=vec4(min(col,vec3(6.)),mask); o=frame<.5?q:texelFetch(prev,px,0)+q;
}`;
const page = async ({ W, H, spp, frag, cam }) => {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('webgl2'); if (!g.getExtension('EXT_color_buffer_float')) throw new Error('nofloat');
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
  const A = g.createProgram(); g.attachShader(A, sh(g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}')); g.attachShader(A, sh(g.FRAGMENT_SHADER, frag)); g.linkProgram(A); g.useProgram(A);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const mk = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, W, H); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f }; };
  let x = mk(), y = mk(); g.viewport(0, 0, W, H); const U = (n) => g.getUniformLocation(A, n);
  g.uniform2f(U('res'), W, H); g.uniform3f(U('camP'), ...cam.p); g.uniform3f(U('camT'), ...cam.t); g.uniform1f(U('fov'), cam.f);
  const one = new Float32Array(4);
  for (let i = 0; i < spp; i++) { g.bindFramebuffer(g.FRAMEBUFFER, y.f); g.bindTexture(g.TEXTURE_2D, x.t); g.uniform1f(U('frame'), i); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.FLOAT, one);[x, y] = [y, x]; await new Promise((r) => setTimeout(r)); }
  g.bindFramebuffer(g.FRAMEBUFFER, x.f); const a = new Float32Array(W * H * 4); g.readPixels(0, 0, W, H, g.RGBA, g.FLOAT, a); for (let i = 0; i < a.length; i++) a[i] /= spp;
  const b = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s);
};
(async () => {
  const args = process.argv.slice(2), draft = args.includes('--draft'), want = args.filter((a) => !a.startsWith('--')); const keys = want.length ? want : Object.keys(SCENES);
  const out = draft ? path.join(os.tmpdir(), 'art-draft') : path.join(__dirname, '../../public/art'); fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'art-'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  for (const k of keys) {
    const s = SCENES[k], [w, h] = s.size ?? [640, 480], z = draft ? .5 : 1, W = Math.round(w * z), H = Math.round(h * z); const cam = s.cam ?? { p: [0, 1.75, 4.8], t: [.06, .60, 0], f: .40 }; const body = `#define ACC ${s.acc}\n${s.body}`;
    for (const [n, bg] of [['a', false], ['b', true]]) fs.writeFileSync(path.join(tmp, n), Buffer.from(await p.evaluate(page, { W, H, spp: draft ? 24 : bg ? 60 : (s.spp ?? 140), frag: FRAG(body, bg, s.sun, s.amb), cam }), 'base64'));
    execFileSync('python3', [path.join(__dirname, 'compose.py'), path.join(tmp, 'a'), path.join(tmp, 'b'), String(W), String(H), path.join(out, `${k}.webp`)], { stdio: 'inherit' });
  }
  await b.close();
})();
