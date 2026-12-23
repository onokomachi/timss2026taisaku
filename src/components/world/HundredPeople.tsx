/** 100人の 絵（10×10）：とどいた 人数を ぬり、ぬった中の 1人を「きみ」の印（形も かえる） */
import React from 'react';
import type { Subject } from '../../content/world';

const STAR = 'M0 -6 L1.76 -1.85 L6.2 -1.85 L2.7 1.1 L3.8 5.6 L0 3 L-3.8 5.6 L-2.7 1.1 L-6.2 -1.85 L-1.76 -1.85 Z';

export const HundredPeople: React.FC<{ n: number; me: boolean; subject: Subject; stage: number }> = ({ n, me, subject, stage }) => {
  const sci = subject === 'sci';
  // 「きみ」は ぬった所の まん中あたり（じゅん番の 意味は ない）
  const mine = me && n > 0 ? Math.min(n - 1, Math.floor(n / 20) * 10 + 4) : -1;
  return (
    <figure className="space-y-3">
      <svg viewBox="0 0 200 200" className="block w-full max-w-[280px] mx-auto" role="img" aria-label={`100人の 絵。${n}人に 色が ぬって ある${mine >= 0 ? '。その中の 1人が きみ' : ''}`}>
        {Array.from({ length: 100 }, (_, i) => {
          const x = 10 + (i % 10) * 20, y = 10 + Math.floor(i / 10) * 20;
          if (i === mine) return <g key={i} transform={`translate(${x} ${y})`}><circle r="9.5" className="fill-content" /><path d={STAR} fill="#fff" /></g>;
          return i < n
            ? <circle key={i} cx={x} cy={y} r="7.5" className={sci ? 'fill-sci' : 'fill-brand'} />
            : <circle key={i} cx={x} cy={y} r="6.5" fill="#fff" stroke="#6f7f9f" strokeWidth="1.8" />;
        })}
      </svg>
      <figcaption className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-black text-content">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><span className={`w-3.5 h-3.5 rounded-full ${sci ? 'bg-sci' : 'bg-brand'}`} aria-hidden />ステージ{stage}に とどいた 子</span>
        {mine >= 0 && <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><svg width="16" height="16" viewBox="-10 -10 20 20" aria-hidden><circle r="9.5" className="fill-content" /><path d={STAR} fill="#fff" /></svg>きみ</span>}
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><span className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#6f7f9f]" aria-hidden />そのほかの 子</span>
      </figcaption>
    </figure>
  );
};
