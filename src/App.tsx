/** 画面の切りかえ。体験版（SOL の体験の入口）で PRISM が閉じた画面は 🔒 を出す */
import React, { useState } from 'react';
import { TrialLock, useTrialLocked } from 'learning-app-kit/react';
import { mathTrialKey } from 'learning-app-kit/sync';
import { useApplySettings } from './lib/useApplySettings';
import { useProfileStore } from './store/profileStore';
import { Home } from './components/screens/Home';
import { Onboarding } from './components/screens/Onboarding';
import { TodayScreen } from './components/screens/TodayScreen';
import { ExploreScreen } from './components/screens/ExploreScreen';
import { MockScreen } from './components/screens/MockScreen';
import { PsiScreen } from './components/screens/PsiScreen';
import { ZukanScreen } from './components/screens/ZukanScreen';

type View =
  | { kind: 'HUB' }
  | { kind: 'TODAY' }
  | { kind: 'EXPLORE'; module?: string }
  | { kind: 'TEST' }
  | { kind: 'PSI'; id: 'ensoku' | 'mebae' }
  | { kind: 'ZUKAN' };

/** 体験版の 鍵の 名前（kit の mathTrialKey）：練習＝MODULE、本番もぎ＝TEST */
const trialKind = (v: View) => (v.kind === 'TODAY' || v.kind === 'EXPLORE' || v.kind === 'PSI' ? 'MODULE' : v.kind);

export default function App() {
  const [view, setView] = useState<View>({ kind: 'HUB' });
  const onboarded = useProfileStore((s) => s.onboarded);
  const trialLocked = useTrialLocked(mathTrialKey(trialKind(view)));
  useApplySettings();
  const goHub = () => setView({ kind: 'HUB' });

  if (!onboarded) return <Onboarding />;
  if (trialLocked) return <div className="w-full h-screen"><TrialLock onBack={goHub} /></div>;

  return (
    <div className="w-full h-screen overflow-hidden bg-bg">
      {view.kind === 'HUB' && (
        <Home onToday={() => setView({ kind: 'TODAY' })} onExplore={(module) => setView({ kind: 'EXPLORE', module })} onMock={() => setView({ kind: 'TEST' })} onPsi={(id) => setView({ kind: 'PSI', id })} onZukan={() => setView({ kind: 'ZUKAN' })} />
      )}
      {view.kind === 'TODAY' && <TodayScreen onExit={goHub} />}
      {view.kind === 'EXPLORE' && <ExploreScreen module={view.module} onExit={goHub} />}
      {view.kind === 'TEST' && <MockScreen onExit={goHub} />}
      {view.kind === 'PSI' && <PsiScreen kind={view.id} onExit={goHub} />}
      {view.kind === 'ZUKAN' && <ZukanScreen onExit={goHub} />}
    </div>
  );
}
