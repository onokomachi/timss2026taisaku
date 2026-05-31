"use client";

import Link from "next/link";
import { Circle } from "lucide-react";
import { useGameStore } from "@/lib/store";
import Avatar from "@/components/Avatar";
import { xpInLevel, XP_PER_LEVEL } from "@/lib/types";

export default function Hud() {
  const profile = useGameStore((s) => s.profile);
  if (!profile) return null;

  const pct = Math.round((xpInLevel(profile.xp) / XP_PER_LEVEL) * 100);

  return (
    <header className="sticky top-0 z-30 mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3">
      <Link href="/profile" className="flex items-center gap-2.5">
        <Avatar nickname={profile.nickname} themeId={profile.avatar_id} size={38} />
        <div className="leading-tight">
          <div className="max-w-28 truncate text-sm font-semibold text-[var(--color-ink)]">
            {profile.nickname}
          </div>
          <div className="text-[11px] text-[var(--color-ink-3)]">レベル {profile.level}</div>
        </div>
      </Link>

      <div className="flex-1">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-line)]">
          <div
            className="h-full rounded-full bg-[var(--color-accent)] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <span className="chip">
        <Circle size={14} className="fill-[var(--color-accent)] text-[var(--color-accent)]" />
        <span className="tabular-nums">{profile.coins}</span>
      </span>
    </header>
  );
}
