/** データ（dt）：読む・つくる・あらわし方をくらべる・2つのデータ */
import { makeGen, mc, mm, nm, od, st, again, sum, why, NAMES, type Tpl } from './gen';
import type { Rng } from '../../lib/rng';
import type { Figure } from '../types';
import { svgFig, tapeFig, jumpFig, type Seg } from './ms';

type Set_ = {
  what: string; unit: string; cats: string[];
  /** 1つの 数を きく 文 */ q: (c: string) => string;
  /** ぜんぶの 数を きく 文 */ total: string;
  /** 円グラフの 問題の はじめの 文 */ lead: (t: number) => string;
};
const liked = (what: string, cats: string[]): Set_ => ({
  what, unit: '人', cats,
  q: (c) => `「${c}」を えらんだ人は 何人ですか。`,
  total: 'みんなで 何人に 聞きましたか。（ひとりが 1つずつ 答えました）',
  lead: (t) => `${t}人に「${what}」を 聞いて、円グラフに しました。`,
});
const SETS: Set_[] = [
  liked('すきな くだもの', ['りんご', 'みかん', 'ぶどう', 'もも', 'バナナ', 'いちご']),
  {
    what: 'かっている ペット', unit: '人', cats: ['いぬ', 'ねこ', 'うさぎ', 'ハムスター', 'きんぎょ', 'とり'],
    q: (c) => `「${c}」を かっている人は 何人ですか。`,
    total: 'ペットを かっている 人は、ぜんぶで 何人ですか。（ひとり 1しゅるいずつです）',
    lead: (t) => `ペットを かっている ${t}人に しゅるいを 聞いて、円グラフに しました。`,
  },
  liked('すきな スポーツ', ['サッカー', '野球', 'ドッジボール', 'バスケ', '水泳', 'なわとび']),
  liked('すきな きゅうしょく', ['カレー', 'ラーメン', 'からあげ', 'ハンバーグ', 'やきそば', 'すし']),
  liked('すきな 教科', ['国語', '算数', '理科', '社会', '体育', '音楽']),
  {
    what: '図書室で かりた 本', unit: '冊', cats: ['物語', 'ずかん', '歴史', 'まんが', '科学', '詩'],
    q: (c) => `「${c}」の 本は 何冊 かりましたか。`,
    total: 'ぜんぶで 何冊 かりましたか。',
    lead: (t) => `図書室で かりた 本 ${t}冊を しゅるいごとに 分けて、円グラフに しました。`,
  },
];
const DAYS = ['月', '火', '水', '木', '金'];
const DAYS7 = ['月', '火', '水', '木', '金', '土', '日'];

function pickSet(r: Rng) { return r.pick(SETS); }
function stepFor(lv: 1 | 2 | 3, r: Rng): number { return lv === 1 ? r.pick([1, 2]) : lv === 2 ? r.pick([2, 5]) : r.pick([5, 10]); }
function barVals(r: Rng, n: number, step: number, lo = 1, hi = 8): number[] {
  for (let k = 0; k < 40; k++) {
    const v = Array.from({ length: n }, () => step * r.int(lo, hi));
    if (new Set(v).size === n) return v;
  }
  return again();
}
const ceilTo = (v: number, s: number) => Math.ceil(v / s) * s;

function barsFig(title: string, labels: string[], values: number[], step: number, unit = '人'): Figure {
  return { type: 'bars', title, labels, values, max: ceilTo(Math.max(...values) + step, step), step, unit };
}
function tableFig(head: string[], rows: (string | number)[][]): Figure { return { type: 'table', head, rows }; }

// ---------------- ヒントの 図（本文の 図とは ちがう 見方で） ----------------
/** いくつかの 部分を つないだ テープ。names は 区切りの 名前（数は 書かない） */
const partsTape = (names: readonly string[], vals: readonly number[], total: string, ask = -1) =>
  tapeFig([['', vals.map((v, i): Seg => (i === ask ? [v, `${names[i]} ？`, 'q'] : [v, names[i]!]))]], { total });
/** ぜんたいを 半分・4つ・8つに 分けた テープ（どれに あたるかは 円グラフで 見る） */
const halvesTape = (total: string) => {
  const cut = (k: number): Seg[] => Array.from({ length: k }, (): Seg => [8 / k, '']);
  return tapeFig([['ぜんたい', [[8, total]]], ['ふたつに', cut(2)], ['よっつに', cut(4)], ['やっつに', cut(8)]]);
};
/** 絵 1こ分の まとまり（点 per こ）が いくつも ならぶ 図 */
const pictoGroups = (per: number, unit: string, all: string) => svgFig('groups', { k: 2, n: per, lab: `${per}${unit}`, all, unk: 1 });
/** 円グラフは 8つに 分けた 大きさ（4＝半分、2＝4分の1、1＝8分の1）だけ。のこりの ところは きかない */
const PIES: number[][] = [[4, 2, 2], [4, 3, 1], [4, 2, 1, 1], [2, 2, 1, 3], [4, 1, 1, 2]];
const PIE_WORD: Record<number, [string, number]> = { 4: ['半分', 2], 2: ['4分の1（半分の 半分）', 4], 1: ['8分の1（4分の1の 半分）', 8] };

const dtRead: Tpl[] = [
  {
    name: 'bar', w: 2, f: (lv, r) => {
      const s = pickSet(r), n = lv === 1 ? 4 : lv === 2 ? 5 : 6, step = stepFor(lv, r), cats = r.sample(s.cats, n), vals = barVals(r, n, step);
      const k = r.int(0, n - 1), [p] = r.sample(NAMES, 1);
      const nb = vals[(k + 1) % n]!;
      return { cog: 'K', context: true, stem: `${p}さんの クラスで「${s.what}」を 調べて 棒グラフに しました。${s.q(cats[k]!)}`, figure: barsFig(s.what, cats, vals, step, s.unit), ...nm(vals[k]!, { unit: s.unit }, [[nb, 'graph-bar', 'となりの 棒を 読んでいないかな。ラベルと 棒を 合わせよう。'], [step === 1 ? vals[k]! + 1 : Math.round(vals[k]! / step), 'scale-read', '1目もりが 1とは かぎらないよ。たてじくの 数を 見よう。']]), help: { text: `「${cats[k]}」の 棒の 上から、左の 目もりへ たどろう。ひと目もりは いくつかな。` }, explain: `「${cats[k]}」の 棒の てっぺんの 目もりを たてじくで 読むと ${vals[k]}${s.unit}です。1目もりの 大きさに 気を つけよう。` };
    },
  },
  {
    name: 'bardiff', f: (lv, r) => {
      const s = pickSet(r), n = lv === 1 ? 4 : 5, step = stepFor(lv, r), cats = r.sample(s.cats, n), vals = barVals(r, n, step);
      const hi = Math.max(...vals), lo = Math.min(...vals);
      return { cog: 'A', context: true, stem: `「${s.what}」の グラフで、いちばん 多い ものと いちばん 少ない ものの ちがいは 何${s.unit}ですか。`, figure: barsFig(s.what, cats, vals, step, s.unit), ...nm(hi - lo, { unit: s.unit }, [[hi, 'data-diff', '「ちがい」は ひき算。いちばん 多い数から 少ない数を ひこう。'], [hi + lo, 'data-diff', '「ちがい」は たすのでは なく ひくよ。']]), help: { text: 'まず 2本の 棒の 目もりを 読もう。ちがいは、長い ほうが はみ出した ぶんだよ。', figure: tapeFig([['多い', [[hi, '？', 'q']]], ['少ない', [[lo, '？', 'q']]]], { difflab: 'ちがい ？' }) }, explain: `いちばん 多いのは ${hi}、少ないのは ${lo}。ちがいは ${hi} － ${lo} ＝ ${hi - lo}。` };
    },
  },
  {
    name: 'bartotal', f: (lv, r) => {
      const s = pickSet(r), n = lv === 1 ? 3 : 4, step = stepFor(lv, r), cats = r.sample(s.cats, n), vals = barVals(r, n, step);
      const tot = sum(vals), miss = tot - Math.max(...vals);
      return { cog: 'A', context: true, stem: `「${s.what}」の グラフです。${s.total}`, figure: barsFig(s.what, cats, vals, step, s.unit), ...nm(tot, { unit: s.unit }, [[miss, 'table-total', 'ぜんぶの 棒の 数を たそう。']]), help: { text: '棒を 1本ずつ 読もう。読んだ 数を ぜんぶ つなげると、ぜんたいの 数に なるよ。', figure: partsTape(cats, vals, `？${s.unit}`) }, explain: `ぜんぶの 棒の 数を たします。${vals.join(' ＋ ')} ＝ ${tot}。` };
    },
  },
  {
    name: 'line', w: 1.6, f: (lv, r) => {
      const hours = ['9時', '10時', '11時', '12時', '1時', '2時'], n = lv === 1 ? 4 : 6, labels = hours.slice(0, n);
      const start = r.int(8, 18), vals: number[] = [start];
      for (let i = 1; i < n; i++) vals.push(vals[i - 1]! + r.pick([-2, -1, 1, 2, 3, 4]));
      if (vals.some((v) => v < 0 || v > 32) || new Set(vals).size < n - 1) return again();
      const max = ceilTo(Math.max(...vals) + 2, 2);
      const k = r.int(0, n - 1);
      return { cog: 'K', context: true, stem: `教室の 気温を 1時間ごとに はかって 折れ線グラフに しました。${labels[k]}の 気温は 何度ですか。`, figure: { type: 'line', title: '教室の 気温', labels, values: vals, max, step: 2, unit: '度' }, ...nm(vals[k]!, { unit: '度' }, [[vals[(k + 1) % n]!, 'graph-bar', '点が 2つ ならんでいるよ。その時こくの 点を 読もう。']]), help: { text: `横の じくで「${labels[k]}」を 見つけて、上の 点へ。そこから 左の 目もりへ まっすぐ たどろう。` }, explain: `${labels[k]}の 点の 高さを たてじくで 読むと ${vals[k]}度です。` };
    },
  },
  {
    name: 'linerise', f: (lv, r) => {
      const labels = ['1月', '2月', '3月', '4月', '5月', '6月'].slice(0, lv === 1 ? 5 : 6), n = labels.length;
      const vals: number[] = [r.int(1, 5) * 2];
      for (let i = 1; i < n; i++) vals.push(vals[i - 1]! + r.pick([-4, -2, 2, 4, 6, 8]));
      if (vals.some((v) => v < 0 || v > 40)) return again();
      const diffs = vals.slice(1).map((v, i) => v - vals[i]!), best = Math.max(...diffs);
      if (diffs.filter((d) => d === best).length !== 1) return again();
      const idx = diffs.indexOf(best);
      const opts = diffs.map((_, i) => `${labels[i]}から ${labels[i + 1]}`);
      const hi = vals.indexOf(Math.max(...vals));
      return { cog: 'A', context: true, stem: 'そうたさんの クラスで かりた 本の 数を 折れ線グラフに しました。いちばん 大きく ふえたのは いつの あいだですか。', figure: { type: 'line', title: 'かりた 本の 数', labels, values: vals, max: ceilTo(Math.max(...vals) + 2, 2), step: 2, unit: '冊' }, ...mc(r, opts[idx]!, opts.filter((_, i) => i !== idx).map((o, j) => (j === 0 && hi > 0 ? [o, 'graph-bar', '「いちばん 高い 点」ではなく「いちばん 大きく ふえた」あいだを 見つけよう。'] : o) as never), { fixed: opts, max: 4 }), help: { text: 'となりの 点へ 上に 何目もり すすむかを くらべよう。下がる ところは ふえて いないよ。' }, explain: `折れ線の かたむきが いちばん 急な ところが、いちばん 大きく ふえた ところです。` };
    },
  },
  {
    name: 'pie', w: 1.8, f: (lv, r) => {
      const s = pickSet(r), n = lv === 1 ? 3 : 4, cats = r.sample(s.cats, n);
      const parts = r.pick(PIES.filter((o) => o.length === n));
      const T = r.pick([32, 40, 80, 120]);
      const k = r.pick([...Array(n).keys()].filter((i) => PIE_WORD[parts[i]!])), v = parts[k]!, cnt = (T * v) / 8;
      const [word, div] = PIE_WORD[v]!;
      const near = v === 4 ? T / 4 : v === 2 ? T / 2 : T / 4;
      return { cog: 'A', context: true, stem: `${s.lead(T)}「${cats[k]}」は 何${s.unit}ですか。`, figure: { type: 'pie', title: `${s.what}（ぜんたい ${T}${s.unit}）`, labels: cats, values: parts }, ...nm(cnt, { unit: s.unit }, [[near, 'pie-percent', 'まる 全体の どれくらいの 広さかな。半分の 線と くらべて もう一度 見よう。']]), help: { text: `「${cats[k]}」の 広さは、まるを いくつに 分けた 何こ分かな。ぜんたいの 数も 同じように 分けよう。`, figure: halvesTape(`${T}${s.unit}`) }, explain: `「${cats[k]}」は まるの ${word}だから、${T} ÷ ${div} ＝ ${cnt}${s.unit}。` };
    },
  },
  {
    name: 'piemax', f: (lv, r) => {
      const s = pickSet(r), n = lv === 1 ? 3 : 4, cats = r.sample(s.cats, n);
      const parts = r.shuffle(r.pick(PIES.filter((o) => o.length === n)));
      const hi = parts.indexOf(Math.max(...parts));
      return { cog: 'K', context: true, stem: `「${s.what}」の 円グラフです。いちばん 多かった ものは どれですか。`, figure: { type: 'pie', title: s.what, labels: cats, values: parts }, ...mc(r, cats[hi]!, cats.filter((_, i) => i !== hi).map((c) => [c, 'pie-percent', '円グラフでは、広い ところが 多い ものだよ。'] as [string, 'pie-percent', string]), { max: 4 }), help: { text: 'どの 色の 広さが いちばん 大きいかな。まるの 半分と くらべると 見分けやすいよ。' }, explain: `円グラフでは、いちばん 広い 部分が 多い ものです。${cats[hi]}が いちばん 広いです。` };
    },
  },
  {
    name: 'picto', w: 1.6, f: (lv, r) => {
      const s = pickSet(r), n = lv === 1 ? 3 : 4, per = lv === 1 ? r.pick([2, 5]) : r.pick([2, 5, 10]), cats = r.sample(s.cats, n);
      const ks = Array.from({ length: n }, () => r.int(1, 7));
      if (new Set(ks).size < n) return again();
      const vals = ks.map((k) => k * per), k = r.int(0, n - 1);
      return { cog: 'K', context: true, stem: `「${s.what}」の 絵グラフです。1この 絵は ${per}${s.unit}を あらわします。${s.q(cats[k]!)}`, figure: { type: 'picto', title: s.what, labels: cats, values: vals, per, icon: '●' }, ...nm(vals[k]!, { unit: s.unit }, [[ks[k]!, 'picto-per', `絵の 数だけでは ないよ。1こが ${per}${s.unit}だから、${per}を かけよう。`]]), help: { text: `絵の 1こは 点の まとまり 1つ分だよ。「${cats[k]}」の 絵が 何こ ならんで いるか 数えよう。`, figure: pictoGroups(per, s.unit, `？${s.unit}`) }, explain: `絵が ${ks[k]}こで、1こが ${per}${s.unit}。${per} × ${ks[k]} ＝ ${vals[k]}${s.unit}。` };
    },
  },
  {
    name: 'picto-half', lv: [2, 3], f: (_lv, r) => {
      const s = pickSet(r), per = r.pick([4, 10]), cats = r.sample(s.cats, 3);
      const ks = [r.int(1, 5) + 0.5, r.int(1, 5), r.int(2, 6) + 0.5];
      if (new Set(ks).size < 3) return again();
      const vals = ks.map((k) => k * per);
      return { cog: 'A', context: true, stem: `絵グラフです。1この 絵は ${per}${s.unit}で、半分の 絵は ${per / 2}${s.unit}です。${cats[0]}と ${cats[1]}を 合わせると 何${s.unit}ですか。`, figure: { type: 'picto', title: s.what, labels: cats, values: vals, per, icon: '●' }, ...nm(vals[0]! + vals[1]!, { unit: s.unit }, [[Math.ceil(ks[0]!) * per + ks[1]! * per, 'picto-per', '半分の 絵は 1この 半分の 数を あらわすよ。']]), help: { text: '半分の 絵を わすれないでね。2つの しゅるいを べつべつに 数えてから 合わせよう。', figure: partsTape([cats[0]!, cats[1]!], [vals[0]!, vals[1]!], `？${s.unit}`) }, explain: `${cats[0]} ${vals[0]}${s.unit}と ${cats[1]} ${vals[1]}${s.unit}で ${vals[0]! + vals[1]!}${s.unit}。` };
    },
  },
  {
    name: 'table', f: (lv, r) => {
      const n = lv === 1 ? 4 : 5, days = DAYS.slice(0, n), what = r.pick(['けがで 保健室に 来た 人', '体育館を つかった 人', '図書室で 本を かりた 人']);
      const vals = Array.from({ length: n }, () => r.int(3, 19));
      const tot = sum(vals), k = r.int(0, n - 1);
      return r.chance(0.5)
        ? { cog: 'K', context: true, stem: `先週の「${what}」の 数を 表に しました。${days[k]}曜日は 何人ですか。`, figure: tableFig(['曜日', ...days], [['人数', ...vals]]), ...nm(vals[k]!, { unit: '人' }, [[vals[(k + 1) % n]!, 'graph-bar', 'となりの らんを 読んでいないかな。']]), help: { text: '曜日の らんを よこに さがして、すぐ 下の 数を 読もう。' }, explain: `表の「${days[k]}」の ところを 読むと ${vals[k]}人です。` }
        : { cog: 'A', context: true, stem: `先週の「${what}」の 数を 表に しました。${n}日間の 合計は 何人ですか。`, figure: tableFig(['曜日', ...days], [['人数', ...vals]]), ...nm(tot, { unit: '人' }, [[tot - vals[k]!, 'table-total', 'ぜんぶの らんを たそう。']]), help: { text: '表の 数を ぜんぶ つなげると 合計だよ。10に なる 組を さがすと らくに 計算できるよ。', figure: partsTape(days, vals, '？人') }, explain: `${vals.join(' ＋ ')} ＝ ${tot}。` };
    },
  },
  {
    name: 'table-multi', f: (_lv, r) => {
      const s = pickSet(r), cats = r.sample(s.cats, 3), vals = [r.int(5, 14), r.int(5, 14), r.int(5, 14)];
      if (new Set(vals).size < 3) return again();
      const hi = vals.indexOf(Math.max(...vals));
      const statements = [
        { t: `${cats[hi]}が いちばん 多い`, ok: true },
        { t: `${cats[(hi + 1) % 3]}が いちばん 多い`, ok: false },
        { t: `ぜんぶで ${sum(vals)}${s.unit}`, ok: true },
        { t: `ぜんぶで ${sum(vals) + 3}${s.unit}`, ok: false },
      ];
      return { cog: 'R', context: true, stem: `「${s.what}」の 表です。正しい ものを すべて えらぼう。`, figure: tableFig(['しゅるい', ...cats], [['数', ...vals]]), ...mm(r, statements.filter((x) => x.ok).map((x) => x.t), statements.filter((x) => !x.ok).map((x) => [x.t, 'table-total', '表の 数を もう一度 たしかめよう。'] as [string, 'table-total', string]), { missing: ['table-total', '正しい ものは まだ あるよ。1つずつ 表と くらべよう。'] }), help: { text: '文ごとに 表を 見て たしかめよう。ぜんぶの 数は、3つを つなげた 長さだよ。', figure: partsTape(cats, vals, `？${s.unit}`) }, explain: `表を 読むと、${cats[hi]}が ${vals[hi]}で いちばん 多く、合計は ${sum(vals)}です。` };
    },
  },
  {
    name: 'table2', lv: [2, 3], f: (_lv, r) => {
      const grades = ['1組', '2組', '3組'], items = r.sample(['なわとび', 'ボール', 'フラフープ', 'バトン', 'ゴム'], 3);
      const tab = grades.map(() => items.map(() => r.int(2, 12)));
      const gi = r.int(0, 2), ii = r.int(0, 2);
      return { cog: 'K', context: true, stem: `クラスごとに かりた 用ぐの 数を 表に しました。${grades[gi]}が かりた「${items[ii]}」は いくつですか。`, figure: tableFig(['', ...items], grades.map((g, i) => [g, ...tab[i]!])), ...nm(tab[gi]![ii]!, {}, [[tab[ii]![gi]!, 'graph-bar', 'たてと よこを 入れかえていないかな。'], [tab[(gi + 1) % 3]![ii]!, 'graph-bar', '行（クラス）を まちがえていないかな。']]), help: { text: `「${grades[gi]}」の 行を よこに、「${items[ii]}」の 列を たてに たどって、ぶつかる ところを 見よう。` }, explain: `「${grades[gi]}」の 行と「${items[ii]}」の 列が 交わる ところが ${tab[gi]![ii]}。` };
    },
  },
];

// ---- dt-make ----

/** グラフのこたえ（まだ のびていない 棒は null） */
function graphAns(labels: string[], target: number[], nullIdx: number[], max: number, step: number) {
  return { kind: 'graph' as const, labels, values: target.map((v, i) => (nullIdx.includes(i) ? null : v)), target, max, step };
}

const dtMake: Tpl[] = [
  {
    // DESIGN.md 7章 例2：りんご12・みかん8・ぶどう？・合計30 → ぶどう 10
    name: 'ex2', w: 0.5, f: (_lv, r) => {
      const a = 12, b = 8, c = 10, tot = a + b + c;
      void r;
      return { cog: 'A', context: true, stem: `すきな くだものを 聞きました。ぶどうの 人数は ぜんぶで ${tot}人 から りんごと みかんを ひいて わかります。ぶどうの 棒を グラフに かこう。`, figure: tableFig(['くだもの', 'りんご', 'みかん', 'ぶどう', '合計'], [['人数', a, b, '？', tot]]), answer: graphAns(['りんご', 'みかん', 'ぶどう'], [a, b, c], [2], 20, 2), diagnose: [{ when: 'any', miss: 'graph-bar', hint: `ぶどうは ${tot} － ${a} － ${b} ＝ ${c}人。合計から ほかの 数を ひこう。` }], help: { text: '合計の テープから、わかって いる ぶんを 取りのぞくと 何が のこるかな。', figure: partsTape(['りんご', 'みかん', 'ぶどう'], [a, b, c], `${tot}人`, 2) }, explain: `合計 ${tot}人から、りんご ${a}人と みかん ${b}人を ひくと、ぶどうは ${c}人。棒を 10の 目もりまで のばします。` };
    },
  },
  {
    name: 'rest', w: 2.4, f: (lv, r) => {
      const s = pickSet(r), n = lv === 1 ? 3 : lv === 2 ? 4 : 4, step = lv === 3 ? 2 : r.pick([1, 2]), cats = r.sample(s.cats, n), vals = barVals(r, n, step, 2, lv === 3 ? 9 : 7);
      const t = r.int(0, n - 1), tot = sum(vals), unitStr = s.unit;
      const tab = cats.map((c, i) => (i === t ? '？' : vals[i]!));
      const max = ceilTo(Math.max(...vals) + step, step);
      return { cog: 'A', context: true, stem: `「${s.what}」を 調べました。ぜんぶで ${tot}${unitStr}です。「${cats[t]}」の 棒を グラフに かこう。`, figure: { type: 'table', head: ['しゅるい', ...cats, '合計'], rows: [['数', ...tab, tot]] }, answer: graphAns(cats, vals, [t], max, step), diagnose: [{ when: 'any', miss: 'graph-bar', hint: `「${cats[t]}」は ${tot} から ほかの 数を ひいた ${vals[t]}${unitStr}。たしかめよう。` }], help: { text: '合計の テープから、わかって いる ぶんを 取りのぞくと 何が のこるかな。', figure: partsTape(cats, vals, `${tot}${unitStr}`, t) }, explain: `合計 ${tot} から ほかの 数を ひくと「${cats[t]}」は ${vals[t]}${unitStr}。` };
    },
  },
  {
    name: 'fill', w: 2, f: (lv, r) => {
      const n = lv === 1 ? 4 : 5, step = lv === 1 ? r.pick([1, 2]) : r.pick([2, 5]), what = r.pick(['体育館を つかった 人', '図書室に 来た 人', '保健室に 来た 人']);
      const vals = barVals(r, n, step, 1, 8), days = DAYS.slice(0, n);
      const nullIdx = r.sample([...Array(n).keys()], lv === 1 ? 1 : 2).sort();
      const max = ceilTo(Math.max(...vals) + step, step);
      return { cog: 'K', context: true, stem: `先週の「${what}」の 数を 表に しました。グラフの 空いている 曜日を、表の とおりに 完成させよう。`, figure: tableFig(['曜日', ...days], [['人数', ...vals]]), answer: graphAns(days, vals, nullIdx, max, step), diagnose: [{ when: 'any', miss: 'graph-scale', hint: 'たてじくの 1目もりが いくつか たしかめて、表の 数と 同じ 高さに しよう。' }], help: { text: 'たてじくの ひと目もりが いくつかを 先に たしかめて、表の 数の 高さまで のばそう。' }, explain: '表の 数と 同じ 高さまで 棒を のばします。たてじくの 目もりを 数えよう。' };
    },
  },
  {
    name: 'diff', lv: [2, 3], f: (_lv, r) => {
      const step = r.pick([2, 5]), a = step * r.int(3, 6), d = step * r.int(1, 2), [p, q] = r.sample(NAMES, 2);
      const labels = [`${p}さん`, `${q}さん`], tgt = [a, a + d], max = ceilTo(a + d + step, step);
      return { cog: 'A', context: true, stem: `${p}さんは ボールを ${a}回 つきました。${q}さんは ${p}さんより ${d}回 多く つきました。${q}さんの 棒を グラフに かこう。`, answer: graphAns(labels, tgt, [1], max, step), diagnose: [{ when: 'any', miss: 'graph-bar', hint: `${a} より ${d} 多いから ${a + d}回。` }], help: { text: '2本の テープで くらべよう。多い ほうは、同じ 長さに 何かが 足された 形だね。', figure: tapeFig([[`${p}さん`, [[a, `${a}回`]]], [`${q}さん`, [[a + d, '？回', 'q']]]], { difflab: `${d}回 多い` }) }, explain: `${a} ＋ ${d} ＝ ${a + d}回。` };
    },
  },
  {
    name: 'picto-make', f: (lv, r) => {
      const s = pickSet(r), per = lv === 1 ? r.pick([2, 5]) : r.pick([2, 5, 10]), k = r.int(2, 7), cats = r.sample(s.cats, 3);
      const target = k * per;
      return { cog: 'K', context: true, stem: `絵グラフを つくります。1この 絵は ${per}${s.unit}を あらわします。「${cats[0]}」が ${target}${s.unit}の とき、絵は いくつ ならべますか。`, ...nm(k, {}, [[target, 'picto-per', `1こが ${per}${s.unit}。${target} は 絵の 数では ないよ。`], [target + per, 'picto-per', `${target} ÷ ${per} で 数を もとめよう。`]]), help: { text: '絵 1こ分の まとまりを いくつ 集めると、ぜんたいの 数に なるかな。', figure: pictoGroups(per, s.unit, `${target}${s.unit}`) }, explain: `${target} ÷ ${per} ＝ ${k}こ。` };
    },
  },
  {
    name: 'scale', f: (_lv, r) => {
      const m = r.pick([14, 23, 38, 45, 52, 67, 84, 93]), steps = [1, 2, 5, 10], need = steps.find((u) => u * 10 >= m)!;
      const opts = steps.map((u) => `1目もりを ${u}${u === 1 ? '人' : '人'}に する`);
      return { cog: 'R', context: true, stem: `たてじくが 10目もり ある グラフに、いちばん 多い ${m}人の 棒まで かきます。1目もりを 何人に すると、ちょうど よいですか。（できるだけ 小さい 数）`, ...mc(r, opts[steps.indexOf(need)]!, steps.filter((u) => u !== need).map((u) => (u < need ? [opts[steps.indexOf(u)]!, 'graph-scale', `${u}人 だと 10目もりで ${u * 10}人まで。${m}人の 棒が はみ出すよ。`] : opts[steps.indexOf(u)]!) as never), { fixed: opts, max: 4 }), help: { text: '目もりを ぜんぶ 使うと いくつまで かけるかな。小さい 目もりから じゅんに ためそう。', figure: jumpFig(10, Array.from({ length: 11 }, (_, i): [number, string] => [i, i === 0 ? '0' : i === 10 ? '？人' : '']), [[0, 1, 'ひと目もり'], [1, 10, 'のこりの 目もり']]) }, explain: `10目もりで ${m}人が 入るのは 1目もり ${need}人から（${need} × 10 ＝ ${need * 10}）。小さい ほうが 細かく 読めます。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const s = pickSet(r), n = 4, cats = r.sample(s.cats, n), vals = barVals(r, n, 1, 3, 20);
      const idx = [...Array(n).keys()].sort((a, b) => vals[b]! - vals[a]!);
      return { cog: 'K', context: true, stem: `「${s.what}」の 表です。多い 順に ならべよう。`, figure: tableFig(['しゅるい', ...cats], [['数', ...vals]]), ...od(r, idx.map((i) => cats[i]!), { firstLabel: '多い', lastLabel: '少ない' }), help: { text: 'いちばん 大きい 数から じゅんに えらぼう。まず 十の位を くらべると 早いよ。' }, explain: `数を くらべます。${idx.map((i) => `${cats[i]}（${vals[i]}）`).join('、')}。` };
    },
  },
  {
    name: 'tablefill', f: (lv, r) => {
      const n = lv === 1 ? 3 : 4, cats = r.sample(['おにぎり', 'サンドイッチ', 'パン', 'ゼリー', 'おかし'], n), vals = Array.from({ length: n }, () => r.int(3, 15)), k = r.int(0, n - 1), tot = sum(vals);
      return { cog: 'A', context: true, stem: `えんそくの おやつを 聞いて 表に しました。ぜんぶで ${tot}人です。「？」に 入る 数は いくつですか。`, figure: tableFig(['おやつ', ...cats, '合計'], [['人数', ...vals.map((v, i) => (i === k ? '？' : v)), tot]]), ...nm(vals[k]!, { unit: '人' }, [[tot, 'table-total', '合計の 数が 「？」では ないよ。のこりを ひき算で もとめよう。'], [tot - vals[(k + 1) % n]!, 'table-total', 'ほかの ぜんぶの 数を ひこう。']]), help: { text: 'ぜんぶの 人数から、わかって いる ぶんを ひくと「？」が のこるよ。', figure: partsTape(cats, vals, `${tot}人`, k) }, explain: `合計 ${tot} から ほかの 数を ひくと ${vals[k]}。` };
    },
  },
];

// ---- dt-compare ----
const dtCompare: Tpl[] = [
  {
    name: 'same', w: 2, f: (lv, r) => {
      const s = pickSet(r), n = lv === 1 ? 3 : 4, step = r.pick([2, 5]), cats = r.sample(s.cats, n), vals = barVals(r, n, step);
      const txt = (v: number[]) => cats.map((c, i) => `${c} ${v[i]}`).join('、');
      const swap = (v: number[]) => { const w = [...v]; const i = r.int(0, n - 2); [w[i], w[i + 1]] = [w[i + 1]!, w[i]!]; return w; };
      const wrongs: [string, 'rep-mismatch', string][] = [];
      let w1 = swap(vals); if (txt(w1) !== txt(vals)) wrongs.push([txt(w1), 'rep-mismatch', '棒の 高さと 表の 数が ずれているよ。']);
      const w2 = vals.map((v, i) => (i === 0 ? v + step : v)); wrongs.push([txt(w2), 'rep-mismatch', '1つの 数が ちがうよ。棒の 高さを 1本ずつ たしかめよう。']);
      const w3 = vals.map((v, i) => (i === n - 1 ? Math.max(step, v - step) : v)); wrongs.push([txt(w3), 'rep-mismatch', '1つの 数が ちがうよ。']);
      return { cog: 'A', context: true, stem: `この 棒グラフと 同じ データを あらわしている 表は どれですか。`, figure: barsFig(s.what, cats, vals, step, s.unit), ...mc(r, txt(vals), wrongs, { max: 4 }), help: { text: '棒を 左から 1本ずつ 読んで、表の 数と ちがう ところが ないか 見くらべよう。' }, explain: '棒の 高さを 1本ずつ 読んで、表の 数と くらべます。' };
    },
  },
  {
    name: 'pie2bar', f: (_lv, r) => {
      const s = pickSet(r), cats = r.sample(s.cats, 3), T = r.pick([32, 40, 80, 120]), parts = r.pick(PIES.filter((o) => o.length === 3));
      const k = r.pick([0, 1, 2].filter((i) => PIE_WORD[parts[i]!])), v = parts[k]!, n = (T * v) / 8;
      const [word, div] = PIE_WORD[v]!;
      return { cog: 'A', context: true, stem: `${s.lead(T)}同じ データを 棒グラフに すると、「${cats[k]}」の 棒の 高さは いくつに なりますか。`, figure: { type: 'pie', title: s.what, labels: cats, values: parts }, ...nm(n, { unit: s.unit }, [[v === 4 ? T / 4 : T / 2, 'pie-percent', 'まる 全体の どれくらいの 広さかを 見て、ぜんたいの 数を 同じように 分けよう。']]), help: { text: '棒の 高さは その しゅるいの 数だよ。まるを いくつに 分けた 何こ分かを 見よう。', figure: halvesTape(`${T}${s.unit}`) }, explain: `「${cats[k]}」は まるの ${word}だから、${T} ÷ ${div} ＝ ${n}。` };
    },
  },
  {
    name: 'suit', w: 1.8, f: (_lv, r) => {
      const q: [string, string][] = [
        ['1日の 気温の 変わりかたを 調べて くわしく 見たい', '折れ線グラフ'],
        ['クラスの 好きな 動物の 人数を くらべたい', '棒グラフ'],
        ['ぜんたいの うち、それぞれが どれくらいを しめるかを 見たい', '円グラフ'],
        ['体重の 1年間の 変わりかたを 見たい', '折れ線グラフ'],
        ['しゅるいごとの 数を くらべたい', '棒グラフ'],
        ['ごみの しゅるいが ぜんたいの どれくらいを しめるかを 見たい', '円グラフ'],
      ];
      const [s, ok] = r.pick(q);
      return { cog: 'R', context: true, stem: `${s}とき、いちばん 合う グラフは どれですか。`, ...mc(r, ok, ['折れ線グラフ', '棒グラフ', '円グラフ'].filter((x) => x !== ok).map((x) => [x, 'rep-choice', '何を 見たいかで、合う グラフが かわるよ。折れ線は 変わりかた、棒は くらべる、円は ぜんたいの どれくらいか。'] as [string, 'rep-choice', string])), help: { text: '見たいのは「変わり方」「数くらべ」「ぜんたいの どれくらいか」の どれかな。' }, explain: `折れ線グラフは 変わりかた、棒グラフは 数の くらべ、円グラフは ぜんたいの どれくらいを しめるかを 見るのに 合います。` };
    },
  },
  {
    name: 'picto2bar', f: (_lv, r) => {
      const s = pickSet(r), per = r.pick([2, 5, 10]), cats = r.sample(s.cats, 3), ks = r.sample([1, 2, 3, 4, 5, 6], 3), k = r.int(0, 2);
      return { cog: 'A', context: true, stem: `絵グラフ（1こ ＝ ${per}${s.unit}）を 棒グラフに なおします。「${cats[k]}」の 棒の 高さは いくつに なりますか。`, figure: { type: 'picto', title: s.what, labels: cats, values: ks.map((x) => x * per), per, icon: '●' }, ...nm(ks[k]! * per, { unit: s.unit }, [[ks[k]!, 'picto-per', `絵の 数に ${per}を かけよう。`]]), help: { text: '棒の 高さは 絵の 数では なく、あらわして いる 数だよ。絵 1こ分の まとまりを 考えよう。', figure: pictoGroups(per, s.unit, `？${s.unit}`) }, explain: `1こ ${per}${s.unit}の 絵が ${ks[k]}こだから、${per} × ${ks[k]} ＝ ${ks[k]! * per}。` };
    },
  },
  {
    name: 'true', w: 1.6, f: (_lv, r) => {
      const s = pickSet(r), cats = r.sample(s.cats, 4), step = r.pick([2, 5]), vals = barVals(r, 4, step, 1, 8), hi = vals.indexOf(Math.max(...vals)), lo = vals.indexOf(Math.min(...vals));
      const a = [0, 1, 2, 3].filter((i) => i !== hi && i !== lo);
      const rights = [`${cats[hi]}が いちばん 多い`, `${cats[lo]}は ${cats[hi]}より ${vals[hi]! - vals[lo]!}${s.unit} 少ない`];
      const wrongs: [string, 'rep-mismatch' | 'data-diff', string][] = [
        [`${cats[a[0]!]}が いちばん 多い`, 'rep-mismatch', '棒の いちばん 高い ものを 見つけよう。'],
        [`${cats[lo]}は ${cats[hi]}より ${vals[hi]! - vals[lo]! + step}${s.unit} 少ない`, 'data-diff', 'ちがいは ひき算で たしかめよう。'],
      ];
      return { cog: 'R', context: true, stem: `この グラフ から 言える ことを、すべて えらぼう。`, figure: barsFig(s.what, cats, vals, step, s.unit), ...mm(r, rights, wrongs, { missing: ['rep-mismatch', '言える ことが まだ あるよ。1つずつ 数で たしかめよう。'] }), help: { text: '1つの 文ごとに、棒の 高さを 読んで たしかめよう。ちがいは ひき算で 出すよ。' }, explain: `棒の 高さを 読んで、ちがいを ひき算で もとめて たしかめます。` };
    },
  },
  {
    name: 'line2tab', f: (_lv, r) => {
      const labels = ['月', '火', '水', '木', '金'], vals: number[] = [r.int(4, 14)];
      for (let i = 1; i < 5; i++) vals.push(vals[i - 1]! + r.pick([-3, -2, 2, 3, 4]));
      if (vals.some((v) => v < 1 || v > 28)) return again();
      const k = vals.indexOf(Math.max(...vals)), j = vals.indexOf(Math.min(...vals));
      if (vals.filter((v) => v === vals[k]).length > 1 || vals.filter((v) => v === vals[j]).length > 1) return again();
      const pair = (h: number, l: number) => `高い ${labels[h]}、低い ${labels[l]}`;
      const rest = [0, 1, 2, 3, 4].filter((i) => i !== k && i !== j);
      return { cog: 'A', context: true, stem: '1週間の 校庭の 気温を 折れ線グラフに しました。いちばん 高かった 日と 低かった 日は どれですか。', figure: { type: 'line', title: '気温', labels, values: vals, max: ceilTo(Math.max(...vals) + 2, 2), step: 2, unit: '度' }, ...mc(r, pair(k, j), [[pair(j, k), 'rep-mismatch', '高い ほうが 上の 点だよ。'], pair(rest[0]!, j), pair(k, rest[1]!)], { max: 4 }), help: { text: '線の いちばん 上の 点と いちばん 下の 点を さがして、下の 曜日を 読もう。' }, explain: '折れ線の いちばん 高い 点が 高い 日、いちばん 低い 点が 低い 日です。' };
    },
  },
  {
    name: 'reason', lv: [3], f: (_lv, r) => {
      const s = pickSet(r);
      return { cog: 'R', context: true, stem: `「${s.what}」で、${r.pick(['クラスの', '学年の'])} それぞれが ぜんたいの どれくらいを しめるかを 見たいです。どの グラフが 合いますか。`, ...mc(r, '円グラフ', [['棒グラフ', 'rep-choice', '棒グラフは 数の くらべに むいているよ。'], ['折れ線グラフ', 'rep-choice', '折れ線グラフは 時間の 変わりかたを 見るのに むいているよ。']]), reason: { prompt: 'そう 考えた 理由を えらぼう', choices: ['ぜんたいの どれくらいを しめるかが ひと目で 見えるから', '時間と ともに 変わるのが 見えるから', '数を 正しく ならべられるから'], correct: 0 }, help: { text: '知りたいのは、数くらべ・時間の 変わり方・ぜんたいの どれくらいか の どれかな。' }, explain: '円グラフは まるい 全体を 分けた 広さで、それぞれが どれくらいを しめるかを 見るのに 合います。' };
    },
  },
];

// ---- dt-multi ----
function twoGroups(r: Rng, n: number, lo: number, hi: number) {
  const days = DAYS.slice(0, n), a = Array.from({ length: n }, () => r.int(lo, hi)), b = Array.from({ length: n }, () => r.int(lo, hi));
  return { days, a, b };
}
const dtMulti: Tpl[] = [
  {
    name: 'sum', w: 2, f: (lv, r) => {
      const n = lv === 1 ? 3 : 4, { days, a, b } = twoGroups(r, n, 3, 15), k = r.int(0, n - 1);
      return { cog: 'K', context: true, stem: `1組と 2組が 先週 かりた 本の 数です。${days[k]}曜日に 2つの クラスが かりた 本は あわせて 何冊ですか。`, figure: tableFig(['曜日', ...days], [['1組', ...a], ['2組', ...b]]), ...nm(a[k]! + b[k]!, { unit: '冊' }, [[a[k]!, 'combine-miss', '2つの クラスを 合わせよう。'], [Math.abs(a[k]! - b[k]!), 'op-confuse', '「あわせて」は たし算だよ。']]), help: { text: '同じ 曜日の たてに ならんだ 2つの 数を さがそう。「あわせて」は つなげた 長さだよ。', figure: partsTape(['1組', '2組'], [a[k]!, b[k]!], '？冊') }, explain: `${a[k]} ＋ ${b[k]} ＝ ${a[k]! + b[k]!}冊。` };
    },
  },
  {
    name: 'diff', f: (lv, r) => {
      const n = lv === 1 ? 3 : 4, { days, a, b } = twoGroups(r, n, 3, 18), k = r.int(0, n - 1);
      if (a[k] === b[k]) return again();
      return { cog: 'A', context: true, stem: `1組と 2組が 先週 かりた 本の 数です。${days[k]}曜日の、2つの クラスの ちがいは 何冊ですか。`, figure: tableFig(['曜日', ...days], [['1組', ...a], ['2組', ...b]]), ...nm(Math.abs(a[k]! - b[k]!), { unit: '冊' }, [[a[k]! + b[k]!, 'op-confuse', '「ちがい」は ひき算だよ。']]), help: { text: '同じ 曜日の 2つの 数を 見つけよう。ちがいは、長い ほうが はみ出した ぶんだよ。', figure: tapeFig([['1組', [[a[k]!, '']]], ['2組', [[b[k]!, '']]]], { difflab: 'ちがい ？' }) }, explain: `${Math.max(a[k]!, b[k]!)} － ${Math.min(a[k]!, b[k]!)} ＝ ${Math.abs(a[k]! - b[k]!)}冊。` };
    },
  },
  {
    name: 'sortgrp', w: 1.4, f: (_lv, r) => {
      const { days, a, b } = twoGroups(r, 5, 4, 14);
      const pairs: [string, number][] = days.map((d, i) => [`${d}曜日`, a[i]! > b[i]! ? 0 : a[i]! < b[i]! ? 1 : 2]);
      return { cog: 'A', context: true, stem: '1組と 2組が かりた 本の 数です。日ごとに、どちらが 多いか 分けよう。', figure: tableFig(['曜日', ...days], [['1組', ...a], ['2組', ...b]]), ...st(r, ['1組が 多い', '2組が 多い', '同じ'], pairs), help: { text: '曜日ごとに、上の 数と 下の 数を くらべよう。同じ 数の 日も あるかも しれないよ。' }, explain: '同じ 曜日の 2つの 数を くらべます。' };
    },
  },
  {
    name: 'graphsum', w: 2, f: (lv, r) => {
      const n = lv === 1 ? 3 : 4, step = r.pick([2, 5]), days = DAYS.slice(0, n), a = barVals(r, n, step, 1, 4), b = barVals(r, n, step, 1, 4);
      const tot = a.map((v, i) => v + b[i]!), t = r.int(0, n - 1), max = ceilTo(Math.max(...tot) + step, step);
      return { cog: 'A', context: true, stem: '1組と 2組の とった ペットボトルの キャップの 数です。2つの クラスの 合計を 棒グラフに します。空いている 曜日の 棒を かこう。', figure: tableFig(['曜日', ...days], [['1組', ...a], ['2組', ...b]]), answer: graphAns(days, tot, [t], max, step), diagnose: [{ when: 'any', miss: 'combine-miss', hint: `${days[t]}曜日は 1組の ${a[t]} と 2組の ${b[t]} を たして ${tot[t]}。` }], help: { text: '空いて いる 曜日の 2つの クラスの 数を 合わせてから、目もりに 合わせて のばそう。', figure: partsTape(['1組', '2組'], [a[t]!, b[t]!], '？こ') }, explain: `${days[t]}曜日は ${a[t]} ＋ ${b[t]} ＝ ${tot[t]}。` };
    },
  },
  {
    name: 'total3', f: (_lv, r) => {
      const { days, a, b } = twoGroups(r, 4, 4, 15);
      const A = sum(a), B = sum(b);
      if (A === B) return again();
      const ok = A > B ? '1組' : '2組';
      return { cog: 'R', context: true, stem: '4日間で、どちらの クラスが 本を 多く かりましたか。', figure: tableFig(['曜日', ...days], [['1組', ...a], ['2組', ...b]]), ...mc(r, ok, [[A > B ? '2組' : '1組', 'combine-miss', '4日ぶんを ぜんぶ 合計してから くらべよう。'], ['同じ', 'combine-miss', '合計を 出して くらべよう。']], { fixed: ['1組', '2組', '同じ'], max: 3 }), reason: { prompt: 'どうやって 調べましたか', choices: ['それぞれの 4日間の 合計を くらべた', '1日だけを くらべた', 'いちばん 多い 日だけを くらべた'], correct: 0 }, help: { text: 'クラスごとに、4日ぶんを ぜんぶ つなげた 長さを 出して くらべよう。', figure: tapeFig([['ひとクラス', days.map((d): Seg => [1, d])]], { total: '合計 ？冊' }) }, explain: `1組は ${a.join('＋')}＝${A}、2組は ${b.join('＋')}＝${B}。` };
    },
  },
  {
    name: 'more', f: (lv, r) => {
      const n = lv === 1 ? 4 : 5, { days, a, b } = twoGroups(r, n, 3, 18);
      const rights = days.filter((_, i) => b[i]! > a[i]!).map((d) => `${d}曜日`), wrongs = days.filter((_, i) => b[i]! <= a[i]!).map((d) => `${d}曜日`);
      if (rights.length < 1 || wrongs.length < 1 || rights.length < 2) return again();
      return { cog: 'K', context: true, stem: '2組が 1組より 多く かりた 日を、すべて えらぼう。', figure: tableFig(['曜日', ...days], [['1組', ...a], ['2組', ...b]]), ...mm(r, rights, wrongs.map((w) => [w, 'compare-order', '2つの 数を くらべて、2組が 大きい 日だけだよ。'] as [string, 'compare-order', string]), { missing: ['compare-order', '2組が 多い 日は まだ あるよ。'] }), help: { text: '曜日を 1つずつ 見て、下の 段の ほうが 大きい 日に しるしを つけて いこう。' }, explain: '同じ 曜日の 1組と 2組の 数を くらべます。' };
    },
  },
  {
    name: 'diffbars', lv: [2, 3], f: (_lv, r) => {
      const cats = r.sample(['りんご', 'みかん', 'ぶどう', 'もも'], 3), step = r.pick([2, 5]), a = barVals(r, 3, step, 2, 8), b = a.map((v) => v + step * r.int(-1, 2));
      if (b.some((v) => v <= 0)) return again();
      const k = r.int(0, 2), tot = a[k]! + b[k]!;
      return { cog: 'A', context: true, stem: `ことしと きょ年の「${cats[k]}」の とれた 数を 表に しました。2年で あわせて いくつ とれましたか。`, figure: tableFig(['', ...cats], [['きょ年', ...a], ['ことし', ...b]]), ...nm(tot, {}, [[a[k]!, 'combine-miss', '2年ぶん たそう。'], [b[k]!, 'combine-miss', '2年ぶん たそう。']]), help: { text: `「${cats[k]}」の 列を たてに 見よう。2年ぶんを つなげた 長さが 答えだよ。`, figure: partsTape(['きょ年', 'ことし'], [a[k]!, b[k]!], '？') }, explain: `${a[k]} ＋ ${b[k]} ＝ ${tot}。` };
    },
  },
];

// ---------------- 推論（R）の型：TIMSS 2027 の「推論」を 約20% に するための 足し ----------------
const dtReadR: Tpl[] = [
  {
    // グラフから「言えること」と「言えないこと」を 分ける
    name: 'claim', w: 0.65, f: (lv, r) => {
      const s = pickSet(r), n = 4, step = stepFor(lv, r), cats = r.sample(s.cats, n), vals = barVals(r, n, step);
      const hi = vals.indexOf(Math.max(...vals)), lo = vals.indexOf(Math.min(...vals));
      const mid = [0, 1, 2, 3].filter((i) => i !== hi && i !== lo);
      const [p] = r.sample(NAMES, 1);
      const rightsAll = [
        `${cats[hi]}が いちばん 多い`,
        `${cats[lo]}は ${cats[hi]}より ${vals[hi]! - vals[lo]!}${s.unit} 少ない`,
        `${cats[mid[0]!]}と ${cats[mid[1]!]}を あわせると ${vals[mid[0]!]! + vals[mid[1]!]!}${s.unit}`,
      ];
      const wrongs: [string, 'rep-mismatch' | 'data-diff' | 'other', string][] = [
        [`${cats[mid[0]!]}が いちばん 多い`, 'rep-mismatch', '棒が いちばん 高い ものを 見つけよう。'],
        [`${cats[lo]}は ${cats[hi]}より ${vals[hi]! - vals[lo]! + step}${s.unit} 少ない`, 'data-diff', 'ちがいは ひき算で たしかめよう。'],
        [`来月は ${cats[hi]}が もっと 多く なる`, 'other', 'グラフに かいて あるのは 今の 数だけ。これからの ことは グラフからは 言えないよ。'],
      ];
      const rights = r.sample(rightsAll, r.int(2, 3));
      return {
        cog: 'R', context: true,
        stem: `${p}さんの クラスで「${s.what}」を 調べて 棒グラフに しました。このグラフから「言える こと」を、すべて えらぼう。`,
        figure: barsFig(s.what, cats, vals, step, s.unit),
        ...mm(r, rights, wrongs, { missing: ['rep-mismatch', '言える ことが まだ あるよ。1つずつ 数で たしかめよう。'] }),
        reason: why('グラフに かいて ある 数から たしかめられる ことだけを えらぶ', ['これから どうなりそうかも 考えて えらぶ', 'いちばん 長い 棒の ことだけを えらぶ'], 'こたえを えらぶ ときに 大切な ことを えらぼう'),
        help: { text: '文ごとに、グラフの どこを 見れば たしかめられるかを 考えよう。' }, explain: `棒の 高さを 読んで たしかめます。グラフからは「これから どう なるか」は 分かりません。`,
      };
    },
  },
];

const dtMakeR: Tpl[] = [
  {
    // たての 目もりの 間かくで 見え方が かわる
    name: 'scale-look', w: 0.55, f: (_lv, r) => {
      const s = pickSet(r), cats = r.sample(s.cats, 2), a = r.int(40, 70), d = r.int(2, 6);
      const [p] = r.sample(NAMES, 1);
      return {
        cog: 'R', context: true,
        stem: `${p}さんは「${s.what}」の ${cats[0]}と ${cats[1]}を 棒グラフに しました。たての 1目もりは 10${s.unit}です。同じ ます目の 紙で、1目もりを 1${s.unit}に して かきなおすと、2本の 棒の 長さの ちがいは どう 見えますか。`,
        figure: { type: 'bars', title: s.what, labels: cats, values: [a, a + d], max: Math.ceil((a + d + 10) / 10) * 10, step: 10, unit: s.unit },
        ...mc(r, 'ちがいが 大きく 見える', [['ちがいが 小さく 見える', 'graph-scale', '目もりを 細かくすると、同じ ちがいでも 棒の 長さの ちがいが どう 見えるか 考えよう。'], ['まったく 同じに 見える', 'graph-scale', '目もりを 細かくすると、棒の 長さの ちがいが はっきり 見えるよ。']], { fixed: ['ちがいが 小さく 見える', 'ちがいが 大きく 見える', 'まったく 同じに 見える'], max: 3 }),
        reason: why('1目もりが 小さくなると、同じ ちがい（数）でも 棒の 長さの ちがいが 大きく 見えるから', ['数の ちがいが 大きく かわるから', '棒の 数が ふえるから']),
        help: { text: '同じ 紙なら ひと目もりの 長さは 同じ。ちがいの 数が 何目もり分に なるかを 2つで くらべよう。' }, explain: `数の ちがいは ${d}${s.unit}で かわりません。でも 1目もりを 小さくすると、${d}${s.unit}ぶんの 長さが 大きく 見えます。グラフを 見るときは たての 目もりも たしかめよう。`,
      };
    },
  },
];

const dtMultiR: Tpl[] = [
  {
    // 2つの グループの 表から「言えること」
    name: 'two-claim', w: 0.55, f: (_lv, r) => {
      const { days, a, b } = twoGroups(r, 4, 3, 16);
      const A = sum(a), B = sum(b), k = r.int(0, 3);
      if (a[k] === b[k] || A === B) return again();
      if (!days.some((_, i) => b[i]! <= a[i]!) || !days.some((_, i) => b[i]! > a[i]!)) return again();
      const bigDay = a[k]! > b[k]! ? '1組' : '2組', smallDay = bigDay === '1組' ? '2組' : '1組', bigTot = A > B ? '1組' : '2組';
      const rightsAll = [
        `${days[k]}曜日は ${bigDay}の ほうが ${Math.abs(a[k]! - b[k]!)}冊 多い`,
        `4日間の 合計は、1組が ${A}冊、2組が ${B}冊`,
        `4日間では ${bigTot}の ほうが 多く かりた`,
      ];
      const wrongs: [string, 'combine-miss' | 'data-diff' | 'other', string][] = [
        [`${days[k]}曜日は ${smallDay}の ほうが ${Math.abs(a[k]! - b[k]!)}冊 多い`, 'data-diff', '同じ 曜日の 2つの 数を 見くらべよう。'],
        ['どの 日も 2組の ほうが 1組より 多い', 'combine-miss', '1日ごとに 2つの 数を くらべてみよう。'],
        [`来週も ${bigTot}の ほうが 多く かりる`, 'other', '表に あるのは 先週の 数だけ。来週の ことは 表からは 言えないよ。'],
      ];
      return {
        cog: 'R', context: true,
        stem: '1組と 2組が 先週 かりた 本の 数の 表です。この 表から「言える こと」を、すべて えらぼう。',
        figure: tableFig(['曜日', ...days], [['1組', ...a], ['2組', ...b]]),
        ...mm(r, r.sample(rightsAll, 2), wrongs, { missing: ['combine-miss', '言える ことが まだ あるよ。1つずつ 表の 数で たしかめよう。'] }),
        reason: why('表の 数から たしかめられる ことだけを えらぶ（これからの ことは 言えない）', ['これから どうなるかも 予想して えらぶ', '1日 ぶんの 数だけで 決める']),
        help: { text: '文ごとに、表の どの 数を 見れば よいか 考えよう。さきに 2つの クラスの 合計を 出すと いいよ。' }, explain: `表の 数を たして、くらべて たしかめます。1組は ${a.join('＋')}＝${A}、2組は ${b.join('＋')}＝${B}。`,
      };
    },
  },
];

export const genDtRead = makeGen('dt-read', [...dtRead, ...dtReadR]);
export const genDtMake = makeGen('dt-make', [...dtMake, ...dtMakeR]);
export const genDtCompare = makeGen('dt-compare', dtCompare);
export const genDtMulti = makeGen('dt-multi', [...dtMulti, ...dtMultiR]);
