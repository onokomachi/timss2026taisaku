/** 表示・効果音の設定（この端末だけ）。 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light';
export type FontScale = 'normal' | 'large' | 'xlarge';

interface SettingsState {
  theme: Theme;
  fontScale: FontScale;
  soundEnabled: boolean;
  setFontScale: (s: FontScale) => void;
  toggleSound: () => void;
}

export const FONT_SCALE_PX: Record<FontScale, string> = { normal: '16px', large: '18px', xlarge: '20px' };

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'light',
      fontScale: 'normal',
      soundEnabled: true,
      setFontScale: (fontScale) => set({ fontScale }),
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
    }),
    { name: 'timss4_settings_v1', version: 1 },
  ),
);
