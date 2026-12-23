/**
 * 学習の記録。スキルごとの習熟（mastery）・復習の予定（review：Leitner 1・3・7・14・30日）・直近の出来事（logs）。
 * 保存先は progressRepository（localStorage → 学級ポータル）。答えの値・問題の数字は残さない。
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { scheduleAfterResult, type ReviewState } from 'learning-app-kit/review';
import { getProgressStorage } from '../services/progressRepository';

export type ModuleId = 'today' | 'explore' | 'mock-math' | 'mock-sci' | 'psi-ensoku' | 'psi-mebae';

export interface ResultRecord {
  id: string;
  ts: number;
  moduleId: ModuleId;
  /** 例：'wn-place'・'bl-living'・'mock-math'・'psi-ensoku'（カタログの skill_id と同じ文字列） */
  skillId: string;
  label: string;
  /** 1回めで正解できたか */
  correct: boolean;
  mistakes?: number;
  /** 最初のまちがいの型（missTypes.ts の名前） */
  missType?: string;
  missAnswer?: string;
  /** ヒントを 見て 正解した（△）。この端末だけの 印（correct は false。ポータルへは 送らない） */
  helped?: boolean;
  abandoned?: boolean;
  /** 本番もぎ・たんけん課題：どのスキルが ○ か × か（数字・答えは入れない） */
  detail?: { items: { s: string; c: 0 | 1 }[] };
}

export interface SkillMastery { attempts: number; corrects: number; perfectStreak?: number }

const dayOf = (ts: number) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const todayKey = () => dayOf(Date.now());

interface ProgressState {
  logs: ResultRecord[];
  mastery: Record<string, SkillMastery>;
  review: Record<string, ReviewState>;
  dailyGoal: number;
  /** やった日（YYYY-MM-DD。直近60日。連続日数の計算はしない） */
  days: string[];
  recordResult: (rec: Omit<ResultRecord, 'id' | 'ts'>) => void;
  getMastery: (skillId: string) => number;
  getMasteryStreak: (skillId: string) => number;
  getTodayCount: () => number;
  setDailyGoal: (n: number) => void;
  reset: () => void;
}

const isRecordOnly = (m: ModuleId) => m.startsWith('mock-') || m.startsWith('psi-');

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      logs: [],
      mastery: {},
      review: {},
      dailyGoal: 5,
      days: [],

      recordResult: (rec) => {
        set((state) => {
          const entry: ResultRecord = { ...rec, id: crypto.randomUUID(), ts: Date.now() };
          const logs = [entry, ...state.logs].slice(0, 200);
          // とちゅうでやめた記録は 分析のために残すだけ。習熟・復習の予定は動かさない
          if (rec.abandoned) return { logs };
          const prev = state.mastery[rec.skillId] ?? { attempts: 0, corrects: 0, perfectStreak: 0 };
          const mastery = {
            ...state.mastery,
            [rec.skillId]: {
              attempts: prev.attempts + 1,
              corrects: prev.corrects + (rec.correct ? 1 : 0),
              // △は れんぞくノーミスを ふやさないし、0にも もどさない。復習は まちがいと 同じ（あした もう一度）
              perfectStreak: rec.correct ? Math.min((prev.perfectStreak ?? 0) + 1, 5) : rec.helped ? prev.perfectStreak ?? 0 : 0,
            },
          };
          // 本番もぎ・たんけん課題は「復習で戻る先」にならない
          const review = isRecordOnly(rec.moduleId) ? state.review : { ...state.review, [rec.skillId]: scheduleAfterResult(state.review[rec.skillId], rec.correct) };
          const t = todayKey();
          const days = state.days.includes(t) ? state.days : [...state.days, t].slice(-60);
          return { logs, mastery, review, days };
        });
      },

      getMastery: (skillId) => { const m = get().mastery[skillId]; return !m || m.attempts === 0 ? 0 : m.corrects / m.attempts; },
      getMasteryStreak: (skillId) => Math.min((get().mastery[skillId]?.perfectStreak ?? 0) / 5, 1),
      getTodayCount: () => {
        const t = todayKey();
        return get().logs.filter((l) => dayOf(l.ts) === t && (l.correct || l.helped) && !isRecordOnly(l.moduleId)).length;
      },
      setDailyGoal: (n) => set({ dailyGoal: n }),
      reset: () => set({ logs: [], mastery: {}, review: {}, days: [] }),
    }),
    { name: 'timss4_progress_v1', version: 1, storage: createJSONStorage(() => getProgressStorage()) },
  ),
);
