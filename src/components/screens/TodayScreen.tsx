/** きょうの5問：わすれかけ2＋まだ2＋新しい1。算数と理科・分野をまぜる */
import React, { useMemo, useState } from 'react';
import { PartyPopper } from 'lucide-react';
import { AppShell } from '../shared/AppShell';
import { SKILL_BY_ID } from '../../content/skills';
import { pickToday5 } from '../../lib/picker';
import { randomRng } from '../../lib/rng';
import { praiseClear } from '../../lib/praise';
import { playClear } from '../../lib/sound';
import { useDue } from '../../lib/useDue';
import { useProgressStore } from '../../store/progressStore';
import { Run, type Step } from './Run';
import { Art } from '../ui/Art';

export const TodayScreen: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { serverDue } = useDue();
  const [done, setDone] = useState(false);
  const [okCount, setOk] = useState(0);
  const steps = useMemo<Step[]>(() => {
    const { mastery, review } = useProgressStore.getState();
    return pickToday5({ mastery, review, serverDue }, randomRng()).map((p) => ({
      skillId: p.skillId, level: p.level,
      cardFirst: p.kind === 'new' && SKILL_BY_ID[p.skillId]?.jp === 'later',
      chip: p.kind === 'new' ? undefined : p.kind,
    }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AppShell title="きょうの 5問" subtitle="算数と 理科を まぜて やるよ" onBack={onExit}>
      <div className="h-full overflow-y-auto">
        {!done ? (
          <Run steps={steps} moduleId="today" endLabel="おわる" onItem={(_, ok) => setOk((n) => n + (ok ? 1 : 0))} onEnd={() => { playClear(); setDone(true); }} />
        ) : (
          <div className="max-w-xl mx-auto p-5 sm:p-6 pop">
            <div className="nm-panel p-6 sm:p-8 text-center space-y-5">
            <Art name="hero" eager className="w-full aspect-[14/9] max-h-[220px]" />
            <span className="nm-icon !w-20 !h-20 mx-auto text-amber-700"><PartyPopper size={44} /></span>
            <h2 className="text-3xl font-black text-content">きょうの 5問、おわり！</h2>
            <p className="text-xl font-bold text-content">{praiseClear(okCount === steps.length)}</p>
            <p className="text-lg font-bold text-muted">せいかいした もんだい：{okCount} もん。まちがえた ところは、また あした 出てくるよ。</p>
            <button onClick={onExit} className="nm-primary min-h-[64px] px-12 text-xl font-black">ホームへ</button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
