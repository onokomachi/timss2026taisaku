/** 分数と小数（fd） */
import { makeGen, mc, mm, nm, od, st, slotsBest, NAMES, again, why, type Tpl } from './gen';
import type { Rng } from '../../lib/rng';
import type { Figure } from '../types';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const r2 = (x: number) => Math.round(x * 100) / 100;
const FOODS = ['ピザ', 'ケーキ', 'チョコレート', 'パン', 'ようかん'];
const fr = (n: number, d: number) => `${n}/${d}`;

// ---- ヒントの 図 ----
const sv = (name: string, params: Record<string, number | string>): Figure => ({ type: 'svg', name, params });
const tbl = (head: string[], ...rows: (string | number)[][]): Figure => ({ type: 'table', head, rows });
/** テープの 長さ（画面に 字で 出ない 数）。"12.0" の 形に して 答えもれの 検査に 数えさせない */
const len = (x: number) => x.toFixed(1);
/** くらべる テープ 2本の 長さ。差が 小さくても 矢印が 見えるように、短い ほうを 長い ほうの 85% までに する */
const lens = (a: number, b: number): [string, string] => [len(Math.min(a, a > b ? a : b * 0.85)), len(Math.min(b, b > a ? b : a * 0.85))];
/** 分数の ぼう 2本（上 n1/d1、下 n2/d2） */
const bars = (n1: number, d1: number, n2: number, d2: number) => sv('fracbar', { n1, d1, n2, d2 });
/** 小数の 位取り表。小数点の 右が ない ところは あける */
const decTbl = (xs: readonly number[]): Figure => tbl(['', '一の位', '小数第一位', '小数第二位'], ...xs.map((x, i) => { const [a, f = ''] = String(x).split('.'); return ['アイウエ'[i]!, a!, f[0] ?? '', f[1] ?? '']; }));

// ---------------- fd-fraction ----------------
const DEN = [2, 3, 4, 5, 6, 8, 10, 12];
/** 分母に つかう 数（TIMSS 小4 の 枠組み） */
const DEN_OK = new Set([...DEN, 100]);
const HALF = '1/2';
/** 「10つ」とは 言わない */
const parts = (d: number) => (d >= 10 ? `${d}こ` : `${d}つ`);
const halfWord = (n: number, d: number) => (2 * n > d ? `${HALF}より 大きい` : 2 * n < d ? `${HALF}より 小さい` : `${HALF}と 同じ`);
/** 通分しないで くらべられる 2つの 分数：分子が 同じ（num）／1/2 を はさむ（half） */
type CmpKind = 'num' | 'half' | 'fig';
function pairOf(r: Rng, kind: CmpKind): [n1: number, d1: number, n2: number, d2: number] {
  if (kind === 'num') {
    const n = r.int(1, 5);
    const [d1, d2] = r.sample(DEN.filter((d) => d > n), 2);
    return [n, d1!, n, d2!];
  }
  const d1 = r.pick(DEN), d2 = r.pick(DEN), n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1);
  if (d1 === d2) return again();
  // 1/2 を はさむ ／ 図で はっきり 長さが ちがう
  if (kind === 'half' ? (2 * n1 - d1) * (2 * n2 - d2) >= 0 : Math.abs(n1 / d1 - n2 / d2) < 0.15) return again();
  return [n1, d1, n2, d2];
}
const fraction: Tpl[] = [
  {
    name: 'whole', f: (lv, r) => {
      const d = r.pick([4, 5, 6, 8, 10]), n = r.int(1, d - 1), food = r.pick(FOODS), [p] = r.sample(NAMES, 1);
      const wrongs: [string, 'frac-whole' | 'counting', string][] = [];
      if (DEN_OK.has(d - n)) wrongs.push([fr(n, d - n), 'frac-whole', '分母は「ぜんぶで いくつに 分けたか」だよ。のこりの 数では ないよ。']);
      if (DEN_OK.has(n)) wrongs.push([fr(d, n), 'frac-whole', '分子は 食べた 数、分母は 全体を 分けた 数。']);
      wrongs.push([fr(n + 1, d), 'counting', '色の ついた ところを かぞえなおそう。']);
      wrongs.push([fr(d - n, d), 'frac-whole', 'それは のこりの 分だよ。食べた 分を 答えよう。']);
      return { cog: 'K', context: true, stem: `${p}さんは ${food}を 同じ 大きさに ${parts(d)}に 切って、${n}つ 食べました。食べた 分は、全体の どれだけですか。`, figure: { type: 'svg', name: 'fracbar', params: { n1: n, d1: d } }, ...mc(r, fr(n, d), wrongs), help: { text: '分母は ぜんぶを いくつに 分けたか、分子は その いくつ分か。ますを 数えよう。' }, explain: `全体を ${parts(d)}に 分けた うちの ${n}つ分だから ${fr(n, d)}。` };
    },
  },
  {
    name: 'cmp', lv: [1, 2], f: (lv, r) => {
      const kind = r.pick<CmpKind>(lv === 1 ? ['num', 'half', 'fig'] : ['num', 'half']);
      const [n1, d1, n2, d2] = pairOf(r, kind);
      const bigIs1 = n1 * d2 > n2 * d1;
      const trapNum = n1 !== n2 && (n1 > n2) !== bigIs1;
      if (kind !== 'num' && !trapNum && r.chance(0.5)) return again();
      const [p, q] = r.sample(NAMES, 2);
      const food = r.pick(FOODS);
      const big = bigIs1 ? fr(n1, d1) : fr(n2, d2);
      const wrong: [string, 'frac-num-only' | 'frac-denom-big', string] = [`${bigIs1 ? q : p}さん`, trapNum ? 'frac-num-only' : 'frac-denom-big',
        n1 === n2 ? '分母が 大きいほど、1つ分は 小さく なるよ。'
        : trapNum ? '分子の 大きさだけで くらべていないかな。1/2より 大きいか 小さいかを 考えよう。'
        : '分母の 大きさだけでは きまらないよ。1/2より 大きいか 小さいかを 考えよう。'];
      const explain = n1 === n2 ? `分子が 同じ ときは、分母が 小さいほど 1つ分が 大きいです。大きいのは ${big}。`
        : (2 * n1 - d1) * (2 * n2 - d2) < 0 ? `${fr(n1, d1)} は ${halfWord(n1, d1)}、${fr(n2, d2)} は ${halfWord(n2, d2)}。だから 大きいのは ${big}。`
        : `図の 色の ついた 長さを くらべると、${big} の ほうが 長いです。`;
      return { cog: 'A', context: true, stem: `${p}さんは ${food}の ${fr(n1, d1)} を、${q}さんは 同じ ${food}の ${fr(n2, d2)} を 食べました。たくさん 食べたのは どちらですか。`, ...(lv === 1 ? { figure: { type: 'svg' as const, name: 'fracbar', params: { n1, d1, n2, d2, la: p, lb: q } } } : {}), ...mc(r, `${bigIs1 ? p : q}さん`, [wrong, ['同じ', 'frac-num-only', '1つ分の 大きさや、1/2と くらべて たしかめよう。']], { fixed: [`${p}さん`, `${q}さん`, '同じ'] }), help: lv === 1 ? { text: '上と 下の ぼうで、色を ぬった ところの 右はしを くらべよう。' } : { text: `上が ${p}さん、下が ${q}さん。色の 長さが 長いのは どちらかな。`, figure: bars(n1, d1, n2, d2) }, explain };
    },
  },
  {
    name: 'cmpR', lv: [3], w: 1.5, f: (_lv, r) => {
      const kind = r.pick<CmpKind>(['num', 'half']);
      const [n1, d1, n2, d2] = pairOf(r, kind);
      const big1 = n1 * d2 > n2 * d1;
      const big = big1 ? fr(n1, d1) : fr(n2, d2), small = big1 ? fr(n2, d2) : fr(n1, d1);
      const reason = kind === 'num'
        ? why('分子が 同じ ときは、分母が 小さいほど 1つ分が 大きいから', ['分母が 大きいほど、大きい 分数に なるから', '分子が 同じ なら、大きさも 同じに なるから'])
        : why(`一方は ${HALF}より 大きく、もう一方は ${HALF}より 小さいから`, ['分子が 大きい ほうが、いつも 大きい 分数だから', '分母が 大きい ほうが、いつも 大きい 分数だから']);
      return { cog: 'R', context: false, stem: `${fr(n1, d1)} と ${fr(n2, d2)} では、どちらが 大きい ですか。`, ...mc(r, big, [[small, 'frac-num-only', '1つ分の 大きさや、1/2と くらべて たしかめよう。'], ['同じ 大きさ', 'frac-whole', '1/2より 大きいか 小さいか、1つ分は どちらが 大きいかを 考えよう。']], { fixed: [fr(n1, d1), fr(n2, d2), '同じ 大きさ'] }), reason, help: { text: '同じ 長さの ぼうを ちがう 数に 分けたよ。色の 長さを くらべよう。', figure: bars(n1, d1, n2, d2) }, explain: kind === 'num' ? `分子が 同じ ときは、分母が 小さいほど 1つ分が 大きいです。大きいのは ${big}。` : `${fr(n1, d1)} は ${halfWord(n1, d1)}、${fr(n2, d2)} は ${halfWord(n2, d2)}。大きいのは ${big}。` };
    },
  },
  {
    name: 'add', f: (lv, r) => {
      const d = r.pick([4, 5, 6, 8, 10, 12, 100]), a = r.int(1, Math.floor(d / 2)), b = r.int(1, d - a - 1 || 1);
      const sub = r.chance(0.4);
      const [x, y] = sub ? [Math.max(a, b) + 1 < d ? Math.max(a, b) + 1 : a, Math.min(a, b)] : [a, b];
      if (!sub && a + b >= d) return again();
      if (sub && x <= y) return again();
      const res = sub ? x - y : a + b;
      const [p] = r.sample(NAMES, 1);
      const miss2: [string, 'frac-denom-add' | 'counting', string] = DEN_OK.has(d * 2)
        ? [`${fr(res, d * 2)}L`, 'frac-denom-add', '分母は 同じ ままで、分子だけを 計算するよ。']
        : [`${fr(res > 1 ? res - 1 : res + 2, d)}L`, 'counting', '分子の 数を もう一度 たしかめよう。'];
      return { cog: 'K', context: true, stem: sub ? `${p}さんは ジュースを ${fr(x, d)}L もっていて、${fr(y, d)}L のみました。のこりは なんLですか。` : `${p}さんは ジュースを 朝に ${fr(a, d)}L、夜に ${fr(b, d)}L のみました。ぜんぶで なんLですか。`, ...mc(r, `${fr(res, d)}L`, [miss2, [`${fr(sub ? x + y : a + b + 1, d)}L`, 'op-confuse', '計算の 向きを たしかめよう。']]), help: { text: sub ? `${d === 100 ? '左' : '上'}が はじめ、${d === 100 ? '右' : '下'}が のんだ 分。同じ 大きさの ますが 何こ ちがうかな。` : '朝と 夜の ますを あわせると、同じ 大きさの 何こ分に なるかな。', figure: d === 100 ? sv('hund', { n: sub ? x : a, lab: sub ? 'はじめ' : '朝', n2: sub ? y : b, lab2: sub ? 'のんだ' : '夜' }) : sv('fracbar', { n1: sub ? x : a, d1: d, n2: sub ? y : b, d2: d, la: sub ? 'もと' : '朝', lb: sub ? 'のむ' : '夜' }) }, explain: `分母が 同じなので 分子だけ ${sub ? 'ひき算' : 'たし算'}。${fr(sub ? x : a, d)} ${sub ? '－' : '＋'} ${fr(sub ? y : b, d)} ＝ ${fr(res, d)}。` };
    },
  },
  {
    name: 'sort', f: (_lv, r) => {
      const items: [string, number][] = [];
      const seen = new Set<string>();
      let g = 0;
      while (items.length < 6 && g++ < 80) {
        const d = r.pick([3, 4, 5, 6, 8, 10]), n = r.int(1, d * 2 - 1);
        if (n * 2 === d || n >= d || seen.has(fr(n, d))) continue;
        seen.add(fr(n, d));
        items.push([fr(n, d), n * 2 > d ? 0 : 1]);
      }
      if (items.length < 6) return again();
      return { cog: 'A', context: false, stem: `次の 分数を、${fr(1, 2)} より 大きい ものと 小さい ものに 分けよう。`, ...st(r, [`${fr(1, 2)} より 大きい`, `${fr(1, 2)} より 小さい`], items), help: { text: 'ぼうの まん中が 半分。分母の 半分と 分子を くらべて 考えよう。', figure: sv('fracbar', { n1: 1, d1: 2 }) }, explain: `分子が 分母の 半分より 大きければ ${fr(1, 2)} より 大きい。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const sameNum = r.chance(0.75);
      let list: [number, number][];
      if (sameNum) {
        const n = r.int(1, 3);
        list = r.sample(DEN.filter((d) => d > n), 4).map((d) => [n, d]);
      } else {
        const d = r.pick([5, 6, 8, 10, 12]);
        list = r.sample(Array.from({ length: d - 1 }, (_, i) => i + 1), 4).map((n) => [n, d]);
      }
      const sorted = [...list].sort((a, b) => a[0] / a[1] - b[0] / b[1]).map(([n, d]) => fr(n, d));
      return { cog: 'A', context: false, stem: '分数を 小さい じゅんに ならべよう。', ...od(r, sorted, { firstLabel: '小さい', lastLabel: '大きい' }), help: sameNum ? { text: '上と 下の 1つ分を くらべよう。分ける 数が ふえると どう なるかな。', figure: bars(1, list[0]![1], 1, list[1]![1]) } : { text: '1つ分の 大きさは どれも 同じ。その 何こ分かを くらべよう。', figure: sv('fracbar', { n1: 1, d1: list[0]![1] }) }, explain: sameNum ? '分子が 同じ ときは、分母が 大きいほど 1つ分が 小さい 分数です。' : '分母が 同じ ときは、分子が 大きいほど 大きい 分数です。' };
    },
  },
  {
    name: 'unit', f: (_lv, r) => {
      const d = r.pick([3, 4, 5, 6, 8, 10]), n = r.int(2, d + 3);
      return { cog: 'K', context: false, stem: `${fr(n, d)} は、${fr(1, d)} の なんこ分ですか。`, ...mc(r, `${n}こ分`, [[`${d}こ分`, 'frac-whole', '分子の 数が、1つぶんの いくつ分かを あらわすよ。'], [`${n + d}こ分`, 'counting', '分子と 分母を たす ひつようは ないよ。'], [`${Math.max(1, n - 1)}こ分`, 'counting', `${fr(1, d)} を かぞえなおそう。`]], { order: 'num' }), help: { text: '色の ついた ますは 何こ あるかな。ます ひとつ分の 大きさも 見よう。', figure: n <= d ? sv('fracbar', { n1: n, d1: d }) : bars(d, d, n - d, d) }, explain: `${fr(1, d)} が ${n}こで ${fr(n, d)}。` };
    },
  },
  {
    name: 'same', f: (_lv, r) => {
      const d = r.pick([2, 3, 4]), n = d === 2 ? 1 : r.int(1, d - 1);
      const rights = [2, 3, 4, 5, 6].filter((m) => DEN_OK.has(d * m)).map((m) => fr(n * m, d * m));
      const wrongs = ([[n + 1, d * 2], [n, d + 1], [n * 2, d * 3], [n + 1, d + 1], [n, d * 2]] as const).filter(([a, b]) => DEN_OK.has(b) && a * d !== n * b).map(([a, b]) => fr(a, b));
      const ws = [...new Set(wrongs)];
      if (ws.length < 2 || rights.length < 2) return again();
      return { cog: 'K', context: false, stem: `${fr(n, d)} と 同じ 大きさの 分数を すべて えらぼう。`, ...mm(r, r.sample(rights, 2), ws.slice(0, 3).map((w) => [w, 'frac-whole', '分母と 分子に 同じ 数を かけた 分数が 同じ 大きさ。'] as [string, 'frac-whole', string]), { missing: ['frac-whole', '同じ 大きさの 分数は まだ あるよ。分母と 分子に 同じ 数を かけてみよう。'] }), help: { text: '下の ぼうは もっと 細かい。上と 同じ 長さに ぬるには 何ます いる？', figure: bars(n, d, 0, d * 2) }, explain: `同じ 大きさを もっと 細かく 分けた 分数です。分子と 分母に 同じ 数を かけても 大きさは 変わりません。` };
    },
  },
  {
    name: 'rest', f: (_lv, r) => {
      const d = r.pick([5, 6, 8, 10, 12]), a = r.int(1, d - 3), b = r.int(1, d - a - 1), [p] = r.sample(NAMES, 1);
      return { cog: 'A', context: true, stem: `${p}さんは リボンを ${fr(a, d)}m つかって、さらに ${fr(b, d)}m つかいました。リボンは 全部で 1mでした。のこりは ${fr(1, d)} m の なんこ分ですか。`, ...nm(d - a - b, {}, [[a + b, 'step-miss', 'のこりを もとめるよ。つかった 分を ぜんぶの 1m（＝' + fr(d, d) + '）から ひこう。']]), help: { text: `上と 下が つかった 分。${d}この ますから 両方の 分を のけよう。`, figure: bars(a, d, b, d) }, explain: `1m は ${fr(d, d)}m。${d} － ${a} － ${b} ＝ ${d - a - b}。のこりは ${fr(d - a - b, d)}m。` };
    },
  },
];

// ---------------- fd-decimal ----------------
const dec = (n: number, d = 1): number => r2(n / 10 ** d);
const decimal: Tpl[] = [
  {
    name: 'addsub', f: (lv, r) => {
      const a = r.int(11, 99) / 100, b = r.int(2, 9) / 10, add = r.chance(0.55);
      if (!add && a <= b) return again();
      const v = r2(add ? a + b : a - b);
      const wrong = add ? r2((Math.round(a * 100) + Math.round(b * 10)) / 100) : r2((Math.round(a * 100) - Math.round(b * 10)) / 100);
      const [p] = r.sample(NAMES, 1);
      return { cog: 'K', context: true, stem: add ? `${p}さんは 水を ${a}L のんでから、さらに ${b}L のみました。ぜんぶで なんLですか。` : `長さ ${a}mの ひもから ${b}mを 切りとりました。のこりは なんmですか。`, ...nm(v, { decimal: true, unit: add ? 'L' : 'm' }, [[wrong, 'dec-align', '小数点の 位置を そろえて 計算しよう。右はしを そろえては いけないよ。'], [r2(add ? a * b : a + b), 'op-confuse', '場面から たすのか ひくのか 考えよう。']]), help: add ? { text: 'ますの 図で、小数の 位の 大きさを そろえて あわせよう。', figure: sv('hund', { n: Math.round(a * 100), lab: `${a}L`, n2: Math.round(b * 100), lab2: `${b}L` }) } : { text: 'ぜんたいから 切った 分を とるよ。小数点の 位置に 気を つけよう。', figure: sv('tape', { rows: `|${len(Math.round(b * 100))}:${b}m:x,${len(Math.round(v * 100))}:のこり ？m:q`, total: `${a}m` }) }, explain: `小数点を そろえて 計算します。${a} ${add ? '＋' : '－'} ${b} ＝ ${v}。` };
    },
  },
  {
    name: 'cmp', f: (lv, r) => {
      const base = r.int(1, 9);
      const set = new Set<number>();
      set.add(dec(base * 10 + r.int(1, 9), 2));
      set.add(dec(base * 10 + r.int(1, 9), 2) === [...set][0] ? 0.99 : dec(base * 10 + r.int(1, 9), 2));
      set.add(dec(r.int(1, 9), 1));
      set.add(dec(r.int(1, 99), 2));
      if (set.size < 4) return again();
      const arr = [...set];
      const big = Math.max(...arr), longest = arr.find((x) => String(x).length === Math.max(...arr.map((y) => String(y).length)))!;
      const wrong = arr.filter((x) => x !== big);
      return { cog: 'K', context: true, stem: '4本の テープの 長さを はかりました。いちばん 長い テープは どれですか。', ...mc(r, `${big}m`, wrong.map((x) => [`${x}m`, x === longest ? 'dec-length' : 'compare-order', x === longest ? '小数は 数字の 多さでは 決まらないよ。左の 位から くらべよう。' : '大きい 位から じゅんに くらべよう。'] as [string, 'dec-length' | 'compare-order', string])), help: { text: '位を そろえて 表に したよ。あいた 所も 考えて、左から くらべよう。', figure: decTbl(arr) }, explain: `左の 位から じゅんに くらべます。いちばん 大きいのは ${big}。` };
    },
  },
  {
    name: 'tofrac', f: (_lv, r) => {
      const t = r.int(1, 9), two = r.chance(0.4);
      const d = two ? r.int(11, 97) / 100 : t / 10;
      if (two && (Math.round(d * 100) % 10 === 0)) return again();
      const n = two ? Math.round(d * 100) : t, den = two ? 100 : 10;
      return { cog: 'A', context: false, stem: `小数 ${d} を 分数で あらわすと、どれですか。`, ...mc(r, fr(n, den), [[fr(n, den * 10), 'dec-frac', '0.1 は 1/10、0.01 は 1/100 だよ。'], [fr(1, n), 'dec-frac', '小数第' + (two ? '2' : '1') + '位まで あるかを 見て、分母を きめよう。'], [fr(n * 10, den), 'dec-frac', '分母は 10 か 100 だよ。']]), help: { text: two ? 'ぜんぶを 100こに 分けた ますだよ。ぬったのは 何こ分かな。' : 'ぜんぶを たてに 10列に 分けたよ。ぬったのは 何列分かな。', figure: sv('hund', { n: two ? n : n * 10, by: 10, lab: `${d}` }) }, explain: `${d} は ${fr(1, den)} が ${n}こ分。${fr(n, den)}。` };
    },
  },
  {
    name: 'length', f: (_lv, r) => {
      const a = r.int(12, 29) / 10, b = r.int(105, 195) / 100, [p, q] = r.sample(NAMES, 2);
      const big = Math.max(a, b), small = Math.min(a, b);
      if (a === b) return again();
      return { cog: 'A', context: true, stem: `${p}さんの 木の ぼうは ${a}m、${q}さんの ぼうは ${b}mです。ちがいは なんmですか。`, ...nm(r2(big - small), { decimal: true, unit: 'm' }, [[r2(a + b), 'op-confuse', 'ちがいは ひき算で もとめるよ。'], [r2(Math.abs(Math.round(a * 100) - Math.round(b * 10)) / 100), 'dec-align', '小数点の 位置を そろえてから 計算しよう。']]), help: { text: 'はみ出した 分が ちがい。小数の 位を そろえて 考えよう。', figure: sv('tape', { rows: `${p}|${lens(a * 100, b * 100)[0]}:${a}m;${q}|${lens(a * 100, b * 100)[1]}:${b}m`, diff: 1, difflab: '？m' }) }, explain: `${big} － ${small} ＝ ${r2(big - small)}。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const s = new Set<number>();
      let g = 0;
      while (s.size < 4 && g++ < 50) s.add(r.chance(0.5) ? dec(r.int(1, 99), 2) : dec(r.int(1, 19), 1));
      if (s.size < 4) return again();
      const sorted = [...s].sort((a, b) => a - b);
      return { cog: 'A', context: true, stem: 'テープの 長さを はかりました。みじかい じゅんに ならべよう。（m）', ...od(r, sorted.map((x) => `${x}`), { firstLabel: 'みじかい', lastLabel: '長い' }), help: { text: '位を そろえて 表に したよ。あいた 所も 考えて、左から くらべよう。', figure: decTbl([...s]) }, explain: '左の 位から じゅんに くらべます。' };
    },
  },
  {
    name: 'unit', f: (_lv, r) => {
      const kind = r.int(0, 2);
      if (kind === 0) { const k = r.int(2, 9); return { cog: 'K', context: false, stem: `0.1 を ${k}こ あつめると いくつに なりますか。`, ...nm(dec(k), { decimal: true }, [[k, 'place-shift', '0.1が 10こで 1。小数点の 位置に 気をつけよう。']]), help: { text: 'たての 1列が 0.1だよ。ぜんたいの 大きさと くらべて 考えよう。', figure: sv('hund', { n: k * 10, by: 10, lab: `0.1が ${k}こ` }) }, explain: `0.1 が ${k}こで ${dec(k)}。` }; }
      if (kind === 1) { const k = r.int(12, 98); return { cog: 'K', context: false, stem: `0.01 を ${k}こ あつめると いくつに なりますか。`, ...nm(dec(k, 2), { decimal: true }, [[dec(k), 'place-shift', '0.01が 100こで 1。']]), help: { text: '1ますが 0.01だよ。たての 列が 何列と、あと 何ますかな。', figure: sv('hund', { n: k, by: 10, lab: `0.01が ${k}こ` }) }, explain: `0.01 が ${k}こで ${dec(k, 2)}。` }; }
      const v = r.int(12, 59);
      return { cog: 'K', context: false, stem: `${dec(v)} は、0.1 が なんこ分ですか。`, ...nm(v, {}, [[Math.floor(v / 10), 'place-shift', '小数点を とって 考えてみよう。']]), help: { text: '位ごとに 分けて、それぞれが 0.1の 何こ分かを 考えよう。', figure: tbl(['', '一の位', '小数第一位'], ['数字', Math.floor(v / 10), v % 10], ['0.1が', '？こ', '？こ']) }, explain: `${dec(v)} は 0.1 が ${v}こ。` };
    },
  },
  {
    name: 'best', f: (_lv, r) => {
      const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), mx = r.chance(0.5);
      return { cog: 'R', context: false, stem: `${ds.join('、')} の カードを □.□□ に 入れて、いちばん ${mx ? '大きい' : '小さい'} 小数を 作ろう。`, ...slotsBest(r, '□.□□', ds.map(String), mx ? 'max' : 'min'), help: { text: '左の 位の 数字ほど、大きさに 大きく かかわるよ。どれを 左に おく？', figure: tbl(['一の位', '小数第一位', '小数第二位'], ['？', '？', '？']) }, explain: `${mx ? '大きい' : '小さい'} 数字ほど 左の 位に おくと ${mx ? '大きく' : '小さく'} なります。` };
    },
  },
  {
    name: 'fromfrac', f: (_lv, r) => {
      const two = r.chance(0.4), n = two ? r.int(11, 97) : r.int(1, 9), d = two ? 100 : 10;
      if (two && n % 10 === 0) return again();
      return { cog: 'A', context: false, stem: `分数 ${fr(n, d)} を 小数で あらわすと いくつですか。`, ...nm(n / d, { decimal: true }, [[two ? n / 10 : n / 100, 'dec-frac', '分母が 10 なら 小数第1位、100 なら 小数第2位 まで あるよ。']]), help: { text: two ? 'ぜんぶを 100こに 分けた ますだよ。ぬった 分を 小数で 読もう。' : 'たての 1列は、ぜんぶを 10こに 分けた 1こ分。小数だと どう 読む？', figure: sv('hund', { n: two ? n : n * 10, by: 10, lab: fr(n, d) }) }, explain: `${fr(n, d)} は ${fr(1, d)} が ${n}こ分だから ${n / d}。` };
    },
  },
];

// ---------------- 推論（R）の型：TIMSS 2027 の「推論」を 約20% に するための 足し ----------------
const fractionR: Tpl[] = [
  {
    // 分子が 同じ 分数の 大きさくらべ（1/3 と 1/4 など）→ 理由
    name: 'unitcmp', w: 0.5, f: (_lv, r) => {
      const d1 = r.pick([3, 4, 5, 6, 8, 10]), d2 = r.pick([3, 4, 5, 6, 8, 10]);
      if (d1 === d2) return again();
      const n = r.int(1, Math.min(d1, d2) - 1), food = r.pick(FOODS), [p, q] = r.sample(NAMES, 2);
      const big = d1 < d2 ? p : q;
      return {
        cog: 'R', context: true,
        stem: `${p}さんは ${food}の ${fr(n, d1)}、${q}さんは 同じ ${food}の ${fr(n, d2)} を 食べました。たくさん 食べたのは どちらですか。`,
        ...mc(r, `${big}さん`, [[`${big === p ? q : p}さん`, 'frac-denom-big', '分母が 大きいと、1つ分は 小さく なるよ。同じ 大きさに 分ける 数が 多いほど 1つ分は 小さいよ。'], ['同じ', 'frac-whole', '分母が ちがうと、1つ分の 大きさが ちがうよ。']], { max: 3 }),
        reason: why('分子が 同じ ときは、分母が 小さい ほうが 1つ分が 大きいから（少ない 数に 分けた ほうが 1つ分が 大きい）', ['分母が 大きい ほうが 大きい 数だから', '分子が 同じ なので 同じ 大きさだから']),
        help: { text: `上が ${p}さん、下が ${q}さん。1つ分の 長さの ちがいに 目を つけよう。`, figure: bars(n, d1, n, d2) },
        explain: `分子が どちらも ${n}。${parts(d1)}に 分けた 1つ分と ${parts(d2)}に 分けた 1つ分では、分ける 数が 少ない ほうが 1つ分が 大きい。だから ${fr(n, Math.min(d1, d2))} の ほうが 大きく、${big}さんの 勝ち。`,
      };
    },
  },
  {
    // 同じ 大きさの 分数を すべて えらぶ（1/2 ＝ 2/4 ＝ 3/6 …）
    name: 'halfsame', w: 0.45, f: (_lv, r) => {
      const [b, d0] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]] as const), food = r.pick(FOODS);
      const rights = [2, 3, 4, 5, 6].filter((k) => DEN_OK.has(d0 * k) && d0 * k <= 12).map((k) => fr(b * k, d0 * k));
      const same = (x: string) => { const [n, d] = x.split('/').map(Number) as [number, number]; return n * d0 === b * d; };
      const pool = [fr(b + 1, d0 + 1), fr(b + 2, d0 + 2), fr(b, d0 * 2), fr(b * 2, d0 * 3), fr(b + 1, d0 * 2), fr(b * 2, d0 + 1)].filter((x) => !same(x) && DEN_OK.has(Number(x.split('/')[1])));
      const picked = r.sample(rights, Math.min(rights.length, 3));
      if (picked.length < 2 || [...new Set(pool)].length < 3) return again();
      const ws = r.sample([...new Set(pool)], 6 - picked.length > 3 ? 3 : 6 - picked.length);
      return {
        cog: 'R', context: true,
        stem: `${food}を ${d0}つに 同じ 大きさに 切って、${b}つ 食べました。食べた 大きさと 同じ 大きさの 分数を、すべて えらぼう。`,
        ...mm(r, picked, ws.map((x) => [x, x.startsWith(`${b + 1}/`) || x.startsWith(`${b + 2}/`) ? 'frac-denom-add' : 'frac-whole', '分母と 分子に 同じ 数を たしても 大きさは かわらないとは かぎらないよ。同じ 数を かけて たしかめよう。'] as [string, 'frac-denom-add' | 'frac-whole', string]), { missing: ['frac-whole', '同じ 大きさの 分数は まだ あるよ。分母と 分子に 同じ 数を かけてみよう。'] }),
        reason: why('全体を もっと 細かく 分けても、食べた 大きさは かわらない。分子と 分母に 同じ 数を かけると 同じ 大きさに なるから', ['分子と 分母に 同じ 数を たすと 同じ 大きさに なるから', '分母が 大きいほど 大きい 分数に なるから'], 'どうして そう いえるか えらぼう'),
        help: { text: '下の ぼうは もっと 細かい。上と 同じ 長さには 何ます いるかな。', figure: bars(b, d0, 0, d0 * 2) },
        explain: `${fr(b, d0)} の 分子と 分母に 同じ 数を かけると ${rights.join('、')} など、同じ 大きさに なります。たす・ひく では 大きさが かわります。`,
      };
    },
  },
];

const decimalR: Tpl[] = [
  {
    // 小数と 分数が 同じ 大きさに なる くみあわせ（0.7 ＝ 7/10）
    name: 'same-pair', w: 0.5, f: (lv, r) => {
      const [p] = r.sample(NAMES, 1);
      const hund = lv >= 2 && r.chance(0.5);
      const k = hund ? r.pick([13, 23, 35, 47, 52, 68, 74, 89, 96]) : r.int(2, 9);
      const v = `0.${k}`, f = hund ? `${k}/100` : `${k}/10`;
      const ok = `${v} と ${f}`;
      const wrongs: [string, 'dec-frac' | 'dec-align', string][] = hund
        ? [[`${v} と ${k}/10`, 'dec-frac', '小数第2位まで ある 数は、分母が 100の 分数に なるよ。'], [`0.${String(k).split('').reverse().join('')} と ${f}`, 'dec-align', '小数点の 右の 数字は、左から じゅんに 読もう。'], [`${v} と 1/${k}`, 'dec-frac', '分子は 小数点の 右の 数字だよ。分母に しては いけないよ。']]
        : [[`${v} と ${k}/100`, 'dec-frac', '0.1 は 1/10。分母は 10だよ。'], [`${v} と 1/${k}`, 'dec-frac', '分子は 小数点の 右の 数字だよ。分母に しては いけないよ。'], [`0.0${k} と ${f}`, 'dec-align', '0.0 のように 0を 足すと、ちがう 大きさに なるよ。']];
      return {
        cog: 'R', context: true,
        stem: `${p}さんは、1m の テープの 長さを 小数と 分数で あらわしました。同じ 長さを あらわして いる くみあわせは どれですか。`,
        ...mc(r, ok, wrongs),
        reason: why(hund ? '1を 100こに 分けた 1こ分が 0.01 で 1/100。だから 0.01 が ' + k + 'こ分は ' + k + '/100 だから' : '1を 10こに 分けた 1こ分が 0.1 で 1/10。だから 0.1 が ' + k + 'こ分は ' + k + '/10 だから', ['分母の 数は 小数点の 右の 数字と 同じに なるから', '分子と 分母を 入れかえると 同じ 大きさに なるから']),
        help: { text: 'ぬった ますは、ぜんぶの ますの うち どれだけかな。分母にも 注目。', figure: sv('hund', { n: hund ? k : k * 10, by: 10, lab: v }) },
        explain: hund ? `0.01 ＝ 1/100。0.01 が ${k}こ分で 0.${k} ＝ ${k}/100。` : `0.1 ＝ 1/10。0.1 が ${k}こ分で 0.${k} ＝ ${k}/10。`,
      };
    },
  },
];

export const genFdFraction = makeGen('fd-fraction', [...fraction, ...fractionR]);
export const genFdDecimal = makeGen('fd-decimal', [...decimal, ...decimalR]);
void gcd;
