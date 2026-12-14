/** 式の □ に カードを入れる。ドラッグでも、「カードを タップ → □ を タップ」でも 答えられる */
import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { RichText } from '../figures/RichText';
import { useDnD } from './useDnD';
import { chipBase, type AnsProps } from './types';

type Sel = { from: 'c'; idx: number } | { from: 's'; idx: number } | null;

export const SlotsAns: React.FC<AnsProps<'slots'>> = ({ a, r, set, locked }) => {
  const [sel, setSel] = useState<Sel>(null);
  const placed = r.placed;
  const update = (p: (number | null)[]) => { set({ kind: 'slots', placed: p }); setSel(null); };
  const usedCards = new Set(placed.filter((x): x is number => x !== null));

  const putCard = (slot: number, card: number) => { const p = [...placed]; p[slot] = card; update(p); };
  const swapSlots = (i: number, k: number) => { const p = [...placed]; [p[i], p[k]] = [p[k]!, p[i]!]; update(p); };
  const removeSlot = (i: number) => { const p = [...placed]; p[i] = null; update(p); };

  const tapSlot = (i: number) => {
    if (sel?.from === 'c') return putCard(i, sel.idx);
    if (sel?.from === 's') return sel.idx === i ? setSel(null) : swapSlots(sel.idx, i);
    if (placed[i] !== null) setSel({ from: 's', idx: i });
  };
  const tapPool = () => { if (sel?.from === 's') removeSlot(sel.idx); else setSel(null); };

  const { bind, ghostEl, over } = useDnD({
    disabled: locked,
    onTap: (id) => {
      const [k, n] = [id[0], Number(id.slice(2))];
      if (k === 'c') setSel(sel?.from === 'c' && sel.idx === n ? null : { from: 'c', idx: n });
      else tapSlot(n);
    },
    onDrop: (id, target) => {
      const k = id[0], n = Number(id.slice(2));
      if (k === 'c') { if (target?.startsWith('slot:')) putCard(Number(target.slice(5)), n); return; }
      // 入れた カードを うごかす
      if (target?.startsWith('slot:')) { const to = Number(target.slice(5)); if (to !== n) swapSlots(n, to); }
      else removeSlot(n);
    },
  });

  // 式を □ ごとに わける
  const segs = a.template.split('□');
  const slotBox = (i: number) => {
    const c = placed[i];
    const isSel = sel?.from === 's' && sel.idx === i;
    return (
      <span key={`s${i}`} data-drop={`slot:${i}`} onClick={(e) => { if (e.target === e.currentTarget && !locked) tapSlot(i); }}
        className={`inline-flex items-center justify-center align-middle mx-1 min-w-[56px] h-[60px] rounded-xl border-2 ${c === null ? 'border-dashed bg-surface-2' : 'border-solid bg-surface'} ${over === `slot:${i}` ? 'border-brand bg-math-soft' : isSel ? 'border-brand' : 'border-slate-400'}`}
        aria-label={`${i + 1}つめの □`}>
        {c !== null ? (
          <span {...bind(`s:${i}`, a.cards[c])} className={`${chipBase} drag ${isSel ? 'border-brand bg-math-soft' : 'border-transparent bg-surface'} !min-h-[52px] text-2xl`}>
            <RichText text={a.cards[c]!} />
          </span>
        ) : <span className="pointer-events-none text-faint text-2xl" aria-hidden>□</span>}
      </span>
    );
  };

  return (
    <div className="space-y-5 no-select">
      <div className="text-3xl font-black text-content leading-[2.6] text-center" aria-label="式">
        {segs.map((s, i) => (
          <React.Fragment key={i}>
            <RichText text={s} />
            {i < segs.length - 1 && slotBox(i)}
          </React.Fragment>
        ))}
      </div>

      <div data-drop="pool" onClick={(e) => { if (e.target === e.currentTarget && !locked) tapPool(); }}
        className={`rounded-2xl border-2 border-dashed p-3 min-h-[84px] flex flex-wrap gap-3 justify-center items-center ${over === 'pool' ? 'border-brand bg-math-soft' : 'border-line bg-surface-2'}`}
        aria-label="カード">
        {a.cards.map((c, j) => {
          if (usedCards.has(j)) return <span key={j} className="inline-block min-w-[56px] h-[52px] rounded-2xl border-2 border-dashed border-line opacity-40" aria-hidden />;
          const isSel = sel?.from === 'c' && sel.idx === j;
          return (
            <span key={j} {...bind(`c:${j}`, c)} aria-pressed={isSel}
              className={`${chipBase} drag shadow-sm min-w-[56px] text-2xl ${isSel ? 'border-brand bg-math-soft ring-2 ring-brand' : 'border-line bg-surface'}`}>
              <RichText text={c} />
            </span>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm font-bold text-muted">カードを □ に ドラッグ。または カードを タップして、□ を タップ。</p>
        <button disabled={locked || usedCards.size === 0} onClick={() => update(placed.map(() => null))}
          className="tap inline-flex items-center gap-1 px-4 rounded-xl border-2 border-line font-black text-muted hover:border-faint disabled:opacity-40">
          <RotateCcw size={18} /> やりなおす
        </button>
      </div>
      {ghostEl}
    </div>
  );
};
