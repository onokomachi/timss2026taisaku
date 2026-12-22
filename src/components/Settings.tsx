/** せってい：もじの おおきさ・こうかおん・いつ やる？・名乗り */
import React from 'react';
import { motion } from 'motion/react';
import { X, Music, Music2, Check } from 'lucide-react';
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
      className="fixed inset-0 z-[200] bg-slate-900/30 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <motion.div initial={{ scale: 0.97, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.97, y: 12 }} onClick={(e) => e.stopPropagation()}
        role="dialog" aria-modal="true" aria-label="せってい"
        style={{ background: 'linear-gradient(140deg, rgba(255,255,255,.94), rgba(240,245,253,.86))' }}
        className="glass p-5 sm:p-6 max-w-lg w-full my-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-black text-content">せってい</h2>
          <button onClick={onClose} className="nm-raised nm-sm !rounded-full min-h-[48px] min-w-[48px] text-content flex items-center justify-center" aria-label="とじる"><X size={24} /></button>
        </div>

        <div className="mb-5">
          <div className="text-sm font-black text-muted mb-2">もじの おおきさ</div>
          <div className="grid grid-cols-3 gap-3">
            {FONTS.map((f) => {
              const on = fontScale === f.id;
              return (
                <button key={f.id} onClick={() => setFontScale(f.id)} aria-pressed={on}
                  className={`relative min-h-[76px] p-2 !rounded-2xl whitespace-normal ${on ? 'nm-selected' : 'nm-raised nm-sm'}`}>
                  {on && <Check size={18} strokeWidth={3.5} className="absolute top-2 right-2" aria-hidden />}
                  <span className={`block font-black ${on ? 'text-white' : 'text-content'} ${f.sample}`}>あ</span>
                  <span className={`text-xs font-bold leading-tight ${on ? 'text-white' : 'text-muted'}`}>{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-5">
          <div className="text-sm font-black text-muted mb-2">いつ やる？（いくつでも）</div>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(WHEN_LABEL) as WhenPlay[]).map((w) => {
              const on = when.includes(w);
              return (
                <button key={w} onClick={() => toggle(w)} aria-pressed={on}
                  className={`min-h-[48px] min-w-[72px] px-5 !rounded-full font-black inline-flex items-center justify-center gap-1.5 ${on ? 'nm-selected' : 'nm-raised nm-sm text-content'}`}>
                  {on && <Check size={18} strokeWidth={3.5} aria-hidden />}{WHEN_LABEL[w]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="nm-inset flex items-center justify-between gap-3 p-4 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            {soundEnabled ? <Music className="text-brand shrink-0" /> : <Music2 className="text-faint shrink-0" />}
            <div className="min-w-0">
              <div className="font-bold text-content">こうかおん</div>
              <div className="text-sm text-muted">せいかいや クリアの 音を ならします。</div>
            </div>
          </div>
          <button onClick={toggleSound} aria-label="こうかおんの オン・オフ" aria-pressed={soundEnabled}
            className={`tap w-16 shrink-0 rounded-full relative flex items-center px-1 ${soundEnabled ? 'bg-brand' : 'bg-surface-3 border-2 border-faint !px-0.5'}`}>
            <motion.span animate={{ x: soundEnabled ? 24 : 0 }} className={`w-8 h-8 rounded-full shadow-sm flex items-center justify-center ${soundEnabled ? 'bg-white text-brand' : 'bg-faint'}`}>
              {soundEnabled && <Check size={18} strokeWidth={3.5} aria-hidden />}
            </motion.span>
          </button>
        </div>

        <div className="join-row">
          <JoinSettingsRow config={PORTAL} />
        </div>
      </motion.div>
    </motion.div>
  );
};
