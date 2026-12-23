/**
 * 見た目の確認用（npm run dev で /scripts/harness.html?skill=wn-place&kind=slots&lv=3&seed=1 を開く）。
 * 指定した答え方の問題を 1問だけ 出す。本番のビルドには 入らない。
 * ?figs=1 は ヒントの 図の 一覧（?figs=1&name=tape で 1種だけ）。?free=1 は 半分見本の 出し方。
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../src/index.css';
import { pickItem } from '../src/lib/picker';
import { loadContent } from '../src/lib/contentLoader';
import { makeRng } from '../src/lib/rng';
import { QuestionRound } from '../src/components/round/QuestionRound';
import { HintContent } from '../src/components/round/HintPanel';
import type { Item } from '../src/content/types';
import { placements, judgeSlots, slotCount, type SlotsAnswer } from '../src/lib/slots';

type Ex = [title: string, params: Record<string, number | string>];
/** 図の 代表例（小4の 問題の 数で） */
const FIGS: Record<string, Ex[]> = {
  dotsq: [
    ['おはじきの 正方形 → 9だん', { n: 3, labs: '1だん|1×1;2だん|2×2;3だん|3×3', next: '9だん|？×？' }],
    ['2こだけ・next なし', { n: 2, labs: '1ばんめ|4こ;2ばんめ|？こ' }],
  ],
  tape: [
    ['部分と 全体', { rows: '|248:248こ,175:？こ:q', total: 'ぜんぶで 423こ' }],
    ['ちがいを くらべる', { rows: '赤い テープ|85:85cm;青い テープ|52:52cm', diff: 1, difflab: 'ちがい ？cm' }],
    ['分数（つかった 分）', { rows: '|1:1/8:x,1:1/8:x,1:1/8:x,1:1/8,1:1/8,1:1/8,1:1/8,1:1/8', total: '1mを 8つに 分ける' }],
    ['3段・長い 名前', { rows: 'はじめの お金|500:500円;つかった お金|320:320円:g,180:のこり ？円:q;おつり|180:？円:q' }],
    ['細い 区切り（コンマ入り）', { rows: 'ゆい|1000:1,000m,5:5m,3:3m', total: '？m' }],
    ['分数の 字', { rows: '|1:1/5,2:2/5,2:?/5:q', total: '5/5m', difflab: '' }],
  ],
  groups: [
    ['4こ ずつ 3まとまり', { k: 3, n: 4, lab: '4こ', all: 'ぜんぶで ？こ' }],
    ['6まとまり', { k: 6, n: 8, lab: '8本', all: '48本' }],
    ['まとまりの 数が わからない（あまり）', { unk: 1, n: 6, lab: '6こ', all: 'ぜんぶで 45こ', rest: 3 }],
    ['大きい 数', { k: 24, n: 36, lab: '36まい', all: 'ぜんぶで ？まい' }],
  ],
  jump: [
    ['2回 とぶ', { min: 0, max: 30, ticks: '0:0;10:10;25:?', arcs: '0>10:＋10;10>25:＋15' }],
    ['ひき算（もどる）', { min: 0, max: 1000, ticks: '0:0;602:602;702:702;1000:1,000', arcs: '702>602:－100;602>604:＋2' }],
    ['時こく', { min: 0, max: 80, ticks: '0:9時40分;20:10時;65:？', arcs: '0>20:20分;20>65:45分' }],
  ],
  rect: [
    ['面積', { w: 8, h: 5, lw: '8cm', lh: '5cm', cells: 1, lin: '？cm²' }],
    ['まわり', { w: 12, h: 7, lw: '12cm', lh: '7cm', path: 1 }],
    ['くらべる', { w: 6, h: 6, lw: '6cm', lh: '6cm', w2: 9, h2: 4, lw2: '9cm', lh2: '？cm', lin2: '36cm²' }],
    ['細長い', { w: 25, h: 3, lw: '25m', lh: '3m', lin: '面積 ？m²' }],
  ],
  overlap: [
    ['2本', { a: 20, b: 15, lap: 3, la: '20cm', lb: '15cm', llap: '3cm', lall: '？cm' }],
    ['10本 つなぐ', { a: 12, lap: 2, k: 10, la: '12cm', llap: 'のりしろ 2cm', lall: '全体 ？cm' }],
    ['重なりを もとめる', { a: 30, b: 30, lap: 8, la: '30cm', lb: '30cm', llap: '？cm', lall: '52cm' }],
  ],
  flow: [
    ['もどして 考える', { steps: '□;×3;＋5;26', back: '÷3;－5' }],
    ['1だけ', { steps: '□;×4;48', back: '÷4' }],
    ['3つ', { steps: '？;＋120;×2;－50;650', back: '－120;÷2;＋50' }],
  ],
  balance: [
    ['□を もとめる', { left: '17;12', right: '?;11' }],
    ['大きい 数', { left: '1,250;380', right: '900;□' }],
    ['3つ・4つ', { left: '25;25;25;25', right: '?;?' }],
  ],
  hund: [
    ['0.35', { n: 35, by: 10, lab: '0.35' }],
    ['くらべる', { n: 40, by: 10, lab: '0.4', n2: 38, lab2: '0.38' }],
    ['1を こえる', { n: 130, by: 10, lab: '1.3' }],
    ['分数', { n: 75, lab: '75/100' }],
  ],
  solid: [
    ['3つ', { kind: 'cube;cuboid;cyl', labs: '立方体;直方体;円柱' }],
    ['4つ', { kind: 'cone;sphere;prism3;pyr', labs: 'ア;イ;ウ;エ' }],
    ['5つ', { kind: 'cube;cyl;cone;sphere;pyr', labs: 'ア;イ;ウ;エ;オ' }],
    ['6つ', { kind: 'cube;cuboid;cyl;cone;sphere;prism3', labs: 'ア;イ;ウ;エ;オ;カ' }],
    ['上から 見る', { kind: 'cyl', view: 'top' }],
    ['横から 見る', { kind: 'cone;cyl', view: 'side', labs: '円すい;円柱' }],
  ],
  solidnet: [
    ['立方体：○と ×', { kinds: 'cube;cube!', labs: 'ア;イ' }],
    ['直方体・円柱', { kinds: 'cuboid;cuboid!;cyl;cyl!', labs: 'ア;イ;ウ;エ' }],
    ['1つ', { kinds: 'cuboid' }],
  ],
  shapes: [
    ['対称の 軸を 折る', { kinds: 'square;rect;para;trap', labs: '正方形;長方形;平行四辺形;台形', fold: 'd;d;d;v' }],
    ['直角と 辺', { kinds: 'square;rtri;rhomb', labs: '正方形;直角三角形;ひし形', right: 1, sides: 1 }],
    ['三角形', { kinds: 'tri3;tri2;tri1', labs: '正三角形;二等辺三角形;三角形', sides: 1, fold: 1 }],
    ['5つ', { kinds: 'circle;semi;pent;hex;star', labs: 'ア;イ;ウ;エ;オ', fold: 1 }],
    ['6つ', { kinds: 'kite;heart;para;rect;hex;tri2', labs: 'ア;イ;ウ;エ;オ;カ', fold: 'v;v;d;h;h;v' }],
  ],
  broken: [['こわれた params', { rows: ';;|a:b,::', kind: 'xx', kinds: 'toString', steps: '', ticks: 'a:b', arcs: '>', left: '', n: 'abc', w: -3, h: 'x', k: -5 }]],
};

const Gallery: React.FC<{ only: string | null }> = ({ only }) => (
  <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
    {Object.entries(FIGS).filter(([name]) => !only || name === only).map(([name, list]) => (
      <section key={name} className="space-y-3">
        <h2 className="text-lg font-black">{name}</h2>
        <div className="grid gap-4 lg:grid-cols-2 items-start">
          {(name === 'broken' ? Object.keys(FIGS).filter((x) => x !== 'broken').map((n2): [string, string, Ex[1]] => [n2, n2, list[0]![1]]) : list.map(([t, p]): [string, string, Ex[1]] => [name, t, p])).map(([fig, title, params], i) => (
            <div key={i} className="q-sheet" data-fig={fig}>
              <p className="text-sm font-bold text-muted mb-2">{title}</p>
              <div className="rounded-2xl border-2 border-amber-600 bg-amber-50 p-2.5 sm:p-4">
                <HintContent help={{ text: title, figure: { type: 'svg', name: fig, params } }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    ))}
  </div>
);

void loadContent().then(() => {
  const q = new URLSearchParams(location.search);
  const root = createRoot(document.getElementById('root')!);
  if (q.get('figs')) {
    root.render(<div className="h-screen overflow-y-auto bg-bg"><Gallery only={q.get('name')} /></div>);
    return;
  }
  const skill = q.get('skill') ?? 'wn-place', kind = q.get('kind'), lv = Number(q.get('lv') ?? 2) as 1 | 2 | 3, seed = Number(q.get('seed') ?? 1), tpl = q.get('tpl');
  let item: Item | null = null;
  for (let k = 0; k < 5000 && !item; k++) {
    const it = pickItem(skill, lv, makeRng(seed * 7919 + k));
    if ((!kind || it.answer.kind === kind) && (!tpl || it.id.includes(tpl))) item = it;
  }
  (window as unknown as { __item: Item | null }).__item = item;
  // slots の 正しい 入れ方（検査用）
  if (item?.answer.kind === 'slots') {
    const a = item.answer as SlotsAnswer;
    (window as unknown as { __sol: number[] | null }).__sol = placements(slotCount(a.template), a.cards.length).find((p) => judgeSlots(a, p)) ?? null;
  }
  const free = q.get('free') === '1';
  root.render(
    <div className="h-screen overflow-y-auto bg-bg">
      {item ? <QuestionRound item={item} accent={q.get('accent') === 'sci' ? 'sci' : 'math'} canHint={!free} helpFree={free} kicker="確認" onResult={(r) => { (window as unknown as { __result: unknown }).__result = r; }} onNext={() => {}} /> : <p>問題が 見つかりません</p>}
    </div>,
  );
});
