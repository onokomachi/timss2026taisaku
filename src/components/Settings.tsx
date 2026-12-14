/** せってい：もじの おおきさ・こうかおん・いつ やる？・名乗り */
import React from 'react';
import { motion } from 'motion/react';
import { X, Music, Music2 } from 'lucide-react';
import { JoinSettingsRow } from 'learning-app-kit/react';
import { useSettingsStore, type FontScale } from '../store/settingsStore';
import { useProfileStore, WHEN_LABEL, type WhenPlay } from '../store/profileStore';
import { PORTAL } from '../lib/portal';

const FONTS: { id: FontScale; label: string; sample: string }[] = [
  { id: 'normal', label: 'ふつう', sample: 'text-base' },
  { id: 'large', label: 'おおきい', sample: 'text-xl' },
  { id: 'xlarge', label: 'とても おおきい', sample: 'text-2xl' },
];

export const Settings: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { fontScale, soundEnabled, setFontScale, toggleSound } = useSettingsStore();
  const when = useProfileStore((s) => s.when);
  const setWhen = useProfileStore((s) => s.setWhen);
  const toggle = (w: WhenPlay) => setWhen(when.includes(w) ? when.filter((x) => x !== w) : [...when, w]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      className="fixed inset-0 z-[200] bg-slate-900/40 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div initial={{ scale: 0.97, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.97, y: 12 }} onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-line rounded-3xl p-6 max-w-lg w-full shadow-2xl my-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-black text-content">せってい</h2>
          <button onClick={onClose} className="tap p-2 rounded-full hover:bg-surface-3 text-muted flex items-center justify-center" aria-label="とじる"><X size={24} /></button>
        </div>

        <div className="mb-5">
          <div className="text-sm font-black text-muted mb-2">もじの おおきさ</div>
          <div className="grid grid-cols-3 gap-2">
            {FONTS.map((f) => (
              <button key={f.id} onClick={() => setFontScale(f.id)}
                className={`tap p-3 rounded-2xl border-2 ${fontScale === f.id ? 'border-brand bg-surface-3' : 'border-line hover:border-faint'}`}>
                <span className={`block font-black text-content ${f.sample}`}>あ</span>
                <span className="text-xs font-bold text-muted">{f.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <div className="text-sm font-black text-muted mb-2">いつ やる？（いくつでも）</div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(WHEN_LABEL) as WhenPlay[]).map((w) => (
              <button key={w} onClick={() => toggle(w)} aria-pressed={when.includes(w)}
                className={`tap px-5 py-2 rounded-2xl border-2 font-black ${when.includes(w) ? 'border-brand bg-brand text-on-brand' : 'border-line text-content hover:border-faint'}`}>
                {WHEN_LABEL[w]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-surface-2 rounded-2xl border border-line mb-4">
          <div className="flex items-center gap-3">
            {soundEnabled ? <Music className="text-brand" /> : <Music2 className="text-faint" />}
            <div>
              <div className="font-bold text-content">こうかおん</div>
              <div className="text-sm text-muted">せいかいや クリアの 音を ならします。</div>
            </div>
          </div>
          <button onClick={toggleSound} aria-label="こうかおんの オン・オフ" aria-pressed={soundEnabled}
            className={`tap w-16 h-10 rounded-full relative flex items-center px-1 transition-colors ${soundEnabled ? 'bg-brand' : 'bg-surface-3'}`}>
            <motion.span animate={{ x: soundEnabled ? 24 : 0 }} className="w-8 h-8 rounded-full shadow-sm bg-white block" />
          </button>
        </div>

        <JoinSettingsRow config={PORTAL} />
      </motion.div>
    </motion.div>
  );
};
