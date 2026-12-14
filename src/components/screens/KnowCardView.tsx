import React from 'react';
import { BookOpen, Home } from 'lucide-react';
import type { KnowCard } from '../../content/types';
import { FigureView } from '../figures/FigureView';
import { RichText } from '../figures/RichText';

/** 知るカード：読んだら 必ず 1問 こたえる（未習スキルの入口・分野たんけんの はじめ） */
export const KnowCardView: React.FC<{ card: KnowCard; accent: 'math' | 'sci'; onDone: () => void; doneLabel?: string }> = ({ card, accent, onDone, doneLabel = 'よんだ！ もんだいへ' }) => (
  <div className="max-w-3xl mx-auto w-full p-4 md:p-6 pb-32 md:pb-32">
    <div className={`rounded-3xl border-2 p-6 space-y-4 ${accent === 'sci' ? 'border-sci/30 bg-sci-soft' : 'border-brand/20 bg-math-soft'}`}>
      <div className={`inline-flex items-center gap-2 font-black text-sm ${accent === 'sci' ? 'text-sci' : 'text-math'}`}><BookOpen size={18} /> 知るカード</div>
      <h2 className="text-2xl md:text-3xl font-black text-content">{card.title}</h2>
      {card.body.map((p, i) => <p key={i} className="text-lg font-bold text-content leading-relaxed"><RichText text={p} /></p>)}
      {card.figure && <div className="rounded-2xl bg-surface p-3 border border-line"><FigureView figure={card.figure} /></div>}
      <div className="rounded-2xl bg-surface border border-line p-4 flex gap-3 items-start">
        <Home size={22} className="text-amber-600 shrink-0 mt-0.5" />
        <div><div className="text-sm font-black text-amber-700">くらしと つながる</div><p className="font-bold text-content"><RichText text={card.life} /></p></div>
      </div>
    </div>
    <div className="fixed bottom-0 inset-x-0 bg-surface/95 backdrop-blur border-t border-line p-3 z-30">
      <div className="max-w-3xl mx-auto flex justify-end">
        <button onClick={onDone} className={`tap px-8 py-3 rounded-2xl text-xl font-black shadow ${accent === 'sci' ? 'bg-sci text-white' : 'bg-brand text-on-brand'}`}>{doneLabel}</button>
      </div>
    </div>
  </div>
);
