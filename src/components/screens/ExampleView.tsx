import React, { useState } from 'react';
import { Footprints } from 'lucide-react';
import type { WorkedExample } from '../../content/types';
import { FigureView } from '../figures/FigureView';
import { RichText } from '../figures/RichText';

/** 見本：手順を 1つずつ 見せる */
export const ExampleView: React.FC<{ ex: WorkedExample; accent: 'math' | 'sci'; onDone: () => void }> = ({ ex, accent, onDone }) => {
  const [shown, setShown] = useState(1);
  const all = shown >= ex.steps.length;
  const btn = accent === 'sci' ? 'bg-sci text-white' : 'bg-brand text-on-brand';
  return (
    <div className="max-w-3xl mx-auto w-full p-4 md:p-6 pb-32 md:pb-32">
      <div className="rounded-3xl border-2 border-line bg-surface p-6 space-y-4">
        <div className={`inline-flex items-center gap-2 font-black text-sm ${accent === 'sci' ? 'text-sci' : 'text-math'}`}><Footprints size={18} /> 見本（てじゅんを 1つずつ）</div>
        <p className="text-xl font-black text-content leading-relaxed"><RichText text={ex.stem} /></p>
        {ex.figure && <div className="rounded-2xl bg-surface-2 p-3 border border-line"><FigureView figure={ex.figure} /></div>}
        <ol className="space-y-3">
          {ex.steps.slice(0, shown).map((s, i) => (
            <li key={i} className={`flex gap-3 items-start rounded-2xl p-3 pop ${i === shown - 1 ? 'bg-amber-50 border-2 border-amber-300' : 'bg-surface-2 border border-line'}`}>
              <span className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-black ${accent === 'sci' ? 'bg-sci text-white' : 'bg-brand text-on-brand'}`}>{i + 1}</span>
              <p className="text-lg font-bold text-content leading-relaxed pt-0.5"><RichText text={s} /></p>
            </li>
          ))}
        </ol>
        {all && <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-4 font-black text-content text-lg">こたえ：<RichText text={ex.answerText} /></div>}
      </div>
      <div className="fixed bottom-0 inset-x-0 bg-surface/95 backdrop-blur border-t border-line p-3 z-30">
        <div className="max-w-3xl mx-auto flex justify-end">
          {!all
            ? <button onClick={() => setShown((n) => n + 1)} className={`tap px-8 py-3 rounded-2xl text-xl font-black shadow ${btn}`}>つぎの てじゅん</button>
            : <button onClick={onDone} className={`tap px-8 py-3 rounded-2xl text-xl font-black shadow ${btn}`}>つぎへ（いっしょに やってみる）</button>}
        </div>
      </div>
    </div>
  );
};
