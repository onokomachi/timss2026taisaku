/** 式と関係（eq）：□にあてはまる数・場面を式に・きまり */
import { makeGen, mc, mm, nm, od, slotsEq, slotsFixed, fmt, NAMES, again, type Tpl } from './gen';
import type { Rng } from '../../lib/rng';

const THINGS = [['カード', 'まい'], ['シール', 'まい'], ['おはじき', 'こ'], ['どんぐり', 'こ'], ['ビー玉', 'こ']] as const;

// ---------------- eq-missing ----------------
const missing: Tpl[] = [
  {
    name: 'num', f: (lv, r) => {
      const [t, u] = r.pick(THINGS), [p] = r.sample(NAMES, 1);
      const kind = r.int(0, 3);
      const x = r.int(3, lv === 1 ? 20 : 60), a = r.int(4, lv === 1 ? 25 : 60);
      if (kind === 0) return { cog: 'K', context: true, stem: `${p}さんは ${t}を ${a}${u} もっています。何${u}か もらったので ${a + x}${u}に なりました。もらった 数を □ として 式に かくと「${a} ＋ □ ＝ ${a + x}」です。□ に あてはまる 数は いくつですか。`, ...nm(x, {}, [[a + x + a, 'inverse-op', '□は「たす 前」の 数ではなく、ふえた ぶん。ひき算で もとめよう。']]), explain: `${a + x} － ${a} ＝ ${x}。たしかめ：${a} ＋ ${x} ＝ ${a + x}。` };
      if (kind === 1) return { cog: 'K', context: true, stem: `${p}さんは ${t}を □${u} もっていました。${a}${u} 人に あげたら ${x}${u} のこりました。式は「□ － ${a} ＝ ${x}」です。□ に あてはまる 数は いくつですか。`, ...nm(x + a, {}, [[x - a < 0 ? x + a + 1 : x - a, 'inverse-op', 'あげる 前の 数だから、のこりに あげた ぶんを たそう。']]), explain: `□ ＝ ${x} ＋ ${a} ＝ ${x + a}。` };
      const k = r.int(3, 9), y = r.int(3, 12);
      if (kind === 2) return { cog: 'K', context: true, stem: `1ふくろに ${t}が ${k}${u}ずつ 入っています。□ふくろ 分で ${k * y}${u} です。式は「${k} × □ ＝ ${k * y}」。□ に あてはまる 数は いくつですか。`, ...nm(y, {}, [[k * y * k, 'inverse-op', '□ を もとめるには、かけ算の ぎゃくの わり算を つかうよ。']]), explain: `□ ＝ ${k * y} ÷ ${k} ＝ ${y}。` };
      return { cog: 'K', context: true, stem: `${t}${k * y}${u}を □人で 同じ 数ずつ 分けると 1人 ${y}${u} です。式は「${k * y} ÷ □ ＝ ${y}」。□ に あてはまる 数は いくつですか。`, ...nm(k, {}, [[y, 'inverse-op', '分ける 人数を さがすよ。']]), explain: `□ ＝ ${k * y} ÷ ${y} ＝ ${k}。` };
    },
  },
  {
    name: 'op', f: (lv, r) => {
      if (lv === 1 || r.chance(0.5)) {
        const a = r.int(3, 9), b = r.int(2, 9), op = r.pick(['＋', '－', '×']);
        const c = op === '＋' ? a + b : op === '－' ? a - b : a * b;
        if (c <= 0 || (op === '－' && a <= b)) return again();
        return { cog: 'K', context: false, stem: '計算の 式の □ に あてはまる 記号（＋、－、×、÷）を ドラッグして 入れて、式を 完成させよう。', ...slotsEq(r, `${a} □ ${b} ＝ ${c}`, ['＋', '－', '×', '÷']), explain: `${a} と ${b} で ${c} に なる 記号を さがします。${a} ${op} ${b} ＝ ${c}。` };
      }
      const a = r.int(2, 9), b = r.int(2, 6), c = r.int(2, 9);
      const ops = r.sample(['＋', '－', '×'] as const, 2);
      const v = (() => { const m = (x: number, o: string, y: number) => (o === '＋' ? x + y : o === '－' ? x - y : x * y); const [o1, o2] = ops; return o2 === '×' && o1 !== '×' ? m(a, o1!, m(b, o2, c)) : m(m(a, o1!, b), o2!, c); })();
      if (v <= 0) return again();
      return { cog: 'A', context: false, stem: `□ に ＋、－、× を 入れて、式を 完成させよう。（かけ算を 先に 計算します）`, ...slotsEq(r, `${a} □ ${b} □ ${c} ＝ ${v}`, ['＋', '－', '×', ops[0]!, ops[1]!].slice(0, 4)), explain: `かけ算を 先に 計算して、${v} に なる くみあわせを さがします。` };
    },
  },
  {
    name: 'drag', f: (lv, r) => {
      const one = lv === 1 || r.chance(0.5);
      if (one) {
        const k = r.int(3, 9), x = r.int(2, 9), pool = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== x), 3);
        return { cog: 'K', context: true, stem: '1ふくろに ビー玉が 同じ 数ずつ 入っています。式の □ に カードを ドラッグして 入れ、正しい 式に しよう。', ...slotsEq(r, `□ × ${k} ＝ ${x * k}`, [...pool, x].map(String)), explain: `□ × ${k} ＝ ${x * k} だから □ ＝ ${x * k} ÷ ${k} ＝ ${x}。` };
      }
      const a = r.int(2, 9), b = r.int(2, 9);
      if (a === b) return again();
      const pool = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== a && d !== b), 2);
      return { cog: 'A', context: false, stem: `□ に カードを ドラッグして、正しい 式に しよう。`, ...slotsEq(r, `□ ＋ □ ＝ ${a + b}`, [...pool, a, b].map(String)), explain: `${a} ＋ ${b} ＝ ${a + b}。` };
    },
  },
  {
    name: 'two', f: (lv, r) => {
      const k = r.int(2, 9), x = r.int(3, 15), a = r.int(2, 9), plus = r.chance(0.6);
      const v = plus ? k * x + a : k * x - a;
      if (v <= 0) return again();
      const [p] = r.sample(NAMES, 1);
      return { cog: 'A', context: true, stem: `${p}さんは 1ふくろ □こ入りの あめを ${k}ふくろ 買って、さらに ${a}こ ${plus ? 'もらい' : '食べて'}、${v}こに なりました。式は「□ × ${k} ${plus ? '＋' : '－'} ${a} ＝ ${v}」。□ は いくつですか。`, ...nm(x, {}, [[(v - a) / k === x ? -1 : (plus ? v - a : v + a), 'step-miss', 'まず ふえた（へった）ぶんを もどして、そのあと かけ算の ぎゃくの わり算を しよう。'], [Math.round(v / k), 'inverse-order', `${plus ? 'たす' : 'ひく'} 数を 先に もどしてから わろう。`]]), explain: `${v} ${plus ? '－' : '＋'} ${a} ＝ ${plus ? v - a : v + a}。それを ${k} で わって ${x}。` };
    },
  },
  {
    name: 'equal', f: (lv, r) => {
      const a = r.int(5, 20), b = r.int(3, 15), c = r.int(2, 12);
      const x = a + b - c;
      if (x <= 0) return again();
      return { cog: 'A', context: false, stem: `「${a} ＋ ${b} ＝ □ ＋ ${c}」の □ に あてはまる 数は いくつですか。（左と 右は 同じ 大きさです）`, ...nm(x, {}, [[a + b, 'equal-sign', '＝は「答えは」では なくて、「左と 右が 同じ」という しるし。'], [a + b + c, 'inverse-op', 'ちがう 方向に 計算しているよ。']]), explain: `左は ${a + b}。右も ${a + b} に なるように、□ ＝ ${a + b} － ${c} ＝ ${x}。` };
    },
  },
  {
    name: 'shape', f: (_lv, r) => {
      const x = r.int(3, 9), y = r.int(1, x - 1);
      const [A, B] = r.pick([['りんご', 'みかん'], ['もも', 'なし'], ['トマト', 'きゅうり']] as const);
      return { cog: 'R', context: true, stem: `${A}2こで ${x * 2}円です。${A}1こと ${B}1こを 合わせると ${x + y}円です。${B}1この ねだんは なん円ですか。`, ...nm(y, {}, [[x, 'step-miss', `${A}1この ねだんが わかったら、${B}を もとめよう。`], [x * 2 - (x + y), 'step-miss', 'ひき算の 相手を まちがえていないかな。']]), explain: `${A}1こは ${x * 2} ÷ 2 ＝ ${x}円。合わせて ${x + y}円だから、${B}1こは ${x + y} － ${x} ＝ ${y}円。` };
    },
  },
];

// ---------------- eq-model ----------------
const model: Tpl[] = [
  {
    name: 'pick', f: (lv, r) => {
      const [p, q] = r.sample(NAMES, 2), a = r.int(3, 9) * r.int(2, 6), b = r.int(2, 9);
      const cases = [
        { s: `${a * b}この あめを ${b}人で 同じ 数ずつ 分けます。1人分を もとめる 式は どれですか。`, ok: `${a * b} ÷ ${b}`, bad: [`${a * b} × ${b}`, `${a * b} － ${b}`, `${b} ÷ ${a * b}`] },
        { s: `1ふくろに あめが ${b}こ 入っています。${a}ふくろ 分の あめの 数を もとめる 式は どれですか。`, ok: `${b} × ${a}`, bad: [`${b} ＋ ${a}`, `${b} ÷ ${a}`, `${a} － ${b}`] },
        { s: `${p}さんは カードを ${a + b}まい もっています。${q}さんは ${b}まい もっています。ちがいを もとめる 式は どれですか。`, ok: `${a + b} － ${b}`, bad: [`${a + b} ＋ ${b}`, `${a + b} × ${b}`, `${b} － ${a + b}`] },
        { s: `えんぴつを ${a}本 買い、あと ${b}本 もらいました。ぜんぶで なん本か もとめる 式は どれですか。`, ok: `${a} ＋ ${b}`, bad: [`${a} － ${b}`, `${a} × ${b}`, `${a} ÷ ${b}`] },
      ];
      const c = r.pick(cases);
      return { cog: 'K', context: true, stem: c.s, ...mc(r, c.ok, c.bad.map((w) => [w, 'op-confuse', '場面を 絵に かいて、たす・ひく・かける・わる の どれか 考えよう。'] as [string, 'op-confuse', string])), explain: `場面から 考えて、式は「${c.ok}」です。` };
    },
  },
  {
    name: 'slots', f: (_lv, r) => {
      const price = r.pick([60, 80, 90, 120, 150]), k = r.int(3, 9);
      const [t] = r.sample(['えんぴつ', 'ノート', 'ジュース'], 1);
      return { cog: 'A', context: true, stem: `${t}1こ ${price}円を ${k}こ 買います。代金は ${price * k}円です。この 場面を あらわす 式に なるように、□ に カードを 入れよう。`, ...slotsEq(r, `□ □ □ ＝ ${price * k}`, [String(price), '×', String(k), '＋']), explain: `1こ ${price}円を ${k}こ だから ${price} × ${k} ＝ ${price * k}。` };
    },
  },
  {
    name: 'unknown', f: (_lv, r) => {
      const [t, u] = r.pick(THINGS), a = r.int(3, 9), c = a + r.int(3, 12), [p] = r.sample(NAMES, 1);
      return { cog: 'A', context: true, stem: `${p}さんは ${t}を □${u} もっていました。${a}${u} もらったので ${c}${u}に なりました。この 場面を あらわす 式は どれですか。`, ...mc(r, `□ ＋ ${a} ＝ ${c}`, [[`□ － ${a} ＝ ${c}`, 'op-confuse', 'もらったので 数は ふえるよ。'], [`${a} － □ ＝ ${c}`, 'op-confuse', 'もらったので 数は ふえるよ。'], [`□ × ${a} ＝ ${c}`, 'op-confuse', '「もらった」は たし算の 場面だよ。']]), explain: `はじめの 数 □ に ${a} を たすと ${c}。式は「□ ＋ ${a} ＝ ${c}」。` };
    },
  },
  {
    name: 'twostep', f: (lv, r) => {
      const price = r.pick([80, 90, 120, 150]), k = r.int(2, 4), pay = Math.ceil((price * k + r.int(10, 100)) / 100) * 100, bread = r.pick([100, 130, 160]);
      const total = price * k + bread;
      if (total >= pay) return again();
      const [p] = r.sample(NAMES, 1);
      return { cog: 'A', context: true, stem: `${p}さんは 1本 ${price}円の ジュースを ${k}本と ${bread}円の パンを 買って、${pay}円 出しました。おつりは いくらですか。`, ...nm(pay - total, {}, [[pay - price * k, 'step-miss', 'パンの ねだんも わすれずに ひこう。'], [total, 'step-miss', '代金は もとめたけど、おつりは「出した お金 − 代金」だよ。']]), explain: `代金は ${price} × ${k} ＋ ${bread} ＝ ${total}円。おつりは ${pay} － ${total} ＝ ${pay - total}円。` };
    },
  },
  {
    name: 'reason', f: (_lv, r) => {
      const price = r.pick([900, 800, 1200]), left = r.pick([350, 450, 250]), [p] = r.sample(NAMES, 1);
      return { cog: 'R', context: true, stem: `${p}さんは おこづかいを □円 もっていました。${price}円の くつを 買ったら ${left}円 のこりました。□ を もとめる 式は どれですか。`, ...mc(r, `□ － ${price} ＝ ${left}`, [[`□ ＋ ${price} ＝ ${left}`, 'op-confuse', '買うと お金は へるよ。'], [`${price} － □ ＝ ${left}`, 'op-confuse', 'もっていた お金が ひかれる 数だよ。'], [`□ × ${price} ＝ ${left}`, 'op-confuse', '買った あとの のこりを あらわす 式だよ。']]), reason: { prompt: '□ は、この 式の どんな 計算で もとめますか', choices: [`${left} ＋ ${price}（ひき算の ぎゃくの たし算）`, `${left} － ${price}（ひき算）`, `${price} ÷ ${left}（わり算）`], correct: 0 }, explain: `□ から ${price}円を ひいて ${left}円。□ ＝ ${left} ＋ ${price} ＝ ${left + price}円。` };
    },
  },
  {
    name: 'same', f: (_lv, r) => {
      const a = r.int(3, 9), b = r.int(2, 9), v = a * b;
      const pool = [`${v} ÷ 1`, `${v + 1} － 1`, `${a} × ${b}`, `${b} × ${a}`, `${v - 2} ＋ 2`, `${v + 3} － 2`, `${v} ＋ 1`, `${a + b} × 2`];
      const rights = pool.filter((x) => { const m = x.match(/(\d+) (.) (\d+)/)!; const [x1, o, x2] = [Number(m[1]), m[2], Number(m[3])]; return (o === '＋' ? x1 + x2 : o === '－' ? x1 - x2 : o === '×' ? x1 * x2 : x1 / x2) === v; });
      const wrongs = pool.filter((x) => !rights.includes(x));
      const rr = r.sample(rights, Math.min(3, rights.length)).slice(0, 3);
      if (rr.length < 2 || wrongs.length < 2) return again();
      return { cog: 'K', context: false, stem: `「${a} × ${b}」と 答えが 同じに なる 式を すべて えらぼう。`, ...mm(r, rr, r.sample(wrongs, 2).map((x) => [x, 'step-miss', '計算して 答えを たしかめよう。'] as [string, 'step-miss', string]), { missing: ['step-miss', '答えが 同じ 式が まだ あるよ。'] }), explain: `${a} × ${b} ＝ ${v}。同じ 答えに なる 式を えらびます。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const ex: { t: string; v: number }[] = [];
      let g = 0;
      while (ex.length < 4 && g++ < 60) {
        const a = r.int(3, 12), b = r.int(2, 9), op = r.pick(['＋', '×', '－']);
        const v = op === '＋' ? a + b : op === '×' ? a * b : a - b;
        if (v <= 0 || ex.some((e) => e.v === v)) continue;
        ex.push({ t: `${a} ${op} ${b}`, v });
      }
      if (ex.length < 4) return again();
      const sorted = [...ex].sort((x, y) => x.v - y.v);
      return { cog: 'A', context: false, stem: '答えが 小さい じゅんに、式を ならべよう。', ...od(r, sorted.map((e) => e.t), { firstLabel: '小さい', lastLabel: '大きい' }), explain: `答えは ${sorted.map((e) => e.v).join('、')}。` };
    },
  },
];

// ---------------- eq-pattern ----------------
const seq = (a: number, d: number, n: number) => Array.from({ length: n }, (_, i) => a + d * i);
const pattern: Tpl[] = [
  {
    name: 'next', f: (lv, r) => {
      const geo = lv === 3 && r.chance(0.5);
      const d = r.int(2, lv === 1 ? 5 : 9), dec = lv >= 2 && r.chance(0.4);
      const a0 = geo ? r.int(1, 4) : dec ? r.int(40, 90) : r.int(1, 20);
      const s = geo ? Array.from({ length: 5 }, (_, i) => a0 * 2 ** i) : seq(a0, dec ? -d : d, 5);
      if (s.some((x) => x < 0)) return again();
      const [p] = r.sample(NAMES, 1);
      return { cog: 'K', context: true, stem: `${p}さんが 数を じゅんに 書いていきます。${s.slice(0, 4).join('、')}、□。□ に 入る 数は いくつですか。`, ...nm(s[4]!, {}, [[s[3]! + (s[3]! - s[2]! > 0 ? s[2]! - s[1]! : 0) + 1, 'pattern-step', 'となりあう 数の ちがいを 調べよう。'], [geo ? s[3]! + s[1]! - s[0]! : s[3]! - 1, 'pattern-step', '数が ふえる（へる）ようすを 見つけよう。']]), explain: geo ? '前の 数の 2倍に なっています。' : `となりあう 数の ちがいは ${dec ? '－' : '＋'}${d}。` };
    },
  },
  {
    name: 'squares', f: (lv, r) => {
      const k = r.pick([3, 4, 5]), start = r.pick([1, 2]);
      const f = (n: number) => k * n + start, ask = r.int(7, 10);
      return { cog: 'A', context: true, stem: `ぼうで 同じ 形を 横に つなげて いきます。つなげる 数と ぼうの 数の 関係を 表に しました。${ask}こ つなげたとき、ぼうは なん本 いりますか。`, figure: { type: 'table', head: ['つなげた 数（こ）', '1', '2', '3', '4'], rows: [['ぼうの 数（本）', f(1), f(2), f(3), f(4)]] }, ...nm(f(ask), {}, [[f(ask - 1), 'pattern-step', '数が 1つ ふえると ぼうは なん本 ふえるか 見つけよう。'], [k * ask, 'pattern-mult', `${start} 本 ぶんを わすれていないかな。`]]), explain: `1こ ふえるごとに ${k}本 ふえます。${ask}こ では ${k} × ${ask} ＋ ${start} ＝ ${f(ask)}本。` };
    },
  },
  {
    name: 'rule', f: (lv, r) => {
      const d = r.int(2, 7), a = r.int(2, 9), s = seq(a, d, 4);
      return { cog: 'A', context: false, stem: `数が ${s.join('、')}、… と ならんでいます。きまりを 言いあらわした ものは どれですか。`, ...mc(r, `となりあう 数は、${d}ずつ ふえている`, [[`となりあう 数は、${d + 1}ずつ ふえている`, 'pattern-step', 'となりあう 数の ひき算で ちがいを たしかめよう。'], [`前の 数の ${d}倍に なっている`, 'pattern-mult', 'たし算か かけ算か、数を あてはめて たしかめよう。'], [`前の 数に ${a}を たしている`, 'pattern-step', 'ふえる 数は いつも 同じ かな。']]), explain: `${s[1]} － ${s[0]} ＝ ${d}、${s[2]} － ${s[1]} ＝ ${d}。いつも ${d}ずつ ふえています。` };
    },
  },
  {
    name: 'cont', f: (lv, r) => {
      const d = r.int(2, 9), a = r.int(1, 9), s = seq(a, d, 5);
      const cards = [s[3]!, s[4]!, s[3]! + 1, s[4]! + d + 1].map(String);
      return { cog: 'A', context: false, stem: `${s.slice(0, 3).join('、')}、□、□ と つづく きまりが あります。□ に カードを ドラッグして 入れよう。`, ...slotsFixed(r, '□ 、 □', cards, [String(s[3]), String(s[4])]), explain: `${d}ずつ ふえているので、つぎは ${s[3]}、その つぎは ${s[4]}。` };
    },
  },
  {
    name: 'inverse', f: (lv, r) => {
      const k = r.int(2, 5), add = r.chance(0.5), a = r.int(2, 9);
      const f = (x: number) => (add ? x + a : x * k);
      const xs = [2, 3, 5, 7];
      const out = r.int(4, 9);
      const x = out;
      return { cog: 'A', context: true, stem: `「入れた 数に ${add ? `${a}を たす` : `${k}を かける`}」と 出てくる 機械です。表の ア に あてはまる 数は いくつですか。`, figure: { type: 'table', head: ['入れた 数', ...xs.slice(0, 3).map(String), 'ア'], rows: [['出てきた 数', ...xs.slice(0, 3).map((v) => f(v)), f(x)]] }, ...nm(x, {}, [[f(f(x)), 'inverse-op', '出てきた 数から、した ことを もどして もとの 数を もとめよう。'], [add ? f(x) + a : f(x) / k - 1, 'inverse-op', '出てきた 数から 入れた 数を もとめるので、ぎゃくの 計算を するよ。']]), explain: `出てきた 数 ${f(x)} から ${add ? `${a}を ひく` : `${k}で わる`}と ${x}。` };
    },
  },
  {
    name: 'dots', f: (_lv, r) => {
      const n = r.int(5, 9);
      return { cog: 'R', context: true, stem: `おはじきを 正方形に ならべます。1だんの 正方形は 1こ、2だんの 正方形は 4こ、3だんの 正方形は 9こ、…。${n}だんの 正方形には おはじきが ぜんぶで なんこ いりますか。`, ...nm(n * n, {}, [[n * 2, 'pattern-mult', 'ふえ方が だんだん 大きくなる きまりだよ。'], [n * (n - 1), 'pattern-step', '1、4、9 と 同じ 数を 2回かける きまりだよ。']]), explain: `1だん＝1×1、2だん＝2×2、3だん＝3×3。${n}だんは ${n} × ${n} ＝ ${n * n}。` };
    },
  },
  {
    name: 'reason', f: (_lv, r) => {
      const d = r.int(2, 6), a0 = r.int(1, 8), s = seq(a0, d, 4);
      return { cog: 'R', context: false, stem: `「前の 数に ${d}を たす」という きまりで できている 数の ならびは どれですか。`, ...mc(r, s.join('、'), [[seq(a0, d + 1, 4).join('、'), 'pattern-step', 'となりあう 数の ちがいを たしかめよう。'], [s.map((x, i) => (i === 3 ? x + 1 : x)).join('、'), 'pattern-step', '3番目から 4番目の ちがいも たしかめよう。'], [s.map((_, i) => a0 * (i + 1)).join('、'), 'pattern-mult', 'たし算の きまりか かけ算の きまりか 見分けよう。']]), reason: { prompt: 'そう 考えた 理由を えらぼう', choices: ['となりあう 数の ちがいが、どこも 同じ だから', 'はじめの 数が 小さい から', '数が だんだん 大きく なっているから'], correct: 0 }, explain: `${s.join('、')} は どこも ちがいが ${d}。` };
    },
  },
];

export const genEqMissing = makeGen('eq-missing', missing);
export const genEqModel = makeGen('eq-model', model);
export const genEqPattern = makeGen('eq-pattern', pattern);
void fmt;
