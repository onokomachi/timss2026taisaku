"use client";

import Link from "next/link";
import { Circle } from "lucide-react";
import { useGameStore } from "@/lib/store";
import Avatar from "@/components/Avatar";
import CountUp from "@/components/CountUp";
import { xpInLevel, XP_PER_LEVEL } from "@/lib/types";

export default function Hud() {
  const profile = useGameStore((s) => s.profile);
  if (!profile) return null;

  const pct = Math.round((xpInLevel(profile.xp) / XP_PER_LEVEL) * 100);

  return (
    <header className="glass glass-edge sticky top-0 z-30 mx-auto mt-3 flex w-[calc(100%-1.5rem)] max-w-2xl items-center gap-3 rounded-2xl px-4 py-2.5">
      <Link href="/profile" className="flex items-center gap-2.5 transition-transform active:scale-95">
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
            className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-700 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <span className="chip">
        <Circle size={14} className="fill-[var(--color-accent)] text-[var(--color-accent)]" />
        <CountUp value={profile.coins} duration={700} className="tabular-nums" />
      </span>
    </header>
  );
}
