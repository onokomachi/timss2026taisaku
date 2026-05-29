// アプリ内で使うドメイン型（RPC の戻り値 JSON の形をここで定義）

export type QuestionFormat = "mc" | "numeric" | "interactive";

export interface QuizOption {
  id: number;
  label: string;
  body_ja: string;
}

export interface QuizQuestion {
  id: number;
  format: QuestionFormat;
  stem_ja: string;
  assets: unknown | null;
  difficulty: number;
  coin_reward: number;
  xp_reward: number;
  unit: string | null;
  options: QuizOption[];
}

export interface StartSessionResult {
  session_id: string;
  questions: QuizQuestion[];
}

export interface SubmitAnswerResult {
  is_correct: boolean;
  correct_option_id: number | null;
  correct_value: number | null;
  coins_awarded: number;
  streak_bonus: number;
  coins: number;
  xp: number;
  level: number;
  current_streak: number;
  solution_ja: string | null;
}

export interface NewBadge {
  id: string;
  name_ja: string;
  icon: string;
}

export interface AreaBreakdown {
  name: string;
  correct: number;
  total: number;
}

export interface FinishSessionResult {
  score: number;
  correct_count: number;
  total_count: number;
  coins_earned: number;
  perfect_bonus: number;
  coins: number;
  total_score: number;
  level: number;
  new_badges: NewBadge[];
  breakdown: AreaBreakdown[];
}

export interface Profile {
  id: string;
  nickname: string;
  avatar_id: string;
  coins: number;
  xp: number;
  level: number;
  total_score: number;
  current_streak: number;
  best_streak: number;
}

export type QuizMode = "practice" | "challenge" | "daily";

// レベルアップに必要なXP（100XP/レベル）
export const XP_PER_LEVEL = 100;
export const xpInLevel = (xp: number) => xp % XP_PER_LEVEL;
export const xpToNext = (xp: number) => XP_PER_LEVEL - xpInLevel(xp);
