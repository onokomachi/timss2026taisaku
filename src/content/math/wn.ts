/** 整数（wn）：位取り・たし算ひき算・かけ算わり算・数の性質・組み合わせ */
import { makeGen, mc, mm, nm, od, st, slotsEq, slotsBest, fmt, NAMES, again, sum, why, type Tpl } from './gen';
import type { Rng } from '../../lib/rng';

const digs = (n: number) => String(n).split('').map(Number);
const PLACES = ['一', '十', '百', '千', '万', '十万'];
const KAN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const TOWNS = ['みどり町', 'さくら市', 'ひがし村', 'うみのみえる町', 'かわぞいの町'];

function toKanji(n: number): string {
  const d = digs(n).reverse();
  const unit = ['', '十', '百', '千', '万', '十万'];
  let s = '';
  for (let i = d.length - 1; i >= 0; i--) {
    if (i === 5) { s += `${KAN[d[5]!]}十`; continue; }
    if (d[i] === 0) continue;
    if (i === 4) { s += `${KAN[d[4]!]}万`; continue; }
    s += (d[i] === 1 && i > 0 && i < 4 ? '' : KAN[d[i]!]) + unit[i];
  }
  return s;
}
const rndDigits = (r: Rng, k: number, zeros: boolean) => {
  let n = 0;
  for (let i = 0; i < k; i++) n = n * 10 + (i === 0 ? r.int(1, 9) : zeros && r.chance(0.3) ? 0 : r.int(0, 9));
  return n;
};

// ---------------- wn-place ----------------
const place: Tpl[] = [
  {
    name: 'digit', f: (lv, r) => {
      const nd = lv + 3, num = rndDigits(r, nd, false), p = r.int(1, nd - 1);
      const d = digs(num)[nd - 1 - p]!;
      const nb = [digs(num)[nd - p], digs(num)[nd - 2 - p]].filter((x): x is number => x !== undefined);
      const town = r.pick(TOWNS);
      return {
        cog: 'K', context: true, stem: `${town}の 人口は ${fmt(num)}人です。${PLACES[p]}の位の 数字は いくつですか。`,
        ...nm(d, {}, nb.map((v) => [v, 'place-shift', `${PLACES[p]}の位は、右から ${p + 1}番目の 数字だよ。となりの 位と まちがえないように。`] as [number, 'place-shift', string])),
        explain: `右から ${p + 1}番目が ${PLACES[p]}の位。${fmt(num)} の ${PLACES[p]}の位は ${d} です。`,
      };
    },
  },
  {
    name: 'kanji', f: (lv, r) => {
      const nd = lv + 3;
      const num0 = rndDigits(r, nd, true);
      let num = num0;
      if (!digs(num).includes(0)) num = Math.floor(num / 100) * 100 + (num % 10);
      const ds = digs(num).filter((x) => x !== 0);
      const noZero = Number(ds.join(''));
      return {
        cog: 'K', context: true, stem: `ある 町の 人口は「${toKanji(num)}人」です。数字で かくと いくつですか。`,
        ...nm(num, {}, [[noZero, 'zero-slip', '0が ある 位を とばして かいていないかな。位を 左から 1つずつ たしかめよう。'], [noZero * 10, 'zero-slip', '位を 1つずつ たしかめて、0の ある 位には 0を かこう。']]),
        explain: `「${toKanji(num)}」を 位ごとに 数字に して、0の 位に 0を かくと ${num}。`,
      };
    },
  },
  {
    name: 'compare', f: (lv, r) => {
      const nd = lv + 3, big = r.chance(0.5);
      const base = rndDigits(r, nd, false);
      const set = new Set<number>([base]);
      let guard = 0;
      while (set.size < 4 && guard++ < 50) {
        const k = r.int(0, nd - 2), delta = r.int(1, 9) * 10 ** k * (r.chance(0.5) ? 1 : -1);
        const v = base + delta;
        if (v >= 10 ** (nd - 1) && v < 10 ** nd) set.add(v);
      }
      if (set.size < 4) return again();
      const arr = [...set];
      const best = big ? Math.max(...arr) : Math.min(...arr);
      return {
        cog: 'K', context: true, stem: `4つの 町の 人口を くらべます。${big ? 'いちばん 多い' : 'いちばん 少ない'} 人口は どれですか。`,
        ...mc(r, `${fmt(best)}人`, arr.filter((v) => v !== best).map((v) => [`${fmt(v)}人`, 'compare-order', '大きい 位から じゅんに くらべよう。同じ 数字の ときは、つぎの 位を 見るよ。'] as [string, 'compare-order', string]), { order: 'num' }),
        explain: `大きい 位から じゅんに くらべます。${big ? '大きい' : '小さい'} ほうは ${fmt(best)} です。`,
      };
    },
  },
  {
    name: 'cards', w: 1.4, f: (lv, r) => {
      const four = r.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
      const kind = lv === 1 ? 'max' : lv === 2 ? 'min' : 'closest';
      if (kind === 'closest') {
        const target = r.pick([1000, 2000, 3000, 4000, 5000, 6000, 7000]);
        // 解説は この 問題の カードから 計算する（どの カードでも 正しい 文に なるように）
        let low = -1, high = -1; // target より 小さい がわで いちばん 大きい 数／target 以上で いちばん 小さい 数
        const perm = (rest: number[], acc: number[]) => {
          if (rest.length === 0) {
            if (acc[0] === 0) return;
            const v = Number(acc.join(''));
            if (v < target && v > low) low = v;
            if (v >= target && (high < 0 || v < high)) high = v;
            return;
          }
          rest.forEach((d, i) => perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, d]));
        };
        perm(four, []);
        const parts: string[] = [];
        if (low >= 0) parts.push(`${target} より 小さい がわで いちばん 近いのは ${low}（ちがい ${target - low}）`);
        if (high >= 0) parts.push(`${target} より 大きい がわで いちばん 近いのは ${high}（ちがい ${high - target}）`);
        const best = low < 0 ? high : high < 0 ? low : (target - low <= high - target ? low : high);
        return {
          cog: 'R', context: true, stem: `${four.join('、')} の カードを □□□□ に ならべて、${target} に いちばん 近い 数を 作ろう。`,
          ...slotsBest(r, '□□□□', four.map(String), `closest:${target}`),
          explain: low >= 0 && high >= 0 && target - low === high - target
            ? `${parts.join('。')}。ちがいが 同じ なので、どちらも 正解です。`
            : `${parts.join('。')}。ちがいが 小さい ${best} が いちばん 近い 数です。`,
        };
      }
      return {
        cog: 'K', context: true, stem: `${four.join('、')} の カードを □□□□ に ならべて、いちばん ${kind === 'max' ? '大きい' : '小さい'} 4けたの 数を 作ろう。${kind === 'min' ? '（いちばん 左に 0は おけません）' : ''}`,
        ...slotsBest(r, '□□□□', four.map(String), kind),
        explain: kind === 'max' ? '大きい 数字ほど 左の 位に おくと 大きく なります。' : '小さい 数字ほど 左に おきます。ただし 左はしに 0は おけないので、0の つぎに 小さい 数を 左はしに。',
      };
    },
  },
  {
    // DESIGN.md 7章 例1：3,7,0,5 → 5000に近い数 5037
    name: 'ex1', w: 0.25, lv: [3], f: (_lv, r) => ({
      cog: 'R', context: true, stem: '3、7、0、5 の カードを □□□□ に ならべて、5000 に いちばん 近い 数を 作ろう。',
      ...slotsBest(r, '□□□□', ['3', '7', '0', '5'], 'closest:5000'),
      explain: '5000に近いのは 4□□□ か 5□□□。4が ないので 5□□□。のこりを 小さい 順に 0、3、7 → 5037。',
    }),
  },
  {
    name: 'numline', f: (lv, r) => {
      const unit = r.pick(lv === 1 ? [10] : lv === 2 ? [10, 100, 1000] : [100, 1000, 10000]);
      const span = unit * 10, min = span * (lv === 1 ? 0 : r.int(0, 9)), k = r.int(1, 9), pt = min + k * unit;
      return {
        cog: 'A', context: false, stem: '数直線で、ア の 目もりが 表す 数は いくつですか。（左はしと 右はしの 数が かいてあります）',
        figure: { type: 'svg', name: 'numberline', params: { min, max: min + span, step: span, sub: 10, point: pt, mark: 'ア' } },
        ...nm(pt, {}, [[k, 'numline-scale', '目もりを かぞえた 数では なくて、1目もりが いくつぶんかを 先に 見つけよう。'], [min + k, 'numline-scale', `左はしと 右はしの 数の ちがいを 10で わると、1目もりの 大きさが 分かるよ。`]]),
        explain: `左はしから 右はしまでが ${fmt(span)}。10に 分かれているので 1目もりは ${fmt(unit)}。ア は 左から ${k}目もり目で ${fmt(pt)}。`,
      };
    },
  },
  {
    name: 'same', f: (lv, r) => {
      const nd = lv + 3, num = rndDigits(r, nd, true), d = digs(num);
      const exp = d.map((x, i) => x * 10 ** (nd - 1 - i)).filter((x) => x > 0);
      const kan = toKanji(num);
      const cnt = d.map((x, i) => (x > 0 ? `${fmt(10 ** (nd - 1 - i))}が ${x}こ` : '')).filter(Boolean);
      const rights = [exp.map(fmt).join(' ＋ '), kan, cnt.join('と ')];
      // 2つの数字の 位置を 入れかえた 数
      const wrongs: string[] = [];
      for (let t = 0; t < 12 && wrongs.length < 2; t++) {
        const i = r.int(0, nd - 2), e = [...d];
        [e[i], e[i + 1]] = [e[i + 1]!, e[i]!];
        const m = Number(e.join(''));
        if (m === num || e[0] === 0) continue;
        const form = r.pick([0, 1]);
        const txt = form === 0 ? e.map((x, j) => x * 10 ** (nd - 1 - j)).filter((x) => x > 0).map(fmt).join(' ＋ ') : toKanji(m);
        if (!wrongs.includes(txt) && !rights.includes(txt)) wrongs.push(txt);
      }
      if (wrongs.length < 2) return again();
      return {
        cog: 'K', context: false, stem: `${fmt(num)} と 同じ 大きさを あらわす ものを すべて えらぼう。`,
        ...mm(r, r.sample(rights, 2), wrongs.map((w) => [w, 'place-shift', '位ごとに ばらして たしかめよう。'] as [string, 'place-shift', string]), { missing: ['place-shift', 'まだ 同じ 大きさの ものが あるよ。位ごとに たしかめよう。'] }),
        explain: `${fmt(num)} を 位ごとに ばらすと ${exp.map(fmt).join(' ＋ ')}。同じに なるものを えらびます。`,
      };
    },
  },
  {
    name: 'order', f: (lv, r) => {
      const nd = lv + 3, base = rndDigits(r, nd, false), set = new Set<number>([base]);
      let g = 0;
      while (set.size < 4 && g++ < 60) { const v = base + r.int(-9, 9) * 10 ** r.int(0, nd - 2); if (v >= 10 ** (nd - 1) && v < 10 ** nd) set.add(v); }
      if (set.size < 4) return again();
      const sorted = [...set].sort((a, b) => a - b);
      return {
        cog: 'K', context: true, stem: '4つの 町の 人口を、小さい 町から じゅんに ならべよう。',
        ...od(r, sorted.map((v) => `${fmt(v)}人`), { firstLabel: '少ない', lastLabel: '多い' }),
        explain: '大きい 位から じゅんに くらべて ならべます。',
      };
    },
  },
  {
    name: 'tenx', f: (lv, r) => {
      const k = r.pick(lv === 1 ? [10] : [10, 100]), x = r.int(2, 9) * (lv === 3 ? 100 : 10) + r.int(0, 9) * (lv === 3 ? 10 : 1);
      const mul = r.chance(0.5);
      return mul
        ? { cog: 'A', context: true, stem: `ある 数を ${k}倍すると ${fmt(x * k)} に なりました。もとの 数は いくつですか。`, ...nm(x, {}, [[x * k * k, 'op-confuse', 'もとの数を もとめるので、かけ算の ぎゃくの わり算を つかおう。']]), explain: `${k}倍して ${fmt(x * k)} だから、もとの数は ${fmt(x * k)} ÷ ${k} ＝ ${x}。` }
        : { cog: 'A', context: true, stem: `ある 数を ${k}で わると ${fmt(x)} に なりました。もとの 数は いくつですか。`, ...nm(x * k, {}, [[Math.floor(x / k), 'op-confuse', 'もとの数を もとめるので、わり算の ぎゃくの かけ算を つかおう。']]), explain: `${k}で わって ${fmt(x)} だから、もとの数は ${fmt(x)} × ${k} ＝ ${fmt(x * k)}。` };
    },
  },
];

// ---------------- wn-addsub ----------------
const noBorrow = (a: number, b: number) => { const x = digs(a).reverse(), y = digs(b).reverse(); return Number(x.map((d, i) => { const e = y[i] ?? 0; return d >= e ? d - e : e - d; }).reverse().join('')); };
const noCarry = (a: number, b: number) => { const x = digs(a).reverse(), y = digs(b).reverse(); const L = Math.max(x.length, y.length); return Number(Array.from({ length: L }, (_, i) => ((x[i] ?? 0) + (y[i] ?? 0)) % 10).reverse().join('')); };
const forgotLend = (a: number, b: number) => { const x = digs(a).reverse(), y = digs(b).reverse(); return Number(x.map((d, i) => { const e = y[i] ?? 0; return d < e ? d + 10 - e : d - e; }).reverse().join('')); };

const subStory = (r: Rng, a: number, b: number): [string, string] => {
  const [p, q] = r.sample(NAMES, 2);
  return r.pick<[string, string]>([
    [`${p}さんは ${fmt(a)}円 もっています。${fmt(b)}円の 本を 買うと、のこりは いくらですか。`, `もっている お金から 本の ねだんを ひきます。`],
    [`ある 学校の 児童は 今年 ${fmt(a)}人、去年は ${fmt(b)}人でした。今年は 去年より なん人 多いですか。`, '多い 数は、ひき算で もとめます。'],
    [`${p}さんと ${q}さんは カードを ${fmt(a)}まい あつめる ことに しました。今 ${fmt(b)}まい あつまっています。あと なんまい ひつようですか。`, 'ぜんぶの 数から あつまった 数を ひきます。'],
  ]);
};

const addsub: Tpl[] = [
  {
    name: 'sub', f: (lv, r) => {
      const a = lv === 1 ? r.int(300, 999) : lv === 2 ? r.int(2000, 9999) : r.int(2, 9) * 1000 + r.int(0, 9) , b = lv === 1 ? r.int(100, 800) : r.int(1000, 8999);
      let A = a, B = b;
      if (lv === 3) { A = r.int(2, 9) * 1000 + r.int(0, 9) ; B = r.int(1000, A - 1); }
      if (A <= B) return again();
      const need = digs(A).reverse().some((d, i) => d < (digs(B).reverse()[i] ?? 0));
      if (!need) return again();
      return {
        cog: 'K', context: false, stem: `${fmt(A)} － ${fmt(B)} ＝ □`,
        ...nm(A - B, {}, [[noBorrow(A, B), 'col-diff', 'ひけない 位は、となりの 位から 1 かりて 10 に して ひこう。小さい 数から 大きい 数は ひけないよ。'], [forgotLend(A, B), 'borrow-forget', '1 かりた あとの 位は、1 へらして 計算しよう。']]),
        explain: `ひけない 位は となりの 位から 1 かりて 計算します。${fmt(A)} － ${fmt(B)} ＝ ${fmt(A - B)}。`,
      };
    },
  },
  {
    name: 'add', f: (lv, r) => {
      const A = lv === 1 ? r.int(200, 700) : r.int(1000, 6999), B = lv === 1 ? r.int(100, 600) : r.int(1000, 6999);
      const carry = digs(A).reverse().some((d, i) => d + (digs(B).reverse()[i] ?? 0) >= 10);
      if (!carry) return again();
      return {
        cog: 'K', context: false, stem: `${fmt(A)} ＋ ${fmt(B)} ＝ □`,
        ...nm(A + B, {}, [[noCarry(A, B), 'carry-forget', '10 に なったら、となりの 位に 1 くり上げよう。']]),
        explain: `くり上がりに 気をつけて 計算します。${fmt(A)} ＋ ${fmt(B)} ＝ ${fmt(A + B)}。`,
      };
    },
  },
  {
    name: 'story', w: 1.5, f: (lv, r) => {
      const a = lv === 1 ? r.int(500, 999) : r.int(2000, 9999), b = lv === 1 ? r.int(100, 499) : r.int(1000, 1999 + (lv - 2) * 4000);
      if (a <= b) return again();
      const [stem, how] = subStory(r, a, b);
      return { cog: 'A', context: true, stem, ...nm(a - b, {}, [[a + b, 'op-confuse', 'ひき算で もとめる 場面かな。たすのか ひくのか 考えよう。'], [noBorrow(a, b), 'col-diff', 'ひき算は 1かりて 10に して 計算しよう。']]), explain: `${how}${fmt(a)} － ${fmt(b)} ＝ ${fmt(a - b)}。` };
    },
  },
  {
    name: 'three', f: (lv, r) => {
      const nums = [0, 1, 2].map(() => (lv === 1 ? r.int(100, 400) : r.int(500, 2800)));
      const [p] = r.sample(NAMES, 1);
      const total = sum(nums);
      return {
        cog: 'A', context: true, stem: `${p}さんの 学校の 図書室で、月曜日は ${fmt(nums[0]!)}さつ、火曜日は ${fmt(nums[1]!)}さつ、水曜日は ${fmt(nums[2]!)}さつの 本が かりられました。3日間で ぜんぶで なんさつですか。`,
        ...nm(total, {}, [[nums[0]! + nums[1]!, 'step-miss', '3日間 ぜんぶを たそう。2日分で 止まっていないかな。'], [noCarry(nums[0]! + nums[1]!, nums[2]!), 'carry-forget', 'くり上がりを わすれずに。']]),
        explain: `3つの 数を たします。${fmt(nums[0]!)} ＋ ${fmt(nums[1]!)} ＋ ${fmt(nums[2]!)} ＝ ${fmt(total)}。`,
      };
    },
  },
  {
    name: 'biggest', f: (lv, r) => {
      const ex = Array.from({ length: 4 }, () => {
        const a = r.int(lv === 1 ? 200 : 1000, lv === 1 ? 900 : 9000), b = r.int(lv === 1 ? 100 : 500, lv === 1 ? 800 : 5000), add = r.chance(0.5);
        if (!add && a <= b) return null;
        return { t: `${fmt(a)} ${add ? '＋' : '－'} ${fmt(b)}`, v: add ? a + b : a - b, first: a };
      });
      if (ex.some((x) => !x)) return again();
      const e = ex as { t: string; v: number; first: number }[];
      const vs = e.map((x) => x.v);
      const best = Math.max(...vs);
      if (vs.filter((v) => v === best).length > 1 || new Set(vs).size < 4) return again();
      return {
        cog: 'A', context: false, stem: '答えが いちばん 大きく なる 式は どれですか。（計算して くらべよう）',
        ...mc(r, e[vs.indexOf(best)]!.t, e.filter((x) => x.v !== best).map((x) => [x.t, 'step-miss', 'ぜんぶ 計算してから くらべよう。式の 見た目だけで きめないでね。'] as [string, 'step-miss', string])),
        explain: `ぜんぶ 計算して くらべると、いちばん 大きい 答えは ${fmt(best)} です。`,
      };
    },
  },
  {
    name: 'cardsum', w: 1.3, f: (lv, r) => {
      const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], lv === 3 ? 5 : 4);
      if (lv === 3) {
        return { cog: 'R', context: true, stem: `${ds.join('、')} の カードを □□□ － □□ に 入れて、答えが いちばん 大きく なるように しよう。`, ...slotsBest(r, '□□□ － □□', ds.map(String), 'max'), explain: '引かれる数を いちばん 大きく、引く数を いちばん 小さく します。' };
      }
      const mx = r.chance(0.5);
      return {
        cog: 'R', context: true, stem: `${ds.join('、')} の カードを □□ ＋ □□ に 入れて、答えが いちばん ${mx ? '大きく' : '小さく'} なるように しよう。`,
        ...slotsBest(r, '□□ ＋ □□', ds.map(String), mx ? 'max' : 'min'),
        explain: `十の位に ${mx ? '大きい' : '小さい'} 数を 2まい おくと 答えが ${mx ? '大きく' : '小さく'} なります。`,
      };
    },
  },
  {
    name: 'multi', f: (_lv, r) => {
      const T = r.pick([3000, 5000, 7000]);
      const ex = Array.from({ length: 5 }, () => { const add = r.chance(0.6), a = r.int(1000, 6000), b = r.int(1000, 4000); return add ? { t: `${fmt(a)} ＋ ${fmt(b)}`, v: a + b } : a > b ? { t: `${fmt(a)} － ${fmt(b)}`, v: a - b } : { t: `${fmt(b)} － ${fmt(a)}`, v: b - a }; });
      const rights = ex.filter((x) => x.v > T), wrongs = ex.filter((x) => x.v <= T);
      if (rights.length < 2 || rights.length > 3 || ex.some((x) => Math.abs(x.v - T) < 300)) return again();
      return { cog: 'A', context: false, stem: `答えが ${fmt(T)} より 大きく なる 式を すべて えらぼう。`, ...mm(r, rights.map((x) => x.t), wrongs.map((x) => x.t), { missing: ['step-miss', 'まだ 大きい 答えの 式が あるよ。ぜんぶ 計算して たしかめよう。'], extra: ['step-miss', '答えが 大きくならない 式が まざっているよ。計算して たしかめよう。'] }), explain: `それぞれ 計算します。${fmt(T)}より 大きいのは ${rights.map((x) => fmt(x.v)).join('、')}。` };
    },
  },
];

// ---------------- wn-muldiv ----------------
const mulNoCarry = (a: number, k: number) => Number(digs(a).map((d) => (d * k) % 10).join(''));
const GOODS: [string, string, string][] = [['えんぴつ', '本', '円'], ['ノート', 'さつ', '円'], ['あめ', 'こ', '円'], ['シール', 'まい', '円']];

const muldiv: Tpl[] = [
  {
    name: 'mul3', f: (lv, r) => {
      const a = lv === 1 ? r.int(12, 45) : r.int(123, 489), k = r.int(3, lv === 1 ? 5 : 9);
      const [g, u] = r.pick(GOODS);
      return {
        cog: 'K', context: true, stem: `${g}は 1${u}が ${a}円です。${k}${u}分の 代金は いくらですか。`,
        ...nm(a * k, {}, [[mulNoCarry(a, k), 'mul-carry', '位ごとに かけたあとの くり上がりを わすれずに たそう。'], [a + k, 'op-confuse', 'かけ算の 場面だよ。']]),
        explain: `${a} × ${k} ＝ ${a * k}。`,
      };
    },
  },
  {
    name: 'mul2', f: (lv, r) => {
      const a = r.int(12, lv === 1 ? 30 : 89), b = r.int(12, lv === 1 ? 25 : 79);
      if (b % 10 === 0) return again();
      const part = a * (b % 10) + a * Math.floor(b / 10);
      return {
        cog: 'K', context: true, stem: `1箱に ${a}こずつ はいった クッキーが ${b}箱 あります。クッキーは ぜんぶで なんこですか。`,
        ...nm(a * b, {}, [[part, 'partial-shift', '十の位の かけ算は、答えを 1けた 左に ずらして（10倍して）たそう。']]),
        explain: `${a} × ${b % 10} ＝ ${a * (b % 10)}、${a} × ${Math.floor(b / 10) * 10} ＝ ${a * Math.floor(b / 10) * 10}。たして ${a * b}。`,
      };
    },
  },
  {
    name: 'divr', f: (lv, r) => {
      const d = r.int(3, lv === 1 ? 6 : 9), q = r.int(4, lv === 3 ? 90 : 12), rem = r.int(1, d - 1), n = d * q + rem;
      const [a] = r.sample(NAMES, 1);
      const askRem = r.chance(0.5);
      return {
        cog: 'A', context: true, stem: `${a}さんは あめを ${n}こ もっています。${d}人に 同じ 数ずつ くばると、${askRem ? 'あまりは なんこ' : '1人分は なんこ'} ですか。`,
        ...(askRem ? nm(rem, {}, [[q, 'remainder-big', '「あまり」は わった あとに のこった 数だよ。']]) : nm(q, {}, [[rem, 'remainder-big', '1人分は わり算の 答え（商）。あまりでは ないよ。'], [q + 1, 'remainder-ignore', 'あまりは くばれないので 1人分には 入れないよ。']])),
        explain: `${n} ÷ ${d} ＝ ${q} あまり ${rem}。${askRem ? `あまりは ${rem}こ。` : `1人分は ${q}こ。`}`,
      };
    },
  },
  {
    name: 'bags', f: (lv, r) => {
      const per = r.int(3, 8), k = r.int(3, lv === 1 ? 7 : 12), rem = r.int(1, per - 1), n = per * k + rem;
      const [p] = r.sample(NAMES, 1);
      return {
        cog: 'A', context: true, stem: `${p}さんは いちごを ${n}こ とりました。${per}こずつ ふくろに 入れます。ふくろは なんまい ひつようですか。`,
        ...mc(r, `${k + 1}まい`, [[`${k}まい`, 'remainder-ignore', `あまった ${rem}こも ふくろに 入れるから、ふくろが もう1まい いるよ。`], [`${k + 2}まい`, 'remainder-ignore', 'ふくろは 1まい ふやせば たりるよ。'], [`${rem}まい`, 'remainder-big', 'あまりは ふくろの 数では ないよ。']], { order: 'num' }),
        explain: `${n} ÷ ${per} ＝ ${k} あまり ${rem}。あまった ${rem}こを 入れる ふくろも いるので ${k + 1}まい。`,
      };
    },
  },
  {
    name: 'divrem', f: (lv, r) => {
      const d = r.int(3, 9), q = r.int(lv === 1 ? 3 : 4, 9), rem = r.int(1, d - 1), n = d * q + rem;
      if (n < 10 || n > 99 || q >= 10) return again();
      const cards = [...digs(n), d, q, rem].map(String);
      return {
        cog: 'A', context: false, stem: `カードを □に 入れて、わり算の 式を 完成させよう。`,
        ...slotsEq(r, '□□ ÷ □ ＝ □ あまり □', cards),
        explain: `${n} ÷ ${d} ＝ ${q} あまり ${rem}。たしかめ算：${d} × ${q} ＋ ${rem} ＝ ${n}。`,
      };
    },
  },
  {
    name: 'sort', f: (_lv, r) => {
      const T = r.pick([40, 60, 100, 200]);
      const pairs: [string, number][] = [];
      const seen = new Set<string>();
      let g = 0;
      while (pairs.length < 6 && g++ < 80) {
        const a = r.int(3, 19), b = r.int(2, 9), mul = r.chance(0.6);
        const t = mul ? `${a} × ${b}` : `${a * b} ÷ ${b}`;
        const v = mul ? a * b : a;
        if (v === T || seen.has(t)) continue;
        seen.add(t); pairs.push([t, v > T ? 0 : 1]);
      }
      if (pairs.length < 6) return again();
      return { cog: 'K', context: false, stem: `答えが ${T} より 大きい 式と 小さい 式に 分けよう。`, ...st(r, [`${T} より 大きい`, `${T} より 小さい`], pairs), explain: `それぞれ 計算して ${T} と くらべます。` };
    },
  },
  {
    name: 'mulwide', f: (lv, r) => {
      const a = r.int(105, 480), k = r.int(3, 8);
      const [p, q] = r.sample(NAMES, 2);
      return { cog: 'A', context: true, stem: `${p}さんと ${q}さんの クラスで 1人 ${a}円ずつ 集めます。${k}人 分では ぜんぶで いくらですか。`, ...nm(a * k, {}, [[mulNoCarry(a, k), 'mul-carry', '百の位・十の位の くり上がりも わすれずに。']]), explain: `${a} × ${k} ＝ ${a * k}。` };
    },
  },
];

// ---------------- wn-props ----------------
const props: Tpl[] = [
  {
    name: 'parity', f: (lv, r) => {
      const odd = r.chance(0.5), nums = new Set<number>();
      while (nums.size < 4) nums.add(r.int(11, lv === 1 ? 99 : 999));
      const arr = [...nums];
      const pick = arr.filter((x) => (x % 2 === 1) === odd);
      if (pick.length !== 1) return again();
      return {
        cog: 'K', context: true, stem: `バスの 番号の うち、${odd ? '奇数' : '偶数'}は どれですか。`,
        ...mc(r, `${pick[0]}番`, arr.filter((x) => x !== pick[0]).map((x) => [`${x}番`, 'odd-even', `一の位で 見分けよう。一の位が 0、2、4、6、8 なら 偶数、1、3、5、7、9 なら 奇数。`] as [string, 'odd-even', string]), { order: 'num' }),
        explain: `一の位が ${odd ? '1、3、5、7、9' : '0、2、4、6、8'} の 数が ${odd ? '奇数' : '偶数'}。${pick[0]} が あてはまります。`,
      };
    },
  },
  {
    name: 'divisors', f: (lv, r) => {
      const n = r.pick(lv === 1 ? [6, 8, 9, 10, 12] : lv === 2 ? [12, 15, 16, 18, 20, 24] : [24, 28, 30, 36, 40, 48]);
      const divs = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0);
      const wrong = [n * 2, n + 1, 5, 7, Math.floor(n / 2) + 1].filter((x) => !divs.includes(x) && x > 0);
      const rights = r.sample(divs, Math.min(3, divs.length));
      return {
        cog: 'K', context: false, stem: `${n} を わりきれる 数（約数）を すべて えらぼう。`,
        ...mm(r, rights.length >= 2 ? rights.map(String) : divs.map(String), [...new Set(wrong)].slice(0, 3).map((x) => [String(x), 'mult-factor', `${n}を ${x}で わってみよう。あまりが 出たら 約数ではないよ。`] as [string, 'mult-factor', string]), { missing: ['mult-factor', '約数は まだ あるよ。1 から じゅんに わってみよう。'] }),
        explain: `${n} を わって あまりが 0 に なる 数が 約数。${divs.join('、')} が あります。`,
      };
    },
  },
  {
    name: 'round', f: (lv, r) => {
      const unit = r.pick(lv === 1 ? [10, 100] : [10, 100, 1000]), num = r.int(1100, lv === 3 ? 98999 : 9899);
      const name = { 10: '十', 100: '百', 1000: '千' }[unit]!;
      const lowerDigit = Math.floor((num % unit) / (unit / 10));
      if (lowerDigit === 5 && r.chance(0.5)) return again();
      const rounded = Math.round(num / unit) * unit, floor = Math.floor(num / unit) * unit, ceil = Math.ceil(num / unit) * unit;
      if (rounded === num) return again();
      const diag: [number, 'round-floor' | 'round-ceil', string][] = [];
      if (rounded !== floor) diag.push([floor, 'round-floor', `${name}の 位の ひとつ下の 位を 見よう。5 以上なら 切り上げるよ。`]);
      if (rounded !== ceil) diag.push([ceil, 'round-ceil', `${name}の 位の ひとつ下の 位を 見よう。4 以下なら 切りすてるよ。`]);
      return {
        cog: 'K', context: true, stem: `ある 町の 人口は ${fmt(num)}人です。${name}の位までの がい数に すると、およそ なん人ですか。（四捨五入）`,
        ...nm(rounded, {}, diag),
        explain: `${name}の位の ひとつ下の 位の 数字が ${lowerDigit} なので ${lowerDigit >= 5 ? '切り上げ' : '切りすて'}。およそ ${fmt(rounded)}人。`,
      };
    },
  },
  {
    name: 'estimate', f: (lv, r) => {
      const a = r.int(2, 9) * 100 + r.int(1, 9) * (r.chance(0.5) ? 10 : 1) - (r.chance(0.5) ? 0 : 0), b = r.int(2, 9) * 100 + r.int(11, 99);
      const ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100;
      const est = ra + rb;
      if (a % 100 === 50 || b % 100 === 50) return again();
      const [p] = r.sample(NAMES, 1);
      return {
        cog: 'A', context: true, stem: `${p}さんは ${a}円の 本と ${b}円の ノートを 買います。千円で たりるかを たしかめるために、百の位までの がい数に して およその 代金を 見つもります。およそ いくらですか。`,
        ...mc(r, `${fmt(est)}円`, [[`${fmt(a + b)}円`, 'estimate-exact', 'がい数に してから たそう。ぴったりの 数では ないよ。'], [`${fmt(est + 100)}円`, 'round-place', '四捨五入を 百の位で やりなおそう。'], [`${fmt(est - 100)}円`, 'round-place', '四捨五入を 百の位で やりなおそう。'], [`${fmt(Math.floor(a / 100) * 100 + Math.floor(b / 100) * 100)}円`, 'round-floor', '切り捨てでは なくて 四捨五入だよ。']], { order: 'num' }),
        explain: `${a} は およそ ${ra}、${b} は およそ ${rb}。ぜんぶで およそ ${fmt(est)}円。`,
      };
    },
  },
  {
    name: 'multiple', f: (lv, r) => {
      const m = r.pick(lv === 1 ? [3, 4, 5] : [6, 7, 8, 9]), lo = r.int(2, 6) * 10 + r.int(0, 9);
      const ans = Math.floor(lo / m) * m + m;
      const [p] = r.sample(NAMES, 1);
      return { cog: 'K', context: true, stem: `${p}さんの クラスは ${m}人ずつの グループに 分かれます。人数が ${lo}人より 多くて、ちょうど 分けられる いちばん 少ない 人数は なん人ですか。`, ...nm(ans, {}, [[lo, 'mult-factor', `${m}の 倍数（${m}の だんの 答え）で、${lo}より 大きい 数を 見つけよう。`], [m, 'mult-factor', `${lo}より 大きい 数を さがすよ。`]]), explain: `${m} の 倍数で ${lo} より 大きい 最小の 数は ${ans}。` };
    },
  },
  {
    name: 'parsort', f: (_lv, r) => {
      const nums = r.sample(Array.from({ length: 80 }, (_, i) => i + 11), 6);
      if (nums.every((x) => x % 2 === 0) || nums.every((x) => x % 2 === 1)) return again();
      return { cog: 'A', context: false, stem: '次の 数を、偶数と 奇数に 分けよう。', ...st(r, ['偶数', '奇数'], nums.map((x) => [String(x), x % 2] as [string, number])), explain: '2で わりきれる 数が 偶数、あまりが 1に なる 数が 奇数です。一の位を 見れば 分かります。' };
    },
  },
  {
    name: 'divcount', f: (_lv, r) => {
      const n = r.pick([12, 16, 18, 20, 24, 30]);
      const cnt = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0).length;
      return { cog: 'A', context: true, stem: `あめが ${n}こ あります。何人かで、同じ 数ずつ あまりなく 分けます。分けられる 人数は、1人から ${n}人まで 全部で なん通り ありますか。`, ...nm(cnt, {}, [[cnt - 2, 'mult-factor', `1人でも ${n}人でも 分けられるよ。`], [Math.floor(n / 2), 'mult-factor', 'わりきれる 数だけを 数えよう。']]), explain: `${n} を わりきれる 数（約数）の 数。1 から じゅんに 調べると ${cnt}通り。` };
    },
  },
  {
    name: 'parity-reason', f: (_lv, r) => {
      const cases = [
        { s: '奇数 ＋ 奇数', ans: 0, why: '奇数は 2のまとまりに 1が あまる 数。1が 2つ あわさると ちょうど 2の まとまりに なるから。' },
        { s: '偶数 × 奇数', ans: 0, why: '偶数は 2のまとまりで できている。それを 何倍しても 2のまとまりのまま だから。' },
        { s: '奇数 × 奇数', ans: 1, why: '奇数を 何こか たしても、1つ 余りが のこる ままに なるから。' },
        { s: '偶数 ＋ 奇数', ans: 1, why: '2のまとまりに 1が あまる ままに なるから。' },
      ];
      const c = r.pick(cases);
      const reasons = cases.map((x) => x.why);
      return {
        cog: 'R', context: false, stem: `${c.s} の 答えは、どんな 整数に なりますか。`,
        ...mc(r, c.ans === 0 ? 'いつも 偶数' : 'いつも 奇数', [['偶数に なる ときも 奇数に なる ときも ある', 'odd-even', '数を いくつか あてはめて たしかめてみよう。'], [c.ans === 0 ? 'いつも 奇数' : 'いつも 偶数', 'odd-even', '数を いくつか あてはめて たしかめてみよう。']]),
        reason: { prompt: 'そう 考えた 理由を えらぼう', choices: [c.why, ...r.sample(reasons.filter((x) => x !== c.why), 2)], correct: 0 },
        explain: `${c.s} は ${c.ans === 0 ? '偶数' : '奇数'}。${c.why}`,
      };
    },
  },
];

// ---------------- wn-combine ----------------
const combine: Tpl[] = [
  {
    name: 'back', f: (lv, r) => {
      const x = r.int(3, 20), k = r.int(2, 4), a = r.int(2, 9);
      const forward = r.chance(0.5);
      const out = forward ? x * k + a : (x + a) * k;
      const phrase = forward ? `${k}倍して ${a}を たす` : `${a}を たして ${k}倍する`;
      const wrong = forward ? ((out + a) / k) : (out / k + a);
      return {
        cog: 'R', context: true, stem: `ある 数に 「${phrase}」 と ${fmt(out)} に なりました。ある 数は いくつですか。`,
        ...nm(x, {}, [[Number.isInteger(wrong) ? wrong : -1, 'inverse-order', 'もとの 数を もとめるには、した ことを ぎゃくの 順番に もどそう。'], [out - a - k, 'inverse-op', 'たし算の ぎゃくは ひき算、かけ算の ぎゃくは わり算。']]),
        explain: forward ? `${fmt(out)} から ${a} を ひいて ${out - a}、それを ${k} で わると ${x}。` : `${fmt(out)} を ${k} で わって ${out / k}、そこから ${a} を ひくと ${x}。`,
      };
    },
  },
  {
    name: 'func', f: (lv, r) => {
      const k = r.int(2, 5), a = r.int(1, 9), x = r.int(3, lv === 1 ? 9 : 25), sign = r.chance(0.5);
      const v = sign ? x * k + a : x * k - a;
      if (!sign && x * k <= a) return again();
      return {
        cog: 'A', context: true, stem: `数を 入れると、${k}倍して ${a}を ${sign ? 'たした' : 'ひいた'} 数が 出てくる 機械が あります。${x} を 入れると いくつが 出ますか。`,
        ...nm(v, {}, [[sign ? (x + a) * k : (x - a) * k, 'op-order', '「倍して」から 先に やって、そのあとで たす（ひく）よ。'], [x * k, 'step-miss', 'そのあと 数を たす（ひく）のも わすれずに。']]),
        explain: `${x} × ${k} ＝ ${x * k}、そこから ${a} を ${sign ? 'たして' : 'ひいて'} ${v}。`,
      };
    },
  },
  {
    name: 'cond', f: (_lv, r) => {
      const k = r.pick([3, 4, 5, 6, 7]), t = k * r.int(Math.ceil(20 / k), Math.floor(98 / k)), even = t % 2 === 0;
      const lo = Math.floor(t / 10) * 10 - 10, hi = lo + 40;
      const ok = (x: number) => x % 2 === (even ? 0 : 1) && x % k === 0 && x > lo && x < hi;
      if (!ok(t)) return again();
      const cands = new Set<number>();
      let g = 0;
      while (cands.size < 3 && g++ < 300) {
        const x = r.int(Math.max(10, lo - 12), hi + 12);
        if (x === t || ok(x)) continue;
        const fails = [x % 2 !== (even ? 0 : 1), x % k !== 0, !(x > lo && x < hi)].filter(Boolean).length;
        if (fails === 1) cands.add(x);
      }
      if (cands.size < 3) return again();
      return {
        cog: 'R', context: true, stem: `金庫の ばんごうは、${even ? '偶数' : '奇数'}で、${k}の 倍数で、${lo} より 大きく ${hi} より 小さい 数です。どれですか。`,
        ...mc(r, String(t), [...cands].map((x) => [String(x), 'cond-miss', `${x === 0 ? '' : `${x} は、`}3つの 条件 すべてに あてはまるか たしかめよう。1つでも ちがえば ちがうよ。`] as [string, 'cond-miss', string]), { order: 'num' }),
        explain: `3つの 条件 すべてを みたす 数は ${t} だけです。`,
      };
    },
  },
  {
    name: 'puzzle', f: (_lv, r) => {
      const a = r.pick([2, 4, 6]), b = a + 2, c = b / 2, e = c + r.int(1, 3);
      if (e > 9) return again();
      const num = a * 1000 + b * 100 + c * 10 + e;
      return {
        cog: 'R', context: true, stem: `4けたの かぎの ばんごうを 当てよう。千の位は ${a}。百の位は 千の位より 2 大きい。十の位は 百の位の 半分。一の位は 十の位より ${e - c} 大きい。ばんごうは いくつですか。`,
        ...nm(num, {}, [[a * 1000 + b * 100 + b * 10 + e, 'combine-miss', '十の位は 百の位の「半分」だよ。'], [a * 1000 + b * 100 + c * 10 + c, 'combine-miss', '一の位は 十の位より 大きい 数だよ。']]),
        explain: `千の位 ${a}、百の位 ${b}、十の位 ${c}、一の位 ${e}。${num}。`,
      };
    },
  },
  {
    name: 'bestprod', f: (_lv, r) => {
      const ds = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 3);
      return { cog: 'R', context: true, stem: `${ds.join('、')} の カードを □□ × □ に 入れて、答えが いちばん 大きく なるように しよう。`, ...slotsBest(r, '□□ × □', ds.map(String), 'max'), explain: '一ばん 大きい カードを 十の位に おき、2ばん目に 大きい カードを 1けたの 数に します。' };
    },
  },
  {
    name: 'multi', f: (_lv, r) => {
      const k = r.pick([6, 9, 4]);
      const nums = r.sample(Array.from({ length: 50 }, (_, i) => i + 6), 6);
      const rights = nums.filter((x) => x % 2 === 0 && x % (k === 9 ? 6 : k) === 0), wrongs = nums.filter((x) => !(x % 2 === 0 && x % (k === 9 ? 6 : k) === 0));
      const kk = k === 9 ? 6 : k;
      if (rights.length < 2 || rights.length > 3) return again();
      return { cog: 'A', context: false, stem: `偶数で、しかも ${kk}の 倍数 でもある 数を すべて えらぼう。`, ...mm(r, rights.map(String), wrongs.map(String), { missing: ['combine-miss', '条件に あう 数が まだ あるよ。'], extra: ['combine-miss', '偶数かどうかと、倍数かどうか、2つとも たしかめよう。'] }), explain: `偶数で ${kk}の 倍数 → ${rights.join('、')}。` };
    },
  },
];

// ---------------- 推論（R）の型：TIMSS 2027 の「推論」を 約20% に するための 足し ----------------
const placeR: Tpl[] = [
  {
    // 位を 上から くらべて、□に 入る 数字の 範囲を 考える（答え→理由）
    name: 'blank-max', w: 0.5, f: (_lv, r) => {
      const top = r.int(1, 8), t = r.int(2, 7), L = r.int(10, 99) * 10, M = r.int(10, 99) * 10;
      if (L === M) return again();
      const maxD = L < M ? t : t - 1;
      const N = top * 10000 + t * 1000 + M;
      return {
        cog: 'R', context: true,
        stem: `図書館の 本の 数を 調べました。数字の 1つが かくれて、「${top}□,${L}さつ」と なっています。この 数は ${fmt(N)}さつ より 少ない ことが わかって います。□に 入る 数字の うち、いちばん 大きい 数字は いくつですか。`,
        ...nm(maxD, {}, [[t, 'compare-order', '千の位が 同じ ときは、つぎの 百の位から 下も くらべて たしかめよう。'], [t - 1, 'compare-order', '千の位が 同じでも、下の位が 小さければ もう 1つ 大きい 数字を 入れられるよ。'], [9, 'compare-len', '大きい 位から じゅんに くらべよう。万の位が 同じ なので 千の位が 大切だよ。']]),
        reason: why('大きい 位から じゅんに くらべる。万の位は 同じなので 千の位を くらべ、千の位が 同じ ときは 百の位を くらべるから', ['一の位から じゅんに くらべるから', '数字の 多い ほうが 大きいから']),
        explain: `大きい 位から くらべます。万の位は 同じ。千の位が ${t}のとき、百の位以下を くらべると ${L < M ? `${L} は ${M} より 小さい ので OK` : `${L} は ${M} より 大きい ので だめ`}。だから 入る いちばん 大きい 数字は ${maxD}。`,
      };
    },
  },
];

const addsubR: Tpl[] = [
  {
    // 虫くい算：筆算の くり上がりを 考えて □を うめる
    name: 'mushi', w: 0.2, f: (_lv, r) => {
      const h1 = r.int(1, 4), h2 = r.int(1, 4), x = r.int(0, 4), u1 = r.int(2, 9), u2 = r.int(Math.max(1, 10 - u1), 9);
      if (u1 + u2 < 10) return again();
      const total = (h1 + h2) * 100 + (2 * x + 1) * 10 + (u1 + u2 - 10);
      return {
        cog: 'R', context: true,
        stem: `ノートの たし算の 筆算が 虫に くわれて、数字が 読めなく なりました。${h1}□${u1} ＋ ${h2}□${u2} ＝ ${total}。2つの □には 同じ 数字が 入ります。□に 入る 数字は いくつですか。`,
        ...nm(x, {}, [[2 * x + 1, 'carry-forget', '十の位の □ ＋ □ ＋ 1 が 答えの 十の位だよ。答えの 数字そのものでは ないよ。'], [x + 1, 'carry-forget', '一の位から くり上がった 1 を たす ことを わすれずに。'], [Math.max(0, x - 1), 'carry-forget', 'くり上がった 1 を ひいて しまって いないかな。']]),
        reason: why('一の位で くり上がりが あるので、十の位は □ ＋ □ ＋ 1 が 答えの 十の位に なるから', ['十の位は □ ＋ □ が そのまま 答えの 十の位に なるから', '百の位から 先に たせば □が 分かるから']),
        explain: `一の位は ${u1} ＋ ${u2} ＝ ${u1 + u2} で 1 くり上がる。十の位は □ ＋ □ ＋ 1 ＝ ${2 * x + 1} なので □ ＝ ${x}。`,
      };
    },
  },
];

const muldivR: Tpl[] = [
  {
    // あまりは わる数（ふくろの こ数）より 小さい
    name: 'rem-rule', w: 0.5, f: (_lv, r) => {
      const k = r.int(4, 9), [p] = r.sample(NAMES, 1);
      const bad = r.pick([k, k + 1, k + 2]);
      const ok = r.sample(Array.from({ length: k - 1 }, (_, i) => i + 1), 3);
      return {
        cog: 'R', context: true,
        stem: `${p}さんは あめを ${k}こ入りの ふくろに つめて います。つめ終わると、あめが すこし のこりました。のこった あめの 数として「ありえない」ものは どれですか。`,
        ...mc(r, `${bad}こ`, ok.map((v) => [`${v}こ`, 'remainder-ignore', `${k}こ入りなら、のこりが ${v}こ という ことは あるよ。のこりが ${k}こ 以上だと どうなるか 考えよう。`] as [string, 'remainder-ignore', string]), { order: 'num' }),
        reason: why(`のこりが ${k}こ 以上だと、もう 1ふくろ つくれるから。あまりは ふくろの こ数より 小さく なる`, ['のこりは いつも 1こ だから', '大きい 数は ありえないから']),
        explain: `${k}こ入りの ふくろに つめて あまるのは、0〜${k - 1}こ。${bad}こ 以上 のこったら、もう 1ふくろ つくれます。これは わり算の「あまりは わる数より 小さい」と 同じ きまりです。`,
      };
    },
  },
  {
    // 1つ分の 数が ふえる・へる・10倍に なる と 答えは どうなるか
    name: 'mul-next', w: 0.5, f: (_lv, r) => {
      const a = r.int(12, 48), b = r.int(12, 35), kind = r.int(0, 2), P = a * b, [p] = r.sample(NAMES, 1);
      if (kind === 0) return {
        cog: 'R', context: true,
        stem: `${p}さんは 1こ ${a}円の おかしを ${b}こ 買うと ${fmt(P)}円 でした。もう 1こ 買って ${b + 1}こに すると、代金は ぜんぶで なん円ですか。（筆算は しないで 考えよう）`,
        ...nm(P + a, {}, [[P + 1, 'step-miss', 'ふえた ぶんは 1ではなくて、おかし 1こ分の ねだんだよ。'], [P + b, 'step-miss', '1こ ふえると、1こ分の ねだんが ふえるよ。']]),
        reason: why(`かける数が 1ふえると、答えは ${a}（かけられる数）だけ ふえるから`, ['かける数が 1ふえると、答えも 1だけ ふえるから', `${b + 1}を もう一度 かけ算 しないと 分からないから`]),
        explain: `${a} × ${b + 1} ＝ ${a} × ${b} ＋ ${a} ＝ ${fmt(P)} ＋ ${a} ＝ ${fmt(P + a)}。`,
      };
      if (kind === 1) return {
        cog: 'R', context: true,
        stem: `${p}さんは 1こ ${a}円の おかしを ${b}こ 買うと ${fmt(P)}円 でした。1こ かえして ${b - 1}こに すると、代金は ぜんぶで なん円ですか。（筆算は しないで 考えよう）`,
        ...nm(P - a, {}, [[P - 1, 'step-miss', 'へった ぶんは 1ではなくて、おかし 1こ分の ねだんだよ。'], [P - b, 'step-miss', '1こ へると、1こ分の ねだんが へるよ。']]),
        reason: why(`かける数が 1へると、答えは ${a}（かけられる数）だけ へるから`, ['かける数が 1へると、答えも 1だけ へるから', `${b - 1}を もう一度 かけ算 しないと 分からないから`]),
        explain: `${a} × ${b - 1} ＝ ${a} × ${b} － ${a} ＝ ${fmt(P)} － ${a} ＝ ${fmt(P - a)}。`,
      };
      return {
        cog: 'R', context: true,
        stem: `1まい ${a}円の カードを ${b}まい 買うと ${fmt(P)}円 です。1まい ${a * 10}円の カードを ${b}まい 買うと、代金は なん円ですか。（筆算は しないで 考えよう）`,
        ...nm(P * 10, {}, [[P + 10, 'step-miss', '1まいの ねだんが 10倍に なると、代金も 10倍に なるよ。'], [P + (a * 10 - a), 'step-miss', '1まいの ねだんが 10倍 なので、代金も 10倍だよ。']]),
        reason: why('1まいの ねだんが 10倍に なれば、買う まい数が 同じ なので 代金も 10倍に なるから', ['買う まい数が 同じ なので 代金も 同じ だから', '1まいの ねだんが ふえた 10円 だけ 代金も ふえるから']),
        explain: `${a} が ${a * 10} と 10倍に なるので、答えも 10倍。${fmt(P)} × 10 ＝ ${fmt(P * 10)}円。`,
      };
    },
  },
];

const propsR: Tpl[] = [
  {
    // なぞの数：条件を 組み合わせて、位の 大きい ほうから 決める
    name: 'nazo', w: 0.5, f: (_lv, r) => {
      const S = r.int(8, 13), par = r.int(0, 1), largest = r.chance(0.5);
      const all: number[] = [], okAll: number[] = [];
      for (let t = 1; t <= 9; t++) for (let u = 0; u <= 9; u++) if (t + u === S) { all.push(t * 10 + u); if ((t * 10 + u) % 2 === par) okAll.push(t * 10 + u); }
      if (okAll.length < 2) return again();
      const ans = largest ? Math.max(...okAll) : Math.min(...okAll);
      const noPar = largest ? Math.max(...all) : Math.min(...all);
      const other = largest ? Math.min(...okAll) : Math.max(...okAll);
      const word = largest ? '大きい' : '小さい', ev = par === 0 ? '偶数' : '奇数';
      return {
        cog: 'R', context: true,
        stem: `なぞなぞです。2けたの 数が あります。十の位と 一の位を たすと ${S}です。この 数は ${ev}です。この 条件に あう 数の うち、いちばん ${word} 数は いくつですか。`,
        ...nm(ans, {}, [[noPar, 'cond-miss', `${ev}かどうかも たしかめよう。条件は 2つ あるよ。`], [other, 'compare-order', `${word} 数を さがすには、十の位から 決めて いこう。`]]),
        reason: why(`十の位が ${largest ? '大きい' : '小さい'}ほど 数が ${word}ので、十の位を ${largest ? 'できるだけ 大きく' : 'できるだけ 小さく'} して、${ev}かどうかを たしかめるから`, ['一の位が 大きい ほど 数が 大きいから', `${ev}かどうかは 気にしなくて よいから`]),
        explain: `十の位と 一の位の 和が ${S}の 2けたの 数は ${all.join('、')}。このうち ${ev}は ${okAll.join('、')}。いちばん ${word} 数は ${ans}。`,
      };
    },
  },
];

export const genWnPlace = makeGen('wn-place', [...place, ...placeR]);
export const genWnAddsub = makeGen('wn-addsub', [...addsub, ...addsubR]);
export const genWnMuldiv = makeGen('wn-muldiv', [...muldiv, ...muldivR]);
export const genWnProps = makeGen('wn-props', [...props, ...propsR]);
export const genWnCombine = makeGen('wn-combine', combine);
