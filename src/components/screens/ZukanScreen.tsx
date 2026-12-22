/** コレクション（保存の名前は zukan のまま）：理科の 知るカードを、そのスキルで 初めて 正解したら 1まい 手に入る（コインは ない） */
import React, { useState } from 'react';
import { BookMarked, Lock, ChevronRight } from 'lucide-react';
import { AppShell } from '../shared/AppShell';
import { SKILLS, SCI_MODULES } from '../../content/skills';
import { content } from '../../lib/contentLoader';
import { useProfileStore } from '../../store/profileStore';
import { KnowCardView } from './KnowCardView';
import { Art } from '../ui/Art';

export const ZukanScreen: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const zukan = useProfileStore((s) => s.zukan);
  const { SCI_CARDS } = content();
  const [open, setOpen] = useState<string | null>(null);
  const got = Object.keys(zukan).length;
  const card = open ? SCI_CARDS.find((c) => c.skillId === open) : null;
  if (card) {
    return (
      <AppShell title="コレクション" subtitle={card.title} onBack={() => setOpen(null)}>
        <div className="h-full overflow-y-auto"><KnowCardView card={card} accent="sci" onDone={() => setOpen(null)} doneLabel="とじる" /></div>
      </AppShell>
    );
  }
  return (
    <AppShell title="コレクション" subtitle="理科の もんだいに はじめて 正解すると カードが 1まい ふえるよ" onBack={onExit}>
      <div className="h-full overflow-y-auto p-4 md:p-6">
        <div className="max-w-5xl mx-auto space-y-8 pb-16">
          <p className="nm-tag !px-5 !py-2 text-xl font-black text-sci"><BookMarked /> あつめた カード：{got} まい</p>
          {Object.entries(SCI_MODULES).map(([key, name]) => (
            <section key={key} className="space-y-3">
              <h2 className="flex items-center gap-3 text-lg font-black text-content"><Art name={key} className="w-[112px] h-[84px] shrink-0" />{name}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {SKILLS.filter((s) => s.module === key).map((s) => {
                  const has = !!zukan[s.id], c = SCI_CARDS.find((x) => x.skillId === s.id);
                  return has && c ? (
                    <button key={s.id} onClick={() => setOpen(s.id)} className="nm-raised text-left whitespace-normal p-4 min-h-[96px] flex items-center gap-3">
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-black text-sci">{s.label}</span>
                        <span className="block font-black text-content text-lg leading-snug">{c.title}</span>
                      </span>
                      <ChevronRight size={20} strokeWidth={3} className="shrink-0 text-sci" aria-hidden />
                    </button>
                  ) : (
                    <div key={s.id} className="nm-inset p-4 min-h-[96px] flex items-center gap-3 text-faint font-black" role="group" aria-label={`${s.label}（まだ）`}>
                      <Lock size={20} className="shrink-0" /> {s.label}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </AppShell>
  );
};
