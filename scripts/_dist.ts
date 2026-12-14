import { MATH_GENERATORS } from '../src/content/math';
import { makeRng } from '../src/lib/rng';
const N = Number(process.env.N ?? 1000);
let T = {K:0,A:0,R:0}, ctxAll=0, totAll=0, rulerAll=0;
const tplR: Record<string,{n:number,R:number,ctx:number}> = {};
for (const [id, g] of Object.entries(MATH_GENERATORS)) {
  const c = {K:0,A:0,R:0}; let n=0, ru=0;
  for (const lv of [1,2,3] as const) { const r = makeRng(1000+lv*7919+id.length);
    for (let i=0;i<N;i++){ const it=g(lv,r); c[it.cog]++; n++; T[it.cog]++; totAll++; if(it.context) ctxAll++; if(it.answer.kind==='ruler'){ru++;rulerAll++;}
      const key=it.id.split('.').slice(0,2).join('.'); const o=(tplR[key]??={n:0,R:0,ctx:0}); o.n++; if(it.cog==='R')o.R++; if(it.context)o.ctx++; } }
  console.log(id.padEnd(12), `K${(c.K/n*100).toFixed(0)} A${(c.A/n*100).toFixed(0)} R${(c.R/n*100).toFixed(0)} ruler${(ru/n*100).toFixed(1)}`);
}
console.log('ALL', `K${(T.K/totAll*100).toFixed(1)} A${(T.A/totAll*100).toFixed(1)} R${(T.R/totAll*100).toFixed(1)} ctx${(ctxAll/totAll*100).toFixed(1)} ruler${(rulerAll/totAll*100).toFixed(2)}`);
if (process.env.TPL) for (const [k,v] of Object.entries(tplR)) console.log(k.padEnd(26), (v.n/totAll*100).toFixed(2)+'%', 'R'+(v.R/v.n*100).toFixed(0), 'ctx'+(v.ctx/v.n*100).toFixed(0));
