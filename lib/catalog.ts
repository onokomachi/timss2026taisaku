// ===== 色テーマ（アバターの円の色 = avatar_items / profiles.avatar_id に対応）=====
// 絵文字キャラクターは廃止。ユーザーの分身は「イニシャル円形アイコン」で、
// その円の色を avatar_id（= 色テーマID）で表す。統一感のある単色のみ。

export interface ColorTheme {
  id: string;
  name: string; // 子どもにわかる平易な言葉
  color: string; // 円の塗り
}

export const COLOR_THEMES: Record<string, ColorTheme> = {
  blue: { id: "blue", name: "ブルー", color: "#0071e3" },
  graphite: { id: "graphite", name: "グレー", color: "#48484a" },
  teal: { id: "teal", name: "ティール", color: "#0a9396" },
  indigo: { id: "indigo", name: "インディゴ", color: "#3a3a8c" },
  green: { id: "green", name: "グリーン", color: "#2d8a4e" },
  orange: { id: "orange", name: "オレンジ", color: "#c05600" },
  pink: { id: "pink", name: "ローズ", color: "#b03a6e" },
  purple: { id: "purple", name: "パープル", color: "#6b4ea0" },
};

export const DEFAULT_THEME = "blue";

export function themeColor(id: string | null | undefined): string {
  if (!id) return COLOR_THEMES[DEFAULT_THEME].color;
  return COLOR_THEMES[id]?.color ?? COLOR_THEMES[DEFAULT_THEME].color;
}

/** 名前の先頭1文字（イニシャル）を返す。空なら「あ」 */
export function initial(nickname: string | null | undefined): string {
  const n = (nickname ?? "").trim();
  return n ? Array.from(n)[0] : "あ";
}

// バッジ：絵文字をやめ、lucide アイコン名で統一（Profile 側でアイコンへ変換）
export const BADGE_INFO: Record<string, { name: string; icon: string; desc: string }> = {
  first_quiz: { name: "はじめの一歩", icon: "Flag", desc: "はじめてのチャレンジをクリア" },
  perfect: { name: "全問正解", icon: "CheckCheck", desc: "すべての問題に正解" },
  streak_10: { name: "10問連続", icon: "Zap", desc: "10問続けて正解" },
  score_1000: { name: "スコア1000", icon: "Award", desc: "ごうけいスコア1000を達成" },
};
