export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      attempts: {
        Row: {
          answered_at: string
          id: number
          is_correct: boolean
          question_id: number
          response: Json | null
          session_id: string
          time_ms: number | null
          user_id: string
        }
        Insert: {
          answered_at?: string
          id?: never
          is_correct: boolean
          question_id: number
          response?: Json | null
          session_id: string
          time_ms?: number | null
          user_id: string
        }
        Update: {
          answered_at?: string
          id?: never
          is_correct?: boolean
          question_id?: number
          response?: Json | null
          session_id?: string
          time_ms?: number | null
          user_id?: string
        }
        Relationships: []
      }
      avatar_items: {
        Row: {
          category: string
          emoji: string | null
          id: string
          name_ja: string
          price_coins: number
          sort_order: number
        }
        Insert: {
          category: string
          emoji?: string | null
          id: string
          name_ja: string
          price_coins?: number
          sort_order?: number
        }
        Update: {
          category?: string
          emoji?: string | null
          id?: string
          name_ja?: string
          price_coins?: number
          sort_order?: number
        }
        Relationships: []
      }
      badges: {
        Row: {
          coin_reward: number
          description_ja: string
          icon: string
          id: string
          name_ja: string
        }
        Insert: {
          coin_reward?: number
          description_ja: string
          icon: string
          id: string
          name_ja: string
        }
        Update: {
          coin_reward?: number
          description_ja?: string
          icon?: string
          id?: string
          name_ja?: string
        }
        Relationships: []
      }
      cognitive_domains: {
        Row: { code: string; id: number; name_ja: string; target_ratio: number }
        Insert: { code: string; id?: never; name_ja: string; target_ratio?: number }
        Update: { code?: string; id?: never; name_ja?: string; target_ratio?: number }
        Relationships: []
      }
      coin_ledger: {
        Row: {
          created_at: string
          delta: number
          id: number
          reason: string
          ref_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          delta: number
          id?: never
          reason: string
          ref_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          delta?: number
          id?: never
          reason?: string
          ref_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      content_domains: {
        Row: { code: string; id: number; name_ja: string; subject_id: number; target_ratio: number }
        Insert: { code: string; id?: never; name_ja: string; subject_id: number; target_ratio?: number }
        Update: { code?: string; id?: never; name_ja?: string; subject_id?: number; target_ratio?: number }
        Relationships: []
      }
      daily_challenges: {
        Row: { bonus_coins: number; challenge_date: string; question_ids: number[] }
        Insert: { bonus_coins?: number; challenge_date: string; question_ids: number[] }
        Update: { bonus_coins?: number; challenge_date?: string; question_ids?: number[] }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_id: string
          best_streak: number
          coins: number
          created_at: string
          current_streak: number
          id: string
          level: number
          nickname: string
          total_score: number
          updated_at: string
          xp: number
        }
        Insert: {
          avatar_id?: string
          best_streak?: number
          coins?: number
          created_at?: string
          current_streak?: number
          id: string
          level?: number
          nickname: string
          total_score?: number
          updated_at?: string
          xp?: number
        }
        Update: {
          avatar_id?: string
          best_streak?: number
          coins?: number
          created_at?: string
          current_streak?: number
          id?: string
          level?: number
          nickname?: string
          total_score?: number
          updated_at?: string
          xp?: number
        }
        Relationships: []
      }
      question_answers: {
        Row: { correct_value: number; question_id: number; tolerance: number; unit: string | null }
        Insert: { correct_value: number; question_id: number; tolerance?: number; unit?: string | null }
        Update: { correct_value?: number; question_id?: number; tolerance?: number; unit?: string | null }
        Relationships: []
      }
      question_options: {
        Row: {
          body_ja: string
          id: number
          is_correct: boolean
          label: string
          question_id: number
          sort_order: number
        }
        Insert: {
          body_ja: string
          id?: never
          is_correct?: boolean
          label: string
          question_id: number
          sort_order?: number
        }
        Update: {
          body_ja?: string
          id?: never
          is_correct?: boolean
          label?: string
          question_id?: number
          sort_order?: number
        }
        Relationships: []
      }
      questions: {
        Row: {
          assets: Json | null
          cognitive_domain_id: number
          coin_reward: number
          content_domain_id: number
          created_at: string
          difficulty: number
          external_id: string
          format: string
          id: number
          is_active: boolean
          solution_ja: string | null
          stem_ja: string
          subject_id: number
          xp_reward: number
        }
        Insert: {
          assets?: Json | null
          cognitive_domain_id: number
          coin_reward?: number
          content_domain_id: number
          created_at?: string
          difficulty?: number
          external_id: string
          format: string
          id?: never
          is_active?: boolean
          solution_ja?: string | null
          stem_ja: string
          subject_id: number
          xp_reward?: number
        }
        Update: {
          assets?: Json | null
          cognitive_domain_id?: number
          coin_reward?: number
          content_domain_id?: number
          created_at?: string
          difficulty?: number
          external_id?: string
          format?: string
          id?: never
          is_active?: boolean
          solution_ja?: string | null
          stem_ja?: string
          subject_id?: number
          xp_reward?: number
        }
        Relationships: []
      }
      quiz_sessions: {
        Row: {
          coins_earned: number
          correct_count: number
          finished_at: string | null
          id: string
          mode: string
          question_ids: number[]
          score: number
          started_at: string
          total_count: number
          user_id: string
        }
        Insert: {
          coins_earned?: number
          correct_count?: number
          finished_at?: string | null
          id?: string
          mode: string
          question_ids?: number[]
          score?: number
          started_at?: string
          total_count?: number
          user_id: string
        }
        Update: {
          coins_earned?: number
          correct_count?: number
          finished_at?: string | null
          id?: string
          mode?: string
          question_ids?: number[]
          score?: number
          started_at?: string
          total_count?: number
          user_id?: string
        }
        Relationships: []
      }
      subjects: {
        Row: { code: string; id: number; name_ja: string; sort_order: number }
        Insert: { code: string; id?: never; name_ja: string; sort_order?: number }
        Update: { code?: string; id?: never; name_ja?: string; sort_order?: number }
        Relationships: []
      }
      user_badges: {
        Row: { badge_id: string; earned_at: string; user_id: string }
        Insert: { badge_id: string; earned_at?: string; user_id: string }
        Update: { badge_id?: string; earned_at?: string; user_id?: string }
        Relationships: []
      }
      user_daily_progress: {
        Row: {
          challenge_date: string
          claimed: boolean
          completed: boolean
          completed_at: string | null
          user_id: string
        }
        Insert: {
          challenge_date: string
          claimed?: boolean
          completed?: boolean
          completed_at?: string | null
          user_id: string
        }
        Update: {
          challenge_date?: string
          claimed?: boolean
          completed?: boolean
          completed_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_inventory: {
        Row: { acquired_at: string; item_id: string; user_id: string }
        Insert: { acquired_at?: string; item_id: string; user_id: string }
        Update: { acquired_at?: string; item_id?: string; user_id?: string }
        Relationships: []
      }
    }
    Views: {
      leaderboard: {
        Row: {
          avatar_id: string | null
          best_streak: number | null
          id: string | null
          level: number | null
          nickname: string | null
          rank: number | null
          total_score: number | null
        }
        Relationships: []
      }
      v_question_options: {
        Row: {
          body_ja: string | null
          id: number | null
          label: string | null
          question_id: number | null
          sort_order: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      buy_item: { Args: { p_item_id: string }; Returns: Json }
      claim_daily_reward: { Args: Record<string, never>; Returns: Json }
      finish_session: { Args: { p_session_id: string }; Returns: Json }
      get_weekly_leaderboard: {
        Args: { p_limit?: number }
        Returns: {
          avatar_id: string
          id: string
          level: number
          nickname: string
          rank: number
          weekly_score: number
        }[]
      }
      level_for_xp: { Args: { p_xp: number }; Returns: number }
      start_session: { Args: { p_count?: number; p_mode: string }; Returns: Json }
      submit_answer: {
        Args: { p_question_id: number; p_response: Json; p_session_id: string; p_time_ms?: number }
        Returns: Json
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
