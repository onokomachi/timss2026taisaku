/** ならべかえ。ドラッグでも、「えらんで ← → ボタン」「えらんで ほかを タップ」でも ならべられる */
import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { RichText } from '../figures/RichText';
import { arrayMove, useDnD } from './useDnD';
import { chipBase, type AnsProps } from './types';

export const OrderAns: React.FC<AnsProps<'order'>> = ({ a, r, set, locked }) => {
  const [sel, setSel] = useState<number | null>(null);
  const order = r.order;
  const commit = (o: number[]) => set({ kind: 'order', order: o });
  const posOf = (item: number) => order.indexOf(item);

  const { bind, ghostEl, over, dragging } = useDnD({
    disabled: locked,
    onTap: (id) => {
      const item = Number(id.slice(2));
      if (sel === null) return setSel(item);
      if (sel === item) return setSel(null);
      commit(arrayMove(order, posOf(sel), posOf(item)));
      setSel(null);
    },
    onDrop: (id, target) => {
      if (!target?.startsWith('pos:')) return;
      const from = posOf(Number(id.slice(2))), to = Number(target.slice(4));
      if (from !== to) commit(arrayMove(order, from, to));
      setSel(null);
    },
  });

  const selPos = sel === null ? -1 : posOf(sel);
  const move = (d: number) => { if (sel === null) return; const to = selPos + d; if (to < 0 || to >= order.length) return; commit(arrayMove(order, selPos, to)); };
  const long = a.items.some((t) => t.length > 9);

  return (
    <div className="space-y-4 no-select">
      <div className="flex items-center justify-between text-sm font-black text-muted">
        <span>{a.firstLabel ? `← ${a.firstLabel}` : '← はじめ'}</span>
        <span>{a.lastLabel ? `${a.lastLabel} →` : 'おわり →'}</span>
      </div>
      <div className={long ? 'flex flex-col gap-2' : 'flex flex-wrap gap-3 justify-center'}>
        {order.map((item, pos) => {
          const isSel = sel === item;
          return (
            <div key={item} data-drop={`pos:${pos}`} className={`rounded-2xl p-1 border-2 ${over === `pos:${pos}` ? 'border-brand bg-math-soft' : 'border-transparent'} ${long ? '' : 'flex'}`}>
              <div {...bind(`i:${item}`, a.items[item])} aria-pressed={isSel} aria-label={`${pos + 1}ばんめ ${a.items[item]}`}
                className={`${chipBase} drag shadow-sm w-full justify-start ${dragging === `i:${item}` ? 'opacity-30' : ''} ${isSel ? 'border-brand bg-math-soft ring-2 ring-brand' : 'border-line bg-surface'}`}>
                <span className="shrink-0 w-8 h-8 rounded-full bg-surface-3 text-muted text-base flex items-center justify-center">{pos + 1}</span>
                <span className="flex-1 text-left"><RichText text={a.items[item]!} /></span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm font-bold text-muted">ドラッグで ならべかえ。または タップで えらんで、ボタンで うごかす（ほかの カードを タップしても いどう）。</p>
        <div className="flex gap-2">
          <button disabled={locked || sel === null || selPos <= 0} onClick={() => move(-1)} className="tap inline-flex items-center gap-1 px-4 rounded-xl border-2 border-line font-black text-content disabled:opacity-40"><ArrowLeft size={18} /> まえへ</button>
          <button disabled={locked || sel === null || selPos >= order.length - 1} onClick={() => move(1)} className="tap inline-flex items-center gap-1 px-4 rounded-xl border-2 border-line font-black text-content disabled:opacity-40">うしろへ <ArrowRight size={18} /></button>
        </div>
      </div>
      {ghostEl}
    </div>
  );
};
