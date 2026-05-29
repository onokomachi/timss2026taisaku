"use client";

import { supabase } from "./supabase";
import type { Json } from "./database.types";
import type {
  FinishSessionResult,
  Profile,
  QuizMode,
  StartSessionResult,
  SubmitAnswerResult,
} from "./types";

/** 匿名サインイン（未ログインなら新規に匿名ユーザーを作る） */
export async function ensureSignedIn() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user;
  const { data: signed, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return signed.user!;
}

/** 自分のプロフィールを取得（なければ null） */
export async function getMyProfile(): Promise<Profile | null> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

/** プロフィール新規作成（オンボーディング） */
export async function createProfile(nickname: string, avatarId: string): Promise<Profile> {
  const user = await ensureSignedIn();
  const { data, error } = await supabase
    .from("profiles")
    .insert({ id: user.id, nickname, avatar_id: avatarId })
    .select("*")
    .single();
  if (error) throw error;
  // スターターアバターを所持品に追加
  await supabase.from("user_inventory").insert({ user_id: user.id, item_id: avatarId }).then(() => {});
  return data as Profile;
}

/** 安全なプロフィール項目だけ更新（ニックネーム・アバター） */
export async function updateProfileBasics(nickname: string, avatarId: string) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("not signed in");
  const { error } = await supabase
    .from("profiles")
    .update({ nickname, avatar_id: avatarId })
    .eq("id", auth.user.id);
  if (error) throw error;
}

export async function startSession(mode: QuizMode, count = 10): Promise<StartSessionResult> {
  const { data, error } = await supabase.rpc("start_session", { p_mode: mode, p_count: count });
  if (error) throw error;
  return data as unknown as StartSessionResult;
}

export async function submitAnswer(
  sessionId: string,
  questionId: number,
  response: Record<string, unknown>,
  timeMs: number,
): Promise<SubmitAnswerResult> {
  const { data, error } = await supabase.rpc("submit_answer", {
    p_session_id: sessionId,
    p_question_id: questionId,
    p_response: response as Json,
    p_time_ms: timeMs,
  });
  if (error) throw error;
  return data as unknown as SubmitAnswerResult;
}

export async function finishSession(sessionId: string): Promise<FinishSessionResult> {
  const { data, error } = await supabase.rpc("finish_session", { p_session_id: sessionId });
  if (error) throw error;
  return data as unknown as FinishSessionResult;
}

export async function buyItem(itemId: string) {
  const { data, error } = await supabase.rpc("buy_item", { p_item_id: itemId });
  if (error) throw error;
  return data as unknown as { item_id: string; coins: number };
}

export async function claimDailyReward() {
  const { data, error } = await supabase.rpc("claim_daily_reward");
  if (error) throw error;
  return data as unknown as { bonus_coins: number; coins: number };
}

export async function getInventory(): Promise<string[]> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data, error } = await supabase.from("user_inventory").select("item_id");
  if (error) throw error;
  return (data ?? []).map((r) => r.item_id);
}

export async function getMyBadges(): Promise<string[]> {
  const { data, error } = await supabase.from("user_badges").select("badge_id");
  if (error) throw error;
  return (data ?? []).map((r) => r.badge_id);
}
