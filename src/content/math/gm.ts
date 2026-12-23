/** 図形（gm）：直線と角・平面の図形・立体 */
import { makeGen, mc, mm, nm, st, again, why, NAMES, type Tpl } from './gen';
import type { Rng } from '../../lib/rng';
import { rulerFits } from '../validate';
import { rulerItem, svgFig, tapeFig } from './ms';

const KANA = ['ア', 'イ', 'ウ', 'エ'];
const seg = (cx: number, cy: number, deg: number, half = 32) => {
  const t = (deg * Math.PI) / 180;
  return [cx - half * Math.cos(t), cy - half * Math.sin(t), cx + half * Math.cos(t), cy + half * Math.sin(t)].map((v) => Math.round(v));
};
const angDiff = (a: number, b: number) => { const d = Math.abs((((a - b) % 180) + 180) % 180); return Math.min(d, 180 - d); };

// ---------------- 絵と 図 ----------------
/** 直角の 見本 */
const rightAngle = (lab = '直角') => svgFig('angle', { deg: 90, lab1: lab });
/** 図形の 名前 → 絵の 形 */
const SHAPE_KIND: Record<string, string> = { 正方形: 'square', 長方形: 'rect', ひし形: 'rhomb', 正三角形: 'tri3', 二等辺三角形: 'tri2', 正五角形: 'pent', 正六角形: 'hex', 直角三角形: 'rtri', 平行四辺形: 'para', 台形: 'trap', 円: 'circle' };
/** 「台形（左右の 形が ちがう）」→「台形」 */
const baseName = (s: string) => s.split('（')[0]!;
const shapeFig = (names: readonly string[], o: { labs?: boolean; sides?: boolean; right?: boolean } = {}) =>
  svgFig('shapes', { kinds: names.map((n) => SHAPE_KIND[baseName(n)]!).join(';'), ...(o.labs ? { labs: names.map(baseName).join(';') } : {}), ...(o.sides ? { sides: 1 } : {}), ...(o.right ? { right: 1 } : {}) });

type SolidKind = 'cube' | 'cuboid' | 'cyl' | 'cone' | 'sphere' | 'prism3' | 'pyr';
const SOLID_JA: Record<SolidKind, string> = { cube: '立方体', cuboid: '直方体', cyl: '円柱', cone: '円すい', sphere: '球', prism3: '三角柱', pyr: '四角すい' };
const PICS = ['ア', 'イ', 'ウ', 'エ', 'オ'];
/** 立体の 絵を ならべる。labs を 省くと ア・イ・ウ… */
const solidFig = (kinds: readonly SolidKind[], labs?: readonly string[]) =>
  svgFig('solid', { kind: kinds.join(';'), ...(labs ? { labs: labs.join(';') } : {}) });

// ---------------- gm-lines ----------------
// 図は 260×200。線の 先に つく 名前が 切れないように、内がわに よせる
const CENTERS: [number, number][] = [[66, 58], [188, 58], [66, 134], [188, 134]];

/** 平行な1組と垂直な1組の4本の直線 */
function fourLines(r: Rng) {
  const th = r.int(10, 80) * (r.chance(0.5) ? 1 : -1) + (r.chance(0.5) ? 0 : 0);
  const ph = r.int(0, 179);
  if (angDiff(th, ph) < 25 || angDiff(th, ph + 90) < 25) return null;
  const angles = [th, th, ph, ph + 90];
  const order = r.shuffle([0, 1, 2, 3]);
  const lines = order.map((k, i) => ({ k, deg: angles[k]!, c: CENTERS[i]!, label: KANA[i]! }));
  // 名前は 線の 2つめの はしに つく。上の 段は 上の はし、下の 段は 下の はしに して、ほかの 線と 重ねない
  const segs = lines.map((l, i) => {
    const [x1, y1, x2, y2] = seg(l.c[0], l.c[1], l.deg) as [number, number, number, number];
    return (i < 2 ? y2 > y1 : y2 < y1) ? [x2, y2, x1, y1].join(',') : [x1, y1, x2, y2].join(',');
  }).join(';');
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
      return { cog: 'K', context: false, stem: `図の 直線の うち、${par ? '平行な' : '垂直な'} 2本は どれと どれですか。`, figure: { type: 'svg', name: 'lines', params: { segs: L.segs, labels: L.labels } }, ...mc(r, ok, [[bad, 'perp-par', par ? '垂直（直角に まじわる）と 平行（どこまで のばしても まじわらない）を まちがえないでね。' : '平行と 垂直を まちがえていないかな。垂直は 直角に まじわるよ。'], ...r.sample(others, 2)], { fixed: ['アと イ', 'アと ウ', 'アと エ', 'イと ウ', 'イと エ', 'ウと エ'] }), help: { text: par ? '同じ かたむきの 2本を さがそう。ノートの 線の ように、はなれ方が ずっと 変わらないよ。' : '三角定規の 四角い 角を 当てる つもりで 見よう。とどいて いない 線は、指で のばすよ。' }, explain: `${par ? '平行は どこまで のばしても まじわらない 2本' : '垂直は 直角に まじわる 2本'}。答えは ${ok}。` };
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
      return { cog: 'K', context: false, stem: '角の 大きさを くらべます。いちばん 大きい 角は どれですか。（辺の 長さでは なく、ひらきぐあいを 見よう）', figure: { type: 'svg', name: 'angles', params }, ...mc(r, KANA[iBig]!, KANA.slice(0, n).filter((k) => k !== KANA[iBig]).map((k) => (k === KANA[iLong] ? [k, 'angle-arm', '辺の 長さは 角の 大きさと かんけい ないよ。ひらきぐあいで くらべよう。'] : k) as never), { fixed: KANA, max: 3 }), help: { text: '直角の 形を 思いうかべて くらべよう。辺の 長さでは なく、ひらき方だけを 見るよ。', figure: rightAngle() }, explain: '角の 大きさは 2つの 辺の ひらきぐあいで 決まります。辺の 長さでは きまりません。' };
    },
  },
  {
    name: 'sortang', f: (_lv, r) => {
      const small = r.pick([30, 45, 60]), big = r.pick([120, 135, 150]), degs = r.shuffle([small, 90, big, r.pick([20, 75, 100, 110, 160])]);
      const params: Record<string, number> = { n: 4 };
      degs.forEach((d, i) => { params[`d${i + 1}`] = d; params[`l${i + 1}`] = r.int(60, 90); });
      return { cog: 'A', context: false, stem: '4つの 角を、直角より 小さい 角・直角・直角より 大きい 角 に 分けよう。', figure: { type: 'svg', name: 'angles', params }, ...st(r, ['直角より 小さい', '直角', '直角より 大きい'], degs.map((d, i) => [KANA[i]!, d < 90 ? 0 : d === 90 ? 1 : 2] as [string, number])), help: { text: '紙の 角を 当てる つもりで 直角と くらべよう。はみ出すか、すきまが できるかな。', figure: rightAngle() }, explain: '直角（90°）と くらべます。90°より ひらいていれば 大きい 角です。' };
    },
  },
  {
    name: 'clock', f: (_lv, r) => {
      const t = r.pick([3, 9, 2, 4, 1, 5, 8]);
      const a = Math.min(t * 30, 360 - t * 30);
      const all = ['直角より 小さい 角', '直角', '直角より 大きい 角'];
      const kind = a === 90 ? all[1]! : a < 90 ? all[0]! : all[2]!;
      return { cog: 'K', context: true, stem: `時計が ${t}時ちょうどを さしています。長い はりと 短い はりの 間の 角（せまい ほう）は どれですか。`, figure: { type: 'svg', name: 'clock', params: { h: t, m: 0 } }, ...mc(r, kind, all.filter((x) => x !== kind).map((x) => [x, 'angle-arm', '長い はりが 12、短い はりが さす 数字の あいだの ひらきを 見よう。'] as [string, 'angle-arm', string]), { fixed: all }), help: { text: '時計の 数字 三つ分の ひらきは、四角い 紙の 角と 同じだよ。はりの 間は 数字 いくつ分かな。', figure: rightAngle('三つ分') }, explain: `${t}時ちょうどは、長い はりが 12、短い はりが ${t} を さします。せまい ほうの 角は ${a}°で、${kind}です。` };
    },
  },
  {
    name: 'straight', f: (_lv, r) => {
      const d = r.pick([20, 35, 40, 55, 65, 70, 110, 125, 140, 155]);
      return { cog: 'A', context: false, stem: `一直線の 上に、${d}° の 角が あります。となりの 角 ？ は なん度 ですか。`, figure: { type: 'svg', name: 'angle', params: { deg: d, line: 1, lab1: `${d}°`, lab2: '？' } }, ...nm(180 - d, { unit: '°' }, [[360 - d, 'angle-straight', '一直線の 角は 180°。360°ではないよ。'], [90 - d > 0 ? 90 - d : 0, 'angle-straight', '直角ではなく、一直線の 角（180°）から ひこう。']]), help: { text: '一直線の 角は 180°だよ。わかって いる 角と「？」を 合わせると 一直線に なるね。', figure: tapeFig([['一直線', [[Math.max(d, 45), `${d}°`], [180 - Math.max(d, 45), '？', 'q']]]], { total: '180°' }) }, explain: `一直線の 角は 180°。180 － ${d} ＝ ${180 - d}°。` };
    },
  },
  {
    name: 'rightcount', f: (_lv, r) => {
      const q: [string, number][] = [['正方形', 4], ['長方形', 4], ['直角三角形', 1], ['正三角形', 0], ['ひし形', 0], ['平行四辺形', 0]];
      const [s, n] = r.pick(q);
      return { cog: 'K', context: false, stem: `絵の ${s}の 直角は、ぜんぶで いくつ ありますか。`, figure: shapeFig([s]), ...nm(n, {}, [[n + 1, 'counting', '角を 1つずつ たしかめよう。'], [Math.max(0, n - 1), 'counting', '角を 1つずつ たしかめよう。']]), help: { text: '三角定規の 四角い 角を、絵の 角に ひとつずつ 当てる つもりで たしかめよう。', figure: rightAngle() }, explain: `直角は、三角定規の 四角い 角と ぴったり 合う 角です。絵の ${s}には ${n}こ あります。` };
    },
  },
];

// ---------------- gm-shapes ----------------
const SYM: [string, number][] = [['正方形', 4], ['長方形', 2], ['ひし形', 2], ['正三角形', 3], ['二等辺三角形', 1], ['正五角形', 5], ['正六角形', 6]];
const NOSYM = ['平行四辺形', '台形（左右の 形が ちがう）'];

const FOLD = '（1本の 線で 折ると ぴったり 重なる）';
const shapes: Tpl[] = [
  {
    name: 'symmulti', f: (_lv, r) => {
      const rights = r.sample(SYM.map((s) => s[0]), 3);
      const part = mm(r, rights, NOSYM.map((w) => [w, 'sym-axis', '折って ぴったり 重なる 線が 見つかるかな。'] as [string, 'sym-axis', string]), { missing: ['sym-axis', '線対称な 図形は まだ あるよ。1つずつ たしかめよう。'] });
      const names = (part.answer as { choices: string[] }).choices;
      return { cog: 'K', context: false, stem: `絵を 見て、線対称な 図形${FOLD}を すべて えらぼう。`, figure: shapeFig(names, { labs: true }), ...part, help: { text: 'ハートの 絵の ように 重なる 折り目を さがそう。たて・よこ・ななめを ためすと いいよ。', figure: svgFig('shapes', { kinds: 'heart', fold: 'v' }) }, explain: `折って ぴったり 重なる 図形を えらびます。${rights.join('、')} は 線対称です。` };
    },
  },
  {
    name: 'axes', f: (_lv, r) => {
      const [name, n] = r.pick(SYM.filter((s) => s[1] <= 4 || r.chance(0.3)));
      return { cog: 'K', context: false, stem: `絵の ${name}の 対称の 軸（折ると 両がわが ぴったり 重なる 線）は、ぜんぶで なん本 ありますか。`, figure: shapeFig([name], { sides: true }), ...nm(n, {}, [[n + 1, 'sym-axis', '向かいあう 辺の まん中を むすぶ 線や、ななめの 線も ためそう。'], [Math.max(1, n - 1), 'sym-axis', '折って ぴったり 重なる 線を もう一度 さがそう。']]), help: { text: '点線で 折ったら 重なるかな。向きを 変えて、ほかの 折り目も ぐるっと ためして みよう。', figure: /* 三角形の 絵の 名前（tri3 など）の 数字は 答えもれと まちがわれるので、三角形の ときは ハートで 見せる */ svgFig('shapes', { kinds: name.includes('三角形') ? 'heart' : SHAPE_KIND[name]!, fold: 'v' }) }, explain: `${name}の 対称の 軸は ${n}本。` };
    },
  },
  {
    name: 'point', f: (_lv, r) => {
      const n = 3, ds = r.sample([2, 3, 4, 5, 6, 7], n), ys = r.sample([1, 3, 5, 7, 9], n).sort((a, b) => a - b);
      const pts = ds.map((d, i) => [d, ys[i]!]);
      const A = ['A', 'B', 'C'], mirror = r.shuffle(['ア', 'イ', 'ウ']);
      const ask = r.int(0, n - 1);
      return { cog: 'A', context: false, stem: `図は、点線（対称の 軸）で 折ると 左右が ぴったり 重なる 線対称な 図形です。左の 点 ${A[ask]} と 重なる（対応する）右の 点は どれですか。`, figure: { type: 'svg', name: 'symm', params: { pts: pts.map((p) => p.join(',')).join(';'), a: A.join(','), b: mirror.join(',') } }, ...mc(r, mirror[ask]!, mirror.filter((_, i) => i !== ask).map((m) => [m, 'sym-point', '対称の 軸から 同じ きょりで、同じ 高さの 点を さがそう。'] as [string, 'sym-point', string]), { fixed: ['ア', 'イ', 'ウ'], max: 3 }), help: { text: '点線から どれだけ はなれて いるかと、高さの 2つを 手がかりに して さがそう。' }, explain: `対応する 点は、軸から 同じ きょりで 同じ 高さに あります。${A[ask]} に 対応するのは ${mirror[ask]} です。` };
    },
  },
  {
    name: 'symlen', f: (_lv, r) => {
      const d = r.int(2, 9);
      return { cog: 'A', context: false, stem: `線対称な 図形${FOLD}で、点Aは 対称の 軸（折り目の 線）から ${d}cm はなれています。点Aと 重なる 点A' と、点Aの 間の きょりは なんcmですか。`, ...nm(d * 2, { unit: 'cm' }, [[d, 'sym-point', '点A' + "'" + 'も 軸の 反対がわに、同じ きょりだけ はなれているよ。'], [d * 3, 'sym-point', '軸の 左右で 同じ きょりずつ だよ。']]), help: { text: '区切りの ところが 軸だよ。軸の 反対がわの 点は、どれだけ はなれて いるかな。', figure: tapeFig([['点Aから 点A\'', [[1, `${d}cm`], [1, '？', 'q']]]], { total: '？cm' }) }, explain: `軸から 左右に ${d}cm ずつ。${d} × 2 ＝ ${d * 2}cm。` };
    },
  },
  {
    name: 'circle', f: (_lv, r) => {
      const d = r.int(3, 14) * 2, toRadius = r.chance(0.5), [p] = r.sample(NAMES, 1);
      return toRadius
        ? { cog: 'K', context: true, stem: `${p}さんは 直径 ${d}cm の 円を コンパスで かきます。コンパスを ひらく 長さは なんcmですか。`, ...nm(d / 2, { unit: 'cm' }, [[d, 'radius-diam', 'コンパスを ひらく 長さは 半径だよ。直径の 半分。']]), help: { text: 'コンパスを ひらく 長さは 半径だよ。直径は、半径の 何本分かを 図で 見よう。', figure: tapeFig([['直径', [[2, `${d}cm`]]], ['半径', [[1, '？', 'q'], [1, '？', 'q']]]]) }, explain: `半径は 直径の 半分。${d} ÷ 2 ＝ ${d / 2}cm。` }
        : { cog: 'K', context: true, stem: `${p}さんは 半径 ${d / 2}cm の 円を かきました。この 円の 直径は なんcmですか。`, ...nm(d, { unit: 'cm' }, [[d / 4, 'radius-diam', '直径は 半径の 2倍。'], [d / 2, 'radius-diam', '半径と 直径を まちがえていないかな。直径は 半径の 2倍。']]), help: { text: '直径は 円の 中心を 通って、はしから はしまで。半径と くらべて みよう。', figure: tapeFig([['半径', [[1, `${d / 2}cm`], [1, `${d / 2}cm`]]], ['直径', [[2, '？', 'q']]]]) }, explain: `直径は 半径の 2倍。${d / 2} × 2 ＝ ${d}cm。` };
    },
  },
  {
    name: 'triangle', f: (_lv, r) => {
      // まちがいの 選択肢は、正解を ふくむ 仲間の 名前（正方形に 対する 長方形など）を 入れない
      const q: [string, string, string[]][] = [
        ['3つの 辺の 長さが ぜんぶ 同じ 三角形', '正三角形', ['直角三角形', 'ひし形', '正方形']], ['2つの 辺の 長さが 同じ 三角形', '二等辺三角形', ['正三角形', '直角三角形', 'ひし形']], ['4つの 辺の 長さが ぜんぶ 同じで、向かいあう 辺が 平行な 四角形', 'ひし形', ['長方形', '正三角形', '直角三角形']], ['4つの 角が ぜんぶ 直角で、4つの 辺が 同じ 長さの 四角形', '正方形', ['正三角形', '直角三角形', '二等辺三角形']],
      ];
      const [s, ok, bad] = r.pick(q);
      return { cog: 'K', context: false, stem: `絵の 形（${s}）の 名前は どれですか。`, figure: shapeFig([ok], { sides: true, right: ok === '正方形' }), ...mc(r, ok, bad.map((b) => [b, 'solid-name', '辺の 長さや 角の 大きさを たしかめて 名前を 決めよう。'] as [string, 'solid-name', string])), help: { text: 'しるしの ある 辺は 同じ 長さだよ。辺の 長さと 角の ようすを、名前の 意味と くらべよう。' }, explain: `${s}は ${ok}です。` };
    },
  },
  {
    name: 'quadsort', f: (_lv, r) => {
      const items: [string, number][] = [['正方形', 0], ['長方形', 0], ['ひし形', 0], ['平行四辺形', 0], ['台形', 1]];
      const part = st(r, ['平行な 辺が 2組', '平行な 辺が 1組だけ'], items);
      const names = (part.answer as { items: string[] }).items;
      return { cog: 'A', context: false, stem: '絵の 四角形を、平行な 辺（のばしても まじわらない 2本）が「2組」か「1組だけ」かで 分けよう。', figure: shapeFig(names, { labs: true }), ...part, help: { text: '向かいあう 辺を ずっと のばすと まじわるかな。上下の 組と 左右の 組を べつべつに 見よう。' }, explain: '台形は 1組だけ。正方形・長方形・ひし形・平行四辺形は 2組とも 平行です。' };
    },
  },
  {
    name: 'rhombus', f: (_lv, r) => {
      return { cog: 'R', context: false, stem: `絵の ひし形（4つの 辺の 長さが 同じ 四角形）は、線対称な 図形${FOLD}でしょうか。`, figure: shapeFig(['ひし形'], { sides: true }), ...mc(r, '線対称である', [['線対称では ない', 'sym-axis', '向かいあう 頂点を むすぶ 線で 折ってみよう。'], ['どちらとも いえない', 'sym-axis', '折って 重なるかを たしかめよう。']]), reason: { prompt: '理由を えらぼう', choices: ['向かいあう 頂点を むすぶ 線で 折ると ぴったり 重なるから', '4つの 角の 大きさが ぜんぶ 同じ だから', '向かいあう 辺が 平行 だから'], correct: 0 }, help: { text: '向かいあう 頂点を むすぶ 線を 折り目に すると、しるしの 辺は どこに 重なるかな。' }, explain: 'ひし形は、向かいあう 頂点を むすぶ 2本の 線が どちらも 対称の 軸に なります。' };
    },
  },
];

// ---------------- gm-solids ----------------
const solids: Tpl[] = [
  {
    // 名前を おぼえているかは 聞かない。説明（または 見本の 特ちょう）に 合う 立体を 絵から えらぶ
    name: 'name', f: (_lv, r) => {
      const byText: [string, SolidKind, SolidKind[]][] = [
        ['面が 6つ あり、ぜんぶ 同じ 大きさの 正方形で できて いる', 'cube', ['cuboid', 'cyl', 'cone', 'prism3', 'pyr']],
        ['面が 6つ ある はこの 形で、正方形では ない 面が ある', 'cuboid', ['cube', 'cyl', 'prism3', 'pyr', 'sphere']],
        ['上と 下に 同じ 大きさの まるい 平らな 面が あり、まわりは 曲がった 面に なって いる', 'cyl', ['cone', 'sphere', 'cube', 'prism3']],
        ['まるい 平らな 面が 1つだけ あり、先が とがって いる', 'cone', ['cyl', 'sphere', 'pyr', 'cube']],
        ['平らな 面が なく、どこから 見ても まるい', 'sphere', ['cyl', 'cone', 'cube', 'cuboid']],
      ];
      // 見本の 立体と 同じ 特ちょうを もつ ものを えらぶ
      const bySample: [SolidKind, string, SolidKind, SolidKind[]][] = [
        ['cube', '平らな 面だけで できて いて、面が 6つ ある', 'cuboid', ['prism3', 'pyr', 'cyl', 'cone', 'sphere']],
        ['cuboid', '面が ぜんぶ 平らで、6つ ある', 'cube', ['prism3', 'pyr', 'cyl', 'cone', 'sphere']],
        ['cyl', 'まるい 平らな 面が ある', 'cone', ['cube', 'sphere', 'prism3', 'cuboid', 'pyr']],
        ['prism3', '平らな 面だけで できて いて、三角形の 面が ある', 'pyr', ['cube', 'cuboid', 'cyl', 'cone', 'sphere']],
      ];
      const sample = r.chance(0.5) ? r.pick(bySample) : null;
      const [desc, ok, others] = sample ? [sample[1], sample[2], sample[3]] as const : r.pick(byText);
      const kinds = r.shuffle([ok, ...r.sample(others, 3)]);
      const at = kinds.indexOf(ok);
      const labs = kinds.map((_, i) => PICS[i]!);
      const choices = labs.map((l) => `${l}の 立体`);
      return {
        cog: sample ? 'A' : 'K', context: false,
        stem: sample ? `見本の 立体には「${desc}」という 特ちょうが あります。同じ 特ちょうを もつ 立体は どれですか。` : `絵を 見て、「${desc}」立体を えらぼう。`,
        figure: sample ? solidFig([sample[0], ...kinds], ['見本', ...labs]) : solidFig(kinds, labs),
        answer: { kind: 'choice', choices, correct: at },
        diagnose: choices.flatMap((_, i) => (i === at ? [] : [{ when: String(i), miss: 'solid-name', hint: '面の 形と 数を、言葉と 1つずつ くらべて みよう。' }])),
        help: { text: sample ? '見本の 特ちょうを、ア〜エの 絵で 1つずつ たしかめよう。見えない 下の 面も わすれずに。' : '言葉を 短く 区切って、絵と 1つずつ くらべよう。面の 形と 数に 注目するよ。' },
        explain: `${PICS[at]}の 立体（${SOLID_JA[ok]}）が「${desc}」の 特ちょうに 合います。`,
      };
    },
  },
  {
    name: 'count', f: (_lv, r) => {
      const [what, n, ex] = r.pick<[string, number, string]>([['面', 6, '上・下・前・後ろ・右・左'], ['辺', 12, '上に 4本、下に 4本、たてに 4本'], ['頂点', 8, '上に 4つ、下に 4つ']]);
      const solid = r.pick(['立方体', '直方体']);
      return { cog: 'K', context: false, stem: `絵の ${solid}の ${what}の 数は、ぜんぶで いくつですか。`, figure: solidFig([solid === '立方体' ? 'cube' : 'cuboid']), ...nm(n, {}, [[n === 12 ? 8 : n === 8 ? 6 : 12, 'solid-count', `${ex}。1つずつ 数えよう。`], [n + 2, 'solid-count', '数え 忘れや 2回 数えに 気を つけよう。']]), help: { text: what === '面' ? '点線の おくにも 面が あるよ。向かいあう 組に 分けると 数えやすいよ。' : what === '辺' ? '点線も 辺だよ。上の 面、下の 面、その 間に 分けて 数えよう。' : 'とがった かどの 点が 頂点だよ。点線の おくの かども わすれないでね。' }, explain: `${solid}の ${what}は ${n}こ（${ex}）。` };
    },
  },
  {
    name: 'net', w: 1.6, f: (_lv, r) => {
      const top = r.int(0, 3), bottom = r.int(0, 3), labels = r.shuffle(['あ', 'い', 'う', 'え', 'お', 'か']);
      const mark = r.pick([1, 2, 3, 4, 0, 5]);
      const opp = [5, 3, 4, 1, 2, 0][mark]!;
      const nm2 = (i: number) => labels[i]!;
      const others = [0, 1, 2, 3, 4, 5].filter((i) => i !== mark && i !== opp);
      return { cog: 'A', context: false, stem: `立方体の 展開図（切り開いた 図）です。組み立てた とき、色の ついた「${nm2(mark)}」の 面と 向かいあう 面は どれですか。`, figure: { type: 'svg', name: 'net', params: { top, bottom, labels: labels.join(','), mark } }, ...mc(r, nm2(opp), r.sample(others, 3).map((i) => [nm2(i), 'net-opposite', '展開図を 折りたたむと、同じ 列で 1つ とばした 面が 向かいあうよ。'] as [string, 'net-opposite', string]), { max: 4 }), help: { text: mark === 0 || mark === 5 ? '色の 面は 列の 外に あるね。列を つつの ように まくと、ふたに なる 面は どれと どれかな。' : '色の 面が ある 列を つつの ように まいて みよう。となりの 面は 向かいあわないよ。' }, explain: `1列に 4まい ならんだ ところでは、1つ とばした 面どうしが 向かいあいます。上と 下の 面も 向かいあいます。` };
    },
  },
  {
    name: 'netpick', f: (_lv, r) => {
      // solidnet の「!」は 組み立てられない 展開図。立方体は 直方体の 仲間なので、直方体を 聞く ときは 立方体の 図を 出さない
      const [goal, ok, bad, pool] = r.pick<[string, string, string, string[]]>([
        ['立方体（さいころの 形）', 'cube', 'cube!', ['cuboid', 'cyl', 'cuboid!']],
        ['直方体（はこの 形）', 'cuboid', 'cuboid!', ['cube!', 'cyl', 'cyl!']],
        ['円柱（つつの 形）', 'cyl', 'cyl!', ['cube', 'cuboid', 'cuboid!']],
      ]);
      const nets = r.shuffle([ok, bad, ...r.sample(pool, 2)]);
      const at = nets.indexOf(ok);
      const labs = nets.map((_, i) => PICS[i]!);
      const choices = labs.map((l) => `${l}の 展開図`);
      return {
        cog: 'R', context: true,
        stem: `はこを 作る 工作です。組み立てると ${goal}に なる 展開図（切り開いた 図）は どれですか。`,
        figure: svgFig('solidnet', { kinds: nets.join(';'), labs: labs.join(';') }),
        answer: { kind: 'choice', choices, correct: at },
        diagnose: nets.flatMap((k, i) => (i === at ? [] : [k.endsWith('!')
          ? { when: String(i), miss: 'net-opposite', hint: '組み立てた とき、面が 重なったり 足りなく なったり しないか 考えよう。' }
          : { when: String(i), miss: 'solid-name', hint: '面の 形を よく 見て、どんな 立体に なるかを 考えよう。' }])),
        help: { text: '面の 形を 見てから、まく ところを 思いうかべよう。ふたと 底の 両方が とじるかな。' },
        explain: `${PICS[at]}は、面が 重ならず、足りない ところも なく ${goal}に なります。`,
      };
    },
  },
  {
    name: 'curved', f: (_lv, r) => {
      const nCurved = r.int(2, 3);
      const curved = r.sample<SolidKind>(['cyl', 'cone', 'sphere'], nCurved);
      const kinds = r.shuffle([...curved, ...r.sample<SolidKind>(['cube', 'cuboid', 'prism3', 'pyr'], 5 - nCurved)]);
      const labs = kinds.map((_, i) => PICS[i]!);
      const choices = labs.map((l) => `${l}の 立体`);
      const correct = kinds.flatMap((k, i) => (curved.includes(k) ? [i] : []));
      return {
        cog: 'K', context: false, stem: '絵を 見て、曲がった 面が ある 立体を すべて えらぼう。',
        figure: solidFig(kinds, labs),
        answer: { kind: 'multi', choices, correct },
        diagnose: [...kinds.flatMap((_, i) => (correct.includes(i) ? [] : [{ when: String(i), miss: 'solid-name', hint: 'この 立体の 面は、平らな 面だけだよ。' }])), { when: 'missing', miss: 'solid-name', hint: '曲がった 面が ある 立体は まだ あるよ。' }],
        help: { text: 'ゆかで ころがす ところを 思いうかべよう。ころころ ころがる 立体は、どれかな。' },
        explain: `曲がった 面が あるのは ${correct.map((i) => PICS[i]).join('・')}です。ほかは 平らな 面だけで できて います。`,
      };
    },
  },
  {
    name: 'edges', f: (_lv, r) => {
      const a = r.int(3, 9), [p] = r.sample(NAMES, 1);
      return { cog: 'R', context: true, stem: `${p}さんは 1辺 ${a}cm の 立方体の わくを、はり金で 作ります。はり金は ぜんぶで なんcm いりますか。`, figure: solidFig(['cube']), ...nm(a * 12, { unit: 'cm' }, [[a * 6, 'solid-count', '立方体の 辺は 6本ではなくて 12本。'], [a * 4, 'solid-count', '上の 4本だけでなく、下の 4本と たての 4本も あるよ。'], [a * a * 6, 'solid-count', 'はり金の 長さは 辺の 長さの 合計だよ。']]), help: { text: 'どの 辺も 同じ 長さだよ。上の 面、下の 面、たての 辺に 分けて 何本か 数えよう。' }, explain: `立方体の 辺は 12本。${a} × 12 ＝ ${a * 12}cm。` };
    },
  },
  {
    name: 'sort', f: (_lv, r) => {
      const kinds: SolidKind[] = ['cube', 'cuboid', 'cyl', 'cone', 'sphere'];
      return { cog: 'K', context: false, stem: '絵を 見て、立体を「平らな 面だけ」と「曲がった 面が ある」に 分けよう。', figure: solidFig(kinds, kinds.map((k) => SOLID_JA[k])), ...st(r, ['平らな 面だけ', '曲がった 面が ある'], [['立方体', 0], ['直方体', 0], ['円柱', 1], ['円すい', 1], ['球', 1]]), help: { text: '指で 表面を なぞる ところを 思いうかべよう。どこかで まるく なって いるかな。' }, explain: '立方体・直方体は 平らな 面だけ。円柱・円すい・球には 曲がった 面が あります。' };
    },
  },
  {
    name: 'view', f: (_lv, r) => {
      // 別の 答えが ないように：円柱を 横から 見ると 正方形に なる ことも ある／正方形は 長方形の 仲間
      const all = ['円', '長方形', '三角形', '正方形'];
      const q: [SolidKind, 'top' | 'side', string, string[], string][] = [
        ['cyl', 'top', '円', all, 'まわりが 曲がって いても、上の 面は まるい 円です。'],
        ['cyl', 'side', '長方形', ['円', '長方形', '三角形'], '横から 見ると、上と 下が まっすぐな 線に 見えて、長方形に なります。'],
        ['cone', 'side', '三角形', all, '先が とがって 見えるので、三角形に なります。'],
        ['cone', 'top', '円', all, '上から 見ると、底の 円の 形に 見えます。'],
        ['cube', 'top', '正方形', ['円', '三角形', '正方形'], '上の 面の 正方形が 見えます。'],
      ];
      const [kind, from, ok, choices, why2] = r.pick(q);
      return { cog: 'A', context: false, stem: `絵の ${SOLID_JA[kind]}を、矢印の ほうから（${from === 'top' ? '真上' : '真横'}）まっすぐ 見ると、どんな 形に 見えますか。`, figure: svgFig('solid', { kind, view: from }), ...mc(r, ok, choices.filter((x) => x !== ok).map((x) => [x, 'solid-name', '立体を 手に もっている つもりで、見る 向きを 考えよう。'] as [string, 'solid-name', string])), help: { text: '矢印の ほうから まっすぐ 見ると、おくゆきは 分からなく なるよ。外がわの ふちを 考えよう。' }, explain: why2 };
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
        help: { text: `図は アと イの 道だよ。ウの 道を、イに ${c.r2}に なる ように 指で かき足して みよう。`, figure: svgFig('lines', { segs: c.r1 === '垂直' ? '80,25,80,165;30,120,230,120' : '30,60,230,60;30,120,230,120', labels: 'ア,イ' }) }, explain: `${x}と ${y}は ${c.r1}、${y}と ${z}は ${c.r2}。だから ${x}と ${z}は ${c.ans}。`,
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
      const list: { n: string; sym: boolean }[] = [
        { n: '長方形', sym: true }, { n: '正方形', sym: true }, { n: '二等辺三角形', sym: true }, { n: '円', sym: true },
        { n: '平行四辺形', sym: false }, { n: '台形（左右の 形が ちがう）', sym: false },
      ];
      const c = r.pick(list), name = baseName(c.n);
      return {
        cog: 'R', context: true,
        stem: `おり紙で 絵の 形を 作りました。この ${c.n}は、線対称な 図形${FOLD}でしょうか。`,
        figure: shapeFig([name]),
        ...mc(r, c.sym ? '線対称である' : '線対称では ない', [[c.sym ? '線対称では ない' : '線対称である', 'sym-axis', '折って ぴったり 重なる 線（対称の 軸）が あるかを 考えよう。'], ['どちらとも いえない', 'sym-axis', '折って 重なるか どうかで 決められるよ。']], { fixed: ['線対称である', '線対称では ない', 'どちらとも いえない'], max: 3 }),
        reason: c.sym
          ? why('折ると 左右（上下）が ぴったり 重なる 直線（対称の 軸）が あるから', ['辺の 数が 多いから', '面積が 大きいから'])
          : why('どんな 直線で 折っても、ぴったりは 重ならないから', ['辺の 数が 少ないから', '向かいあう 辺が 平行だから']),
        help: { text: 'たて・よこ・ななめの 線で 折る ところを、絵の 上で いろいろ ためして みよう。' },
        explain: c.sym ? `${name}は 折って ぴったり 重なる 対称の 軸が あるので 線対称です。` : `この ${name}は どこで 折っても ぴったり 重ならないので 線対称では ありません。`,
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
        help: { text: '色の 面が ある 列を つつの ように まくと、どの 面が 反対がわに 来るかな。' }, explain: '1れつに ならんだ 4つの 面を まく ように 折ると、1つ とばした 面が 向かいあいます。',
      };
    },
  },
];

export const genGmLines = makeGen('gm-lines', [...lines, ...linesR]);
export const genGmShapes = makeGen('gm-shapes', [...shapes, ...shapesR]);
export const genGmSolids = makeGen('gm-solids', [...solids, ...solidsR]);
