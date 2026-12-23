/**
 * 問題の性質テスト（npm run verify）
 * 算数：20スキル × 各 level × 3000回つくって、答え方ごとの正しさ・診断・重複・場面つきの割合・cog の割合を調べる。
 * 理科：31スキルに 知るカード・見本・問題6つ以上があるか、id 重複なし、答え方の正しさ。
 */
import { MATH_GENERATORS, generateMath } from '../src/content/math';
import { genStats } from '../src/content/math/gen';
import { SKILLS } from '../src/content/skills';
import { SCI_ITEMS, SCI_CARDS, SCI_EXAMPLES } from '../src/content/sci';
import { MATH_CARDS, MATH_EXAMPLES } from '../src/content/math/cards';
import { PSI_ENSOKU, PSI_MEBAE, makeEnsoku, makeMebae } from '../src/content/psi';
import { validateItem } from '../src/content/validate';
import { makeRng } from '../src/lib/rng';
import { MISS } from '../src/lib/missTypes';
import { matchDiag, correctResp } from '../src/lib/grade';
import type { Item } from '../src/content/types';

const errors: string[] = [];
const warns: string[] = [];
const fail = (m: string) => { if (errors.length < 60) errors.push(m); else if (errors.length === 60) errors.push('…（ほかにも あります）'); };
const N = Number(process.env.VERIFY_N ?? 3000);
const t0 = Date.now();

const mathSkills = SKILLS.filter((s) => s.subject === 'math');
const sciSkills = SKILLS.filter((s) => s.subject === 'sci');
if (mathSkills.length !== 20) fail(`算数スキルが ${mathSkills.length} 個（20個のはず）`);
if (sciSkills.length !== 31) fail(`理科スキルが ${sciSkills.length} 個（31個のはず）`);

/** 答え方ごとの追加検査（validateItem でも見ているが、ここでは問題文との関係など） */
function extraChecks(item: Item, tag: string, strictMiss: boolean) {
  const a = item.answer;
  const errs = validateItem(item, strictMiss).filter((m) => !m.startsWith('~'));
  for (const m of errs) fail(`${tag} ${item.id}: ${m}`);
  // 診断は正答で発火しない
  try {
    if (item.diagnose && matchDiag(item, correctResp(a))) fail(`${tag} ${item.id}: 正答で診断が発火`);
  } catch (e) { fail(`${tag} ${item.id}: 診断の検査で例外 ${(e as Error).message}`); }
  if (item.reason) {
    const rs = item.reason;
    if (!(rs.correct >= 0 && rs.correct < rs.choices.length) || new Set(rs.choices).size !== rs.choices.length) fail(`${tag} ${item.id}: reason が不正`);
  }
}

/** 中身の約束（docs/CONTENT-CHECK.md 2章）：立体は 絵を見せる・習っていない言葉は 同じ文で 意味を言う・％と割合は 使わない・ヒントは 全部の型に 付ける */
const WORDS: [RegExp, RegExp][] = [[/偶数/, /2で わりきれる/], [/奇数/, /2で わると 1 あまる/], [/線対称/, /折ると/], [/約数/, /わりきれる/]];
function contentRules(item: Item) {
  const text = [item.stem, item.explain, ...(item.reason?.choices ?? [])].join(' ');
  if (item.skillId === 'gm-solids' && !item.figure) fail(`${item.id}: 立体の 問題に 絵が 無い`);
  if (/％|割合/.test(text)) fail(`${item.id}: ％・割合（小5）を 使っている`);
  for (const [w, mean] of WORDS) if (w.test(item.stem) && !mean.test(item.stem)) fail(`${item.id}: 「${w.source}」の 意味を 問題文で 言っていない`);
  if (!item.help) fail(`${item.id}: ヒントが 無い`);
}

// ---------------- 算数 ----------------
const kindCount: Record<string, number> = {};
const figCount: Record<string, number> = {};
let total = 0, ctx = 0;
const cogs = { K: 0, A: 0, R: 0 };
for (const s of mathSkills) {
  if (!MATH_GENERATORS[s.id]) { fail(`ジェネレーターが無い: ${s.id}`); continue; }
  const ids = new Set<string>();
  const kinds = new Set<string>();
  for (const lv of [1, 2, 3] as const) {
    const r = makeRng(1000 + lv * 7919 + s.id.length);
    for (let i = 0; i < N; i++) {
      let item: Item;
      try { item = generateMath(s.id, lv, r); } catch (e) { fail(`${s.id} L${lv}: ${(e as Error).message}`); break; }
      if (item.skillId !== s.id) fail(`${s.id}: skillId がちがう ${item.skillId}`);
      if (item.level !== lv) fail(`${s.id}: level がちがう`);
      if (i < 600) extraChecks(item, `${s.id} L${lv}`, true);
      if (i < 600) contentRules(item);
      ids.add(item.id);
      kinds.add(item.answer.kind);
      total++; if (item.context) ctx++; cogs[item.cog]++;
      kindCount[item.answer.kind] = (kindCount[item.answer.kind] ?? 0) + 1;
      if (item.figure) { const k = item.figure.type === 'svg' ? `svg:${item.figure.name}` : item.figure.type; figCount[k] = (figCount[k] ?? 0) + 1; }
    }
  }
  if (ids.size < 20) fail(`${s.id}: 20通り未満（${ids.size}）`);
  if (kinds.size < 1) fail(`${s.id}: 問題が出ない`);
  if (N >= 1000 && s.id === 'wn-place' && !['number', 'choice', 'slots'].every((k) => kinds.has(k))) fail('wn-place は number・choice・slots を出すこと');
  if (N >= 1000 && s.id === 'eq-missing' && !kinds.has('slots')) fail('eq-missing は slots を出すこと');
  if (N >= 1000 && s.id === 'ms-length' && !kinds.has('ruler')) fail('ms-length は ruler を出すこと');
  if (N >= 1000 && s.id === 'dt-make' && !kinds.has('graph')) fail('dt-make は graph を出すこと');
  if (N >= 1000 && s.id === 'gm-shapes' && !(kinds.has('choice') && kinds.has('multi'))) fail('gm-shapes は choice と multi を出すこと');
  console.log(`  ${s.id.padEnd(12)} ${[...kinds].join('/')}  ${ids.size} 通り`);
}
const pct = (x: number, t: number) => `${Math.round((x / t) * 100)}%`;
console.log(`算数 ${total} 問：場面つき ${pct(ctx, total)}、cog 知識 ${pct(cogs.K, total)}・応用 ${pct(cogs.A, total)}・推論 ${pct(cogs.R, total)}`);
console.log('  答え方：' + Object.entries(kindCount).map(([k, v]) => `${k} ${pct(v, total)}`).join('、'));
if (ctx / total < 0.8) fail(`場面つきが ${pct(ctx, total)}（約85%に近づける）`);
if (cogs.K / total < 0.3 || cogs.K / total > 0.5) warns.push(`cog 知識 ${pct(cogs.K, total)}（目標40%）`);
if (cogs.A / total < 0.3 || cogs.A / total > 0.5) warns.push(`cog 応用 ${pct(cogs.A, total)}（目標40%）`);
if (cogs.R / total < 0.1 || cogs.R / total > 0.3) warns.push(`cog 推論 ${pct(cogs.R, total)}（目標20%）`);
for (const k of ['choice', 'multi', 'number', 'slots', 'order', 'sort', 'ruler', 'graph']) if (!kindCount[k]) fail(`答え方 ${k} が1問も出ない`);
for (const n of ['numberline', 'angle', 'angles', 'lines', 'grid', 'cubes', 'net', 'symm', 'clock', 'scale', 'rulerRead']) if (!figCount[`svg:${n}`]) warns.push(`図 ${n} が算数で出ない`);
for (const k of ['bars', 'line', 'pie', 'picto', 'table']) if (!figCount[k]) fail(`dt の図 ${k} が出ない`);

// 作りなおしが多すぎる型
for (const g of Object.values(genStats)) if (g.calls > 200 && g.retries / g.calls > 3) warns.push(`作りなおしが多い型 ${g.name}（1回あたり ${(g.retries / g.calls).toFixed(1)} 回）`);

// DESIGN.md 7章の例1〜3が出せる
function findTemplate(skill: string, lvs: (1 | 2 | 3)[], pred: (it: Item) => boolean): Item | null {
  const r = makeRng(424242);
  for (let i = 0; i < 40000; i++) { const it = generateMath(skill, lvs[i % lvs.length]!, r); if (pred(it)) return it; }
  return null;
}
{
  const e1 = findTemplate('wn-place', [3], (it) => it.id.includes('.ex1.'));
  if (!e1 || e1.answer.kind !== 'slots' || e1.answer.customId !== 'closest:5000' || [...e1.answer.cards].sort().join('') !== '0357') fail('DESIGN 例1（3,7,0,5 → 5000に近い数）が出せない');
  const e2 = findTemplate('dt-make', [2], (it) => it.id.includes('.ex2.'));
  if (!e2 || e2.answer.kind !== 'graph' || e2.answer.target.join(',') !== '12,8,10') fail('DESIGN 例2（りんご12・みかん8・ぶどう10）が出せない');
  const e3 = findTemplate('ms-length', [2, 3], (it) => it.id.includes('.ex3.'));
  if (!e3 || e3.answer.kind !== 'ruler' || e3.answer.lengthMm !== 64 || e3.answer.unit !== 'cm' || !e3.diagnose?.some((d) => d.when === 'plus:10')) fail('DESIGN 例3（葉 6.4cm・0の位置ずれ）が出せない');
}

// ---------------- カード・見本（算数） ----------------
for (const s of mathSkills) {
  const c = MATH_CARDS.filter((x) => x.skillId === s.id), e = MATH_EXAMPLES.filter((x) => x.skillId === s.id);
  if (s.jp === 'later' && c.length === 0) fail(`${s.id}: jp:later なのに KnowCard が無い`);
  if (c.length === 0) fail(`${s.id}: KnowCard が無い`);
  if (e.length === 0) fail(`${s.id}: WorkedExample が無い`);
  for (const x of c) { if (x.body.length < 3 || !x.life.trim()) fail(`${s.id}: KnowCard の本文は3文以上・くらしの一行が要る`); }
  for (const x of e) { if (x.steps.length < 2 || !x.answerText.trim()) fail(`${s.id}: WorkedExample の手順が足りない`); }
}

// ---------------- 理科 ----------------
const sciIds = new Set<string>();
let sciWarnMiss = 0;
for (const it of SCI_ITEMS) {
  if (sciIds.has(it.id)) fail(`理科: id 重複 ${it.id}`);
  sciIds.add(it.id);
  if (!SKILLS.some((s) => s.id === it.skillId && s.subject === 'sci')) fail(`理科: 知らない skillId ${it.skillId}（${it.id}）`);
  extraChecks(it, '理科', false);
  for (const d of it.diagnose ?? []) if (!(d.miss in MISS)) sciWarnMiss++;
}
if (sciWarnMiss > 0) warns.push(`理科の診断に MISS に無い名前が ${sciWarnMiss} こ（記録では missLabel が名前をそのまま出す）`);
if (SCI_ITEMS.length === 0 && SCI_CARDS.length === 0) {
  warns.push('理科が空です（bio.ts / physEarth.ts に中身が入ったら、厳しい検査が効きます）');
} else {
  for (const s of sciSkills) {
    const n = SCI_ITEMS.filter((x) => x.skillId === s.id).length;
    if (n < 6) fail(`${s.id}: 問題が ${n} 問（6問以上）`);
    if (!SCI_CARDS.some((x) => x.skillId === s.id)) fail(`${s.id}: KnowCard が無い`);
    if (!SCI_EXAMPLES.some((x) => x.skillId === s.id)) fail(`${s.id}: WorkedExample が無い`);
  }
  for (const c of SCI_CARDS) if (!c.life.trim()) fail(`理科 KnowCard ${c.skillId}: life が空`);
}

// ---------------- たんけん課題 ----------------
for (const [name, psi] of [['えんそく', PSI_ENSOKU], ['めばえ', PSI_MEBAE]] as const) {
  if (psi.steps.length < 4 || psi.steps.length > 6) fail(`PSI ${name}: 段階が 4〜5 でない`);
}
// 乱数の種ごとに 作りなおして、どの問いも 検査を通るか
for (let seed = 1; seed <= 300; seed++) {
  for (const [name, psi] of [['えんそく', makeEnsoku(seed)], ['めばえ', makeMebae(seed)]] as const) {
    if (psi.steps.length < 4 || psi.steps.length > 6) fail(`PSI ${name}(種${seed}): 段階が 4〜5 でない`);
    psi.steps.forEach((st, i) => {
      if (st.kind !== 'item') return;
      extraChecks(st.item, `PSI ${name}(種${seed}) 第${i + 1}問`, true);
    });
  }
}

for (const w of warns) console.log(`  注意：${w}`);
console.log(`（${((Date.now() - t0) / 1000).toFixed(1)}秒）`);
if (errors.length) {
  console.error(`\n✗ 問題の検査で ${errors.length} 件の不具合：`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log('✓ 問題の検査 すべて通りました');
