import React from 'react';
import { Keypad } from '../shared/Keypad';
import type { AnsProps } from './types';

/** 数字パッドで 答える。text は 画面に 出ている 数 */
export function NumberPad({ text, onText, decimal, unit, locked }: { text: string; onText: (t: string) => void; decimal?: boolean; unit?: string; locked: boolean }) {
  const input = (d: string) => {
    if (locked) return;
    if (d === '.') { if (!decimal || text.includes('.') || text === '') return onText(text === '' && decimal ? '0.' : text); return onText(text + '.'); }
    if (text.replace('.', '').length >= 7) return;
    onText(text === '0' ? d : text + d);
  };
  return (
    <div className="max-w-[340px] mx-auto w-full">
      <div className="flex items-end justify-center gap-2 mb-3 min-h-[64px] rounded-2xl border-2 border-line bg-surface-2 px-4 py-2" aria-live="polite" aria-label="いまの こたえ">
        <span className="text-5xl font-black text-content tabular-nums">{text === '' ? <span className="text-faint">□</span> : text}</span>
        {unit && <span className="text-2xl font-black text-muted pb-1">{unit}</span>}
      </div>
      <Keypad onInput={input} onBackspace={() => !locked && onText(text.slice(0, -1))} allowDecimal={decimal} />
    </div>
  );
}

export const NumberAns: React.FC<AnsProps<'number'>> = ({ a, r, set, locked }) => (
  <NumberPad text={r.text} onText={(t) => set({ kind: 'number', text: t })} decimal={a.decimal} unit={a.unit} locked={locked} />
);
