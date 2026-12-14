import React from 'react';
import { Check, Square, CheckSquare } from 'lucide-react';
import { RichText } from '../figures/RichText';
import type { AnsProps } from './types';

const LETTERS = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ', 'キ'];

export const ChoiceAns: React.FC<AnsProps<'choice'>> = ({ a, r, set, locked, reveal }) => (
  <div className="grid gap-3" role="radiogroup">
    {a.choices.map((c, i) => {
      const sel = r.i === i;
      const ok = reveal && i === a.correct;
      const bad = reveal && sel && i !== a.correct;
      return (
        <button key={i} role="radio" aria-checked={sel} disabled={locked} onClick={() => set({ kind: 'choice', i })}
          className={`tap w-full text-left whitespace-normal rounded-2xl border-2 px-4 py-3 min-h-[56px] flex items-center gap-3 font-bold text-lg transition-colors ${
            ok ? 'border-emerald-500 bg-emerald-50' : bad ? 'border-rose-400 bg-rose-50' : sel ? 'border-brand bg-math-soft' : 'border-line bg-surface hover:border-faint'}`}>
          <span className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-base font-black ${sel ? 'bg-brand text-on-brand' : 'bg-surface-3 text-muted'}`}>{LETTERS[i]}</span>
          <span className="flex-1 text-content"><RichText text={c} /></span>
          {ok && <Check className="text-emerald-600 shrink-0" />}
        </button>
      );
    })}
  </div>
);

export const MultiAns: React.FC<AnsProps<'multi'>> = ({ a, r, set, locked, reveal }) => (
  <div className="grid gap-3" role="group" aria-label="あてはまるものを すべて えらぼう">
    {a.choices.map((c, i) => {
      const sel = r.set.includes(i);
      const ok = reveal && a.correct.includes(i);
      const bad = reveal && sel && !a.correct.includes(i);
      return (
        <button key={i} role="checkbox" aria-checked={sel} disabled={locked}
          onClick={() => set({ kind: 'multi', set: sel ? r.set.filter((x) => x !== i) : [...r.set, i].sort((x, y) => x - y) })}
          className={`tap w-full text-left whitespace-normal rounded-2xl border-2 px-4 py-3 min-h-[56px] flex items-center gap-3 font-bold text-lg transition-colors ${
            ok ? 'border-emerald-500 bg-emerald-50' : bad ? 'border-rose-400 bg-rose-50' : sel ? 'border-brand bg-math-soft' : 'border-line bg-surface hover:border-faint'}`}>
          {sel ? <CheckSquare className="text-brand shrink-0" size={28} /> : <Square className="text-faint shrink-0" size={28} />}
          <span className="flex-1 text-content"><RichText text={c} /></span>
        </button>
      );
    })}
    <p className="text-sm font-bold text-muted">あてはまる ものを ぜんぶ えらぼう（2つ以上）</p>
  </div>
);
