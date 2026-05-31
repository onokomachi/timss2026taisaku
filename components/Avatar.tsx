"use client";

import { initial, themeColor } from "@/lib/catalog";

/**
 * ユーザーの分身。絵文字キャラクターは使わず、
 * 名前のイニシャルを単色の円に表示する（Apple/Gmail 的）。
 */
export default function Avatar({
  nickname,
  themeId,
  size = 40,
}: {
  nickname: string | null | undefined;
  themeId: string | null | undefined;
  size?: number;
}) {
  const bg = themeColor(themeId);
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white select-none"
      style={{
        width: size,
        height: size,
        background: bg,
        fontSize: size * 0.42,
        lineHeight: 1,
      }}
    >
      {initial(nickname)}
    </span>
  );
}
