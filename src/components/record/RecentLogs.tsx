/** さいきんの きろく：新しい順に 20件。本番もぎは 押すと わざごとの できた／ふりかえる が 開く（％・点数は 出さない） */
import React, { useState } from 'react';
import { Check, ChevronDown, Flag, Pause, RotateCw, Triangle } from 'lucide-react';
import { SKILL_BY_ID } from '../../content/skills';
import type { ResultRecord } from '../../store/progressStore';

const when = (ts: number) => { const d = new Date(ts); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

/** できた／ヒントで できた（△）／まだ の 印（色・形・字の 3つで） */
const Mark: React.FC<{ log: ResultRecord }> = ({ log }) => {
  const set = log.moduleId.startsWith('mock-') || log.moduleId.startsWith('psi-');
  const [Icon, text, cls] = log.abandoned ? [Pause, 'とちゅうまで', 'bg-white text-muted']
    : log.helped ? [Triangle, 'ヒントで できた', 'bg-blue-100 text-blue-900']
    : log.correct ? [Check, set ? 'ぜんぶ できた' : 'できた', 'bg-emerald-100 text-emerald-800']
      // まとめの回（本番もぎ・とくべつ）は 1問 まちがえただけでも correct=false。「まだ」とは 書かない
      : set ? [Flag, 'さいごまで やった', 'bg-white text-content']
        : [RotateCw, 'まだ れんしゅう中', 'bg-amber-100 text-amber-900'];
  return <span className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black whitespace-nowrap ${cls}`}><Icon size={14} strokeWidth={3} aria-hidden />{text}</span>;
};

const Line: React.FC<{ log: ResultRecord }> = ({ log }) => (
  <>
    <span className="flex-1 min-w-0 text-left">
      <span className="block text-xs font-bold text-muted tabular-nums">{when(log.ts)}</span>
      <span className="block font-black text-content leading-snug">{log.label}</span>
    </span>
    <Mark log={log} />
  </>
);

export const RecentLogs: React.FC<{ logs: ResultRecord[] }> = ({ logs }) => {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul className="space-y-3">
      {logs.slice(0, 20).map((log) => {
        const items = log.moduleId.startsWith('mock-') ? log.detail?.items : undefined;
        const on = open === log.id;
        return (
          <li key={log.id}>
            {items ? (
              <>
                <button onClick={() => setOpen(on ? null : log.id)} aria-expanded={on} className="nm-raised nm-sm !rounded-2xl w-full min-h-[60px] px-3 py-2 flex items-center gap-2 whitespace-normal">
                  <Line log={log} />
                  <ChevronDown size={20} strokeWidth={3} className={`shrink-0 text-brand ${on ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {on && (
                  <ul className="nm-inset mt-3 p-3 grid gap-2 sm:grid-cols-2">
                    {items.map((it, i) => (
                      <li key={i} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2">
                        <span className="flex-1 min-w-0 text-sm font-bold text-content leading-snug">{i + 1}. {SKILL_BY_ID[it.s]?.label ?? it.s}</span>
                        <span className={`shrink-0 inline-flex items-center gap-1 text-xs font-black whitespace-nowrap ${it.c ? 'text-emerald-800' : 'text-amber-900'}`}>
                          {it.c ? <Check size={14} strokeWidth={3.5} aria-hidden /> : <RotateCw size={14} strokeWidth={3} aria-hidden />}{it.c ? 'できた' : 'ふりかえる'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <div className="px-3 py-1.5 min-h-[52px] flex items-center gap-2 border-b border-line"><Line log={log} /></div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
