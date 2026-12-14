/** なかま分け。ドラッグでも、「ことばを タップ → かごを タップ」でも 分けられる */
import React, { useState } from 'react';
import { RichText } from '../figures/RichText';
import { useDnD } from './useDnD';
import { chipBase, type AnsProps } from './types';

export const SortAns: React.FC<AnsProps<'sort'>> = ({ a, r, set, locked }) => {
  const [sel, setSel] = useState<number | null>(null);
  const bin = r.bin;
  const assign = (item: number, b: number | null) => { const x = [...bin]; x[item] = b; set({ kind: 'sort', bin: x }); setSel(null); };

  const { bind, ghostEl, over, dragging } = useDnD({
    disabled: locked,
    onTap: (id) => {
      const item = Number(id.slice(2));
      if (sel === null) return setSel(item);
      if (sel === item) return setSel(null);
      // いま えらんでいる ことばを、タップした ことばの いる 場所に うつす
      assign(sel, bin[item] ?? null);
    },
    onDrop: (id, target) => {
      const item = Number(id.slice(2));
      if (target === 'pool') assign(item, null);
      else if (target?.startsWith('bin:')) assign(item, Number(target.slice(4)));
    },
  });

  const chip = (item: number) => (
    <span key={item} {...bind(`i:${item}`, a.items[item])} aria-pressed={sel === item}
      className={`${chipBase} drag shadow-sm text-lg ${dragging === `i:${item}` ? 'opacity-30' : ''} ${sel === item ? 'border-brand bg-math-soft ring-2 ring-brand' : 'border-line bg-surface'}`}>
      <RichText text={a.items[item]!} />
    </span>
  );
  const clickBox = (target: number | null) => (e: React.MouseEvent) => { if (e.target === e.currentTarget && !locked && sel !== null) assign(sel, target); };
  const pool = a.items.map((_, i) => i).filter((i) => bin[i] === null);

  return (
    <div className="space-y-4 no-select">
      <div data-drop="pool" onClick={clickBox(null)}
        className={`rounded-2xl border-2 border-dashed p-3 min-h-[76px] flex flex-wrap gap-3 justify-center items-center ${over === 'pool' ? 'border-brand bg-math-soft' : 'border-line bg-surface-2'}`} aria-label="まだ 分けていない ことば">
        {pool.length === 0 ? <span className="text-sm font-bold text-faint pointer-events-none">ぜんぶ 分けたよ</span> : pool.map(chip)}
      </div>
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(a.bins.length, 3)}, minmax(0, 1fr))` }}>
        {a.bins.map((name, b) => (
          <div key={b} data-drop={`bin:${b}`} onClick={clickBox(b)} role="group" aria-label={name}
            className={`rounded-2xl border-2 p-3 min-h-[128px] flex flex-col gap-2 items-center ${over === `bin:${b}` ? 'border-brand bg-math-soft' : sel !== null ? 'border-brand/50 bg-surface' : 'border-line bg-surface'}`}>
            <div className="pointer-events-none text-center font-black text-content text-base leading-tight"><RichText text={name} /></div>
            {a.items.map((_, i) => (bin[i] === b ? chip(i) : null))}
          </div>
        ))}
      </div>
      <p className="text-sm font-bold text-muted">ことばを かごに ドラッグ。または ことばを タップして、かごを タップ。</p>
      {ghostEl}
    </div>
  );
};
