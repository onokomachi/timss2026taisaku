/** この端末の子どもの設定：いつ やる？・ずかん・見た知るカード（学級ポータルには送らない） */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type WhenPlay = 'morning' | 'break' | 'home';
export const WHEN_LABEL: Record<WhenPlay, string> = { morning: '朝', break: '休み時間', home: '家' };

interface ProfileState {
  onboarded: boolean;
  when: WhenPlay[];
  /** ずかんに入ったカード（理科のスキル id → 手に入れた時刻） */
  zukan: Record<string, number>;
  /** 知るカードを 見たスキル */
  knowSeen: string[];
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
      setWhen: (when) => set({ when, onboarded: true }),
      addCard: (skillId) => {
        if (get().zukan[skillId]) return false;
        set((s) => ({ zukan: { ...s.zukan, [skillId]: Date.now() } }));
        return true;
      },
      markKnow: (skillId) => set((s) => (s.knowSeen.includes(skillId) ? s : { knowSeen: [...s.knowSeen, skillId] })),
    }),
    { name: 'timss4_profile_v1', version: 1 },
  ),
);
