"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import * as api from "./api";
import type {
  FinishSessionResult,
  Profile,
  SubmitAnswerResult,
} from "./types";

/**
 * ゲーム全体の状態を一元管理する Zustand ストア。
 *
 * 設計方針（Supabase との分業）:
 *  - サーバ(Supabase)が「正データ」: コイン残高 / XP / スコア / 所持品 などは
 *    RPC の戻り値を“正”として反映する。
 *  - このストアは「クライアント状態 + 楽観的UI」: 画面表示やアニメ用に保持し、
 *    RPC 結果が返ったら必ず上書き同期する。
 *  - soundOn など端末ローカル設定だけ persist でローカル保存する。
 */
interface GameState {
  // server-truth (hydrate される値)
  profile: Profile | null;
  inventory: string[];
  badges: string[];
  ready: boolean;

  // client-only 設定
  soundOn: boolean;

  // actions
  init: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setProfile: (p: Profile | null) => void;
  applySubmit: (r: SubmitAnswerResult) => void;
  applyFinish: (r: FinishSessionResult) => void;
  applyBuy: (itemId: string, coins: number) => void;
  applyDaily: (coins: number) => void;
  toggleSound: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      profile: null,
      inventory: [],
      badges: [],
      ready: false,
      soundOn: true,

      // 起動時: 匿名サインイン → プロフィール・所持品・バッジを Supabase から hydrate
      init: async () => {
        await api.ensureSignedIn();
        const [profile, inventory, badges] = await Promise.all([
          api.getMyProfile(),
          api.getInventory(),
          api.getMyBadges(),
        ]);
        set({ profile, inventory, badges, ready: true });
      },

      refreshProfile: async () => {
        const profile = await api.getMyProfile();
        set({ profile });
      },

      setProfile: (p) => set({ profile: p }),

      // 採点 RPC の結果でウォレットを“正データ”に同期
      applySubmit: (r) =>
        set((s) =>
          s.profile
            ? {
                profile: {
                  ...s.profile,
                  coins: r.coins,
                  xp: r.xp,
                  level: r.level,
                  current_streak: r.current_streak,
                  best_streak: Math.max(s.profile.best_streak, r.current_streak),
                },
              }
            : {},
        ),

      applyFinish: (r) =>
        set((s) =>
          s.profile
            ? {
                profile: {
                  ...s.profile,
                  coins: r.coins,
                  level: r.level,
                  total_score: r.total_score,
                },
                badges: [...new Set([...s.badges, ...r.new_badges.map((b) => b.id)])],
              }
            : {},
        ),

      applyBuy: (itemId, coins) =>
        set((s) => ({
          inventory: [...new Set([...s.inventory, itemId])],
          profile: s.profile ? { ...s.profile, coins } : s.profile,
        })),

      applyDaily: (coins) =>
        set((s) => ({ profile: s.profile ? { ...s.profile, coins } : s.profile })),

      toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
    }),
    {
      name: "timss-game-prefs",
      storage: createJSONStorage(() => localStorage),
      // 端末ローカル設定だけ保存（サーバ正データは保存しない）
      partialize: (s) => ({ soundOn: s.soundOn }),
    },
  ),
);
