import React from 'react';
import { BookOpen, Home } from 'lucide-react';
import type { KnowCard } from '../../content/types';
import { FigureView } from '../figures/FigureView';
import { RichText } from '../figures/RichText';

/** 知るカード：読んだら 必ず 1問 こたえる（未習スキルの入口・エリアを めぐる はじめ） */
export const KnowCardView: React.FC<{ card: KnowCard; accent: 'math' | 'sci'; onDone: () => void; doneLabel?: string }> = ({ card, accent, onDone, doneLabel = 'よんだ！ もんだいへ' }) => (
  <div className="max-w-3xl mx-auto w-full p-4 md:p-6 pb-32 md:pb-32">
    <div className="nm-panel p-5 sm:p-7 space-y-4">
      <div className={`nm-tag font-black text-sm ${accent === 'sci' ? 'text-sci' : 'text-math'}`}><BookOpen size={18} /> 知るカード</div>
      <h2 className="text-2xl md:text-3xl font-black text-content">{card.title}</h2>
      {card.body.map((p, i) => <p key={i} className="text-lg font-bold text-content leading-relaxed"><RichText text={p} /></p>)}
      {card.figure && <div className="fig-sheet"><FigureView figure={card.figure} /></div>}
      <div className="nm-inset p-4 flex gap-3 items-start">
        <Home size={22} className="text-amber-700 shrink-0 mt-0.5" />
        <div><div className="text-sm font-black text-amber-800">くらしと つながる</div><p className="font-bold text-content"><RichText text={card.life} /></p></div>
      </div>
    </div>
    <div className="fixed bottom-0 inset-x-0 glass-bar glass-bottom p-3 z-30">
      <div className="max-w-3xl mx-auto flex justify-end">
        <button onClick={onDone} className="nm-primary min-h-[60px] px-8 text-xl font-black" data-accent={accent}>{doneLabel}</button>
      </div>
    </div>
  </div>
);
