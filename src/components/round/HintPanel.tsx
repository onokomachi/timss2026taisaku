/**
 * 図のヒント（docs/HINT-DESIGN.md 1章）。ボタン →（△に なると 知らせる 確かめ）→ 図と 文。
 * 開いたら 閉じられない（見た 事実は 変わらないため）。「半分 見本」は free：はじめから 開いていて △に しない。
 */
import React, { useEffect, useRef } from 'react';
import { Lightbulb, Triangle } from 'lucide-react';
import type { Help } from '../../content/hint';
import { FigureView } from '../figures/FigureView';
import { RichText } from '../figures/RichText';

export type HintState = 'closed' | 'asking' | 'open';

/** ヒントの 中身：図と 1〜2文 */
export const HintContent: React.FC<{ help: Help }> = ({ help }) => (
  <div className="space-y-2">
    {/* せまい 画面では 表の 列が 右に かくれないように、ヒントの 中の 表だけ つめる */}
    {help.figure && <div className="rounded-xl border border-line bg-white p-1.5 sm:p-3 max-sm:[&_th]:whitespace-normal"><FigureView figure={help.figure} /></div>}
    <p className="text-base sm:text-lg font-bold text-content leading-relaxed"><RichText text={help.text} /></p>
  </div>
);

export const HintPanel: React.FC<{ help: Help; state: HintState; setState: (s: HintState) => void; free?: boolean }> = ({ help, state, setState, free }) => {
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const prev = useRef(state);
  // 子どもが 押して 変わった ときだけ、開いた 板（もどった ときは ボタン）へ フォーカスを うつす
  useEffect(() => {
    if (prev.current === state) return;
    prev.current = state;
    if (state === 'closed') button.current?.focus();
    else panel.current?.focus();
  }, [state]);

  return (
    <div aria-live="polite">
      {state === 'closed' && (
        <button ref={button} onClick={() => setState('asking')} className="min-h-[52px] px-5 rounded-2xl border-2 border-amber-600 bg-amber-50 text-amber-900 inline-flex items-center gap-2 font-black">
          <Lightbulb size={22} aria-hidden />
          <span className="text-lg">ヒント</span>
          <span className="text-xs font-bold inline-flex items-center gap-0.5">見ると <Triangle size={12} strokeWidth={3} role="img" aria-label="さんかく" /></span>
        </button>
      )}
      {state === 'asking' && (
        <div ref={panel} tabIndex={-1} role="group" aria-label="ヒントを 見るか えらぶ" className="rounded-2xl border-2 border-amber-600 bg-amber-50 p-4 space-y-3">
          <p className="text-base sm:text-lg font-black text-amber-900 leading-relaxed">ヒントを 見ると、<span className="inline-block">正解しても △（はんぶん）に なるよ。</span></p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setState('open')} className="min-h-[48px] px-5 rounded-2xl border-2 border-amber-800 bg-amber-800 text-white text-base font-black">ヒントを 見る</button>
            <button onClick={() => setState('closed')} className="min-h-[48px] px-5 rounded-2xl border-2 border-slate-500 bg-white text-content text-base font-black">もう少し 考える</button>
          </div>
        </div>
      )}
      {state === 'open' && (
        <div ref={panel} tabIndex={-1} role="group" aria-label="ヒント" className="rounded-2xl border-2 border-amber-600 bg-amber-50 p-2.5 sm:p-4 space-y-2">
          <div className="flex items-center gap-2 font-black text-amber-900">
            <Lightbulb size={20} aria-hidden />
            <span className="text-base">{free ? '図の ヒント' : 'ヒント'}</span>
          </div>
          <HintContent help={help} />
        </div>
      )}
    </div>
  );
};
