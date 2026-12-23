/** 画面の切りかえ。体験版（SOL の体験の入口）で PRISM が閉じた画面は 🔒 を出す */
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { TrialLock, useTrialLocked } from 'learning-app-kit/react';
import { mathTrialKey } from 'learning-app-kit/sync';
import { useApplySettings } from './lib/useApplySettings';
import { useProfileStore } from './store/profileStore';
import { Home } from './components/screens/Home';
import { Onboarding } from './components/screens/Onboarding';
import { TodayScreen } from './components/screens/TodayScreen';
import { loadContent } from './lib/contentLoader';
import { Loading, LoadErrorBoundary } from './components/ui/Loading';

/**
 * 起動を軽くする：ホームと「きょうの5問」の画面は すぐ出す。
 * 問題データ（算数のジェネレーター・理科の問題）は別チャンク（lib/contentLoader）、
 * 本番もぎ・たんけん・たんけん課題・ずかんの画面も、押されたとき（または ホームが出た あと ひまな ときに）読みこむ。
 * 画面は 問題データが そろってから 出すので、中では content() を そのまま 使える。
 */
const withContent = <P extends object>(load: () => Promise<React.ComponentType<P>>) =>
  lazy(async () => { const [Comp] = await Promise.all([load(), loadContent()]); return { default: Comp }; });
const loadExplore = () => import('./components/screens/ExploreScreen').then((m) => m.ExploreScreen);
const loadMock = () => import('./components/screens/MockScreen').then((m) => m.MockScreen);
const loadPsi = () => import('./components/screens/PsiScreen').then((m) => m.PsiScreen);
const loadZukan = () => import('./components/screens/ZukanScreen').then((m) => m.ZukanScreen);
const loadWorld = () => import('./components/screens/WorldScreen').then((m) => m.WorldScreen);
const loadRecord = () => import('./components/screens/RecordScreen').then((m) => m.RecordScreen);
const TodayLazy = withContent(async () => TodayScreen);
const ExploreLazy = withContent(loadExplore);
const MockLazy = withContent(loadMock);
const PsiLazy = lazy(() => loadPsi().then((c) => ({ default: c })));
const ZukanLazy = withContent(loadZukan);
// せかいの 中の きみ・きろく は 問題データを つかわない
const WorldLazy = lazy(() => loadWorld().then((c) => ({ default: c })));
const RecordLazy = lazy(() => loadRecord().then((c) => ({ default: c })));

/** ひまな ときに あとの画面を 先に 読んでおく（ホームの表示は またない） */
function useIdlePrefetch(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const idle = (fn: () => void, ms: number) => window.setTimeout(() => ('requestIdleCallback' in window ? (window as unknown as { requestIdleCallback: (f: () => void) => void }).requestIdleCallback(fn) : fn()), ms);
    const t1 = idle(() => { void loadContent().catch(() => {}); }, 300);
    const t2 = idle(() => { for (const l of [loadExplore, loadMock, loadPsi, loadZukan, loadWorld, loadRecord]) void l().catch(() => {}); }, 2500);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [enabled]);
}

type View =
  | { kind: 'HUB' }
  | { kind: 'TODAY' }
  | { kind: 'EXPLORE'; module?: string }
  | { kind: 'TEST' }
  | { kind: 'PSI'; id: 'ensoku' | 'mebae' }
  | { kind: 'ZUKAN' }
  | { kind: 'WORLD'; subject?: 'math' | 'sci' }
  | { kind: 'RECORD' };

/** 体験版の 鍵の 名前（kit の mathTrialKey）：練習＝MODULE、本番もぎ＝TEST */
const trialKind = (v: View) => (v.kind === 'TODAY' || v.kind === 'EXPLORE' || v.kind === 'PSI' ? 'MODULE' : v.kind);

export default function App() {
  const [view, setView] = useState<View>({ kind: 'HUB' });
  const onboarded = useProfileStore((s) => s.onboarded);
  const trialLocked = useTrialLocked(mathTrialKey(trialKind(view)));
  useApplySettings();
  useIdlePrefetch(onboarded);
  const goHub = () => setView({ kind: 'HUB' });

  if (!onboarded) return <Onboarding />;
  if (trialLocked) return <div className="w-full h-screen"><TrialLock onBack={goHub} /></div>;

  return (
    <div className="w-full h-screen overflow-hidden bg-bg">
      {view.kind === 'HUB' && (
        <Home onToday={() => setView({ kind: 'TODAY' })} onExplore={(module) => setView({ kind: 'EXPLORE', module })} onMock={() => setView({ kind: 'TEST' })} onPsi={(id) => setView({ kind: 'PSI', id })} onZukan={() => setView({ kind: 'ZUKAN' })} onWorld={() => setView({ kind: 'WORLD' })} onRecord={() => setView({ kind: 'RECORD' })} />
      )}
      {view.kind !== 'HUB' && (
        <LoadErrorBoundary onBack={goHub}>
          <Suspense fallback={<Loading />}>
            {view.kind === 'TODAY' && <TodayLazy onExit={goHub} />}
            {view.kind === 'EXPLORE' && <ExploreLazy module={view.module} onExit={goHub} />}
            {view.kind === 'TEST' && <MockLazy onExit={goHub} onWorld={(subject) => setView({ kind: 'WORLD', subject })} />}
            {view.kind === 'PSI' && <PsiLazy kind={view.id} onExit={goHub} />}
            {view.kind === 'ZUKAN' && <ZukanLazy onExit={goHub} />}
            {view.kind === 'WORLD' && <WorldLazy initialSubject={view.subject} onExit={goHub} onExplore={(module) => setView({ kind: 'EXPLORE', module })} onMock={() => setView({ kind: 'TEST' })} onToday={() => setView({ kind: 'TODAY' })} />}
            {view.kind === 'RECORD' && <RecordLazy onExit={goHub} onExplore={(module) => setView({ kind: 'EXPLORE', module })} onToday={() => setView({ kind: 'TODAY' })} />}
          </Suspense>
        </LoadErrorBoundary>
      )}
    </div>
  );
}
