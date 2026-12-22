/** 分野ごとの 陶器の作品（形）。素材は 2＝白磁、3＝教科の色。原点が 床のまん中、高さは だいたい 0〜1.3 */
const BLUE = 'vec3(.16,.34,.80)', GREEN = 'vec3(.16,.52,.36)';
const S = (acc, body, o = {}) => ({ acc, body, ...o });
const SCENES = {
  // 整数：位を かさねた 円ばん
  wn: S(BLUE, `vec2 obj(vec3 p){ vec2 d=vec2(9.,2.); for(int i=0;i<4;i++){ float fi=float(i); d=U(d,vec2(cyl(p-vec3(.05*sin(fi*2.),.15+fi*.295,0),.64-.13*fi,.13,.06),i==1?3.:2.)); } return d; }`),
  // 式ときまり：つりあう てんびん
  eq: S(BLUE, `vec2 obj(vec3 p){ float d=cyl(p-vec3(0,.05,0),.34,.05,.03); d=smin(d,cap(p,vec3(0,.1,0),vec3(0,.92,0),.05),.08); d=min(d,length(p-vec3(0,1.02,0))-.10); d=min(d,cap(p,vec3(-.72,.86,0),vec3(.72,.86,0),.035)); vec3 q=vec3(abs(p.x)-.72,p.y,p.z); d=min(d,cap(q,vec3(0,.86,0),vec3(0,.55,0),.014)); vec3 b=q-vec3(0,.60,0); d=min(d,smax(max(length(b)-.30,b.y+.05),-(length(b)-.265),.012)); vec2 r=vec2(d,2.); r=U(r,vec2(length(p-vec3(-.72,.47,0))-.14,3.)); return U(r,vec2(box(p-vec3(.72,.45,0),vec3(.115),.03),3.)); }`),
  // 分数と小数：4つに分けた 円の 1つ
  fd: S(BLUE, `vec2 obj(vec3 p){ p.y-=.02; vec3 c=p; c.yz=rot(.95)*(p.yz-vec2(.60,-.05)); float d=cyl(c,.62,.15,.04); float cut=max(-c.x+.02,c.z+.02); d=smax(d,-max(-c.x-.0,c.z),.03); vec3 e=c-vec3(.10,0.,-.10); float w=smax(cyl(e,.62,.15,.04),max(-e.x+.02,e.z+.02),.04); return U(vec2(d,2.),vec2(w,3.)); }`),
  // はかる：長さの ちがう 棒と 目もり
  ms: S(BLUE, `vec2 obj(vec3 p){ vec2 r=vec2(9.,2.); for(int i=0;i<4;i++){ float h=.22+.15*float(i); r=U(r,vec2(cap(p,vec3(-.66+.44*float(i),.17,0),vec3(-.66+.44*float(i),.05+h*1.75,0),.165),i==2?3.:2.)); } return r; }`),
  // 図形：立方体・円すい・球
  gm: S(BLUE, `vec2 obj(vec3 p){ vec3 q=p-vec3(-.48,.33,.10); q.xz=rot(.45)*q.xz; vec2 r=vec2(box(q,vec3(.33),.045),2.); r=U(r,vec2(cone(p-vec3(.10,.02,-.55),.42,1.18)-.02,2.)); return U(r,vec2(length(p-vec3(.46,.36,.24))-.36,3.)); }`),
  // データ：棒グラフ
  dt: S(BLUE, `vec2 obj(vec3 p){ vec2 r=vec2(box(p-vec3(0,.04,0),vec3(.86,.04,.32),.03),2.); r=U(r,vec2(box(p-vec3(-.54,.33,0),vec3(.17,.26,.17),.05),2.)); r=U(r,vec2(box(p-vec3(0,.63,0),vec3(.17,.56,.17),.05),3.)); return U(r,vec2(box(p-vec3(.54,.46,0),vec3(.17,.39,.17),.05),2.)); }`),
  // 生き物のからだ：ふた葉
  bl: S(GREEN, `vec2 obj(vec3 p){ float d=smax(cyl(p-vec3(0,.24,0),.36,.24,.06),-cyl(p-vec3(0,.48,0),.30,.06,.02),.02); vec2 r=vec2(d,2.); float s=cap(p,vec3(0,.36,0),vec3(0,.82,0),.035); vec3 q=vec3(abs(p.x),p.y-.80,p.z); q.xy=rot(-.95)*q.xy; q.y-=.33; float l=ell(q,vec3(.19,.35,.075)); return U(r,vec2(smin(s,l,.06),3.)); }`),
  // 生き物とかんきょう：木と 石
  bc: S(GREEN, `vec2 obj(vec3 p){ float t=cap(p,vec3(-.1,0,0),vec3(-.1,.6,0),.07); vec2 r=vec2(smin(t,p.y+.03,.10),2.); if(p.y<.02) r.x=max(t,-1.); r=vec2(t,2.); float c=length(p-vec3(-.1,.86,0))-.36; c=smin(c,length(p-vec3(-.40,.70,.06))-.22,.08); c=smin(c,length(p-vec3(.20,.72,.05))-.24,.08); r=U(r,vec2(c,3.)); r=U(r,vec2(ell(p-vec3(.52,.13,.22),vec3(.25,.15,.20)),2.)); return U(r,vec2(ell(p-vec3(-.55,.09,.30),vec3(.16,.10,.14)),2.)); }`),
  // けんこうとかんさつ：虫めがねと ハート
  bh: S(GREEN, `float heart(vec2 p){ p.x=abs(p.x); if(p.y+p.x>1.) return length(p-vec2(.25,.75))-.35355; vec2 a=p-vec2(0,1.),b=p-.5*max(p.x+p.y,0.); return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y); }
vec2 obj(vec3 p){ vec3 q=(p-vec3(-.16,.14,0))/.86; float h=heart(q.xy)+.17; float d=(length(vec2(max(h,0.),q.z))-.17+min(h,0.)*.0)*.86; vec2 r=vec2(d*.9,3.); r=U(r,vec2(cyl(p-vec3(-.16,.07,0),.36,.07,.04),2.)); return U(r,vec2(cap(p,vec3(.42,.13,.34),vec3(.80,.13,.08),.13),2.)); }`),
  // もののせいしつ：水のしずくと 氷
  pm: S(GREEN, `vec2 obj(vec3 p){ vec3 q=p-vec3(-.34,.40,0); float d=length(q)-.40; d=smin(d,length(q-vec3(0,.36,0))-.20,.18); d=smin(d,length(q-vec3(0,.62,0))-.07,.20); vec2 r=vec2(d*.9,3.); vec3 c=p-vec3(.48,.27,.10); c.xz=rot(.5)*c.xz; r=U(r,vec2(box(c,vec3(.27),.06),2.)); c=p-vec3(.42,.71,.04); c.xz=rot(-.25)*c.xz; return U(r,vec2(box(c,vec3(.17),.045),2.)); }`),
  // 光・音・電気・ねつ：電球
  pe: S(GREEN, `vec2 obj(vec3 p){ vec3 q=p-vec3(0,.93,0); float d=smin(length(q)-.38,cyl(p-vec3(0,.52,0),.19,.10,.04),.16); vec2 r=vec2(d,2.); for(int i=0;i<3;i++) r=U(r,vec2(cyl(p-vec3(0,.40-.115*float(i),0),.205-.015*float(i),.05,.04),3.)); return U(r,vec2(cyl(p-vec3(0,.055,0),.36,.055,.03),2.)); }`),
  // 力とじしゃく：U字じしゃく
  pf: S(GREEN, `vec2 obj(vec3 p){ vec3 q=p-vec3(0,.70,0); q.y=q.y; float a=length(vec2(length(q.xy)-.40,0.)); vec2 w=q.y>0.?vec2(length(q.xy)-.40,q.z):vec2(abs(q.x)-.40,q.z); vec2 e=abs(w)-vec2(.12,.12); float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.035; d=max(d,-(p.y-.0)); return vec2(d,p.y<.34?3.:2.); }`),
  // 地球のすがた：山と 雲
  es: S(GREEN, `vec2 obj(vec3 p){ float d=smin(cone(p-vec3(-.22,-.02,-.1),.66,1.12),cone(p-vec3(.44,-.02,.05),.48,.72),.10)-.03; vec2 r=vec2(d,p.y>.76+.04*sin(p.x*16.)?2.:3.); vec3 q=p-vec3(.50,1.0,.15); float c=smin(length(q)-.16,length(q-vec3(.20,-.03,0))-.12,.07); c=smin(c,length(q-vec3(-.19,-.04,0))-.11,.07); return U(r,vec2(c,2.)); }`),
  // 地球と宇宙：わのある 星
  ss: S(GREEN, `vec2 obj(vec3 p){ vec3 q=p-vec3(0,.74,0); vec2 r=vec2(length(q)-.42,2.); q.xy=rot(.32)*q.xy; q.yz=rot(.30)*q.yz; vec2 t=abs(vec2(length(q.xz)-.72,q.y))-vec2(.11,.012); r=U(r,vec2(length(max(t,0.))-.02,3.)); r=U(r,vec2(cyl(p-vec3(0,.13,0),.23,.13,.04),2.)); return U(r,vec2(length(p-vec3(.80,.13,.42))-.13,2.)); }`),
  // 入口：アーチと つぼ・球・鉢・だん
  hero: S(BLUE, `
float vase(vec3 p){ float y=p.y; float R=.30+.20*sin(clamp(y*1.9+.35,0.,3.14))-.13*smoothstep(.95,1.35,y)+.07*smoothstep(1.35,1.6,y); float d=smax(length(p.xz)-R,abs(y-.8)-.8,.03); return smax(d,-max(length(p.xz)-R+.04,.2-y),.02)*.62; }
vec2 obj(vec3 p){ vec3 a=p-vec3(.15,0,-1.05); float o=a.y>1.35?length(a.xy-vec2(0,1.35)):abs(a.x); float w=smax(abs(o-.98)-.17,abs(a.z)-.30,.06); vec2 r=vec2(w,2.);
 r=U(r,vec2(cyl(p-vec3(.15,.12,-.55),.78,.12,.04),2.)); r=U(r,vec2(vase(p-vec3(.15,.24,-.55)),2.));
 r=U(r,vec2(cyl(p-vec3(1.55,.27,-.15),.46,.27,.04),2.)); vec3 b=p-vec3(1.55,1.03,-.15); r=U(r,vec2(min(smax(max(length(b)-.50,b.y-.02),-(length(b)-.455),.015),cyl(b+vec3(0,.47,0),.18,.03,.015)),4.));
 r=U(r,vec2(cyl(p-vec3(-1.2,.17,.25),.44,.17,.04),2.)); r=U(r,vec2(length(p-vec3(-1.2,.70,.25))-.36,3.));
 vec3 q=p-vec3(.62,.21,.62); q.xz=rot(.5)*q.xz; r=U(r,vec2(box(q,vec3(.21),.045),2.)); return U(r,vec2(ell(p-vec3(-.30,.12,.72),vec3(.20,.12,.16)),2.)); }`, { size: [1400, 900], spp: 100, sun: 'vec3(-1.35,.95,.50)', amb: '.62', cam: { p: [.15, 2.0, 7.2], t: [.15, 1.02, -.2], f: .42 } }),
};
module.exports = { SCENES };
