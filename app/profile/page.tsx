"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX, Pencil, Check } from "lucide-react";
import Hud from "@/components/Hud";
import BottomNav from "@/components/BottomNav";
import { useGameStore } from "@/lib/store";
import { updateProfileBasics } from "@/lib/api";
import { avatarEmoji, BADGE_INFO } from "@/lib/catalog";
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
    { label: "コイン", value: profile.coins, icon: "🪙" },
    { label: "レベル", value: profile.level, icon: "⭐" },
    { label: "ごうけいスコア", value: profile.total_score, icon: "🎯" },
    { label: "さいこう連続", value: profile.best_streak, icon: "🔥" },
  ];

  return (
    <div className="mx-auto max-w-2xl pb-28">
      <Hud />
      <div className="px-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mt-2 flex flex-col items-center p-6"
        >
          <div className="text-6xl">{avatarEmoji(profile.avatar_id)}</div>
          {editing ? (
            <div className="mt-3 flex items-center gap-2">
              <input
                value={name}
                maxLength={20}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border border-indigo-200 px-3 py-1.5 text-center font-bold outline-none"
              />
              <button onClick={saveName} className="rounded-xl bg-indigo-500 p-2 text-white">
                <Check size={18} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setName(profile.nickname);
                setEditing(true);
              }}
              className="mt-3 flex items-center gap-2 text-xl font-extrabold text-slate-800"
            >
              {profile.nickname} <Pencil size={15} className="text-slate-400" />
            </button>
          )}
          <p className="mt-1 text-sm text-slate-400">
            レベル {profile.level}・つぎまで {XP_PER_LEVEL - xpInLevel(profile.xp)} XP
          </p>
        </motion.div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="card flex items-center gap-3 p-4">
              <span className="text-3xl">{s.icon}</span>
              <div>
                <div className="text-xl font-extrabold text-slate-800 tabular-nums">{s.value}</div>
                <div className="text-xs font-bold text-slate-400">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-7 mb-3 text-lg font-extrabold text-slate-700">🎖️ バッジ</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {allBadges.map((id) => {
            const earned = badges.includes(id);
            const info = BADGE_INFO[id];
            return (
              <div
                key={id}
                className={`card flex flex-col items-center p-4 text-center ${
                  earned ? "" : "opacity-40 grayscale"
                }`}
              >
                <div className="text-4xl">{info.icon}</div>
                <div className="mt-1 text-xs font-bold text-slate-700">{info.name}</div>
                <div className="text-[10px] text-slate-400">{info.desc}</div>
              </div>
            );
          })}
        </div>

        <h2 className="mt-7 mb-3 text-lg font-extrabold text-slate-700">⚙️ せってい</h2>
        <button
          onClick={toggleSound}
          className="card flex w-full items-center justify-between p-4"
        >
          <span className="font-bold text-slate-700">こうかおん</span>
          <span className={`pill ${soundOn ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {soundOn ? "オン" : "オフ"}
          </span>
        </button>

        <p className="mt-8 text-center text-[11px] leading-relaxed text-slate-400">
          ※ 問題は TIMSS 公式問題ではなく、公式の評価枠組みにもとづくオリジナル練習問題です。<br />
          進ちょくはこの端末にひもづいて保存されます。
        </p>
      </div>
      <BottomNav />
    </div>
  );
}
