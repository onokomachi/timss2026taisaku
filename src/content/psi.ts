/**
 * たんけん課題（PSI：いくつかの問いを順に 解く、長めの課題）。記録の名前は psi-ensoku・psi-mebae。
 * ・算数「えんそくの けいかく」：時こく表・ねだん表・人数から 5問。前の答えを 次で使う。
 * ・理科「たねの めばえ 実験」：条件を1つだけ 変える 実験を 組み立てる → しらべる（シミュレーション）→ 表を 読む → 言えることを えらぶ。
 * どちらも 乱数の種ごとに 数字が かわる。前の問題の答えは、まちがえても 正しい 値を 見せてから 次へ すすむ。
 */
import type { Item, Answer, Figure } from './types';
import { makeRng, type Rng } from '../lib/rng';
import { NAMES } from './math/gen';

export type PsiStep =
  | { kind: 'item'; item: Item }
  | { kind: 'sim'; id: string; title: string; stem: string; explain: string };

export interface PsiTask {
  id: 'psi-ensoku' | 'psi-mebae';
  subject: 'math' | 'sci';
  title: string;
  intro: string;
  steps: PsiStep[];
}

const clock = (m: number) => `${Math.floor(m / 60)}時${m % 60 === 0 ? '' : `${m % 60}分`}`;
const yen = (n: number) => `${n.toLocaleString('en-US')}円`;

function item(id: string, skillId: string, cog: 'K' | 'A' | 'R', stem: string, answer: Answer, explain: string, o: Partial<Item> = {}): PsiStep {
  return { kind: 'item', item: { id, skillId, cog, stem, answer, explain, level: 2, context: true, ...o } };
}
function ch(correct: string, wrongs: (string | [string, string, string])[], r: Rng): { answer: Answer; diagnose: Item['diagnose'] } {
  const all = [{ t: correct, ok: true, d: undefined as [string, string] | undefined }, ...wrongs.map((w) => (typeof w === 'string' ? { t: w, ok: false, d: undefined } : { t: w[0], ok: false, d: [w[1], w[2]] as [string, string] }))];
  const sh = r.shuffle(all);
  return {
    answer: { kind: 'choice', choices: sh.map((x) => x.t), correct: sh.findIndex((x) => x.ok) },
    diagnose: sh.flatMap((x, i) => (x.d ? [{ when: String(i), miss: x.d[0], hint: x.d[1] }] : [])),
  };
}

// ---------------- 算数「えんそくの けいかく」 ----------------
export function makeEnsoku(seed = 1): PsiTask {
  const r = makeRng(seed);
  const [name] = r.sample(NAMES, 1);
  const dep = 8 * 60 + r.pick([0, 10, 20, 30]);            // 学校 出発
  const walk = r.pick([15, 20, 25, 35, 40]);                // えきまで 歩く
  const ride = r.pick([25, 35, 45, 50]);                    // 電車
  const kids = r.int(24, 34), adult = r.int(2, 3);
  const pk = r.pick([200, 300, 400]), pa = r.pick([500, 600, 700, 800]);
  const bus1 = r.pick([120, 150, 180]), bus2 = bus1 + r.pick([60, 90, 120]);
  const arrive = dep + walk;
  const step1 = item('ensoku-1', 'ms-units', 'K', `${name}さんの クラスは えんそくに 行きます。学校を ${clock(dep)}に 出て、えきまで ${walk}分 あるきます。えきに つくのは 何時何分ですか。`,
    (() => { const c = ch(clock(arrive), [[clock(dep + walk + 40), 'time-60', '60分で 1時間。時と 分を 分けて たそう。'], clock(arrive + 10), clock(arrive - 10)], r); return c.answer; })(),
    `${clock(dep)}から ${walk}分 あとだから ${clock(arrive)}。`, { figure: { type: 'table', head: ['', '時こく'], rows: [['学校を 出る', clock(dep)], ['えきまで あるく', `${walk}分`]] } });
  // 2：電車の時こく表 → 乗る電車
  const trains = [arrive - 5, arrive + 6, arrive + 17, arrive + 28].map((t) => t - (t % 1));
  const board = trains.find((t) => t >= arrive)!;
  const goal = board + ride;
  const fig2: Figure = { type: 'table', head: ['電車', '発車', '終点（公園前）に つく'], rows: trains.map((t, i) => [`${i + 1}ばん`, clock(t), clock(t + ride)]) };
  const step2 = item('ensoku-2', 'dt-read', 'A', `${clock(arrive)}に えきに つきました。この 時こく表で、のれる いちばん はやい 電車に のると、公園前には 何時何分に つきますか。`,
    ch(clock(goal), [[clock(trains[0]! + ride), 'table-total', '${arrive}には もう 発車して いるよ。のれる 電車を えらぼう。'.replace('${arrive}', clock(arrive))], clock(goal + 11), clock(board)], r).answer,
    `${clock(arrive)}より あとに 発車する いちばん はやい 電車は ${clock(board)}発。${clock(board)} ＋ ${ride}分 ＝ ${clock(goal)}。`, { figure: fig2 });
  // 3：入場料
  const fee = kids * pk + adult * pa;
  const fig3: Figure = { type: 'table', head: ['', '1人の 入場料'], rows: [['子ども', yen(pk)], ['大人', yen(pa)]] };
  const step3 = item('ensoku-3', 'wn-muldiv', 'A', `公園の 入場料です。子どもが ${kids}人、先生などの 大人が ${adult}人 入ります。入場料は ぜんぶで いくらですか。`,
    { kind: 'number', correct: fee, unit: '円' }, `子ども ${pk} × ${kids} ＝ ${kids * pk}、大人 ${pa} × ${adult} ＝ ${adult * pa}。あわせて ${fee}円。`,
    { figure: fig3, diagnose: [{ when: String(kids * pk), miss: 'combine-miss', hint: '大人の 入場料も たそう。' }, { when: String(pk + pa), miss: 'op-confuse', hint: '人数を かけよう。' }] });
  // 4：前の答えを使う → 1人あたり
  const per = Math.ceil(fee / kids / 10) * 10;
  const bus = r.chance(0.5) ? bus1 : bus2;
  const step4 = item('ensoku-4', 'wn-muldiv', 'A', `さっきの 入場料 ${yen(fee)} を、子ども ${kids}人で 同じ 金がくずつ 出して はらいます（10円 たんいで 切り上げ）。1人 いくら 出しますか。`,
    { kind: 'number', correct: per, unit: '円' }, `${fee} ÷ ${kids} ＝ ${(fee / kids).toFixed(1)}…。10円 たんいで 切り上げて ${per}円。`,
    { diagnose: Math.floor(fee / kids / 10) * 10 === per ? undefined : [{ when: String(Math.floor(fee / kids / 10) * 10), miss: 'round-floor', hint: 'たりなく なるよ。切り上げよう。' }] });
  // 5：2つのプランを くらべる
  const tripBus = bus * (kids + adult), tripTrain = 220 * (kids + adult);
  const ok = tripBus < tripTrain ? 'バスの ほうが 安い' : '電車の ほうが 安い';
  const c5 = ch(ok, [[tripBus < tripTrain ? '電車の ほうが 安い' : 'バスの ほうが 安い', 'compare-order', '1人分の ねだんの 大きさを くらべて、人数を かけた 合計でも たしかめよう。'], 'どちらも 同じ'], r);
  const step5 = item('ensoku-5', 'dt-multi', 'R', `帰りは、バス（1人 ${yen(bus)}）か 電車（1人 220円）で かえります。子どもと 大人 あわせて ${kids + adult}人の とき、どちらが 安いですか。`,
    c5.answer, `バスは ${bus} × ${kids + adult} ＝ ${tripBus}円、電車は 220 × ${kids + adult} ＝ ${tripTrain}円。`, { diagnose: c5.diagnose, figure: { type: 'table', head: ['', '1人'], rows: [['バス', yen(bus)], ['電車', '220円']] } });
  return { id: 'psi-ensoku', subject: 'math', title: 'えんそくの けいかく', intro: `${name}さんの クラスの えんそくの けいかくを 立てます。時こく表と ねだん表を 見ながら、5つの もんだいを 順に といて いこう。前の 答えは、次の もんだいで つかうよ。`, steps: [step1, step2, step3, step4, step5] };
}

// ---------------- 理科「たねの めばえ 実験」 ----------------
export interface SeedCond { water: boolean; warm: boolean; light: boolean }
/** 日ごとの 芽の 長さ（mm）：2日め・4日め・6日め・8日め。水と あたたかさが そろうと 芽が 出る。光は めばえには 関係しない */
export function seedGrowth(c: SeedCond): number[] {
  if (c.water && c.warm) return [0, 3, 9, 16];
  if (c.water && !c.warm) return [0, 0, 1, 2];
  return [0, 0, 0, 0];
}
export const SEED_DAYS = ['2日め', '4日め', '6日め', '8日め'];
export const condText = (c: SeedCond) => `${c.water ? '水あり' : '水なし'}・${c.warm ? '25度' : '10度'}・${c.light ? '明るい' : '暗い'}`;
/** 2つの 条件で ちがう ところの 数 */
export const condDiffs = (a: SeedCond, b: SeedCond) => (['water', 'warm', 'light'] as const).filter((k) => a[k] !== b[k]);

export function makeMebae(seed = 1): PsiTask {
  const r = makeRng(seed);
  const [name] = r.sample(NAMES, 1);
  const vary = r.pick(['water', 'warm', 'light'] as const);
  const base: SeedCond = { water: true, warm: true, light: true };
  const A: SeedCond = { ...base }, B: SeedCond = { ...base };
  B[vary] = false;
  // 「ゆいさんの 実験」の 結果表
  const gA = seedGrowth(A), gB = seedGrowth(B);
  const table: Figure = { type: 'table', head: ['', ...SEED_DAYS], rows: [[`あ（${condText(A)}）`, ...gA], [`い（${condText(B)}）`, ...gB]] };
  const varyText = vary === 'water' ? '水' : vary === 'warm' ? 'あたたかさ' : '光';
  const others = (['水', 'あたたかさ', '光'] as const).filter((x) => x !== varyText);
  // 1：そろえる 条件
  const step1 = item('mebae-1', 'bc-lifecycle', 'A', `${name}さんは「${varyText}が めばえに かんけいするか」を しらべます。2つの たねを くらべるとき、ちがえる 条件と、同じに そろえる 条件は どれですか。`,
    (() => { const c = ch(`ちがえる：${varyText} ／ そろえる：${others.join('と')}`, [[`ちがえる：${others[0]} ／ そろえる：${varyText}と${others[1]}`, 'cond-miss', '調べたい 条件だけを ちがえて、ほかは そろえよう。'], [`ちがえる：${varyText}と${others[0]} ／ そろえる：${others[1]}`, 'cond-miss', 'ちがえる 条件が 2つ あると、どちらが 原因か わからないよ。'], 'ぜんぶ ちがえる'], r); return c.answer; })(),
    '調べたい 条件だけを ちがえて、ほかの 条件は すべて そろえます。そうすると、結果の ちがいは ちがえた 条件の せいだと 言えます。');
  // 2：シミュレーション
  const step2: PsiStep = { kind: 'sim', id: 'mebae-2', title: '自分で 実験を くんでみよう', stem: `水・あたたかさ・光の ボタンで 2つの たねの 条件を えらび、「やってみる」で 芽の ようすを 見よう。調べたい 条件を 1つだけ ちがえて やってみよう。`, explain: 'ちがう 条件が 1つだけの 実験が できたね。結果の 表を 読んで、何が わかるか 考えよう。' };
  // 3：表を 読む
  const day = r.int(2, 3), val = gA[day]!;
  const step3 = item('mebae-3', 'bc-lifecycle', 'K', `${name}さんの 実験の 結果です。「あ」の たねは ${SEED_DAYS[day]}に 芽の 長さが 何mmに なりましたか。`, { kind: 'number', correct: val, unit: 'mm' }, `表の「あ」の ${SEED_DAYS[day]}の らんを 読むと ${val}mmです。`, { figure: table, diagnose: gB[day] === val ? undefined : [{ when: String(gB[day]), miss: 'scale-read', hint: '「あ」と「い」の 行を まちがえて いないかな。' }] });
  // 4：言えること
  const stmt = (t: string, ok: boolean) => ({ t, ok });
  const rights = [stmt(`${varyText}が ${vary === 'light' ? 'あっても なくても 芽の 長さは 同じに なった' : 'ないと 芽は ほとんど のびなかった'}`, true)];
  const wrongsAll = vary === 'light'
    ? ['光が ないと 芽は のびない', '光が 多いほど 芽は 長くなる']
    : [`${varyText}は 芽の のびに 関係しない`, '光を あてると 芽は 長くなる'];
  const c4 = ch(rights[0]!.t, wrongsAll.map((w) => [w, 'cond-miss', '表の 数を もう一度 くらべて、「あ」と「い」で ちがう ところを 見よう。'] as [string, string, string]), r);
  const step4 = item('mebae-4', 'bc-lifecycle', 'R', 'この 実験の 結果から 言える ことは どれですか。', c4.answer, `「あ」と「い」は ${varyText}だけが ちがうので、結果の ちがいは ${varyText}の せいだと 言えます。`, { figure: table, diagnose: c4.diagnose });
  // 5：理由
  const step5 = item('mebae-5', 'bc-lifecycle', 'R', `${name}さんは「あ」と「い」を くらべて、結論を 出しました。この 実験で 結論を 出して よい のは なぜですか。`, (() => { const c = ch(`ちがえた 条件が ${varyText}だけだから`, ['結果の 数が 大きいから', '実験を 1回 しか していないから'], r); return c.answer; })(), '条件を 1つだけ ちがえたので、原因を 1つに しぼれます。');
  return { id: 'psi-mebae', subject: 'sci', title: 'たねの めばえ 実験', intro: `${name}さんは、たねが めを 出す ための 条件を しらべます。実験を くんで、結果の 表を 読んで、わかる ことを 言おう。`, steps: [step1, step2, step3, step4, step5] };
}

export const PSI_ENSOKU: PsiTask = makeEnsoku(1);
export const PSI_MEBAE: PsiTask = makeMebae(1);
