// アバター/装飾の絵文字マッピング（DB の avatar_items.id と対応）
export const AVATAR_EMOJI: Record<string, string> = {
  fox: "🦊",
  panda: "🐼",
  lion: "🦁",
  unicorn: "🦄",
  dragon: "🐲",
  robot: "🤖",
};

export const ITEM_EMOJI: Record<string, string> = {
  ...AVATAR_EMOJI,
  frame_gold: "🟡",
  frame_star: "⭐",
  bg_space: "🌌",
  bg_rainbow: "🌈",
};

export function avatarEmoji(id: string | null | undefined): string {
  if (!id) return "🦊";
  return AVATAR_EMOJI[id] ?? "🦊";
}

// オンボーディングで選べる無料アバター（fox）＋見本表示
export const STARTER_AVATARS = ["fox", "panda", "lion", "unicorn", "dragon", "robot"];

export const BADGE_INFO: Record<string, { name: string; icon: string; desc: string }> = {
  first_quiz: { name: "はじめの一歩", icon: "🎉", desc: "はじめてクイズをクリア" },
  perfect: { name: "パーフェクト", icon: "💯", desc: "全問正解した" },
  streak_10: { name: "連続マスター", icon: "🔥", desc: "10問連続で正解" },
  score_1000: { name: "スコア1000", icon: "🏆", desc: "累計スコア1000達成" },
};
