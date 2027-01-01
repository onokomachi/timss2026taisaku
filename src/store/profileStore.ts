/** この端末の子どもの設定：いつ やる？・ずかん・見た知るカード・くらべる国（学級ポータルには送らない） */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { studentStorage } from 'learning-app-kit/sync';

export type WhenPlay = 'morning' | 'break' | 'home';
export const WHEN_LABEL: Record<WhenPlay, string> = { morning: '朝', break: '休み時間', home: '家' };

interface ProfileState {
  onboarded: boolean;
  when: WhenPlay[];
  /** ずかんに入ったカード（理科のスキル id → 手に入れた時刻） */
  zukan: Record<string, number>;
  /** 知るカードを 見たスキル */
  knowSeen: string[];
  /** 「せかいの 中の きみ」で くらべる国（content/world.ts の id）。えらぶまでは 無し（＝日本） */
  worldCountry?: string;
  setWorldCountry: (id: string) => void;
  setWhen: (w: WhenPlay[]) => void;
  addCard: (skillId: string) => boolean;
  markKnow: (skillId: string) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      onboarded: false,
      when: [],
      zukan: {},
      knowSeen: [],
      setWorldCountry: (worldCountry) => set({ worldCountry }),
      setWhen: (when) => set({ when, onboarded: true }),
      addCard: (skillId) => {
        if (get().zukan[skillId]) return false;
        set((s) => ({ zukan: { ...s.zukan, [skillId]: Date.now() } }));
        return true;
      },
      markKnow: (skillId) => set((s) => (s.knowSeen.includes(skillId) ? s : { knowSeen: [...s.knowSeen, skillId] })),
    }),
    // 子どもごとに分けて保存する（1台で番号を変えても まざらない）
    { name: 'timss4_profile_v1', version: 1, storage: createJSONStorage(() => studentStorage) },
  ),
);
