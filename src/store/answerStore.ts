/**
 * 1問ごとの できた／まだ（この端末だけ。学級ポータルには 送らない。送る記録の形は progressStore のまま）。
 * 「がくしゅうの きろく」の 分析と「世界の めやす」に使う。答えの値・問題の数字は 残さない。
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { studentStorage } from 'learning-app-kit/sync';
import type { Cog } from '../content/types';

export interface Answer1 {
  /** 時刻 */ t: number;
  /** スキル id */ s: string;
  /** 難しさ */ l: 1 | 2 | 3;
  /** 知る K・使う A・考える R */ g: Cog;
  /** できた 1・まだ 0 */ c: 0 | 1;
  /** ヒントを 見て できた（△）。分析では はんぶん と 数える */ h?: 1;
}
/** 本番もぎ 1回・1教科ぶん */
export interface MockRun { t: number; b: 'math' | 'sci'; items: Answer1[] }

interface AnswerState {
  answers: Answer1[];
  mocks: MockRun[];
  add: (a: Omit<Answer1, 't'>) => void;
  addMock: (b: 'math' | 'sci', items: Omit<Answer1, 't'>[]) => void;
}

const MAX = 1500, MAX_MOCK = 40;

export const useAnswerStore = create<AnswerState>()(
  persist(
    (set) => ({
      answers: [],
      mocks: [],
      add: (a) => set((s) => ({ answers: [...s.answers, { ...a, t: Date.now() }].slice(-MAX) })),
      addMock: (b, items) => set((s) => {
        const t = Date.now();
        const list = items.map((x) => ({ ...x, t }));
        return { answers: [...s.answers, ...list].slice(-MAX), mocks: [...s.mocks, { t, b, items: list }].slice(-MAX_MOCK) };
      }),
    }),
    // 子どもごとに分けて保存する（1台で番号を変えても まざらない）
    { name: 'timss4_answers_v1', version: 1, storage: createJSONStorage(() => studentStorage) },
  ),
);

/** 世界の めやすに 使う 答え：さいきん 3回ぶんの 本番もぎ */
export const recentMockItems = (mocks: readonly MockRun[], b: 'math' | 'sci', upTo = Infinity) =>
  mocks.filter((m) => m.b === b).slice(0, upTo === Infinity ? undefined : upTo).slice(-3).flatMap((m) => m.items);
