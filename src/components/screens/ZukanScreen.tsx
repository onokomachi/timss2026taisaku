/** ずかん：理科の 知るカードを、そのスキルで 初めて 正解したら 1まい 手に入る（コインは ない） */
import React, { useState } from 'react';
import { BookMarked, Lock } from 'lucide-react';
import { AppShell } from '../shared/AppShell';
import { SKILLS, SCI_MODULES } from '../../content/skills';
import { content } from '../../lib/contentLoader';
import { useProfileStore } from '../../store/profileStore';
import { KnowCardView } from './KnowCardView';

export const ZukanScreen: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const zukan = useProfileStore((s) => s.zukan);
  const { SCI_CARDS } = content();
  const [open, setOpen] = useState<string | null>(null);
  const got = Object.keys(zukan).length;
  const card = open ? SCI_CARDS.find((c) => c.skillId === open) : null;
  if (card) {
    return (
      <AppShell title="ずかん" subtitle={card.title} onBack={() => setOpen(null)}>
        <div className="h-full overflow-y-auto"><KnowCardView card={card} accent="sci" onDone={() => setOpen(null)} doneLabel="とじる" /></div>
      </AppShell>
    );
  }
  return (
    <AppShell title="ずかん" subtitle="理科の もんだいに はじめて 正解すると カードが 1まい ふえるよ" onBack={onExit}>
      <div className="h-full overflow-y-auto p-4 md:p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <p className="text-xl font-black text-sci flex items-center gap-2"><BookMarked /> あつめた カード：{got} まい</p>
          {Object.entries(SCI_MODULES).map(([key, name]) => (
            <section key={key}>
              <h2 className="text-lg font-black text-content mb-2">{name}</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {SKILLS.filter((s) => s.module === key).map((s) => {
                  const has = !!zukan[s.id], c = SCI_CARDS.find((x) => x.skillId === s.id);
                  return has && c ? (
                    <button key={s.id} onClick={() => setOpen(s.id)} className="tap text-left rounded-2xl border-2 border-sci/40 bg-sci-soft p-4 min-h-[88px]">
                      <div className="text-xs font-black text-sci">{s.label}</div>
                      <div className="font-black text-content text-lg leading-tight">{c.title}</div>
                    </button>
                  ) : (
                    <div key={s.id} className="rounded-2xl border-2 border-dashed border-line bg-surface-2 p-4 min-h-[88px] flex items-center gap-3 text-faint font-black" aria-label={`${s.label}（まだ）`}>
                      <Lock size={20} /> {s.label}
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
