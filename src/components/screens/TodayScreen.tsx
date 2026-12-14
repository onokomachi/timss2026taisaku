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
          <div className="max-w-xl mx-auto p-6 text-center space-y-5 pop">
            <PartyPopper size={64} className="mx-auto text-amber-500" />
            <h2 className="text-3xl font-black text-content">きょうの 5問、おわり！</h2>
            <p className="text-xl font-bold text-content">{praiseClear(okCount === steps.length)}</p>
            <p className="text-lg font-bold text-muted">せいかいした もんだい：{okCount} もん。まちがえた ところは、また あした 出てくるよ。</p>
            <button onClick={onExit} className="tap px-10 py-3 rounded-2xl text-xl font-black bg-brand text-on-brand shadow">ホームへ</button>
          </div>
        )}
      </div>
    </AppShell>
  );
};
