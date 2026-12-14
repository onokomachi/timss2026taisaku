/** 測定（ms）：長さ・重さ/かさ/時間・まわり/面積/体積 */
import { makeGen, mc, nm, od, NAMES, again, fmt, type Tpl } from './gen';
import type { Rng } from '../../lib/rng';
import { rulerFits } from '../validate';

const r2 = (x: number) => Math.round(x * 100) / 100;
const t2 = (h: number, m: number) => (m === 0 ? `${h}時` : `${h}時${m}分`);

// ---------------- ms-length ----------------
const THINGS = ['葉っぱ', 'えんぴつ', 'ひも', 'クリップ', 'はし', 'リボン', 'わりばし', 'ストロー'];

const rulerItem = (r: Rng, mm: number, angle: number, unit: 'mm' | 'cm', thing: string, ctx = true) => {
  const cm = mm / 10;
  return {
    cog: 'K' as const, context: ctx,
    stem: `ななめに おいた ${thing}の 長さを、画面の 定規を ドラッグと 回すつまみで あわせて はかろう。答えは ${unit === 'cm' ? 'cm（小数で）' : 'mm'}で 入れよう。`,
    answer: { kind: 'ruler' as const, lengthMm: mm, angleDeg: angle, tolerance: 1, unit },
    diagnose: [
      { when: 'plus:10', miss: 'ruler-zero' as const, hint: '定規の 0の 目もりから はかっているかな。1の 目もりから はかると 1cm（10mm）多く 読んでしまうよ。' },
      { when: 'unit', miss: 'ruler-unit' as const, hint: unit === 'cm' ? 'cm と mm を まちがえていないかな。10mm が 1cm だよ。' : 'mm と cm を まちがえていないかな。1cm は 10mm だよ。' },
    ],
    explain: `${thing}の はしを 定規の 0に あわせて、もう一方の はしの 目もりを 読みます。${mm}mm（＝${cm}cm）。1mm の 目もりまで 読もう。`,
  };
};

const length: Tpl[] = [
  {
    name: 'ruler', w: 2.2, f: (lv, r) => {
      const mm = lv === 1 ? r.int(2, 9) * 10 + r.pick([0, 5]) : r.int(23, 98);
      const angle = lv === 1 ? 0 : r.pick([-1, 1]) * r.int(10, 50);
      if (mm > 100 || !rulerFits(mm, angle)) return again();
      const unit = lv === 3 ? 'cm' : 'mm';
      return rulerItem(r, mm, angle, unit, r.pick(THINGS));
    },
  },
  {
    // DESIGN.md 7章 例3：ななめに置いた葉 6.4cm（64mm）
    name: 'ex3', w: 0.3, lv: [2, 3], f: (_lv, r) => rulerItem(r, 64, r.pick([-32, 28, 35]), 'cm', '葉っぱ'),
  },
  {
    name: 'conv', f: (lv, r) => {
      const kind = r.int(0, 2);
      if (kind === 0) { const a = r.int(1, 5), b = r.int(5, 95); return { cog: 'K', context: true, stem: `まきじゃくで 木の まわりを はかったら ${a}m ${b}cm でした。ぜんぶで なんcmですか。`, ...nm(a * 100 + b, {}, [[a * 10 + b, 'len-unit', '1m は 100cm だよ。'], [a * 1000 + b, 'len-unit', '1m は 100cm。1000 では ないよ。']]), explain: `${a}m ＝ ${a * 100}cm。${a * 100} ＋ ${b} ＝ ${a * 100 + b}cm。` }; }
      if (kind === 1) { const a = r.int(1, 4), b = r.int(1, 9) * 100 + r.int(0, 9) * 10; return { cog: 'K', context: true, stem: `家から 公園まで ${a}km ${b}m あります。ぜんぶで なんmですか。`, ...nm(a * 1000 + b, {}, [[a * 100 + b, 'len-unit', '1km は 1000m だよ。']]), explain: `${a}km ＝ ${a * 1000}m。${a * 1000} ＋ ${b} ＝ ${a * 1000 + b}m。` }; }
      const a = r.int(2, 12), b = r.int(1, 9);
      return { cog: 'K', context: true, stem: `えんぴつの 長さは ${a}cm ${b}mm です。ぜんぶで なんmmですか。`, ...nm(a * 10 + b, {}, [[a * 100 + b, 'len-unit', '1cm は 10mm だよ。']]), explain: `${a}cm ＝ ${a * 10}mm。${a * 10} ＋ ${b} ＝ ${a * 10 + b}mm。` };
    },
  },
  {
    name: 'calc', f: (_lv, r) => {
      const a = r.int(1, 3), b = r.int(10, 60), c = r.int(10, a * 100 + b - 5);
      const tot = a * 100 + b, [p] = r.sample(NAMES, 1);
      return { cog: 'A', context: true, stem: `${p}さんは ${a}m ${b}cm の ひもを もっています。${c}cm 切ると、のこりは なんcmですか。`, ...nm(tot - c, {}, [[a * 10 + b - c > 0 ? a * 10 + b - c : 0, 'len-unit', 'まず ぜんぶ cm に そろえてから ひこう。1m は 100cm。'], [tot + c, 'op-confuse', '切ると 短くなるよ。']]), explain: `${a}m ${b}cm ＝ ${tot}cm。${tot} － ${c} ＝ ${tot - c}cm。` };
    },
  },
  {
    name: 'est', f: (_lv, r) => {
      const items: [string, string, string[]][] = [
        ['教室の 黒板の よこの 長さ', '4m', ['4cm', '4mm', '4km']], ['えんぴつの 長さ', '17cm', ['17m', '17mm', '17km']], ['学校から 駅までの 道のり', '2km', ['2m', '2cm', '2mm']],
        ['10円玉の あつさ', '1mm', ['1m', '1km', '1cm']], ['プールの 長さ', '25m', ['25cm', '25km', '25mm']], ['消しゴムの よこの 長さ', '5cm', ['5m', '5km', '5mm']],
      ];
      const [what, ok, bad] = r.pick(items);
      return { cog: 'K', context: true, stem: `${what}は、およそ どれくらいですか。`, ...mc(r, ok, bad.map((b) => [b, 'len-unit', '1mm は 米つぶの あつさ、1cm は 指の はば、1m は 大またの 1歩ぐらい。くらべて 考えよう。'] as [string, 'len-unit', string]), { order: 'keep' }), explain: `${what}は およそ ${ok} です。` };
    },
  },
  {
    name: 'read', f: (lv, r) => {
      const start = r.int(1, 3) * 10 + (lv === 3 ? r.int(0, 4) : 0), len = r.int(2, 8) * 10 + r.pick([0, 5]) + (lv >= 2 ? r.int(0, 4) : 0);
      const [t] = r.sample(THINGS, 1);
      return { cog: 'K', context: true, stem: `${t}を 定規に 当てました。${t}の 長さは なんmmですか。（左はしは 0の 目もりでは ありません）`, figure: { type: 'svg', name: 'rulerRead', params: { start, len } }, ...nm(len, {}, [[start + len, 'ruler-zero', '左はしが 0では ないよ。右はしの 目もりから 左はしの 目もりを ひこう。']]), explain: `右はしの 目もりは ${start + len}mm、左はしは ${start}mm。長さは ${start + len} － ${start} ＝ ${len}mm。` };
    },
  },
  {
    name: 'path', f: (_lv, r) => {
      const a = r.int(1, 3), b = r.int(2, 8) * 100, c = r.int(2, 9) * 100 + 50, [p] = r.sample(NAMES, 1);
      const tot = a * 1000 + b + c;
      return { cog: 'A', context: true, stem: `${p}さんは 家から 駅まで ${a}km ${b}m、駅から 学校まで ${c}m 歩きます。道のりは ぜんぶで なんmですか。`, ...nm(tot, {}, [[a * 100 + b + c, 'len-unit', '1km は 1000m。'], [a + b + c, 'len-unit', 'km を m に なおしてから たそう。']]), explain: `${a}km ＝ ${a * 1000}m。${a * 1000} ＋ ${b} ＋ ${c} ＝ ${tot}m。` };
    },
  },
  {
    name: 'overlap', f: (_lv, r) => {
      const a = r.int(9, 20), b = r.int(8, 18), o = r.int(2, 4);
      return { cog: 'R', context: true, stem: `長さ ${a}cm と ${b}cm の テープを、${o}cm 重ねて のりで つなぎます。つないだ テープの 全体の 長さは なんcmですか。`, ...nm(a + b - o, {}, [[a + b, 'step-miss', '重ねた ぶんは 2回 数えて いるよ。'], [a + b - o * 2, 'step-miss', '重なりは 1回だけ ひけば いいよ。']]), explain: `${a} ＋ ${b} ＝ ${a + b}。重なった ${o}cm を ひいて ${a + b - o}cm。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const vals = r.sample([120, 150, 90, 200, 175, 80, 250, 110], 4);
      const txt = (cm: number) => (r.chance(0.5) && cm % 100 === 0 ? `${cm / 100}m` : cm >= 100 && cm % 10 === 0 && r.chance(0.5) ? `1m ${cm - 100}cm`.replace('1m 0cm', '1m') : `${cm}cm`);
      const items = vals.map((v) => [v, v >= 200 && v % 100 === 0 ? `${v / 100}m` : v >= 100 && v < 200 ? `1m ${v - 100}cm` : `${v}cm`] as [number, string]);
      void txt;
      const sorted = [...items].sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      return { cog: 'A', context: true, stem: '4本の ひもの 長さを くらべます。短い じゅんに ならべよう。', ...od(r, sorted, { firstLabel: '短い', lastLabel: '長い' }), explain: 'cm に そろえてから くらべます。1m ＝ 100cm。' };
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
      return { cog: 'K', context: true, stem: `${p}さんが メスシリンダーで 水の かさを はかりました。水の 高さは なんmLですか。`, figure: { type: 'svg', name: 'scale', params: { kind: 'cyl', max, major, minor, value: v, unit: 'mL' } }, ...nm(v, { unit: 'mL' }, [[k, 'scale-read', '1目もりが いくつ分かを 見つけよう。目もりを かぞえた 数では ないよ。'], [Math.floor(v / major) * major, 'scale-read', '長い 目もりの あいだにも 小さな 目もりが あるよ。']]), explain: `${major}ごとに 数字が あり、小さな 目もり 1つは ${minor}mL。水の 高さは ${v}mL。` };
    },
  },
  {
    name: 'dial', f: (lv, r) => {
      const [max, major, minor] = lv === 1 ? [1000, 100, 50] : lv === 2 ? [2000, 500, 100] : [500, 100, 10];
      const k = r.int(2, max / minor - 1), v = k * minor;
      if (v % major === 0) return again();
      const [t] = r.sample(['りんご', 'にもつ', 'ランドセル', 'ミニトマト'], 1);
      return { cog: 'K', context: true, stem: `はかりに ${t}を のせました。はりが さして いる 重さは なんgですか。`, figure: { type: 'svg', name: 'scale', params: { kind: 'dial', max, major, minor, value: v, unit: 'g' } }, ...nm(v, { unit: 'g' }, [[k, 'scale-read', '1目もりが いくつ分かを 見つけよう。'], [Math.floor(v / major) * major, 'scale-read', '数字の ついた 目もりの あいだの 目もりも 読もう。']]), explain: `小さな 目もり 1つは ${minor}g。はりは ${v}g を さしています。` };
    },
  },
  {
    name: 'time', f: (lv, r) => {
      const h1 = r.int(7, 10), m1 = r.pick([20, 30, 40, 45, 50, 55]), dur = r.int(60, 150);
      const total = h1 * 60 + m1 + dur, h2 = Math.floor(total / 60), m2 = total % 60;
      if (m2 >= m1) return again();
      const [p] = r.sample(NAMES, 1);
      const wrong = (h2 - h1) * 60 + (m1 - m2);
      return { cog: 'A', context: true, stem: `${p}さんは 電車で ${t2(h1, m1)}に 出発して、${t2(h2, m2)}に 着きました。電車に のっていた 時間は なん分間ですか。`, figure: { type: 'svg', name: 'clock', params: { h: h1, m: m1 } }, ...nm(dur, { unit: '分' }, [[wrong, 'time-borrow', '時間の ひき算では、1時間を 60分に なおして から ひこう。'], [(h2 - h1) * 100 + (m2 - m1 + 60), 'time-60', '1時間は 60分。100では ないよ。']]), explain: `${t2(h1, m1)}から ${t2(h1 + 1, 0)}まで ${60 - m1}分、そこから ${t2(h2, m2)}まで ${(h2 - h1 - 1) * 60 + m2}分。あわせて ${dur}分。` };
    },
  },
  {
    name: 'clock', f: (lv, r) => {
      const h = r.int(1, 12), m = r.pick(lv === 1 ? [0, 30] : [5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
      const swap = `${m / 5 === 0 ? 12 : m / 5}時${h * 5 % 60}分`;
      const ok = `${h}時${m}分`.replace('時0分', '時');
      return { cog: 'K', context: true, stem: '時計の はりが さしている 時こくは どれですか。', figure: { type: 'svg', name: 'clock', params: { h, m } }, ...mc(r, ok, [[swap.replace('時0分', '時'), 'clock-hands', '短い はりが 「時」、長い はりが 「分」だよ。'], [`${h === 12 ? 1 : h + 1}時${m}分`.replace('時0分', '時'), 'counting', '短い はりが どの 数字に 近いか もう一度 見よう。'], [`${h}時${(m + 30) % 60}分`.replace('時0分', '時'), 'counting', '長い はりが さす 数字に 5を かけて 分を 読もう。']]), explain: `短いはりは ${h}と ${h === 12 ? 1 : h + 1} の あいだ、長いはりは ${m / 5 === 0 ? 12 : m / 5} を さしているので ${ok}。` };
    },
  },
  {
    name: 'unitpick', f: (_lv, r) => {
      const q: [string, string, string[]][] = [
        ['ペットボトルの お茶の かさは 500（ ）', 'mL', ['L', 'g', 'cm']], ['牛にゅうパック 1本の かさは 1（ ）', 'L', ['mL', 'g', 'm']], ['たまごの 重さは 60（ ）', 'g', ['kg', 'mL', 'cm']], ['小学4年生の 体重は 32（ ）', 'kg', ['g', 'L', 'mm']], ['1時間目の 授業は 45（ ）', '分', ['時間', '秒', 'cm']],
      ];
      const [s, ok, bad] = r.pick(q);
      return { cog: 'K', context: true, stem: `（ ）に あてはまる 単位は どれですか。${s}`, ...mc(r, ok, bad.map((b) => [b, 'mass-unit', '身の まわりの ものの 大きさと くらべて 考えよう。'] as [string, 'mass-unit', string]), { order: 'keep' }), explain: `${s.replace('（ ）', ok)} が ふさわしい。` };
    },
  },
  {
    name: 'mass', f: (_lv, r) => {
      const kg = r.int(1, 4), g = r.int(1, 9) * 100 + r.pick([0, 50]), add = r.int(2, 9) * 100 + r.pick([0, 50]), [p] = r.sample(NAMES, 1);
      const tot = kg * 1000 + g + add;
      return { cog: 'A', context: true, stem: `${p}さんの にもつは ${kg}kg ${g}g です。そこへ ${add}g の おみやげを 入れると、ぜんぶで なんgですか。`, ...nm(tot, { unit: 'g' }, [[kg * 100 + g + add, 'mass-unit', '1kg は 1000g。'], [kg + g + add, 'mass-unit', 'kg を g に なおしてから たそう。']]), explain: `${kg}kg ＝ ${kg * 1000}g。${fmt(kg * 1000)} ＋ ${g} ＋ ${add} ＝ ${fmt(tot)}g。` };
    },
  },
  {
    name: 'order', f: (_lv, r) => {
      const items: [number, string][] = [[2000, '2kg'], [1500, '1500g'], [1200, '1kg 200g'], [900, '900g'], [2500, '2kg 500g'], [1800, '1800g'], [1050, '1kg 50g']];
      const four = r.sample(items, 4).sort((a, b) => a[0] - b[0]);
      return { cog: 'A', context: true, stem: '4つの にもつの 重さを くらべます。軽い じゅんに ならべよう。', ...od(r, four.map((x) => x[1]), { firstLabel: '軽い', lastLabel: '重い' }), explain: 'g に そろえて くらべます。1kg ＝ 1000g。' };
    },
  },
  {
    name: 'conv', f: (_lv, r) => {
      const k = r.int(0, 2);
      if (k === 0) { const a = r.int(1, 4), b = r.int(1, 9) * 100; return { cog: 'K', context: true, stem: `ジュースが ${a}L ${b}mL あります。ぜんぶで なんmLですか。`, ...nm(a * 1000 + b, { unit: 'mL' }, [[a * 100 + b, 'mass-unit', '1L は 1000mL。']]), explain: `${a}L ＝ ${a * 1000}mL。${a * 1000} ＋ ${b} ＝ ${a * 1000 + b}mL。` }; }
      if (k === 1) { const a = r.int(1, 3), b = r.pick([10, 20, 30, 40, 45, 50]); return { cog: 'K', context: true, stem: `ドラマは ${a}時間 ${b}分 ありました。なん分ですか。`, ...nm(a * 60 + b, { unit: '分' }, [[a * 100 + b, 'time-60', '1時間は 60分。']]), explain: `${a}時間 ＝ ${a * 60}分。${a * 60} ＋ ${b} ＝ ${a * 60 + b}分。` }; }
      const a = r.int(1, 3), b = r.int(1, 9) * 100; return { cog: 'K', context: true, stem: `ねこの 体重は ${a}kg ${b}g です。なんgですか。`, ...nm(a * 1000 + b, { unit: 'g' }, [[a * 100 + b, 'mass-unit', '1kg は 1000g。']]), explain: `${a}kg ＝ ${a * 1000}g。${a * 1000} ＋ ${b} ＝ ${a * 1000 + b}g。` };
    },
  },
  {
    name: 'after', f: (_lv, r) => {
      const h = r.int(1, 10), m = r.pick([15, 30, 40, 45, 50]), d = r.pick([30, 35, 40, 45, 50, 55, 70, 75, 80]), total = h * 60 + m + d, h2 = Math.floor(total / 60), m2 = total % 60;
      const ok = t2(h2, m2);
      return { cog: 'A', context: true, stem: `いま ${t2(h, m)}です。${d}分 あとは なん時なん分ですか。`, ...mc(r, ok, [[`${h}時${m + d}分`, 'time-60', '60分に なったら 1時間に くり上げよう。'], [t2(h2, (m2 + 30) % 60), 'time-60', '分を 計算しなおそう。'], [t2(h2 + 1, m2), 'time-60', '1時間は 60分だよ。'], [t2(h2 - 1 || 12, m2), 'time-60', '60分を こえたら 時を 1ふやそう。']]), explain: `${t2(h, m)}の ${d}分 あとは ${ok}。` };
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
      return { cog: 'K', context: true, stem: '方眼の 上に かいた 花だんの 形です。方眼の 1ますは 1cm × 1cm です。花だんの 面積は なんcm² ですか。', figure: { type: 'svg', name: 'grid', params: { w: W, h: H, cells: g.cells.map((c) => c.join(',')).join(';'), cap: '1ますの 面積は 1cm²' } }, ...nm(g.cells.length, { unit: 'cm²' }, [[g.perim, 'area-perim', '面積は 中の ますの 数、まわりの 長さとは ちがうよ。']]), explain: `色の ついた ますを かぞえると ${g.cells.length}こ。1ますが 1cm² なので ${g.cells.length}cm²。` };
    },
  },
  {
    name: 'perim', f: (lv, r) => {
      const a = r.int(4, lv === 1 ? 12 : 30), b = r.int(3, a - 1), [p] = r.sample(NAMES, 1);
      return { cog: 'K', context: true, stem: `${p}さんは たて ${b}cm、よこ ${a}cm の 長方形の カードに、まわりに リボンを はります。リボンの 長さは なんcmですか。`, ...nm((a + b) * 2, { unit: 'cm' }, [[a * b, 'area-perim', 'まわりの 長さは 4つの 辺を ぜんぶ たした 長さ。かけ算では ないよ。'], [a + b, 'perim-half', 'まだ 半分だけ。向かいあう 辺も 同じ 長さが あるよ。']]), explain: `（${a} ＋ ${b}）× 2 ＝ ${(a + b) * 2}cm。` };
    },
  },
  {
    name: 'area', f: (lv, r) => {
      const a = r.int(4, lv === 1 ? 12 : 40), b = r.int(3, lv === 1 ? 9 : 25), [p] = r.sample(NAMES, 1);
      if (a === b) return again();
      return { cog: 'A', context: true, stem: `${p}さんの 学校の はたけは たて ${b}m、よこ ${a}m の 長方形です。面積は なんm² ですか。`, ...nm(a * b, { unit: 'm²' }, [[(a + b) * 2, 'area-perim', '面積は「たて × よこ」で もとめるよ。'], [a + b, 'area-perim', '面積は「たて × よこ」で もとめるよ。']]), explain: `長方形の 面積は たて × よこ。${b} × ${a} ＝ ${a * b}m²。` };
    },
  },
  {
    // DESIGN.md 5章：立方体を積んだ体積
    name: 'cubes', w: 1.5, f: (lv, r) => {
      const R = 2, C = lv === 1 ? 2 : 3;
      const rows = Array.from({ length: R }, () => Array.from({ length: C }, () => r.int(lv === 1 ? 1 : 0, lv === 3 ? 4 : 3)));
      const total = rows.flat().reduce((a, b) => a + b, 0);
      const cols = rows.flat().filter((x) => x > 0).length;
      if (total < 4 || cols === total) return again();
      return { cog: 'K', context: true, stem: '同じ 大きさの 立方体の つみ木を つみあげました。かげに なって 見えない ところにも つみ木が あります。つみ木は ぜんぶで なんこ ありますか。', figure: { type: 'svg', name: 'cubes', params: { h: rows.map((x) => x.join(',')).join(';') } }, ...nm(total, { unit: 'こ' }, [[cols, 'cube-hidden', '上から 見える 数だけでは なく、下に かさなっている つみ木も 数えよう。'], [total + 1, 'counting', '1だんずつ 数えなおそう。']]), explain: `列ごとに 高さを 数えて たすと ${rows.flat().join(' ＋ ')} ＝ ${total}こ。` };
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
      return { cog: 'A', context: true, stem: '方眼の 上に かいた 形です。1ますは 1cm²。半分の ますも あります（三角形）。この 形の 面積は なんcm² ですか。', figure: { type: 'svg', name: 'grid', params: { w: W, h: H, cells: [...full].join(';'), tri: tri.map((t) => t.join(',')).join(';') } }, ...nm(area, { unit: 'cm²', decimal: area % 1 !== 0 }, [[nFull + nHalf, 'half-square', '半分の ますは 2つで 1ます分。1つ分と 数えてはいけないよ。'], [nFull, 'half-square', '半分の ますも 数に 入れよう。']]), explain: `ぜんぶの ますが ${nFull}こ、半分の ますが ${nHalf}こ（＝${nHalf / 2}ます分）。合わせて ${area}cm²。` };
    },
  },
  {
    name: 'back', f: (_lv, r) => {
      const a = r.int(6, 15), b = r.int(3, 5);
      if (a <= b) return again();
      return { cog: 'R', context: true, stem: `まわりの 長さが ${(a + b) * 2}cm の 長方形の カードを 作ります。たてを ${b}cm に すると、よこは なんcm ですか。`, ...nm(a, { unit: 'cm' }, [[(a + b) * 2 - b, 'perim-half', 'まわりの 長さは「たて ＋ よこ」の 2倍。まず 半分に しよう。'], [(a + b) * 2 - b * 2, 'perim-half', 'のこりの 2つの 辺が 同じ 長さだよ。']]), explain: `たて ＋ よこ ＝ ${(a + b) * 2} ÷ 2 ＝ ${a + b}。よこ ＝ ${a + b} － ${b} ＝ ${a}cm。` };
    },
  },
  {
    name: 'vol', f: (_lv, r) => {
      const a = r.int(2, 5), b = r.int(2, 4), c = r.int(2, 4);
      return { cog: 'A', context: true, stem: `1辺 1cm の 立方体の つみ木を、たて ${a}こ、よこ ${b}こ、${c}だん つみました。つみ木は ぜんぶで なんこですか。`, ...nm(a * b * c, { unit: 'こ' }, [[a * b, 'vol-area', '1だんぶんの 数です。だんの 数も かけよう。'], [a + b + c, 'vol-area', 'たし算では なくて、かけ算で もとめよう。']]), explain: `1だんは ${a} × ${b} ＝ ${a * b}こ。${c}だんで ${a * b * c}こ。体積は ${a * b * c}cm³。` };
    },
  },
  {
    name: 'cmp', f: (_lv, r) => {
      const a = r.int(3, 9), b = r.int(3, 9), c = r.int(3, 9), d = r.int(3, 9);
      if (a * b === c * d) return again();
      const [p, q] = r.sample(NAMES, 2);
      return { cog: 'A', context: true, stem: `${p}さんの 花だんは たて ${a}m、よこ ${b}m。${q}さんの 花だんは たて ${c}m、よこ ${d}m です。広いのは どちらですか。`, ...mc(r, `${a * b > c * d ? p : q}さんの 花だん`, [[`${a * b > c * d ? q : p}さんの 花だん`, 'area-perim', '面積で くらべよう。まわりの 長さでは ないよ。'], ['同じ 広さ', 'area-perim', 'それぞれの 面積を もとめてみよう。']], { order: 'keep' }), explain: `${p}さん ${a} × ${b} ＝ ${a * b}m²、${q}さん ${c} × ${d} ＝ ${c * d}m²。` };
    },
  },
];

export const genMsLength = makeGen('ms-length', length);
export const genMsUnits = makeGen('ms-units', units);
export const genMsArea = makeGen('ms-area', area);
void r2;
