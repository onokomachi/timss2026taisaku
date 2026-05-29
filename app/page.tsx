"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Flame, Star, Zap, CalendarDays } from "lucide-react";
import Hud from "@/components/Hud";
import BottomNav from "@/components/BottomNav";
import { useGameStore } from "@/lib/store";

export default function HomePage() {
  const profile = useGameStore((s) => s.profile);
  const router = useRouter();
  if (!profile) return null;

  const modes = [
    {
      key: "challenge",
      title: "チャレンジモード",
      desc: "10問にちょうせん！スコアをかせごう",
      emoji: "🚀",
      gradient: "from-indigo-500 to-violet-600",
      href: "/play?mode=challenge",
    },
    {
      key: "practice",
      title: "れんしゅうモード",
      desc: "じっくり10問。きそをかためよう",
      emoji: "📘",
      gradient: "from-emerald-500 to-teal-600",
      href: "/play?mode=practice",
    },
    {
      key: "daily",
      title: "デイリーチャレンジ",
      desc: "1日1回。クリアでボーナスコイン！",
      emoji: "🗓️",
      gradient: "from-amber-500 to-orange-600",
      href: "/play?mode=daily",
    },
  ];

  return (
    <div className="mx-auto max-w-2xl pb-28">
      <Hud />

      <div className="px-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mt-2 flex items-center justify-between p-5"
        >
          <div>
            <p className="text-sm text-slate-500">こんにちは</p>
            <p className="text-xl font-extrabold text-indigo-700">{profile.nickname} さん</p>
          </div>
          <div className="flex gap-2">
            <div className="pill bg-rose-100 text-rose-600">
              <Flame size={16} /> {profile.current_streak}
            </div>
            <div className="pill bg-indigo-100 text-indigo-600">
              <Star size={16} /> {profile.total_score}
            </div>
          </div>
        </motion.div>

        <h2 className="mt-7 mb-3 flex items-center gap-2 text-lg font-extrabold text-slate-700">
          <Zap size={20} className="text-amber-500" /> モードをえらぶ
        </h2>

        <div className="space-y-3">
          {modes.map((m, i) => (
            <motion.button
              key={m.key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
              onClick={() => router.push(m.href)}
              className={`flex w-full items-center gap-4 rounded-3xl bg-gradient-to-r ${m.gradient} p-5 text-left text-white shadow-lg transition-transform active:scale-[0.98]`}
            >
              <span className="text-4xl">{m.emoji}</span>
              <span className="flex-1">
                <span className="block text-lg font-extrabold">{m.title}</span>
                <span className="block text-sm text-white/85">{m.desc}</span>
              </span>
              {m.key === "daily" && <CalendarDays className="opacity-80" />}
            </motion.button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link href="/leaderboard" className="card flex items-center gap-3 p-4">
            <span className="text-3xl">🏆</span>
            <span className="font-bold text-slate-700">ランキング</span>
          </Link>
          <Link href="/shop" className="card flex items-center gap-3 p-4">
            <span className="text-3xl">🛍️</span>
            <span className="font-bold text-slate-700">ショップ</span>
          </Link>
        </div>

        <p className="mt-8 text-center text-[11px] leading-relaxed text-slate-400">
          ※ 問題は TIMSS 公式問題ではなく、公式の評価枠組みにもとづくオリジナル練習問題です。
        </p>
      </div>

      <BottomNav />
    </div>
  );
}
