/** 分数と小数（fd） */
import { makeGen, mc, mm, nm, od, st, slotsBest, NAMES, again, why, type Tpl } from './gen';
import type { Rng } from '../../lib/rng';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const r2 = (x: number) => Math.round(x * 100) / 100;
const FOODS = ['ピザ', 'ケーキ', 'チョコレート', 'パン', 'ようかん'];
const fr = (n: number, d: number) => `${n}/${d}`;

// ---------------- fd-fraction ----------------
const DEN = [2, 3, 4, 5, 6, 8, 10, 12];
const fraction: Tpl[] = [
  {
    name: 'whole', f: (lv, r) => {
      const d = r.pick([4, 5, 6, 8, 10]), n = r.int(1, d - 1), food = r.pick(FOODS), [p] = r.sample(NAMES, 1);
      return { cog: 'K', context: true, stem: `${p}さんは ${food}を 同じ 大きさに ${d}つに 切って、${n}つ 食べました。食べた 分は、全体の どれだけですか。`, figure: { type: 'svg', name: 'fracbar', params: { n1: n, d1: d } }, ...mc(r, fr(n, d), [[fr(n, d - n), 'frac-whole', '分母は「ぜんぶで いくつに 分けたか」だよ。のこりの 数では ないよ。'], ...(n > 1 ? [[fr(d, n), 'frac-whole', '分子は 食べた 数、分母は 全体を 分けた 数。'] as [string, 'frac-whole', string]] : []), [fr(n + 1, d), 'counting', '色の ついた ところを かぞえなおそう。']]), explain: `全体を ${d}つに 分けた うちの ${n}つ分だから ${fr(n, d)}。` };
    },
  },
  {
    name: 'cmp', lv: [1, 2], f: (lv, r) => {
      const d1 = r.pick(DEN), d2 = r.pick(DEN), n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1);
      if (d1 === d2 || n1 * d2 === n2 * d1) return again();
      const bigIs1 = n1 * d2 > n2 * d1;
      const trapNum = (n1 > n2) !== bigIs1;
      if (!trapNum && r.chance(0.7)) return again();
      const [p, q] = r.sample(NAMES, 2);
      const food = r.pick(FOODS);
      return { cog: 'A', context: true, stem: `${p}さんは ${food}の ${fr(n1, d1)} を、${q}さんは 同じ ${food}の ${fr(n2, d2)} を 食べました。たくさん 食べたのは どちらですか。`, ...(lv === 1 ? { figure: { type: 'svg' as const, name: 'fracbar', params: { n1, d1, n2, d2, la: p, lb: q } } } : {}), ...mc(r, `${bigIs1 ? p : q}さん`, [[`${bigIs1 ? q : p}さん`, trapNum ? 'frac-num-only' : 'frac-denom-big', trapNum ? '分子の 大きさだけで くらべていないかな。分母が ちがうと 1つぶんの 大きさが ちがうよ。' : '分母が 大きいと 1つぶんは 小さいよ。分母を そろえて くらべよう。'], ['同じ', 'frac-num-only', '分母が ちがうので 分母を そろえて くらべよう。']], { order: 'keep' }), explain: `分母を ${d1 * d2} に そろえると ${fr(n1 * d2, d1 * d2)} と ${fr(n2 * d1, d1 * d2)}。大きいのは ${bigIs1 ? fr(n1, d1) : fr(n2, d2)}。` };
    },
  },
  {
    name: 'cmpR', lv: [3], w: 1.5, f: (_lv, r) => {
      const d1 = r.pick([3, 4, 5, 6, 8]), d2 = r.pick([3, 4, 5, 6, 8, 10, 12]), n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1);
      if (d1 === d2 || n1 * d2 === n2 * d1) return again();
      const big1 = n1 * d2 > n2 * d1;
      return { cog: 'R', context: false, stem: `${fr(n1, d1)} と ${fr(n2, d2)} では、どちらが 大きい ですか。`, ...mc(r, big1 ? fr(n1, d1) : fr(n2, d2), [[big1 ? fr(n2, d2) : fr(n1, d1), 'frac-num-only', '分母が ちがう ときは、分子だけでは くらべられないよ。'], ['同じ 大きさ', 'frac-whole', '通分して たしかめよう。']], { order: 'keep' }), reason: { prompt: '大きさを くらべる 方法として 正しい ものを えらぼう', choices: ['分母を そろえてから、分子を くらべる', '分子が 大きいほうが 大きいと 考える', '分母が 大きいほうが 大きいと 考える'], correct: 0 }, explain: `分母を ${d1 * d2} に そろえて ${fr(n1 * d2, d1 * d2)} と ${fr(n2 * d1, d1 * d2)} を くらべます。` };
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
      return { cog: 'K', context: true, stem: sub ? `${p}さんは ジュースを ${fr(x, d)}L もっていて、${fr(y, d)}L のみました。のこりは なんLですか。` : `${p}さんは ジュースを 朝に ${fr(a, d)}L、夜に ${fr(b, d)}L のみました。ぜんぶで なんLですか。`, ...mc(r, `${fr(res, d)}L`, [[`${fr(sub ? x - y : a + b, d * 2)}L`, 'frac-denom-add', '分母は 同じ ままで、分子だけを 計算するよ。'], [`${fr(sub ? x + y : a + b + 1, d)}L`, 'op-confuse', '計算の 向きを たしかめよう。'], [`${fr(res, d + d)}L`, 'frac-denom-add', '分母は そのままだよ。']]), explain: `分母が 同じなので 分子だけ ${sub ? 'ひき算' : 'たし算'}。${fr(sub ? x : a, d)} ${sub ? '－' : '＋'} ${fr(sub ? y : b, d)} ＝ ${fr(res, d)}。` };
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
      return { cog: 'A', context: false, stem: `次の 分数を、${fr(1, 2)} より 大きい ものと 小さい ものに 分けよう。`, ...st(r, [`${fr(1, 2)} より 大きい`, `${fr(1, 2)} より 小さい`], items), explain: `分子が 分母の 半分より 大きければ ${fr(1, 2)} より 大きい。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const fs = new Map<string, number>();
      let g = 0;
      while (fs.size < 4 && g++ < 100) {
        const d = r.pick([2, 3, 4, 6, 8, 12]), n = r.int(1, d - 1), v = n / d;
        if ([...fs.values()].some((x) => Math.abs(x - v) < 1e-9)) continue;
        fs.set(fr(n, d), v);
      }
      if (fs.size < 4) return again();
      const sorted = [...fs.entries()].sort((a, b) => a[1] - b[1]).map((e) => e[0]);
      return { cog: 'A', context: false, stem: '分数を 小さい じゅんに ならべよう。', ...od(r, sorted, { firstLabel: '小さい', lastLabel: '大きい' }), explain: `分母を 12 や 24 に そろえて くらべます。` };
    },
  },
  {
    name: 'unit', f: (_lv, r) => {
      const d = r.int(3, 9), n = r.int(2, d + 3);
      return { cog: 'K', context: false, stem: `${fr(n, d)} は、${fr(1, d)} の なんこ分ですか。`, ...mc(r, `${n}こ分`, [[`${d}こ分`, 'frac-whole', '分子の 数が、1つぶんの いくつ分かを あらわすよ。'], [`${n + d}こ分`, 'counting', '分子と 分母を たす ひつようは ないよ。'], [`${Math.max(1, n - 1)}こ分`, 'counting', `${fr(1, d)} を かぞえなおそう。`]], { order: 'num' }), explain: `${fr(1, d)} が ${n}こで ${fr(n, d)}。` };
    },
  },
  {
    name: 'same', f: (_lv, r) => {
      const d = r.pick([2, 3, 4]), n = d === 2 ? 1 : r.int(1, d - 1), k = [2, 3, 4, 5];
      const rights = k.map((m) => fr(n * m, d * m)).slice(0, 3);
      const wrongs = [fr(n + 1, d * 2), fr(n, d + 1), fr(n * 2, d * 3)].filter((x) => !rights.includes(x));
      if (wrongs.length < 2) return again();
      return { cog: 'K', context: false, stem: `${fr(n, d)} と 同じ 大きさの 分数を すべて えらぼう。`, ...mm(r, r.sample(rights, 2), wrongs.slice(0, 3).map((w) => [w, 'frac-whole', '分母と 分子に 同じ 数を かけた 分数が 同じ 大きさ。'] as [string, 'frac-whole', string]), { missing: ['frac-whole', '同じ 大きさの 分数は まだ あるよ。分母と 分子に 同じ 数を かけてみよう。'] }), explain: `分母と 分子に 同じ 数を かけても 大きさは 変わりません。` };
    },
  },
  {
    name: 'rest', f: (_lv, r) => {
      const d = r.pick([5, 6, 8, 10, 12]), a = r.int(1, d - 3), b = r.int(1, d - a - 1), [p] = r.sample(NAMES, 1);
      return { cog: 'A', context: true, stem: `${p}さんは リボンを ${fr(a, d)}m つかって、さらに ${fr(b, d)}m つかいました。リボンは 全部で 1mでした。のこりは ${fr(1, d)} m の なんこ分ですか。`, ...nm(d - a - b, {}, [[a + b, 'step-miss', 'のこりを もとめるよ。つかった 分を ぜんぶの 1m（＝' + fr(d, d) + '）から ひこう。']]), explain: `1m は ${fr(d, d)}m。${d} － ${a} － ${b} ＝ ${d - a - b}。のこりは ${fr(d - a - b, d)}m。` };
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
      return { cog: 'K', context: true, stem: add ? `${p}さんは 水を ${a}L のんでから、さらに ${b}L のみました。ぜんぶで なんLですか。` : `長さ ${a}mの ひもから ${b}mを 切りとりました。のこりは なんmですか。`, ...nm(v, { decimal: true, unit: add ? 'L' : 'm' }, [[wrong, 'dec-align', '小数点の 位置を そろえて 計算しよう。右はしを そろえては いけないよ。'], [r2(add ? a * b : a + b), 'op-confuse', '場面から たすのか ひくのか 考えよう。']]), explain: `小数点を そろえて 計算します。${a} ${add ? '＋' : '－'} ${b} ＝ ${v}。` };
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
      return { cog: 'K', context: true, stem: '4人の 子が ジャンプした 長さを はかりました。いちばん 長く とんだ 子の きろくは どれですか。', ...mc(r, `${big}m`, wrong.map((x) => [`${x}m`, x === longest ? 'dec-length' : 'compare-order', x === longest ? '小数は 数字の 多さでは 決まらないよ。左の 位から くらべよう。' : '大きい 位から じゅんに くらべよう。'] as [string, 'dec-length' | 'compare-order', string]), { order: 'num' }), explain: `左の 位から じゅんに くらべます。いちばん 大きいのは ${big}。` };
    },
  },
  {
    name: 'tofrac', f: (_lv, r) => {
      const t = r.int(1, 9), two = r.chance(0.4);
      const d = two ? 0.01 * r.int(11, 97) : t / 10;
      if (two && (Math.round(d * 100) % 10 === 0)) return again();
      const n = two ? Math.round(d * 100) : t, den = two ? 100 : 10;
      return { cog: 'A', context: false, stem: `小数 ${d} を 分数で あらわすと、どれですか。`, ...mc(r, fr(n, den), [[fr(n, den * 10), 'dec-frac', '0.1 は 1/10、0.01 は 1/100 だよ。'], [fr(1, n), 'dec-frac', '小数第' + (two ? '2' : '1') + '位まで あるかを 見て、分母を きめよう。'], [fr(n * 10, den), 'dec-frac', '分母は 10 か 100 だよ。']]), explain: `${d} は ${fr(1, den)} が ${n}こ分。${fr(n, den)}。` };
    },
  },
  {
    name: 'length', f: (_lv, r) => {
      const a = r.int(12, 29) / 10, b = r.int(105, 195) / 100, [p, q] = r.sample(NAMES, 2);
      const big = Math.max(a, b), small = Math.min(a, b);
      if (a === b) return again();
      return { cog: 'A', context: true, stem: `${p}さんの 木の ぼうは ${a}m、${q}さんの ぼうは ${b}mです。ちがいは なんmですか。`, ...nm(r2(big - small), { decimal: true, unit: 'm' }, [[r2(a + b), 'op-confuse', 'ちがいは ひき算で もとめるよ。'], [r2(Math.abs(Math.round(a * 100) - Math.round(b * 10)) / 100), 'dec-align', '小数点の 位置を そろえてから 計算しよう。']]), explain: `${big} － ${small} ＝ ${r2(big - small)}。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const s = new Set<number>();
      let g = 0;
      while (s.size < 4 && g++ < 50) s.add(r.chance(0.5) ? dec(r.int(1, 99), 2) : dec(r.int(1, 19), 1));
      if (s.size < 4) return again();
      const sorted = [...s].sort((a, b) => a - b);
      return { cog: 'A', context: true, stem: 'しんちょうを はかりました。低い じゅんに ならべよう。（m）', ...od(r, sorted.map((x) => `${x}`), { firstLabel: '低い', lastLabel: '高い' }), explain: '左の 位から じゅんに くらべます。' };
    },
  },
  {
    name: 'unit', f: (_lv, r) => {
      const kind = r.int(0, 2);
      if (kind === 0) { const k = r.int(2, 9); return { cog: 'K', context: false, stem: `0.1 を ${k}こ あつめると いくつに なりますか。`, ...nm(dec(k), { decimal: true }, [[k, 'place-shift', '0.1が 10こで 1。小数点の 位置に 気をつけよう。']]), explain: `0.1 が ${k}こで ${dec(k)}。` }; }
      if (kind === 1) { const k = r.int(12, 98); return { cog: 'K', context: false, stem: `0.01 を ${k}こ あつめると いくつに なりますか。`, ...nm(dec(k, 2), { decimal: true }, [[dec(k), 'place-shift', '0.01が 100こで 1。']]), explain: `0.01 が ${k}こで ${dec(k, 2)}。` }; }
      const v = r.int(12, 59);
      return { cog: 'K', context: false, stem: `${dec(v)} は、0.1 が なんこ分ですか。`, ...nm(v, {}, [[Math.floor(v / 10), 'place-shift', '小数点を とって 考えてみよう。']]), explain: `${dec(v)} は 0.1 が ${v}こ。` };
    },
  },
  {
    name: 'best', f: (_lv, r) => {
      const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), mx = r.chance(0.5);
      return { cog: 'R', context: false, stem: `${ds.join('、')} の カードを □.□□ に 入れて、いちばん ${mx ? '大きい' : '小さい'} 小数を 作ろう。`, ...slotsBest(r, '□.□□', ds.map(String), mx ? 'max' : 'min'), explain: `${mx ? '大きい' : '小さい'} 数字ほど 左の 位に おくと ${mx ? '大きく' : '小さく'} なります。` };
    },
  },
  {
    name: 'fromfrac', f: (_lv, r) => {
      const two = r.chance(0.4), n = two ? r.int(11, 97) : r.int(1, 9), d = two ? 100 : 10;
      if (two && n % 10 === 0) return again();
      return { cog: 'A', context: false, stem: `分数 ${fr(n, d)} を 小数で あらわすと いくつですか。`, ...nm(n / d, { decimal: true }, [[two ? n / 10 : n / 100, 'dec-frac', '分母が 10 なら 小数第1位、100 なら 小数第2位 まで あるよ。']]), explain: `${fr(n, d)} は ${fr(1, d)} が ${n}こ分だから ${n / d}。` };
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
        explain: `分子が どちらも ${n}。${d1}つに 分けた 1つ分と ${d2}つに 分けた 1つ分では、分ける 数が 少ない ほうが 1つ分が 大きい。だから ${fr(n, Math.min(d1, d2))} の ほうが 大きく、${big}さんの 勝ち。`,
      };
    },
  },
  {
    // 同じ 大きさの 分数を すべて えらぶ（1/2 ＝ 2/4 ＝ 3/6 …）
    name: 'halfsame', w: 0.45, f: (_lv, r) => {
      const [b, d0] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]] as const), food = r.pick(FOODS);
      const rights = [2, 3, 4].filter((k) => d0 * k <= 12).map((k) => fr(b * k, d0 * k));
      const same = (x: string) => { const [n, d] = x.split('/').map(Number) as [number, number]; return n * d0 === b * d; };
      const pool = [fr(b + 1, d0 + 1), fr(b + 2, d0 + 2), fr(b, d0 * 2), fr(b * 2, d0 * 3), fr(b + 1, d0 * 2), fr(b * 2, d0 + 1)].filter((x) => !same(x));
      const picked = r.sample(rights, Math.min(rights.length, 3));
      if (picked.length < 2 || [...new Set(pool)].length < 3) return again();
      const ws = r.sample([...new Set(pool)], 6 - picked.length > 3 ? 3 : 6 - picked.length);
      return {
        cog: 'R', context: true,
        stem: `${food}を ${d0}つに 同じ 大きさに 切って、${b}つ 食べました。食べた 大きさと 同じ 大きさの 分数を、すべて えらぼう。`,
        ...mm(r, picked, ws.map((x) => [x, x.startsWith(`${b + 1}/`) || x.startsWith(`${b + 2}/`) ? 'frac-denom-add' : 'frac-whole', '分母と 分子に 同じ 数を たしても 大きさは かわらないとは かぎらないよ。同じ 数を かけて たしかめよう。'] as [string, 'frac-denom-add' | 'frac-whole', string]), { missing: ['frac-whole', '同じ 大きさの 分数は まだ あるよ。分母と 分子に 同じ 数を かけてみよう。'] }),
        reason: why('全体を もっと 細かく 分けても、食べた 大きさは かわらない。分子と 分母に 同じ 数を かけると 同じ 大きさに なるから', ['分子と 分母に 同じ 数を たすと 同じ 大きさに なるから', '分母が 大きいほど 大きい 分数に なるから'], 'どうして そう いえるか えらぼう'),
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
        explain: hund ? `0.01 ＝ 1/100。0.01 が ${k}こ分で 0.${k} ＝ ${k}/100。` : `0.1 ＝ 1/10。0.1 が ${k}こ分で 0.${k} ＝ ${k}/10。`,
      };
    },
  },
];

export const genFdFraction = makeGen('fd-fraction', [...fraction, ...fractionR]);
export const genFdDecimal = makeGen('fd-decimal', [...decimal, ...decimalR]);
void gcd;
