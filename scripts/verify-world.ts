/** 世界の めやす・きろくの 分析の 性質テスト（npm run verify で いっしょに 動く） */
import { WORLD_COUNTRIES, STAGES } from '../src/content/world';
import { countryAt, positionOf, reached, ROAD_STEPS, type MockAnswer } from '../src/lib/world';
import { growing, moduleStat, outOf10, strengths, targets, weeks } from '../src/lib/insight';
import type { Answer1 } from '../src/store/answerStore';

const errors: string[] = [];
const ok = (c: boolean, m: string) => { if (!c) errors.push(m); };

for (const c of WORLD_COUNTRIES) for (const b of ['math', 'sci'] as const) {
  ok(c[b].length === STAGES.length && c[b].every((v, i) => v >= 0 && v <= 100 && (i === 0 || v < c[b][i - 1]!)), `${c.id} ${b}: 人数は 上の段ほど 少ない`);
  ok(countryAt(c.id, b) > 0 && countryAt(c.id, b) < ROAD_STEPS, `${c.id} ${b}: 道の 中に ある`);
}
ok(reached('jp', 'math', 3) === 73 && reached('sg', 'sci', 4) === 44, '公式の 値');

const LV = [1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3] as const;
const run = (k: number): MockAnswer[] => LV.map((l, i) => ({ l, c: i < k ? 1 : 0 }));
ok(positionOf(run(12).slice(0, 9)) === null, '10問より 少ないと 出さない');
let prev = -1;
for (let k = 0; k <= 12; k++) {
  const p = positionOf(run(k))!;
  ok(p.step >= prev, `正解が ふえたら 下がらない ${k}`); prev = p.step;
  ok(p.low <= p.step && p.step <= p.high && p.step >= 0 && p.step < ROAD_STEPS, `はば ${k}`);
  ok(p.stage === Math.min(4, Math.floor(p.step / 3)) && (p.toNext === null) === (p.stage === 4) && (p.toNext === null || (p.toNext >= 1 && p.toNext <= 3)), `ステージ ${k}`);
}

const t = Date.now();
const mk = (s: string, cs: number[], l: 1 | 2 | 3 = 2): Answer1[] => cs.map((c, i) => ({ t: t + i, s, l, g: 'K', c: c as 0 | 1 }));
const a = [...mk('wn-place', [1, 1, 1, 1, 1]), ...mk('fd-fraction', [0, 0, 1, 0]), ...mk('pe-light', [0, 0, 0, 0, 0, 1, 1, 1, 1, 1])];
ok(strengths(a, {}).map((p) => p.skillId)[0] === 'wn-place', 'とくい');
ok(targets(a, {}).map((p) => p.skillId)[0] === 'fd-fraction', 'ねらい');
ok(!strengths(a, {}).some((p) => targets(a, {}).some((q) => q.skillId === p.skillId)), 'とくいと ねらいは かさならない');
ok(growing(a)[0]?.module === 'pe' && growing(a).length === 1, 'のび');
ok(outOf10(moduleStat(a, 'fd')) === null && outOf10(moduleStat(a, 'wn')) === 10, '5問より 少ないと 出さない');
// ヒントを 見て できた（△）は はんぶん
const half = (s: string, k: number): Answer1[] => mk(s, Array(k).fill(1)).map((x) => ({ ...x, h: 1 }));
ok(moduleStat(half('wn-place', 6), 'wn').ok === 3 && outOf10(moduleStat(half('wn-place', 6), 'wn')) === 5, '△は 0.5');
const mix = [...mk('wn-place', [1, 1, 0]), ...half('wn-place', 2)];
ok(moduleStat(mix, 'wn').n === 5 && moduleStat(mix, 'wn').ok === 3, '○1・△0.5・まちがい0');
ok(strengths(half('wn-place', 5), {}).length === 0, 'ヒントばかりの わざは とくいに しない');
ok(targets(half('wn-place', 5), {})[0]?.skillId === 'wn-place', 'ヒントばかりの わざは ねらう');
const w = weeks(a);
ok(w.length === 6 && w.reduce((x, y) => x + y.stat.n, 0) === a.length, '週');

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('世界の めやす・きろくの 分析：OK');
