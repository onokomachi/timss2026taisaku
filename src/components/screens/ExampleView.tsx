import React, { useState } from 'react';
import { Footprints } from 'lucide-react';
import type { WorkedExample } from '../../content/types';
import { FigureView } from '../figures/FigureView';
import { RichText } from '../figures/RichText';

/** 見本：手順を 1つずつ 見せる */
export const ExampleView: React.FC<{ ex: WorkedExample; accent: 'math' | 'sci'; onDone: () => void }> = ({ ex, accent, onDone }) => {
  const [shown, setShown] = useState(1);
  const all = shown >= ex.steps.length;
  return (
    <div className="max-w-3xl mx-auto w-full p-4 md:p-6 pb-32 md:pb-32">
      <div className="nm-panel p-5 sm:p-7 space-y-4">
        <div className={`nm-tag font-black text-sm ${accent === 'sci' ? 'text-sci' : 'text-math'}`}><Footprints size={18} /> 見本（てじゅんを 1つずつ）</div>
        <p className="text-xl font-black text-content leading-relaxed"><RichText text={ex.stem} /></p>
        {ex.figure && <div className="fig-sheet"><FigureView figure={ex.figure} /></div>}
        <ol className="space-y-3">
          {ex.steps.slice(0, shown).map((s, i) => (
            <li key={i} className={`flex gap-3 items-start p-3 sm:p-4 pop ${i === shown - 1 ? 'nm-feedback !rounded-3xl bg-amber-50 border-2 border-amber-300' : 'nm-inset'}`}>
              <span className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-black ${accent === 'sci' ? 'bg-sci text-white' : 'bg-brand text-on-brand'}`}>{i + 1}</span>
              <p className="text-lg font-bold text-content leading-relaxed pt-0.5"><RichText text={s} /></p>
            </li>
          ))}
        </ol>
        {all && <div className="nm-feedback bg-emerald-50 border-2 border-emerald-300 p-4 font-black text-content text-lg">こたえ：<RichText text={ex.answerText} /></div>}
      </div>
      <div className="fixed bottom-0 inset-x-0 glass-bar glass-bottom p-3 z-30">
        <div className="max-w-3xl mx-auto flex justify-end">
          {!all
            ? <button onClick={() => setShown((n) => n + 1)} className="nm-primary min-h-[60px] px-8 text-xl font-black" data-accent={accent}>つぎの てじゅん</button>
            : <button onClick={onDone} className="nm-primary min-h-[60px] px-6 sm:px-8 text-lg sm:text-xl font-black" data-accent={accent}>つぎへ（いっしょに やってみる）</button>}
        </div>
      </div>
    </div>
  );
};
