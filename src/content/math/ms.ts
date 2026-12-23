/** 測定（ms）：長さ・重さ/かさ/時間・まわり/面積/体積 */
import { makeGen, mc, nm, od, NAMES, again, fmt, why, type Tpl } from './gen';
import type { Rng } from '../../lib/rng';
import { rulerFits } from '../validate';
import type { Figure } from '../types';

const r2 = (x: number) => Math.round(x * 100) / 100;
const t2 = (h: number, m: number) => (m === 0 ? `${h}時` : `${h}時${m}分`);

// ---------------- ヒントの 図（練習で ひらく。見ると △） ----------------
/** テープの 区切り。長さは 比だけに 使う */
export type Seg = readonly [len: number, label: string, kind?: 'q' | 'x' | 'g'];
export const svgFig = (name: string, params: Record<string, number | string>): Figure => ({ type: 'svg', name, params });
/** テープ図。長さは いちばん 長い 段を 1に した 小数で わたす（答えの 数が params に 出ないように） */
export const tapeFig = (rows: readonly (readonly [string, readonly Seg[]])[], o: { total?: string; difflab?: string } = {}): Figure => {
  const max = Math.max(...rows.map(([, segs]) => segs.reduce((t, x) => t + x[0], 0)));
  return svgFig('tape', {
    rows: rows.map(([name, segs]) => `${name}|${segs.map(([len, lab, kind]) => `${(len / max).toFixed(4)}:${lab}${kind ? `:${kind}` : ''}`).join(',')}`).join(';'),
    ...(o.total ? { total: o.total } : {}), ...(o.difflab ? { diff: 1, difflab: o.difflab } : {}),
  });
};
/** とびの 図。位置は 0〜1の 比に して わたす */
export const jumpFig = (max: number, ticks: readonly (readonly [number, string])[], arcs: readonly (readonly [number, number, string])[]): Figure => {
  const at = (v: number) => (v / max).toFixed(4);
  return svgFig('jump', { min: 0, max: 1, ticks: ticks.map(([v, l]) => `${at(v)}:${l}`).join(';'), arcs: arcs.map(([a, b, l]) => `${at(a)}>${at(b)}:${l}`).join(';') });
};
/** 大きい 単位 a こ ＋ はしたの b を 1本の テープに（b は 字が 読める 長さに 広げる） */
const convTape = (a: number, per: number, big: string, b: number, small: string, total: string): Figure =>
  tapeFig([['', [...Array.from({ length: a }, (): Seg => [per, big]), [Math.max(b, per * 0.45), small]]]], { total });
/** 定規の 読み方：1cm の 中を 10こに 分けた 図 */
const rulerHelp = () => ({
  text: '大きい 目もり 1つは 1cm で、その中は 10こに 分かれて いるよ。はしは 0の 目もりに そろえよう。',
  figure: jumpFig(10, Array.from({ length: 11 }, (_, i): [number, string] => [i, i === 0 ? '0' : i === 5 ? '5mm' : i === 10 ? '1cm' : '']), [[0, 10, '小さい 目もり 10こ分']]),
});
/** 出発 → つぎの ちょうどの 時こく → … → 着いた 時こく */
const timeHelp = (h1: number, m1: number, h2: number, m2: number) => {
  const stops = [t2(h1, m1), t2(h1 + 1, 0), ...(h2 > h1 + 1 ? [t2(h2, 0)] : []), ...(m2 > 0 ? [t2(h2, m2)] : [])];
  const labs = ['？分', ...(h2 > h1 + 1 ? ['？時間'] : []), ...(m2 > 0 ? ['？分'] : [])];
  return {
    text: '区切りの よい 時こくで とんで 考えよう。とんだ 時間を 合わせると、のって いた 時間だよ。',
    figure: jumpFig(stops.length - 1, stops.map((v, i): [number, string] => [i, v]), labs.map((l, i): [number, number, string] => [i, i + 1, l])),
  };
};
/** いまの 時こくから d分 すすむ */
const afterHelp = (h: number, m: number, d: number) =>
  m + d <= 60
    ? { text: '分どうしを 合わせて みよう。60分に なったら 1時間に くり上がるよ。', figure: jumpFig(1, [[0, t2(h, m)], [1, '？']], [[0, 1, `＋${d}分`]]) }
    : { text: `ちょうどの 時こくまで 先に すすもう。${d}分の うち、のこった 分を そこから すすむよ。`, figure: jumpFig(2, [[0, t2(h, m)], [1, (m + d) % 60 === 0 ? 'ちょうど' : `${h + 1}時`], [2, '？']], [[0, 1, '？分'], [1, 2, 'のこり ？分']]) };

// ---------------- ms-length ----------------
/** 画面の 定規（10cm）に 入る 長さの 物と、ありそうな 長さの はんい（mm） */
const THINGS: readonly (readonly [string, number, number])[] = [
  ['葉っぱ', 30, 95], ['ひも', 20, 98], ['リボン', 20, 98], ['クリップ', 20, 50], ['くぎ', 25, 90], ['みじかく なった えんぴつ', 45, 98], ['けしゴム', 25, 60], ['切った ストロー', 20, 98],
];
/** えんぴつの 形の 絵で 出す 物 */
const STICKS = ['えんぴつ', 'クレヨン', '色えんぴつ'] as const;
/** mm の 長さに 合う 物を 1つ */
const thingFor = (r: Rng, mm: number) => r.pick(THINGS.filter(([, lo, hi]) => mm >= lo && mm <= hi))[0];

const RULER_STEMS = [
  (thing: string, unit: string, tilt: boolean) => `${tilt ? 'ななめに ' : ''}おいた ${thing}の 長さを、画面の 定規を ドラッグと 回すつまみで あわせて はかろう。答えは ${unit === 'cm' ? 'cm（小数で）' : 'mm'}で 入れよう。`,
  (thing: string, unit: string, tilt: boolean) => `${thing}の 長さを 画面の 定規で はかります。定規を ${tilt ? '回して ' : ''}${thing}に そわせ、はしを 0の 目もりに あわせよう。答えは ${unit === 'cm' ? 'cm（小数で）' : 'mm'}で 入れよう。`,
  (thing: string, unit: string, tilt: boolean) => `${thing}が ${tilt ? 'ななめに ' : ''}おいて あります。定規を 動かして、はしと はしの 目もりを 読もう。1mm の 目もりまで 見て、${unit === 'cm' ? 'cm（小数で）' : 'mm'}で 答えよう。`,
];
export const rulerItem = (r: Rng, mm: number, angle: number, unit: 'mm' | 'cm', thing: string, ctx = true, o: { stem?: string; cog?: 'K' | 'A'; explain?: string } = {}) => {
  const cm = mm / 10;
  return {
    cog: (o.cog ?? 'K') as 'K' | 'A', context: ctx,
    stem: o.stem ?? r.pick(RULER_STEMS)(thing, unit, angle !== 0),
    answer: { kind: 'ruler' as const, lengthMm: mm, angleDeg: angle, tolerance: 1, unit },
    diagnose: [
      { when: 'plus:10', miss: 'ruler-zero' as const, hint: '定規の 0の 目もりから はかっているかな。1の 目もりから はかると 1cm（10mm）多く 読んでしまうよ。' },
      { when: 'unit', miss: 'ruler-unit' as const, hint: unit === 'cm' ? 'cm と mm を まちがえていないかな。10mm が 1cm だよ。' : 'mm と cm を まちがえていないかな。1cm は 10mm だよ。' },
    ],
    help: rulerHelp(), explain: o.explain ?? `${thing}の はしを 定規の 0に あわせて、もう一方の はしの 目もりを 読みます。${mm}mm（＝${cm}cm）。1mm の 目もりまで 読もう。`,
  };
};

const length: Tpl[] = [
  {
    name: 'ruler', w: 4.8, f: (lv, r) => {
      const mm = lv === 1 ? r.int(2, 9) * 10 + r.pick([0, 5]) : r.int(23, 98);
      const angle = lv === 1 ? 0 : r.pick([-1, 1]) * r.int(10, 50);
      if (mm > 100 || !rulerFits(mm, angle)) return again();
      const unit = lv === 3 || (lv === 2 && r.chance(0.4)) ? 'cm' : 'mm';
      return rulerItem(r, mm, angle, unit, thingFor(r, mm));
    },
  },
  {
    // DESIGN.md 7章 例3：ななめに置いた葉 6.4cm（64mm）
    name: 'ex3', w: 0.3, lv: [2, 3], f: (_lv, r) => rulerItem(r, 64, r.pick([-32, 28, 35]), 'cm', '葉っぱ'),
  },
  {
    name: 'conv', f: (lv, r) => {
      const kind = r.int(0, 2);
      if (kind === 0) { const a = r.int(1, 3), b = r.int(5, 95); return { cog: 'K', context: true, stem: `まきじゃくで 木の まわりを はかったら ${a}m ${b}cm でした。ぜんぶで なんcmですか。`, ...nm(a * 100 + b, {}, [[a * 10 + b, 'len-unit', '1m は 100cm だよ。'], [a * 1000 + b, 'len-unit', '1m は 100cm。1000 では ないよ。']]), help: { text: '1m は 100cm だよ。m の ぶぶんを cm に なおしてから、のこりと 合わせよう。', figure: convTape(a, 100, '1m', b, `${b}cm`, '？cm') }, explain: `${a}m ＝ ${a * 100}cm。${a * 100} ＋ ${b} ＝ ${a * 100 + b}cm。` }; }
      if (kind === 1) { const a = r.int(1, 4), b = r.int(1, 9) * 100 + r.int(0, 9) * 10; return { cog: 'K', context: true, stem: `家から 公園まで ${a}km ${b}m あります。ぜんぶで なんmですか。`, ...nm(a * 1000 + b, {}, [[a * 100 + b, 'len-unit', '1km は 1000m だよ。']]), help: { text: '1km は 1000m だよ。km の ぶぶんを m に なおしてから、のこりと 合わせよう。', figure: convTape(a, 1000, '1km', b, `${b}m`, '？m') }, explain: `${a}km ＝ ${a * 1000}m。${a * 1000} ＋ ${b} ＝ ${a * 1000 + b}m。` }; }
      const a = r.int(4, 16), b = r.int(1, 9);
      return { cog: 'K', context: true, stem: `えんぴつの 長さは ${a}cm ${b}mm です。ぜんぶで なんmmですか。`, ...nm(a * 10 + b, {}, [[a * 100 + b, 'len-unit', '1cm は 10mm だよ。']]), help: { text: '1cm は 10mm だよ。cm の ぶぶんが なんmmに なるかを 先に 考えよう。', figure: tapeFig([['', [[a * 10, `${a}cm`], [Math.max(b, a * 4), `${b}mm`]]]], { total: '？mm' }) }, explain: `${a}cm ＝ ${a * 10}mm。${a * 10} ＋ ${b} ＝ ${a * 10 + b}mm。` };
    },
  },
  {
    name: 'calc', f: (_lv, r) => {
      const a = r.int(1, 3), b = r.int(10, 60), c = r.int(10, a * 100 + b - 5);
      const tot = a * 100 + b, [p] = r.sample(NAMES, 1);
      return { cog: 'A', context: true, stem: `${p}さんは ${a}m ${b}cm の ひもを もっています。${c}cm 切ると、のこりは なんcmですか。`, ...nm(tot - c, {}, [[a * 10 + b - c > 0 ? a * 10 + b - c : 0, 'len-unit', 'まず ぜんぶ cm に そろえてから ひこう。1m は 100cm。'], [tot + c, 'op-confuse', '切ると 短くなるよ。']]), help: { text: 'まず 長さを cm に そろえよう。切った ぶんだけ ひもは 短く なるね。', figure: tapeFig([['はじめ', [[tot, `${a}m ${b}cm`]]], ['切った あと', [[Math.min(Math.max(tot - c, tot * 0.3), tot * 0.7), '？cm', 'q'], [tot - Math.min(Math.max(tot - c, tot * 0.3), tot * 0.7), `${c}cm`, 'x']]]]) }, explain: `${a}m ${b}cm ＝ ${tot}cm。${tot} － ${c} ＝ ${tot - c}cm。` };
    },
  },
  {
    name: 'est', f: (_lv, r) => {
      const items: [string, string, string[]][] = [
        ['教室の 黒板の よこの 長さ', '4m', ['4cm', '4mm', '4km']], ['えんぴつの 長さ', '17cm', ['17m', '17mm', '17km']], ['学校から 駅までの 道のり', '2km', ['2m', '2cm', '2mm']],
        ['10円玉の あつさ', '1mm', ['1m', '1km', '1cm']], ['プールの 長さ', '25m', ['25cm', '25km', '25mm']], ['消しゴムの よこの 長さ', '5cm', ['5m', '5km', '5mm']],
      ];
      const [what, ok, bad] = r.pick(items);
      return { cog: 'K', context: true, stem: `${what}は、およそ どれくらいですか。`, ...mc(r, ok, bad.map((b) => [b, 'len-unit', '1mm は 米つぶの あつさ、1cm は 指の はば、1m は 大またの 1歩ぐらい。くらべて 考えよう。'] as [string, 'len-unit', string])), help: { text: '目やすは、米つぶの あつさが mm、指の はばが cm、大またの ひと歩が m、歩いて 十何分が km だよ。' }, explain: `${what}は およそ ${ok} です。` };
    },
  },
  {
    name: 'read', f: (lv, r) => {
      const start = r.int(1, 3) * 10 + (lv === 3 ? r.int(0, 4) : 0), len = r.int(2, 7) * 10 + r.pick([0, 5]) + (lv >= 2 ? r.int(0, 4) : 0);
      if (start + len > 110) return again();
      const t = r.pick(STICKS);
      return { cog: 'K', context: true, stem: `${t}を 定規に 当てました。${t}の 長さは なんmmですか。（左はしは 0の 目もりでは ありません）`, figure: { type: 'svg', name: 'rulerRead', params: { start, len } }, ...nm(len, {}, [[start + len, 'ruler-zero', '左はしが 0では ないよ。右はしの 目もりから 左はしの 目もりを ひこう。']]), help: { text: '左はしと 右はしの 目もりを それぞれ 読もう。長さは、2つの 目もりの 間の 大きさだよ。', figure: jumpFig(start + len + 10, [[0, '0'], [start, '左はし'], [start + len, '右はし']], [[start, start + len, '？mm']]) }, explain: `右はしの 目もりは ${start + len}mm、左はしは ${start}mm。長さは ${start + len} － ${start} ＝ ${len}mm。` };
    },
  },
  {
    name: 'path', f: (_lv, r) => {
      const a = r.int(1, 3), b = r.int(2, 8) * 100, c = r.int(2, 9) * 100 + 50, [p] = r.sample(NAMES, 1);
      const tot = a * 1000 + b + c;
      return { cog: 'A', context: true, stem: `${p}さんは 家から 駅まで ${a}km ${b}m、駅から 学校まで ${c}m 歩きます。道のりは ぜんぶで なんmですか。`, ...nm(tot, {}, [[a * 100 + b + c, 'len-unit', '1km は 1000m。'], [a + b + c, 'len-unit', 'km を m に なおしてから たそう。']]), help: { text: 'km は m に なおして そろえよう。道のりは、区切りを ぜんぶ つなげた 長さだよ。', figure: tapeFig([['道のり', [[a * 1000, `${a}km`], [Math.max(b, 450), `${b}m`], [Math.max(c, 450), `${c}m`]]]], { total: '？m' }) }, explain: `${a}km ＝ ${a * 1000}m。${a * 1000} ＋ ${b} ＋ ${c} ＝ ${tot}m。` };
    },
  },
  {
    name: 'overlap', f: (_lv, r) => {
      const a = r.int(9, 20), b = r.int(8, 18), o = r.int(2, 4);
      return { cog: 'R', context: true, stem: `長さ ${a}cm と ${b}cm の テープを、${o}cm 重ねて のりで つなぎます。つないだ テープの 全体の 長さは なんcmですか。`, ...nm(a + b - o, {}, [[a + b, 'step-miss', '重ねた ぶんは 2回 数えて いるよ。'], [a + b - o * 2, 'step-miss', '重なりは 1回だけ ひけば いいよ。']]), help: { text: '重ねた ところは、2本の テープの 両方の 長さに 入って いるよ。', figure: svgFig('overlap', { a, b, lap: o, la: `${a}cm`, lb: `${b}cm`, llap: `${o}cm`, lall: '？cm' }) }, explain: `${a} ＋ ${b} ＝ ${a + b}。重なった ${o}cm を ひいて ${a + b - o}cm。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const vals = r.sample([120, 150, 90, 200, 175, 80, 250, 110], 4);
      const items = vals.map((v) => [v, v >= 200 && v % 100 === 0 ? `${v / 100}m` : v >= 100 && v < 200 ? `1m ${v - 100}cm` : `${v}cm`] as [number, string]);
      const sorted = [...items].sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      return { cog: 'A', context: true, stem: '4本の ひもの 長さを くらべます。短い じゅんに ならべよう。', ...od(r, sorted, { firstLabel: '短い', lastLabel: '長い' }), help: { text: '1m より 長いか 短いかで 分けてから、cm に そろえて くらべよう。', figure: jumpFig(260, [[0, '0'], [100, '1m'], [200, '2m']], [[0, 100, '100cm'], [100, 200, '100cm']]) }, explain: 'cm に そろえてから くらべます。1m ＝ 100cm。' };
    },
  },
];

// ---------------- ms-units ----------------
const units: Tpl[] = [
  {
    name: 'cyl', f: (lv, r) => {
      const [max, major, minor] = lv === 1 ? [100, 20, 10] : lv === 2 ? [200, 50, 10] : [500, 100, 20];
      const k = r.int(2, max / minor - 1), v = k * minor;
      if (v % major === 0) return again();
      const [p] = r.sample(NAMES, 1);
      return { cog: 'K', context: true, stem: `${p}さんが メスシリンダーで 水の かさを はかりました。水の かさは なんmLですか。（水面の 目もりを 読もう）`, figure: { type: 'svg', name: 'scale', params: { kind: 'cyl', max, major, minor, value: v, unit: 'mL' } }, ...nm(v, { unit: 'mL' }, [[k, 'scale-read', '1目もりが いくつ分かを 見つけよう。目もりを かぞえた 数では ないよ。'], [Math.floor(v / major) * major, 'scale-read', '長い 目もりの あいだにも 小さな 目もりが あるよ。']]), help: { text: '数字と 数字の 間が いくつに 分かれて いるか 数えて、小さい 目もり 1つの 大きさを 考えよう。', figure: jumpFig(major, Array.from({ length: major / minor + 1 }, (_, i): [number, string] => [i * minor, i === 0 ? '0' : i * minor === major ? `${major}` : '']), [[0, minor, '？mL']]) }, explain: `${major}ごとに 数字が あり、小さな 目もり 1つは ${minor}mL。水の かさは ${v}mL。` };
    },
  },
  {
    name: 'dial', f: (lv, r) => {
      const [max, major, minor] = lv === 1 ? [1000, 100, 50] : lv === 2 ? [2000, 500, 100] : [500, 100, 10];
      const k = r.int(2, max / minor - 1), v = k * minor;
      if (v % major === 0) return again();
      const scaleThings: [string, number, number][] = [['えんぴつ 何本か', 20, 100], ['けしゴム', 20, 50], ['手紙', 20, 50], ['りんご 1こ', 200, 350], ['ふでばこ', 100, 500], ['本', 200, 900], ['ミニトマトの パック', 150, 300], ['くだものの かご', 400, 1900], ['ランドセル', 900, 1900], ['にもつ', 60, 1900]];
      const t = r.pick(scaleThings.filter(([, lo, hi]) => v >= lo && v <= hi))[0];
      return { cog: 'K', context: true, stem: `はかりに ${t}を のせました。はりが さして いる 重さは なんgですか。`, figure: { type: 'svg', name: 'scale', params: { kind: 'dial', max, major, minor, value: v, unit: 'g' } }, ...nm(v, { unit: 'g' }, [[k, 'scale-read', '1目もりが いくつ分かを 見つけよう。'], [Math.floor(v / major) * major, 'scale-read', '数字の ついた 目もりの あいだの 目もりも 読もう。']]), help: { text: '数字と 数字の 間が いくつに 分かれて いるか 数えて、小さい 目もり 1つの 大きさを 考えよう。', figure: jumpFig(major, Array.from({ length: major / minor + 1 }, (_, i): [number, string] => [i * minor, i === 0 ? '0' : i * minor === major ? `${major}` : '']), [[0, minor, '？g']]) }, explain: `小さな 目もり 1つは ${minor}g。はりは ${v}g を さしています。` };
    },
  },
  {
    name: 'time', f: (lv, r) => {
      const h1 = r.int(7, 10), m1 = r.pick([20, 30, 40, 45, 50, 55]), dur = r.int(60, 150);
      const total = h1 * 60 + m1 + dur, h2 = Math.floor(total / 60), m2 = total % 60;
      if (m2 >= m1 || h2 > 12) return again();
      const [p] = r.sample(NAMES, 1);
      const wrong = (h2 - h1) * 60 + (m1 - m2);
      return { cog: 'A', context: true, stem: `${p}さんは 電車で ${t2(h1, m1)}に 出発して、${t2(h2, m2)}に 着きました。電車に のっていた 時間は なん分間ですか。`, figure: { type: 'svg', name: 'clock', params: { h: h1, m: m1 } }, ...nm(dur, { unit: '分' }, [[wrong, 'time-borrow', '時間の ひき算では、1時間を 60分に なおして から ひこう。'], [(h2 - h1) * 100 + (m2 - m1 + 60), 'time-60', '1時間は 60分。100では ないよ。']]), help: timeHelp(h1, m1, h2, m2), explain: `${t2(h1, m1)}から ${t2(h1 + 1, 0)}まで ${60 - m1}分、そこから ${t2(h2, m2)}まで ${(h2 - h1 - 1) * 60 + m2}分。あわせて ${dur}分。` };
    },
  },
  {
    name: 'clock', f: (lv, r) => {
      const h = r.int(1, 12), m = r.pick(lv === 1 ? [0, 30] : [5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
      const swap = `${m / 5 === 0 ? 12 : m / 5}時${h * 5 % 60}分`;
      const ok = `${h}時${m}分`.replace('時0分', '時');
      return { cog: 'K', context: true, stem: '時計の はりが さしている 時こくは どれですか。', figure: { type: 'svg', name: 'clock', params: { h, m } }, ...mc(r, ok, [[swap.replace('時0分', '時'), 'clock-hands', '短い はりが 「時」、長い はりが 「分」だよ。'], [`${h === 12 ? 1 : h + 1}時${m}分`.replace('時0分', '時'), 'counting', '短い はりが どの 数字に 近いか もう一度 見よう。'], [`${h}時${(m + 30) % 60}分`.replace('時0分', '時'), 'counting', '長い はりが さす 数字に 5を かけて 分を 読もう。']]), help: { text: '短い はりで「時」、長い はりで「分」を 読むよ。長い はりは、数字 ひとつ分が 五分だよ。' }, explain: m === 0 ? `短い はりは ${h}を、長い はりは 12を さしているので ${ok}。` : `短い はりは ${h}と ${h === 12 ? 1 : h + 1} の あいだ、長い はりは ${m / 5} を さしているので ${ok}。` };
    },
  },
  {
    name: 'unitpick', f: (_lv, r) => {
      const q: [string, string, string[]][] = [
        ['ペットボトルの お茶の かさは 500（ ）', 'mL', ['L', 'g', 'cm']], ['牛にゅうパック 1本の かさは 1（ ）', 'L', ['mL', 'g', 'm']], ['たまごの 重さは 60（ ）', 'g', ['kg', 'mL', 'cm']], ['小学4年生の 体重は 32（ ）', 'kg', ['g', 'L', 'mm']], ['1時間目の 授業は 45（ ）', '分', ['時間', '秒', 'cm']],
      ];
      const [s, ok, bad] = r.pick(q);
      return { cog: 'K', context: true, stem: `（ ）に あてはまる 単位は どれですか。${s}`, ...mc(r, ok, bad.map((b) => [b, 'mass-unit', '身の まわりの ものの 大きさと くらべて 考えよう。'] as [string, 'mass-unit', string])), help: { text: 'かさ・重さ・長さ・時間の どれの 話かな。知って いる ものの 大きさと くらべよう。' }, explain: `${s.replace('（ ）', ok)} が ふさわしい。` };
    },
  },
  {
    name: 'mass', f: (_lv, r) => {
      const kg = r.int(1, 4), g = r.int(1, 9) * 100 + r.pick([0, 50]), add = r.int(2, 9) * 100 + r.pick([0, 50]), [p] = r.sample(NAMES, 1);
      const tot = kg * 1000 + g + add;
      return { cog: 'A', context: true, stem: `${p}さんの にもつは ${kg}kg ${g}g です。そこへ ${add}g の おみやげを 入れると、ぜんぶで なんgですか。`, ...nm(tot, { unit: 'g' }, [[kg * 100 + g + add, 'mass-unit', '1kg は 1000g。'], [kg + g + add, 'mass-unit', 'kg を g に なおしてから たそう。']]), help: { text: '1kg は 1000g。kg の ぶぶんを g に そろえてから、ぜんぶを 合わせよう。', figure: tapeFig([['', [[kg * 1000, `${kg}kg`], [Math.max(g, 500), `${g}g`], [Math.max(add, 500), `${add}g`]]]], { total: '？g' }) }, explain: `${kg}kg ＝ ${kg * 1000}g。${fmt(kg * 1000)} ＋ ${g} ＋ ${add} ＝ ${fmt(tot)}g。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const items: [number, string][] = [[2000, '2kg'], [1500, '1500g'], [1200, '1kg 200g'], [900, '900g'], [2500, '2kg 500g'], [1800, '1800g'], [1050, '1kg 50g']];
      const four = r.sample(items, 4).sort((a, b) => a[0] - b[0]);
      return { cog: 'A', context: true, stem: '4つの にもつの 重さを くらべます。軽い じゅんに ならべよう。', ...od(r, four.map((x) => x[1]), { firstLabel: '軽い', lastLabel: '重い' }), help: { text: 'g に そろえて くらべよう。1kg より 軽いか 重いかで 分けるのも いいね。', figure: jumpFig(3000, [[0, '0'], [1000, '1kg'], [2000, '2kg']], [[0, 1000, '1000g'], [1000, 2000, '1000g']]) }, explain: 'g に そろえて くらべます。1kg ＝ 1000g。' };
    },
  },
  {
    name: 'conv', f: (_lv, r) => {
      const k = r.int(0, 2);
      if (k === 0) { const a = r.int(1, 4), b = r.int(1, 9) * 100; return { cog: 'K', context: true, stem: `ジュースが ${a}L ${b}mL あります。ぜんぶで なんmLですか。`, ...nm(a * 1000 + b, { unit: 'mL' }, [[a * 100 + b, 'mass-unit', '1L は 1000mL。']]), help: { text: '1L は 1000mL。L の ぶぶんを mL に なおしてから、のこりと 合わせよう。', figure: convTape(a, 1000, '1L', b, `${b}mL`, '？mL') }, explain: `${a}L ＝ ${a * 1000}mL。${a * 1000} ＋ ${b} ＝ ${a * 1000 + b}mL。` }; }
      if (k === 1) { const a = r.int(1, 2), b = r.pick([10, 20, 30, 40, 45, 50]); return { cog: 'K', context: true, stem: `映画は ${a}時間 ${b}分 ありました。なん分ですか。`, ...nm(a * 60 + b, { unit: '分' }, [[a * 100 + b, 'time-60', '1時間は 60分。']]), help: { text: '1時間は 60分。時間の ぶぶんを 分に なおしてから、のこりと 合わせよう。', figure: convTape(a, 60, '1時間', b, `${b}分`, '？分') }, explain: `${a}時間 ＝ ${a * 60}分。${a * 60} ＋ ${b} ＝ ${a * 60 + b}分。` }; }
      const a = r.int(1, 3), b = r.int(1, 9) * 100; return { cog: 'K', context: true, stem: `ねこの 体重は ${a}kg ${b}g です。なんgですか。`, ...nm(a * 1000 + b, { unit: 'g' }, [[a * 100 + b, 'mass-unit', '1kg は 1000g。']]), help: { text: '1kg は 1000g。kg の ぶぶんを g に なおしてから、のこりと 合わせよう。', figure: convTape(a, 1000, '1kg', b, `${b}g`, '？g') }, explain: `${a}kg ＝ ${a * 1000}g。${a * 1000} ＋ ${b} ＝ ${a * 1000 + b}g。` };
    },
  },
  {
    name: 'after', f: (_lv, r) => {
      const h = r.int(1, 10), m = r.pick([15, 30, 40, 45, 50]), d = r.pick([30, 35, 40, 45, 50, 55, 70, 75, 80]), total = h * 60 + m + d, h2 = Math.floor(total / 60), m2 = total % 60;
      const ok = t2(h2, m2);
      return { cog: 'A', context: true, stem: `いま ${t2(h, m)}です。${d}分 あとは なん時なん分ですか。`, ...mc(r, ok, [[`${h}時${m + d}分`, 'time-60', '60分に なったら 1時間に くり上げよう。'], [t2(h2, (m2 + 30) % 60), 'time-60', '分を 計算しなおそう。'], [t2(h2 + 1, m2), 'time-60', '1時間は 60分だよ。'], [t2(h2 - 1 || 12, m2), 'time-60', '60分を こえたら 時を 1ふやそう。']]), help: afterHelp(h, m, d), explain: `${t2(h, m)}の ${d}分 あとは ${ok}。` };
    },
  },
];

// ---------------- ms-area ----------------
const cellsOf = (r: Rng, W: number, H: number) => {
  const rect = () => { const w = r.int(2, W - 1), h = r.int(1, H - 1), x = r.int(0, W - w), y = r.int(0, H - h); return { x, y, w, h }; };
  const a = rect(), b = rect();
  const set = new Set<string>();
  for (const q of [a, b]) for (let i = q.x; i < q.x + q.w; i++) for (let j = q.y; j < q.y + q.h; j++) set.add(`${i},${j}`);
  // つながっているか
  const cells = [...set].map((s) => s.split(',').map(Number) as [number, number]);
  const seen = new Set<string>([[...set][0]!]);
  const stack = [cells[0]!];
  while (stack.length) {
    const [x, y] = stack.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const k = `${x + dx},${y + dy}`; if (set.has(k) && !seen.has(k)) { seen.add(k); stack.push([x + dx, y + dy]); } }
  }
  if (seen.size !== set.size) return null;
  // まわりの長さ
  let perim = 0;
  for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (!set.has(`${x + dx},${y + dy}`)) perim++;
  return { cells, perim };
};

const area: Tpl[] = [
  {
    name: 'gridarea', f: (lv, r) => {
      const W = lv === 1 ? 5 : 7, H = lv === 1 ? 4 : 5, g = cellsOf(r, W, H);
      if (!g || g.cells.length < 6) return again();
      return { cog: 'K', context: true, stem: '方眼の 上に かいた 花だんの 形です。方眼の 1ますは 1cm × 1cm です。花だんの 面積は なんcm² ですか。', figure: { type: 'svg', name: 'grid', params: { w: W, h: H, cells: g.cells.map((c) => c.join(',')).join(';'), cap: '1ますの 面積は 1cm²' } }, ...nm(g.cells.length, { unit: 'cm²' }, [[g.perim, 'area-perim', '面積は 中の ますの 数、まわりの 長さとは ちがうよ。']]), help: { text: '色の ついた ますの 数が 面積だよ。1列ずつ 数えて、その 数を 合わせて いこう。' }, explain: `色の ついた ますを かぞえると ${g.cells.length}こ。1ますが 1cm² なので ${g.cells.length}cm²。` };
    },
  },
  {
    name: 'perim', f: (lv, r) => {
      const a = r.int(4, lv === 1 ? 12 : 30), b = r.int(3, a - 1), [p] = r.sample(NAMES, 1);
      return { cog: 'K', context: true, stem: `${p}さんは たて ${b}cm、よこ ${a}cm の 長方形の カードに、まわりに リボンを はります。リボンの 長さは なんcmですか。`, ...nm((a + b) * 2, { unit: 'cm' }, [[a * b, 'area-perim', 'まわりの 長さは 4つの 辺を ぜんぶ たした 長さ。かけ算では ないよ。'], [a + b, 'perim-half', 'まだ 半分だけ。向かいあう 辺も 同じ 長さが あるよ。']]), help: { text: '太い 線を ぐるっと ひと回りした 長さだよ。同じ 長さの 辺が 2本ずつ あるね。', figure: svgFig('rect', { w: a, h: b, lw: `${a}cm`, lh: `${b}cm`, path: 1 }) }, explain: `（${a} ＋ ${b}）× 2 ＝ ${(a + b) * 2}cm。` };
    },
  },
  {
    name: 'area', f: (lv, r) => {
      const a = r.int(4, lv === 1 ? 12 : 40), b = r.int(3, lv === 1 ? 9 : 25), [p] = r.sample(NAMES, 1);
      if (a === b) return again();
      return { cog: 'A', context: true, stem: `${p}さんの 学校の はたけは たて ${b}m、よこ ${a}m の 長方形です。面積は なんm² ですか。`, ...nm(a * b, { unit: 'm²' }, [[(a + b) * 2, 'area-perim', '面積は「たて × よこ」で もとめるよ。'], [a + b, 'area-perim', '面積は「たて × よこ」で もとめるよ。']]), help: { text: '1辺が 1mの 正方形を しきつめるよ。よこに いくつ ならび、それが 何列 あるかな。', figure: svgFig('rect', { w: a, h: b, lw: `${a}m`, lh: `${b}m`, lin: '？m²' }) }, explain: `長方形の 面積は たて × よこ。${b} × ${a} ＝ ${a * b}m²。` };
    },
  },
  {
    // DESIGN.md 5章：立方体を積んだ体積
    name: 'cubes', w: 1.5, f: (lv, r) => {
      const C = lv === 1 ? 2 : 3;
      // 数が 1つに 決まる 絵だけに する：どの 場所も 1だん以上、手前は おくの 列より 高く しない
      const back = Array.from({ length: C }, () => r.int(1, lv === 3 ? 4 : 3));
      const front = back.map((h, c) => r.int(1, c > 0 ? Math.min(h, back[c - 1]!) : h));
      const rows = [back, front];
      const total = rows.flat().reduce((a, b) => a + b, 0);
      const cols = rows.flat().filter((x) => x > 0).length;
      if (total < 4 || cols === total) return again();
      return { cog: 'K', context: true, stem: '同じ 大きさの 立方体の つみ木を つみあげました。かげに なって 見えない ところにも つみ木が あります。つみ木は ぜんぶで なんこ ありますか。', figure: { type: 'svg', name: 'cubes', params: { h: rows.map((x) => x.join(',')).join(';') } }, ...nm(total, { unit: 'こ' }, [[cols, 'cube-hidden', '上から 見える 数だけでは なく、下に かさなっている つみ木も 数えよう。'], [total + 1, 'counting', '1だんずつ 数えなおそう。']]), help: { text: '場所ごとに 何だん つんで あるかを 数えて、あとで 合わせよう。下の つみ木も わすれずに。' }, explain: `列ごとに 高さを 数えて たすと ${rows.flat().join(' ＋ ')} ＝ ${total}こ。` };
    },
  },
  {
    name: 'half', f: (_lv, r) => {
      const W = 5, H = 4, full = new Set<string>(), tri: [number, number, number][] = [];
      const nFull = r.int(4, 8);
      while (full.size < nFull) full.add(`${r.int(0, W - 1)},${r.int(0, H - 1)}`);
      const nHalf = r.pick([2, 4, 6]);
      let g = 0;
      const used = new Set<string>();
      while (tri.length < nHalf && g++ < 100) { const x = r.int(0, W - 1), y = r.int(0, H - 1); const k = `${x},${y}`; if (full.has(k) || used.has(k)) continue; used.add(k); tri.push([x, y, r.int(0, 3)]); }
      if (tri.length < nHalf) return again();
      const area = nFull + nHalf / 2;
      return { cog: 'A', context: true, stem: '方眼の 上に かいた 形です。1ますは 1cm²。半分の ますも あります（三角形）。この 形の 面積は なんcm² ですか。', figure: { type: 'svg', name: 'grid', params: { w: W, h: H, cells: [...full].join(';'), tri: tri.map((t) => t.join(',')).join(';') } }, ...nm(area, { unit: 'cm²', decimal: area % 1 !== 0 }, [[nFull + nHalf, 'half-square', '半分の ますは 2つで 1ます分。1つ分と 数えてはいけないよ。'], [nFull, 'half-square', '半分の ますも 数に 入れよう。']]), help: { text: '半分の ますは 2つを 組に しよう。まるごとの ますと 分けて 数えると まちがえにくいよ。', figure: svgFig('grid', { w: 3, h: 1, cells: '2,0', tri: '0,0,0;1,0,1', cap: '半分 2つと まるごと 1つ' }) }, explain: `ぜんぶの ますが ${nFull}こ、半分の ますが ${nHalf}こ（＝${nHalf / 2}ます分）。合わせて ${area}cm²。` };
    },
  },
  {
    name: 'back', f: (_lv, r) => {
      const a = r.int(6, 15), b = r.int(3, 5);
      if (a <= b) return again();
      return { cog: 'R', context: true, stem: `まわりの 長さが ${(a + b) * 2}cm の 長方形の カードを 作ります。たてを ${b}cm に すると、よこは なんcm ですか。`, ...nm(a, { unit: 'cm' }, [[(a + b) * 2 - b, 'perim-half', 'まわりの 長さは「たて ＋ よこ」の 2倍。まず 半分に しよう。'], [(a + b) * 2 - b * 2, 'perim-half', 'のこりの 2つの 辺が 同じ 長さだよ。']]), help: { text: 'まわりは、たてと よこが 2本ずつ。半分に すると 何と 何が のこるかな。', figure: tapeFig([['まわり', [[Math.max(b, a * 0.5), `${b}cm`], [a, '？', 'q'], [Math.max(b, a * 0.5), `${b}cm`], [a, '？', 'q']]]], { total: `${(a + b) * 2}cm` }) }, explain: `たて ＋ よこ ＝ ${(a + b) * 2} ÷ 2 ＝ ${a + b}。よこ ＝ ${a + b} － ${b} ＝ ${a}cm。` };
    },
  },
  {
    name: 'vol', f: (_lv, r) => {
      const a = r.int(2, 5), b = r.int(2, 4), c = r.int(2, 4);
      return { cog: 'A', context: true, stem: `1辺 1cm の 立方体の つみ木を、たて ${a}こ、よこ ${b}こ、${c}だん つみました。つみ木は ぜんぶで なんこですか。`, ...nm(a * b * c, { unit: 'こ' }, [[a * b, 'vol-area', '1だんぶんの 数です。だんの 数も かけよう。'], [a + b + c, 'vol-area', 'たし算では なくて、かけ算で もとめよう。']]), help: { text: 'これは 1だんぶんを 上から 見た 図だよ。同じ だんが 何こ 重なって いるかな。', figure: svgFig('rect', { w: b, h: a, cells: 1, lw: `${b}こ`, lh: `${a}こ` }) }, explain: `1だんは ${a} × ${b} ＝ ${a * b}こ。${c}だんで ${a * b * c}こ。体積は ${a * b * c}cm³。` };
    },
  },
  {
    name: 'cmp', f: (_lv, r) => {
      const a = r.int(3, 9), b = r.int(3, 9), c = r.int(3, 9), d = r.int(3, 9);
      if (a * b === c * d) return again();
      const [p, q] = r.sample(NAMES, 2);
      return { cog: 'A', context: true, stem: `${p}さんの 花だんは たて ${a}m、よこ ${b}m。${q}さんの 花だんは たて ${c}m、よこ ${d}m です。広いのは どちらですか。`, ...mc(r, `${a * b > c * d ? p : q}さんの 花だん`, [[`${a * b > c * d ? q : p}さんの 花だん`, 'area-perim', '面積で くらべよう。まわりの 長さでは ないよ。'], ['同じ 広さ', 'area-perim', 'それぞれの 面積を もとめてみよう。']], { fixed: [`${p}さんの 花だん`, `${q}さんの 花だん`, '同じ 広さ'] }), help: { text: '辺が 長い ほうが 広いとは かぎらないよ。表の「？」を 2つとも 出して くらべよう。', figure: { type: 'table', head: ['花だん', 'たて', 'よこ', '面積'], rows: [[`${p}さん`, `${a}m`, `${b}m`, '？'], [`${q}さん`, `${c}m`, `${d}m`, '？']] } }, explain: `${p}さん ${a} × ${b} ＝ ${a * b}m²、${q}さん ${c} × ${d} ＝ ${c * d}m²。` };
    },
  },
];

// ---------------- 推論（R）と 定規（ruler）を 足した型 ----------------
const lengthR: Tpl[] = [
  {
    // つなぎめの 数は 本数より 1つ 少ない
    name: 'tape-chain', w: 0.6, f: (_lv, r) => {
      const a = r.int(12, 30), n = r.int(3, 5), o = r.int(2, 4), [p] = r.sample(NAMES, 1);
      const tot = a * n - o * (n - 1);
      return {
        cog: 'R', context: true,
        stem: `${p}さんは 長さ ${a}cm の テープを ${n}本、${o}cm ずつ 重ねて 1本に つなぎます。つないだ テープの 長さは ぜんぶで なんcm ですか。`,
        ...nm(tot, { unit: 'cm' }, [[a * n - o * n, 'step-miss', `つなぎめは ${n}か所では ないよ。テープが ${n}本 なら つなぎめは 1つ 少ないよ。`], [a * n, 'step-miss', '重なった ぶんを ひくのを わすれずに。'], [a * n - o, 'step-miss', 'つなぎめは 1か所 だけでは ないよ。']]),
        reason: why(`${n}本 つなぐ とき つなぎめは ${n - 1}か所。重なりは その数だけ あるから`, [`つなぎめは テープの 本数と 同じ ${n}か所 だから`, '重なった ぶんは 1回 ひけば よいから']),
        help: { text: 'テープを 1本 つなぐ たびに 重なりが できるよ。本数と つなぎめの 数を くらべよう。', figure: svgFig('overlap', { a, b: a, lap: o, k: n, la: `${a}cm`, lb: `${a}cm`, llap: `${o}cm`, lall: '？cm' }) }, explain: `${a} × ${n} ＝ ${a * n}。つなぎめは ${n - 1}か所 なので ${o} × ${n - 1} ＝ ${o * (n - 1)} を ひいて ${tot}cm。`,
      };
    },
  },
];

const unitsR: Tpl[] = [
  {
    // 石を 入れると かさが ふえる：1こ分を もとめて ふやす
    name: 'stone', w: 0.6, f: (_lv, r) => {
      const a = r.pick([100, 150, 200, 250, 300]), d = r.pick([20, 30, 40, 50, 60]), k = r.int(2, 4), [p] = r.sample(NAMES, 1);
      return {
        cog: 'R', context: true,
        stem: `${p}さんは メスシリンダーに 水を ${a}mL 入れました。同じ 大きさの 石を 1こ 入れると、水面の 目もりが ${a + d}mL に なりました。同じ 石を ぜんぶで ${k}こ 入れると、水面の 目もりは なんmL に なりますか。（石は すべて 水に しずみます）`,
        ...nm(a + k * d, { unit: 'mL' }, [[(a + d) * k, 'step-miss', `もとの 水の ${a}mL は 1回だけ だよ。石で ふえた ぶんだけを ${k}こ分に しよう。`], [k * d, 'step-miss', 'もとの 水の かさも わすれずに たそう。'], [a + d + k, 'step-miss', '石 1こで ふえる かさは 1mL では ないよ。']]),
        reason: why(`石 1こで ふえた かさ（${d}mL）を ${k}こ分に して、もとの 水に たすから`, [`水面の 目もり ${a + d}mL を ${k}倍 すれば よいから`, '石が 多く なっても 水面の 目もりは かわらないから']),
        help: { text: '石 1こで 目もりが どれだけ 上がるかを 先に 考えよう。もとの 水は 1回だけ だよ。', figure: tapeFig([['石 1こ', [[3, `水 ${a}mL`], [1, '石']]], [`石 ${k}こ`, [[3, `水 ${a}mL`], ...Array.from({ length: k }, (): Seg => [1, '石'])]]], { total: `${a + d}mL` }) }, explain: `石 1こで ${a + d} － ${a} ＝ ${d}mL ふえる。${k}こで ${d} × ${k} ＝ ${d * k}mL ふえるので ${a} ＋ ${d * k} ＝ ${a + k * d}mL。`,
      };
    },
  },
  {
    // 単位を そろえて くらべる（数字の 大きさに だまされない）
    name: 'which-heavy', w: 0.6, f: (_lv, r) => {
      const v3 = r.int(41, 59) * 50, v2 = v3 - r.int(1, 6) * 50, v1 = v2 - r.int(1, 6) * 50;
      if (v3 % 1000 === 0 || v1 < 1100) return again();
      const names = r.sample(['りんごの はこ', 'おこめの ふくろ', 'ほんの たば', 'やさいの かご', 'ランドセル'], 3);
      const heavy = `${Math.floor(v3 / 1000)}kg ${v3 % 1000}g`;
      const txt = [`${v1}g`, `${v2}g`, heavy];
      const order = r.shuffle([0, 1, 2]);
      const list = order.map((i) => `${names[i]}は ${txt[i]}`).join('、');
      return {
        cog: 'R', context: true,
        stem: `${list} です。いちばん 重い にもつは どれですか。`,
        ...mc(r, names[2]!, [[names[0]!, 'mass-unit', '数字だけで くらべないで、g か kg か 単位を たしかめよう。'], [names[1]!, 'mass-unit', '数字だけで くらべないで、g か kg か 単位を たしかめよう。']], { max: 3 }),
        reason: why('kg を g に なおして、単位を そろえてから くらべるから', ['数字が 大きい ものが 重いから', 'kg が ついて いる ものが いつも いちばん 軽いから']),
        help: { text: 'g と kg が まざって いるね。ぜんぶ g に そろえてから くらべよう。', figure: tapeFig([['1kg', [[1, '1000g']]]]) }, explain: `${heavy} ＝ ${v3}g。ほかは ${v1}g と ${v2}g。単位を g に そろえると いちばん 重いのは ${names[2]}。`,
      };
    },
  },
];

export const genMsLength = makeGen('ms-length', [...length, ...lengthR]);
export const genMsUnits = makeGen('ms-units', [...units, ...unitsR]);
const areaR: Tpl[] = [
  {
    // まわりの 長さが 同じでも 面積は ちがう
    name: 'same-perim', w: 0.5, f: (_lv, r) => {
      const half = r.pick([8, 9, 10, 11, 12, 13]), wmax = Math.floor((half - 1) / 2), [p] = r.sample(NAMES, 1);
      const ws = r.sample(Array.from({ length: wmax }, (_, i) => i + 1), 3);
      if (ws.length < 3) return again();
      const sorted = [...ws].sort((x, y) => x * (half - x) - y * (half - y));
      const largest = r.chance(0.6), pick = largest ? sorted[2]! : sorted[0]!;
      const txt = (w: number) => `たて ${w}cm、よこ ${half - w}cm`;
      const diag = (w: number): [string, 'area-perim', string] => [txt(w), 'area-perim', 'まわりの 長さは 同じ でも、面積は ちがうよ。「たて × よこ」を 1つずつ 計算して くらべよう。'];
      return {
        cog: 'R', context: true,
        stem: `${p}さんは ひもを 使って、まわりの 長さが ${half * 2}cm の 長方形を いろいろ 作ります。つぎの 3つの 長方形の うち、面積が いちばん ${largest ? '大きい' : '小さい'} ものは どれですか。`,
        ...mc(r, txt(pick), ws.filter((w) => w !== pick).map(diag), { max: 3 }),
        reason: why(largest ? 'まわりの 長さが 同じ とき、たてと よこの 長さが 近い ほど 面積が 大きく なるから' : 'まわりの 長さが 同じ とき、たてと よこの 長さの ちがいが 大きい ほど 面積が 小さく なるから', ['まわりの 長さが 同じ なので 面積も 同じ だから', 'よこが 長い ほど 面積が 大きく なるから']),
        help: { text: 'まわりが 同じでも、面積は 同じとは かぎらないよ。表の「？」を 1つずつ 出して くらべよう。', figure: { type: 'table', head: ['たて', 'よこ', '面積'], rows: ws.map((w) => [`${w}cm`, `${half - w}cm`, '？']) } }, explain: `面積は ${ws.map((w) => `${w} × ${half - w} ＝ ${w * (half - w)}`).join('、')}（cm²）。いちばん ${largest ? '大きい' : '小さい'} のは ${txt(pick)}。`,
      };
    },
  },
  {
    // 1辺を k倍 にすると 面積は k×k 倍
    name: 'double', w: 0.45, f: (_lv, r) => {
      const a = r.int(2, 6), k = r.pick([2, 3]), [p] = r.sample(NAMES, 1);
      return {
        cog: 'R', context: true,
        stem: `${p}さんは 1辺が ${a}cm の 正方形の 色紙を もっています。1辺が ${k}倍の 正方形の 色紙を 作ると、面積は もとの 色紙の 面積の 何倍に なりますか。`,
        ...nm(k * k, { unit: '倍' }, [[k, 'area-perim', '1辺が ' + k + '倍 でも、面積は たても よこも ' + k + '倍に なるよ。'], [k * 2, 'area-perim', '面積は「たて × よこ」だよ。'], [k * k * k, 'vol-area', '面積は たてと よこの 2つの 長さで きまるよ。']]),
        reason: why(`たても よこも ${k}倍に なるので、面積は ${k} × ${k} ＝ ${k * k}倍 に なるから`, [`1辺が ${k}倍 なので 面積も ${k}倍 だから`, 'まわりの 長さと 同じ ふえかたを するから']),
        help: { text: '大きい 正方形に もとの 正方形を すきまなく ならべると、たてと よこに 何まいずつかな。', figure: svgFig('rect', { w: 1, h: 1, lw: `${a}cm`, lh: `${a}cm`, w2: k, h2: k, lw2: `${k}倍`, lh2: `${k}倍`, lin2: '？まい分' }) }, explain: `もとの 面積は ${a} × ${a} ＝ ${a * a}cm²。新しい 面積は ${a * k} × ${a * k} ＝ ${a * k * a * k}cm²。${a * k * a * k} ÷ ${a * a} ＝ ${k * k}倍。`,
      };
    },
  },
  {
    // 定規で はかってから 計算する
    name: 'ruler-side', w: 1.1, f: (lv, r) => {
      const mm = r.int(3, 9) * 10 + r.pick([0, 5]), angle = lv === 1 ? 0 : r.pick([-1, 1]) * r.int(10, 40);
      if (!rulerFits(mm, angle)) return again();
      const b = r.int(2, 6), [p] = r.sample(NAMES, 1), cm = mm / 10;
      if (b * 10 === mm) return again();
      return rulerItem(r, mm, angle, 'cm', '花だんの よこの 辺', true, {
        cog: 'A',
        stem: `${p}さんは 長方形の 花だんの 図を かきました。たては ${b}cm です。図の 線は よこの 辺です。画面の 定規を 回して よこの 長さを はかろう（答えは cm・小数で）。はかった あとで、まわりの 長さや 面積が もとめられます。`,
        explain: `よこの 辺は ${mm}mm ＝ ${cm}cm。このあと、まわりの 長さは（${b} ＋ ${cm}）× 2 ＝ ${(b + cm) * 2}cm、面積は ${b} × ${cm} ＝ ${Math.round(b * cm * 100) / 100}cm² と もとめられます。`,
      });
    },
  },
];

export const genMsArea = makeGen('ms-area', [...area, ...areaR]);
void r2;
