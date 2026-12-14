import React from 'react';
import type { ReasonStep } from '../../content/types';
import { RichText } from '../figures/RichText';

/** 推論の2段目：「そう 考えた 理由を えらぼう」 */
export const ReasonAns: React.FC<{ step: ReasonStep; i: number | null; onPick: (i: number) => void; locked: boolean; reveal?: boolean }> = ({ step, i, onPick, locked, reveal }) => (
  <div className="space-y-3">
    <p className="font-black text-content text-lg">{step.prompt}</p>
    <div className="grid gap-3" role="radiogroup">
      {step.choices.map((c, k) => {
        const sel = i === k, ok = reveal && k === step.correct, bad = reveal && sel && k !== step.correct;
        return (
          <button key={k} role="radio" aria-checked={sel} disabled={locked} onClick={() => onPick(k)}
            className={`tap w-full text-left whitespace-normal rounded-2xl border-2 px-4 py-3 min-h-[56px] font-bold text-lg ${ok ? 'border-emerald-500 bg-emerald-50' : bad ? 'border-rose-400 bg-rose-50' : sel ? 'border-brand bg-math-soft' : 'border-line bg-surface hover:border-faint'}`}>
            <RichText text={c} />
          </button>
        );
      })}
    </div>
  </div>
);
