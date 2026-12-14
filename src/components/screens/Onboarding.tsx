/** はじめての 1回：「いつ やる？」を 自分で えらぶ（朝・休み時間・家。いくつでも） */
import React, { useState } from 'react';
import { Sunrise, Trees, Home, Check } from 'lucide-react';
import { useProfileStore, WHEN_LABEL, type WhenPlay } from '../../store/profileStore';

const ICON: Record<WhenPlay, React.ReactNode> = { morning: <Sunrise size={36} />, break: <Trees size={36} />, home: <Home size={36} /> };

export const Onboarding: React.FC = () => {
  const setWhen = useProfileStore((s) => s.setWhen);
  const [sel, setSel] = useState<WhenPlay[]>([]);
  const toggle = (w: WhenPlay) => setSel((s) => (s.includes(w) ? s.filter((x) => x !== w) : [...s, w]));
  return (
    <div className="h-screen overflow-y-auto bg-bg">
      <div className="max-w-xl mx-auto p-6 pt-12 space-y-6">
        <div className="text-center space-y-2">
          <div className="text-5xl" aria-hidden>🧭</div>
          <h1 className="text-3xl font-black text-content">TIMSS たいさく へ ようこそ</h1>
          <p className="text-lg font-bold text-muted">算数と 理科で、せかいを たんけんしよう。</p>
        </div>
        <div className="rounded-3xl border-2 border-line bg-surface p-6 space-y-4">
          <h2 className="text-2xl font-black text-content text-center">いつ やる？</h2>
          <p className="text-center font-bold text-muted">じぶんで 決めよう。いくつでも えらんで いいよ。</p>
          <div className="grid gap-3">
            {(Object.keys(WHEN_LABEL) as WhenPlay[]).map((w) => {
              const on = sel.includes(w);
              return (
                <button key={w} onClick={() => toggle(w)} aria-pressed={on} className={`tap flex items-center gap-4 rounded-2xl border-2 px-5 py-4 min-h-[72px] text-left ${on ? 'border-brand bg-math-soft' : 'border-line bg-surface hover:border-faint'}`}>
                  <span className={on ? 'text-brand' : 'text-faint'}>{ICON[w]}</span>
                  <span className="flex-1 text-2xl font-black text-content">{WHEN_LABEL[w]}</span>
                  {on && <Check className="text-brand" size={28} />}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col items-center gap-3">
          <button disabled={sel.length === 0} onClick={() => setWhen(sel)} className={`tap px-12 py-3 rounded-2xl text-xl font-black shadow ${sel.length ? 'bg-brand text-on-brand' : 'bg-surface-3 text-faint'}`}>きめた！</button>
          <button onClick={() => setWhen([])} className="tap px-6 text-base font-bold text-muted underline">あとで きめる</button>
        </div>
      </div>
    </div>
  );
};
