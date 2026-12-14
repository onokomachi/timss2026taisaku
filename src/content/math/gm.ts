/** 図形（gm）：直線と角・平面の図形・立体 */
import { makeGen, mc, mm, nm, st, again, why, NAMES, type Tpl } from './gen';
import type { Rng } from '../../lib/rng';
import { rulerFits } from '../validate';
import { rulerItem } from './ms';

const KANA = ['ア', 'イ', 'ウ', 'エ'];
const seg = (cx: number, cy: number, deg: number, half = 42) => {
  const t = (deg * Math.PI) / 180;
  return [cx - half * Math.cos(t), cy - half * Math.sin(t), cx + half * Math.cos(t), cy + half * Math.sin(t)].map((v) => Math.round(v));
};
const angDiff = (a: number, b: number) => { const d = Math.abs((((a - b) % 180) + 180) % 180); return Math.min(d, 180 - d); };

// ---------------- gm-lines ----------------
const CENTERS: [number, number][] = [[68, 55], [192, 55], [68, 145], [192, 145]];

/** 平行な1組と垂直な1組の4本の直線 */
function fourLines(r: Rng) {
  const th = r.int(10, 80) * (r.chance(0.5) ? 1 : -1) + (r.chance(0.5) ? 0 : 0);
  const ph = r.int(0, 179);
  if (angDiff(th, ph) < 25 || angDiff(th, ph + 90) < 25) return null;
  const angles = [th, th, ph, ph + 90];
  const order = r.shuffle([0, 1, 2, 3]);
  const lines = order.map((k, i) => ({ k, deg: angles[k]!, c: CENTERS[i]!, label: KANA[i]! }));
  const segs = lines.map((l) => seg(l.c[0], l.c[1], l.deg).join(',')).join(';');
  const label = (a: number, b: number) => `${lines.find((l) => l.k === a)!.label}と ${lines.find((l) => l.k === b)!.label}`;
  const pair = (a: string, b: string) => [a, b].sort().join('と ').replace(/^(.)と (.)$/, '$1と $2');
  return { segs, parallel: pair(...(label(0, 1).split('と ') as [string, string])), perp: pair(...(label(2, 3).split('と ') as [string, string])), labels: KANA.join(',') };
}

const lines: Tpl[] = [
  {
    name: 'parperp', w: 2, f: (_lv, r) => {
      const L = fourLines(r);
      if (!L) return again();
      const par = r.chance(0.5);
      const ok = par ? L.parallel : L.perp, bad = par ? L.perp : L.parallel;
      const others = ['アと イ', 'アと ウ', 'アと エ', 'イと ウ', 'イと エ', 'ウと エ'].filter((x) => x !== ok && x !== bad);
      return { cog: 'K', context: false, stem: `図の 直線の うち、${par ? '平行な' : '垂直な'} 2本は どれと どれですか。`, figure: { type: 'svg', name: 'lines', params: { segs: L.segs, labels: L.labels } }, ...mc(r, ok, [[bad, 'perp-par', par ? '垂直（直角に まじわる）と 平行（どこまで のばしても まじわらない）を まちがえないでね。' : '平行と 垂直を まちがえていないかな。垂直は 直角に まじわるよ。'], ...r.sample(others, 2)], { order: 'keep' }), explain: `${par ? '平行は どこまで のばしても まじわらない 2本' : '垂直は 直角に まじわる 2本'}。答えは ${ok}。` };
    },
  },
  {
    name: 'cmpangle', f: (lv, r) => {
      const n = lv === 1 ? 3 : 3, degs = r.sample([25, 35, 45, 55, 65, 75, 100, 115, 130, 145], n);
      if (Math.min(...degs.flatMap((a, i) => degs.slice(i + 1).map((b) => Math.abs(a - b)))) < 15) return again();
      const lens = degs.map(() => r.int(55, 95));
      const mx = Math.max(...degs), iBig = degs.indexOf(mx), iLong = lens.indexOf(Math.max(...lens));
      const params: Record<string, number> = { n };
      degs.forEach((d, i) => { params[`d${i + 1}`] = d; params[`l${i + 1}`] = lens[i]!; });
      return { cog: 'K', context: false, stem: '角の 大きさを くらべます。いちばん 大きい 角は どれですか。（辺の 長さでは なく、ひらきぐあいを 見よう）', figure: { type: 'svg', name: 'angles', params }, ...mc(r, KANA[iBig]!, KANA.slice(0, n).filter((k) => k !== KANA[iBig]).map((k) => (k === KANA[iLong] ? [k, 'angle-arm', '辺の 長さは 角の 大きさと かんけい ないよ。ひらきぐあいで くらべよう。'] : k) as never), { order: 'keep', max: 3 }), explain: '角の 大きさは 2つの 辺の ひらきぐあいで 決まります。辺の 長さでは きまりません。' };
    },
  },
  {
    name: 'sortang', f: (_lv, r) => {
      const small = r.pick([30, 45, 60]), big = r.pick([120, 135, 150]), degs = r.shuffle([small, 90, big, r.pick([20, 75, 100, 110, 160])]);
      const params: Record<string, number> = { n: 4 };
      degs.forEach((d, i) => { params[`d${i + 1}`] = d; params[`l${i + 1}`] = r.int(60, 90); });
      return { cog: 'A', context: false, stem: '4つの 角を、直角より 小さい 角・直角・直角より 大きい 角 に 分けよう。', figure: { type: 'svg', name: 'angles', params }, ...st(r, ['直角より 小さい', '直角', '直角より 大きい'], degs.map((d, i) => [KANA[i]!, d < 90 ? 0 : d === 90 ? 1 : 2] as [string, number])), explain: '直角（90°）と くらべます。90°より ひらいていれば 大きい 角です。' };
    },
  },
  {
    name: 'clock', f: (_lv, r) => {
      const t = r.pick([[3, 0], [9, 0], [2, 0], [4, 0], [1, 0], [5, 0], [6, 0], [8, 0]] as const);
      const deg = ((((t[0] % 12) * 30) + 360) % 360), a = Math.min(deg, 360 - deg);
      const kind = a === 90 ? '直角' : a < 90 ? '直角より 小さい 角' : a === 180 ? '一直線（180°）' : '直角より 大きい 角';
      return { cog: 'K', context: true, stem: `時計が ${t[0]}時ちょうどを さしています。長い はりと 短い はりが 作る 角は どれですか。`, figure: { type: 'svg', name: 'clock', params: { h: t[0], m: 0 } }, ...mc(r, kind, ['直角', '直角より 小さい 角', '直角より 大きい 角', '一直線（180°）'].filter((x) => x !== kind).map((x) => [x, 'angle-arm', '長い はりが 12、短い はりが さす 数字の あいだの ひらきを 見よう。'] as [string, 'angle-arm', string]), { order: 'keep', max: 4 }), explain: `${t[0]}時ちょうどは、長い はりが 12、短い はりが ${t[0]} を さします。角は ${a}°で、${kind}です。` };
    },
  },
  {
    name: 'straight', f: (_lv, r) => {
      const d = r.pick([20, 35, 40, 55, 65, 70, 110, 125, 140, 155]);
      return { cog: 'A', context: false, stem: `一直線の 上に、${d}° の 角が あります。となりの 角 ？ は なん度 ですか。`, figure: { type: 'svg', name: 'angle', params: { deg: d, line: 1, lab1: `${d}°`, lab2: '？' } }, ...nm(180 - d, { unit: '°' }, [[360 - d, 'angle-straight', '一直線の 角は 180°。360°ではないよ。'], [90 - d > 0 ? 90 - d : 0, 'angle-straight', '直角ではなく、一直線の 角（180°）から ひこう。']]), explain: `一直線の 角は 180°。180 － ${d} ＝ ${180 - d}°。` };
    },
  },
  {
    name: 'rightcount', f: (_lv, r) => {
      const q: [string, number][] = [['正方形', 4], ['長方形', 4], ['直角三角形', 1], ['正三角形', 0], ['直角に なっている ところが 2つ ある 台形（直角台形）', 2]];
      const [s, n] = r.pick(q);
      return { cog: 'K', context: false, stem: `${s}の 直角は、ぜんぶで いくつ ありますか。`, ...nm(n, {}, [[n + 1, 'counting', '角を 1つずつ たしかめよう。'], [Math.max(0, n - 1), 'counting', '角を 1つずつ たしかめよう。']]), explain: `${s}の 直角は ${n}こ。` };
    },
  },
];

// ---------------- gm-shapes ----------------
const SYM: [string, number][] = [['正方形', 4], ['長方形', 2], ['ひし形', 2], ['正三角形', 3], ['二等辺三角形', 1], ['正五角形', 5], ['正六角形', 6]];
const NOSYM = ['平行四辺形', '直角三角形（辺の 長さが みんな ちがう）', '台形（ふつうの）'];

const shapes: Tpl[] = [
  {
    name: 'symmulti', f: (_lv, r) => {
      const rights = r.sample(SYM.map((s) => s[0]), 3), wrongs = r.sample(NOSYM, 2);
      return { cog: 'K', context: false, stem: '線対称な 図形を すべて えらぼう。（1本の 線で 折ると ぴったり 重なる 図形）', ...mm(r, rights, wrongs.map((w) => [w, 'sym-axis', '折って ぴったり 重なる 線が 見つかるかな。'] as [string, 'sym-axis', string]), { missing: ['sym-axis', '線対称な 図形は まだ あるよ。1つずつ たしかめよう。'] }), explain: `折って ぴったり 重なる 図形を えらびます。${rights.join('、')} は 線対称です。` };
    },
  },
  {
    name: 'axes', f: (_lv, r) => {
      const [name, n] = r.pick(SYM.filter((s) => s[1] <= 4 || r.chance(0.3)));
      return { cog: 'K', context: false, stem: `${name}の 対称の 軸（折ると ぴったり 重なる 線）は、ぜんぶで なん本 ありますか。`, ...nm(n, {}, [[n + 1, 'sym-axis', '向かいあう 辺の まん中を むすぶ 線や、対角線も 数えよう。'], [Math.max(1, n - 1), 'sym-axis', '折って ぴったり 重なる 線を もう一度 さがそう。']]), explain: `${name}の 対称の 軸は ${n}本。` };
    },
  },
  {
    name: 'point', f: (lv, r) => {
      const n = 3, ds = r.sample([2, 3, 4, 5, 6, 7], n), ys = r.sample([1, 3, 5, 7, 9], n).sort((a, b) => a - b);
      const pts = ds.map((d, i) => [d, ys[i]!]);
      const A = ['A', 'B', 'C'], mirror = r.shuffle(['ア', 'イ', 'ウ']);
      const ask = r.int(0, n - 1);
      return { cog: 'A', context: false, stem: `図は、まん中の 点線を 軸に した 線対称な 図形です。左の 図形の 点 ${A[ask]} に 対応する 右の 点は どれですか。`, figure: { type: 'svg', name: 'symm', params: { pts: pts.map((p) => p.join(',')).join(';'), a: A.join(','), b: mirror.join(',') } }, ...mc(r, mirror[ask]!, mirror.filter((_, i) => i !== ask).map((m) => [m, 'sym-point', '対称の 軸から 同じ きょりで、同じ 高さの 点を さがそう。'] as [string, 'sym-point', string]), { order: 'keep', max: 3 }), explain: `対応する 点は、軸から 同じ きょりで 同じ 高さに あります。${A[ask]} に 対応するのは ${mirror[ask]} です。` };
    },
  },
  {
    name: 'symlen', f: (_lv, r) => {
      const d = r.int(2, 9);
      return { cog: 'A', context: false, stem: `線対称な 図形で、点Aは 対称の 軸から ${d}cm はなれています。点Aに 対応する 点A' と、点Aの 間の きょりは なんcmですか。`, ...nm(d * 2, { unit: 'cm' }, [[d, 'sym-point', '点A' + "'" + 'も 軸の 反対がわに、同じ きょりだけ はなれているよ。'], [d * 3, 'sym-point', '軸の 左右で 同じ きょりずつ だよ。']]), explain: `軸から 左右に ${d}cm ずつ。${d} × 2 ＝ ${d * 2}cm。` };
    },
  },
  {
    name: 'circle', f: (_lv, r) => {
      const d = r.int(3, 14) * 2, toRadius = r.chance(0.5), [p] = r.sample(NAMES, 1);
      return toRadius
        ? { cog: 'K', context: true, stem: `${p}さんは 直径 ${d}cm の 円を コンパスで かきます。コンパスを ひらく 長さは なんcmですか。`, ...nm(d / 2, { unit: 'cm' }, [[d, 'radius-diam', 'コンパスを ひらく 長さは 半径だよ。直径の 半分。']]), explain: `半径は 直径の 半分。${d} ÷ 2 ＝ ${d / 2}cm。` }
        : { cog: 'K', context: true, stem: `${p}さんは 半径 ${d / 2}cm の 円を かきました。この 円の 直径は なんcmですか。`, ...nm(d, { unit: 'cm' }, [[d / 4, 'radius-diam', '直径は 半径の 2倍。'], [d / 2, 'radius-diam', '半径と 直径を まちがえていないかな。直径は 半径の 2倍。']]), explain: `直径は 半径の 2倍。${d / 2} × 2 ＝ ${d}cm。` };
    },
  },
  {
    name: 'triangle', f: (_lv, r) => {
      const q: [string, string, string[]][] = [
        ['3つの 辺の 長さが ぜんぶ 同じ 三角形', '正三角形', ['二等辺三角形', '直角三角形', 'ひし形']], ['2つの 辺の 長さが 同じ 三角形', '二等辺三角形', ['正三角形', '直角三角形', '台形']], ['4つの 辺の 長さが ぜんぶ 同じで、向かいあう 辺が 平行な 四角形', 'ひし形', ['長方形', '台形', '正三角形']], ['4つの 角が ぜんぶ 直角で、4つの 辺が 同じ 長さの 四角形', '正方形', ['長方形', 'ひし形', '平行四辺形']],
      ];
      const [s, ok, bad] = r.pick(q);
      return { cog: 'K', context: false, stem: `${s}の 名前は どれですか。`, ...mc(r, ok, bad.map((b) => [b, 'solid-name', '辺の 長さや 角の 大きさを たしかめて 名前を 決めよう。'] as [string, 'solid-name', string]), { order: 'keep' }), explain: `${s}は ${ok}です。` };
    },
  },
  {
    name: 'quadsort', f: (_lv, r) => {
      const items: [string, number][] = [['正方形', 0], ['長方形', 0], ['ひし形', 0], ['平行四辺形', 0], ['台形', 1]];
      return { cog: 'A', context: false, stem: '四角形を、「向かいあう 2組の 辺が 両方とも 平行」と「平行な 辺が 1組だけ」に 分けよう。', ...st(r, ['平行な 辺が 2組', '平行な 辺が 1組だけ'], items), explain: '台形は 1組だけ。正方形・長方形・ひし形・平行四辺形は 2組とも 平行です。' };
    },
  },
  {
    name: 'rhombus', f: (_lv, r) => {
      return { cog: 'R', context: false, stem: 'ひし形は 線対称な 図形でしょうか。', ...mc(r, '線対称である', [['線対称では ない', 'sym-axis', '対角線で 折ってみよう。'], ['どちらとも いえない', 'sym-axis', '折って 重なるかを たしかめよう。']], { order: 'keep' }), reason: { prompt: '理由を えらぼう', choices: ['対角線で 折ると ぴったり 重なるから', '4つの 辺の 長さが 同じ だから', '4つの 角が 直角 だから'], correct: 0 }, explain: 'ひし形は 2本の 対角線が どちらも 対称の 軸に なります。' };
    },
  },
];

// ---------------- gm-solids ----------------
const solids: Tpl[] = [
  {
    name: 'name', f: (_lv, r) => {
      const q: [string, string][] = [['面が 6つ あり、ぜんぶ 同じ 大きさの 正方形', '立方体'], ['長方形の 面が 6つ ある（正方形が まざる ことも ある）', '直方体'], ['まるい 面が 上と 下に 2つ、まわりは 曲がった 面', '円柱'], ['とがった 頂点が 1つ あり、底は 円', '円すい'], ['どこから 見ても 円に 見える', '球']];
      const [s, ok] = r.pick(q);
      return { cog: 'K', context: false, stem: `「${s}」立体の 名前は どれですか。`, ...mc(r, ok, ['立方体', '直方体', '円柱', '円すい', '球'].filter((x) => x !== ok).map((x) => [x, 'solid-name', '立体の 面の 形と 数を もう一度 たしかめよう。'] as [string, 'solid-name', string]), { max: 4 }), explain: `${s} 立体は ${ok}です。` };
    },
  },
  {
    name: 'count', f: (_lv, r) => {
      const [what, n, ex] = r.pick<[string, number, string]>([['面', 6, '上・下・前・後ろ・右・左'], ['辺', 12, '上に 4本、下に 4本、たてに 4本'], ['頂点', 8, '上に 4つ、下に 4つ']]);
      const solid = r.pick(['立方体', '直方体']);
      return { cog: 'K', context: false, stem: `${solid}の ${what}の 数は、ぜんぶで いくつですか。`, ...nm(n, {}, [[n === 12 ? 8 : n === 8 ? 6 : 12, 'solid-count', `${ex}。1つずつ 数えよう。`], [n + 2, 'solid-count', '数え 忘れや 2回 数えに 気を つけよう。']]), explain: `${solid}の ${what}は ${n}こ（${ex}）。` };
    },
  },
  {
    name: 'net', w: 1.6, f: (_lv, r) => {
      const top = r.int(0, 3), bottom = r.int(0, 3), labels = r.shuffle(['あ', 'い', 'う', 'え', 'お', 'か']);
      const mark = r.pick([1, 2, 3, 4, 0, 5]);
      const opp = [5, 3, 4, 1, 2, 0][mark]!;
      const nm2 = (i: number) => labels[i]!;
      const others = [0, 1, 2, 3, 4, 5].filter((i) => i !== mark && i !== opp);
      return { cog: 'A', context: false, stem: `立方体の 展開図です。組み立てた とき、色の ついた「${nm2(mark)}」の 面と 向かいあう 面は どれですか。`, figure: { type: 'svg', name: 'net', params: { top, bottom, labels: labels.join(','), mark } }, ...mc(r, nm2(opp), r.sample(others, 3).map((i) => [nm2(i), 'net-opposite', '展開図を 折りたたむと、同じ 列で 1つ とばした 面が 向かいあうよ。'] as [string, 'net-opposite', string]), { max: 4 }), explain: `1列に 4まい ならんだ ところでは、1つ とばした 面どうしが 向かいあいます。上と 下の 面も 向かいあいます。` };
    },
  },
  {
    name: 'curved', f: (_lv, r) => {
      return { cog: 'K', context: false, stem: '曲がった 面が ある 立体を すべて えらぼう。', ...mm(r, ['円柱', '円すい', '球'], ['立方体', '直方体'].map((w) => [w, 'solid-name', '立方体や 直方体は 平らな 面だけ。'] as [string, 'solid-name', string]), { missing: ['solid-name', '曲がった 面が ある 立体は まだ あるよ。'] }), explain: '円柱の まわり・円すいの まわり・球は 曲がった 面です。' };
    },
  },
  {
    name: 'edges', f: (_lv, r) => {
      const a = r.int(3, 9), [p] = r.sample(NAMES, 1);
      return { cog: 'R', context: true, stem: `${p}さんは 1辺 ${a}cm の 立方体の わくを、はり金で 作ります。はり金は ぜんぶで なんcm いりますか。`, ...nm(a * 12, { unit: 'cm' }, [[a * 6, 'solid-count', '立方体の 辺は 6本ではなくて 12本。'], [a * 4, 'solid-count', '上の 4本だけでなく、下の 4本と たての 4本も あるよ。'], [a * a * 6, 'solid-count', 'はり金の 長さは 辺の 長さの 合計だよ。']]), explain: `立方体の 辺は 12本。${a} × 12 ＝ ${a * 12}cm。` };
    },
  },
  {
    name: 'sort', f: (_lv, r) => {
      return { cog: 'K', context: false, stem: '立体を「平らな 面だけ」と「曲がった 面が ある」に 分けよう。', ...st(r, ['平らな 面だけ', '曲がった 面が ある'], [['立方体', 0], ['直方体', 0], ['円柱', 1], ['円すい', 1], ['球', 1]]), explain: '立方体・直方体は 平らな 面だけ。円柱・円すい・球には 曲がった 面が あります。' };
    },
  },
  {
    name: 'view', f: (_lv, r) => {
      const q: [string, string, string][] = [['円柱を 真上から 見ると', '円', 'まわりが 曲がっていても、上の 面は 円。'], ['円柱を 真横から 見ると', '長方形', '横から 見ると 長方形。'], ['円すいを 真横から 見ると', '三角形', '先が とがって 見える。'], ['円すいを 真上から 見ると', '円', '底の 円が 見える。'], ['立方体を 真上から 見ると', '正方形', '上の 面は 正方形。']];
      const [s, ok] = r.pick(q);
      return { cog: 'A', context: false, stem: `${s}、どんな 形に 見えますか。`, ...mc(r, ok, ['円', '長方形', '三角形', '正方形'].filter((x) => x !== ok).map((x) => [x, 'solid-name', '立体を 手に もっている つもりで、見る 向きを 考えよう。'] as [string, 'solid-name', string])), explain: `${s} ${ok} に 見えます。` };
    },
  },
  {
    name: 'netcount', f: (_lv, r) => {
      const [s, n] = r.pick<[string, number]>([['立方体', 6], ['直方体', 6], ['円柱', 3], ['円すい', 2]]);
      return { cog: 'K', context: false, stem: `${s}の 展開図は、いくつの 面（形）で できていますか。${s === '円柱' ? '（円2つと、まわりの 長方形）' : s === '円すい' ? '（底の 円と、まわりの おうぎ形）' : ''}`, ...nm(n, {}, [[n + 1, 'solid-count', '展開図の 形の 数を 1つずつ 数えよう。'], [Math.max(1, n - 1), 'solid-count', '展開図の 形の 数を 1つずつ 数えよう。']]), explain: `${s}の 展開図は ${n}つの 形でできています。` };
    },
  },
];

// ---------------- 推論（R）と 定規（ruler）を 足した型 ----------------
const linesR: Tpl[] = [
  {
    // 平行・垂直の つながりから 関係を 考える
    name: 'trans', w: 0.65, f: (_lv, r) => {
      const [x, y, z] = ['ア', 'イ', 'ウ'];
      const cases = [
        { r1: '垂直', r2: '垂直', ans: '平行', why: `${y}に 垂直な 2本の 直線は、同じ むきを むいて いるので けっして まじわらず、平行だから` },
        { r1: '平行', r2: '垂直', ans: '垂直', why: `${x}は ${y}と 同じ むきなので、${y}に 垂直な ${z}とも 直角に まじわるから` },
        { r1: '平行', r2: '平行', ans: '平行', why: `同じ ${y}に 平行な 2本の 直線は、同じ むきを むいて いるので おたがいにも 平行だから` },
      ];
      const c = r.pick(cases);
      const others = ['平行', '垂直', 'どちらとも いえない'].filter((t) => t !== c.ans);
      return {
        cog: 'R', context: true,
        stem: `町の 道路を 直線と 考えます。${x}の 道は ${y}の 道と ${c.r1}です。${y}の 道は ${z}の 道と ${c.r2}です。（3本とも 同じ 平面の 上に あります）${x}の 道と ${z}の 道は、どんな 関係ですか。`,
        ...mc(r, c.ans, others.map((t) => [t, 'perp-par', '1本ずつ 図に かいて、むきを たしかめよう。平行は 同じ むき、垂直は 直角に まじわるよ。'] as [string, 'perp-par', string]), { fixed: ['平行', '垂直', 'どちらとも いえない'] }),
        reason: why(c.why, ['直線の 長さが 分からないと 関係は 決まらないから', `${x}と ${z}は はなれて いるので 関係は ないから`]),
        explain: `${x}と ${y}は ${c.r1}、${y}と ${z}は ${c.r2}。だから ${x}と ${z}は ${c.ans}。`,
      };
    },
  },
  {
    // 定規で 平行な 2本の はばを はかる
    name: 'ruler-gap', w: 0.9, f: (lv, r) => {
      const mm = r.int(2, 8) * 10 + r.pick([0, 5]), angle = lv === 1 ? 0 : r.pick([-1, 1]) * r.int(10, 40);
      if (!rulerFits(mm, angle)) return again();
      return rulerItem(r, mm, angle, 'mm', 'はば', true, {
        cog: 'A',
        stem: 'ノートの 平行な 2本の 線に、垂直に 1本の 線を ひきました。この 線の 長さが、平行な 2本の 線の あいだの はばです。画面の 定規を 回して、この 線の 長さを はかろう（答えは mm）。',
        explain: `平行な 2本の 線の はばは どこで はかっても 同じ。垂直な 線を 定規で はかると ${mm}mm でした。`,
      });
    },
  },
];

const shapesR: Tpl[] = [
  {
    // 線対称か どうか ＋ 理由
    name: 'symq', w: 0.55, f: (_lv, r) => {
      const shapes: { n: string; sym: boolean }[] = [
        { n: '長方形', sym: true }, { n: '正方形', sym: true }, { n: '二等辺三角形', sym: true }, { n: '円', sym: true },
        { n: '平行四辺形', sym: false }, { n: '直角三角形（辺の 長さが ぜんぶ ちがう もの）', sym: false }, { n: '台形（4つの 辺の 長さが ぜんぶ ちがう もの）', sym: false },
      ];
      const c = r.pick(shapes);
      return {
        cog: 'R', context: true,
        stem: `おり紙で ${c.n}を 作りました。${c.n.split('（')[0]}は 線対称な 図形でしょうか。`,
        ...mc(r, c.sym ? '線対称である' : '線対称では ない', [[c.sym ? '線対称では ない' : '線対称である', 'sym-axis', '折って ぴったり 重なる 線（対称の 軸）が あるかを 考えよう。'], ['どちらとも いえない', 'sym-axis', '折って 重なるか どうかで 決められるよ。']], { fixed: ['線対称である', '線対称では ない', 'どちらとも いえない'], max: 3 }),
        reason: c.sym
          ? why('折ると 左右（上下）が ぴったり 重なる 直線（対称の 軸）が あるから', ['辺の 数が 多いから', '面積が 大きいから'])
          : why('どんな 直線で 折っても、ぴったりは 重ならないから', ['辺の 数が 少ないから', '向かいあう 辺が 平行だから']),
        explain: c.sym ? `${c.n.split('（')[0]}は 折って ぴったり 重なる 対称の 軸が あるので 線対称です。` : `${c.n.split('（')[0]}は どこで 折っても ぴったり 重ならないので 線対称では ありません。`,
      };
    },
  },
];

const solidsR: Tpl[] = [
  {
    // 展開図で 1れつに ならんだ 4つの 面は、1つ とばした 面が 向かいあう
    name: 'net-why', w: 0.55, f: (_lv, r) => {
      const top = r.int(0, 3), bottom = r.int(0, 3), labels = r.shuffle(['あ', 'い', 'う', 'え', 'お', 'か']);
      const mark = r.pick([1, 2, 3, 4]), opp = [5, 3, 4, 1, 2, 0][mark]!;
      const others = [0, 1, 2, 3, 4, 5].filter((i) => i !== mark && i !== opp);
      return {
        cog: 'R', context: true,
        stem: `さいころを 作る 工作です。立方体の 展開図の 色の ついた「${labels[mark]}」の 面と 向かいあう 面は どれですか。`,
        figure: { type: 'svg', name: 'net', params: { top, bottom, labels: labels.join(','), mark } },
        ...mc(r, labels[opp]!, r.sample(others, 3).map((i) => [labels[i]!, 'net-opposite', '展開図を 折りたたむと どう なるか 考えよう。となりあう 面は 向かいあわないよ。'] as [string, 'net-opposite', string])),
        reason: why('1れつに ならんだ 4つの 面では、1つ とばした 面どうしが 向かいあうから', ['となりあう 面どうしが 向かいあうから', 'いちばん はしの 面と はしの 面が 向かいあうから']),
        explain: '1れつに ならんだ 4つの 面を まく ように 折ると、1つ とばした 面が 向かいあいます。',
      };
    },
  },
];

export const genGmLines = makeGen('gm-lines', [...lines, ...linesR]);
export const genGmShapes = makeGen('gm-shapes', [...shapes, ...shapesR]);
export const genGmSolids = makeGen('gm-solids', [...solids, ...solidsR]);
