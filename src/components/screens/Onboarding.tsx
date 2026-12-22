/** はじめての 1回：「いつ やる？」を 自分で えらぶ（朝・休み時間・家。いくつでも） */
import React, { useState } from 'react';
import { Sunrise, Trees, Home, Check } from 'lucide-react';
import { useProfileStore, WHEN_LABEL, type WhenPlay } from '../../store/profileStore';
import { Art } from '../ui/Art';

const ICON: Record<WhenPlay, React.ReactNode> = { morning: <Sunrise size={36} />, break: <Trees size={36} />, home: <Home size={36} /> };

export const Onboarding: React.FC = () => {
  const setWhen = useProfileStore((s) => s.setWhen);
  const [sel, setSel] = useState<WhenPlay[]>([]);
  const toggle = (w: WhenPlay) => setSel((s) => (s.includes(w) ? s.filter((x) => x !== w) : [...s, w]));
  return (
    <div className="h-screen overflow-y-auto bg-bg">
      <div className="max-w-xl mx-auto p-4 sm:p-5 space-y-4">
        <div className="text-center space-y-1">
          <Art name="hero" eager className="w-full h-[130px] sm:h-[150px]" />
          <h1 className="text-2xl sm:text-3xl font-black text-content leading-snug">ひらめき びじゅつかん<span className="block sm:inline"> へ ようこそ</span></h1>
          <p className="text-base sm:text-lg font-bold text-muted">算数と 理科の へやを めぐろう。</p>
        </div>
        <div className="nm-panel p-5 space-y-3">
          <h2 className="text-2xl font-black text-content text-center">いつ やる？</h2>
          <p className="text-center font-bold text-muted">じぶんで 決めよう。いくつでも えらんで いいよ。</p>
          <div className="grid gap-4">
            {(Object.keys(WHEN_LABEL) as WhenPlay[]).map((w) => {
              const on = sel.includes(w);
              return (
                <button key={w} onClick={() => toggle(w)} aria-pressed={on} className={`flex items-center gap-4 !rounded-3xl px-5 py-3 min-h-[68px] text-left ${on ? 'nm-selected' : 'nm-raised'}`}>
                  <span className={on ? 'text-white' : 'text-brand'}>{ICON[w]}</span>
                  <span className={`flex-1 text-2xl font-black ${on ? 'text-white' : 'text-content'}`}>{WHEN_LABEL[w]}</span>
                  <span className={`w-9 h-9 rounded-full inline-flex items-center justify-center ${on ? 'bg-white text-brand' : 'nm-inset nm-sm !rounded-full'}`} aria-hidden>{on && <Check size={24} strokeWidth={3.5} />}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 pb-4">
          <button disabled={sel.length === 0} onClick={() => setWhen(sel)} className="nm-primary min-h-[60px] px-16 text-xl font-black">きめた！</button>
          <button onClick={() => setWhen([])} className="tap px-6 text-base font-bold text-muted underline">あとで きめる</button>
        </div>
      </div>
    </div>
  );
};
