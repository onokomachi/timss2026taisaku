/**
 * 見た目の確認用（npm run dev で /scripts/harness.html?skill=wn-place&kind=slots&lv=3&seed=1 を開く）。
 * 指定した答え方の問題を 1問だけ 出す。本番のビルドには 入らない。
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../src/index.css';
import { pickItem } from '../src/lib/picker';
import { loadContent } from '../src/lib/contentLoader';
import { makeRng } from '../src/lib/rng';
import { QuestionRound } from '../src/components/round/QuestionRound';
import type { Item } from '../src/content/types';
import { placements, judgeSlots, slotCount, type SlotsAnswer } from '../src/lib/slots';

void loadContent().then(() => {
  const q = new URLSearchParams(location.search);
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
  createRoot(document.getElementById('root')!).render(
    <div className="h-screen overflow-y-auto bg-bg">
      {item ? <QuestionRound item={item} accent={q.get('accent') === 'sci' ? 'sci' : 'math'} kicker="確認" onResult={(r) => { (window as unknown as { __result: unknown }).__result = r; }} onNext={() => {}} /> : <p>問題が 見つかりません</p>}
    </div>,
  );
});
