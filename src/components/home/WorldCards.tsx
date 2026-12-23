/** ホームの 2まい：せかいの 中の きみ（いまの めやすを 1行）／がくしゅうの きろく */
import React from 'react';
import { ChevronRight, Globe2, NotebookPen, type LucideIcon } from 'lucide-react';
import { RoomIcon } from '../ui/RoomIcon';
import { STAGES } from '../../content/world';
import { positionOf } from '../../lib/world';
import { recentMockItems, useAnswerStore } from '../../store/answerStore';

const Card: React.FC<{ icon: LucideIcon; title: string; line: React.ReactNode; onClick: () => void }> = ({ icon, title, line, onClick }) => (
  <button onClick={onClick} className="nm-raised text-left whitespace-normal p-4 sm:p-6 min-h-[104px] flex items-center gap-4">
    <RoomIcon icon={icon} />
    <span className="flex-1 min-w-0">
      <span className="block text-xl sm:text-2xl font-black text-content leading-snug">{title}</span>
      <span className="block text-sm font-bold text-muted leading-snug">{line}</span>
    </span>
    <ChevronRight size={24} strokeWidth={3} className="shrink-0 text-brand" aria-hidden />
  </button>
);

export const WorldCards: React.FC<{ onWorld: () => void; onRecord: () => void }> = ({ onWorld, onRecord }) => {
  const mocks = useAnswerStore((s) => s.mocks);
  const now = ([['math', '算数'], ['sci', '理科']] as const).flatMap(([b, name]) => {
    const p = positionOf(recentMockItems(mocks, b));
    return p ? [`${name} ${p.stage ? STAGES[p.stage - 1]!.name : 'スタートへ 出発'}`] : [];
  });
  return (
    <section className="grid gap-5 sm:grid-cols-2" aria-label="せかいと きろく">
      <Card icon={Globe2} title="せかいの 中の きみ" line={now.length ? <>いまの めやす：{now.map((t, i) => <span key={t} className="inline-block whitespace-nowrap">{t}{i < now.length - 1 ? '・' : ''}</span>)}</> : '本番もぎで たしかめよう'} onClick={onWorld} />
      <Card icon={NotebookPen} title="がくしゅうの きろく" line="とくいと つぎの 一歩を 見よう" onClick={onRecord} />
    </section>
  );
};
