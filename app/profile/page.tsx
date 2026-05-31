"use client";

import { useState } from "react";
import { Pencil, Check } from "lucide-react";
import Hud from "@/components/Hud";
import BottomNav from "@/components/BottomNav";
import Avatar from "@/components/Avatar";
import BadgeIcon from "@/components/BadgeIcon";
import { useGameStore } from "@/lib/store";
import { updateProfileBasics } from "@/lib/api";
import { BADGE_INFO } from "@/lib/catalog";
import { xpInLevel, XP_PER_LEVEL } from "@/lib/types";

export default function ProfilePage() {
  const profile = useGameStore((s) => s.profile);
  const badges = useGameStore((s) => s.badges);
  const setProfile = useGameStore((s) => s.setProfile);
  const soundOn = useGameStore((s) => s.soundOn);
  const toggleSound = useGameStore((s) => s.toggleSound);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.nickname ?? "");

  if (!profile) return null;

  const saveName = async () => {
    const n = name.trim();
    if (!n) return;
    setProfile({ ...profile, nickname: n });
    setEditing(false);
    try {
      await updateProfileBasics(n, profile.avatar_id);
    } catch (e) {
      console.error(e);
    }
  };

  const allBadges = Object.keys(BADGE_INFO);
  const stats = [
    { label: "コイン", value: profile.coins },
    { label: "レベル", value: profile.level },
    { label: "ごうけいスコア", value: profile.total_score },
    { label: "さいこう連続", value: profile.best_streak },
  ];

  return (
    <div className="mx-auto max-w-2xl pb-24">
      <Hud />
      <div className="px-5">
        {/* プロフィール */}
        <div className="card mt-2 flex flex-col items-center p-7">
          <Avatar nickname={profile.nickname} themeId={profile.avatar_id} size={72} />
          {editing ? (
            <div className="mt-4 flex items-center gap-2">
              <input
                value={name}
                maxLength={20}
                onChange={(e) => setName(e.target.value)}
                className="field max-w-44 py-2 text-center text-base"
              />
              <button
                onClick={saveName}
                aria-label="保存"
                className="rounded-xl bg-[var(--color-accent)] p-2.5 text-white"
              >
                <Check size={18} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setName(profile.nickname);
                setEditing(true);
              }}
              className="mt-4 flex items-center gap-1.5 text-xl font-semibold text-[var(--color-ink)]"
            >
              {profile.nickname}
              <Pencil size={14} className="text-[var(--color-ink-3)]" />
            </button>
          )}
          <p className="mt-1 text-sm text-[var(--color-ink-2)]">
            レベル {profile.level}・つぎまで {XP_PER_LEVEL - xpInLevel(profile.xp)} ポイント
          </p>
        </div>

        {/* スタッツ */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="card p-4">
              <div className="text-2xl font-semibold tabular-nums text-[var(--color-ink)]">
                {s.value}
              </div>
              <div className="mt-0.5 text-xs text-[var(--color-ink-2)]">{s.label}</div>
            </div>
          ))}
        </div>

        {/* バッジ */}
        <h2 className="mt-8 mb-3 text-sm font-semibold text-[var(--color-ink-2)]">バッジ</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {allBadges.map((id) => {
            const earned = badges.includes(id);
            const info = BADGE_INFO[id];
            return (
              <div
                key={id}
                className={`card flex flex-col items-center p-4 text-center ${earned ? "" : "opacity-40"}`}
              >
                <BadgeIcon
                  name={info.icon}
                  size={24}
                  className={earned ? "text-[var(--color-accent)]" : "text-[var(--color-ink-3)]"}
                />
                <div className="mt-2 text-xs font-medium text-[var(--color-ink)]">{info.name}</div>
                <div className="mt-0.5 text-[10px] leading-tight text-[var(--color-ink-3)]">
                  {info.desc}
                </div>
              </div>
            );
          })}
        </div>

        {/* 設定 */}
        <h2 className="mt-8 mb-3 text-sm font-semibold text-[var(--color-ink-2)]">設定</h2>
        <button
          onClick={toggleSound}
          className="card flex w-full items-center justify-between p-4"
        >
          <span className="font-medium text-[var(--color-ink)]">こうか音</span>
          <span className="text-sm font-medium text-[var(--color-ink-2)]">
            {soundOn ? "オン" : "オフ"}
          </span>
        </button>

        <p className="mt-8 text-center text-xs leading-relaxed text-[var(--color-ink-3)]">
          問題はTIMSSの公式問題ではなく、公式の評価枠組みにもとづくオリジナル練習問題です。
          <br />
          進ちょくはこの端末に保存されます。
        </p>
      </div>
      <BottomNav />
    </div>
  );
}
