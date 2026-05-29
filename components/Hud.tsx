"use client";

import Link from "next/link";
import { useGameStore } from "@/lib/store";
import { avatarEmoji } from "@/lib/catalog";
import { xpInLevel, XP_PER_LEVEL } from "@/lib/types";

export default function Hud() {
  const profile = useGameStore((s) => s.profile);
  if (!profile) return null;

  const pct = Math.round((xpInLevel(profile.xp) / XP_PER_LEVEL) * 100);

  return (
    <div className="sticky top-0 z-30 mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3">
      <Link href="/profile" className="flex items-center gap-2 rounded-2xl bg-white/80 px-3 py-2 shadow backdrop-blur">
        <span className="text-2xl">{avatarEmoji(profile.avatar_id)}</span>
        <div className="leading-tight">
          <div className="max-w-24 truncate text-sm font-bold">{profile.nickname}</div>
          <div className="text-[11px] text-slate-500">Lv.{profile.level}</div>
        </div>
      </Link>

      <div className="flex-1">
        <div className="h-3 w-full overflow-hidden rounded-full bg-white/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-0.5 text-right text-[10px] font-bold text-slate-400">
          つぎのレベルまで {XP_PER_LEVEL - xpInLevel(profile.xp)} XP
        </div>
      </div>

      <div className="pill bg-amber-100 text-amber-700">
        <span>🪙</span>
        <span className="tabular-nums">{profile.coins}</span>
      </div>
    </div>
  );
}
