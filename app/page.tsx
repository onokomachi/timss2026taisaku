"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronRight, Flame, Target } from "lucide-react";
import Hud from "@/components/Hud";
import BottomNav from "@/components/BottomNav";
import CountUp from "@/components/CountUp";
import { useGameStore } from "@/lib/store";

export default function HomePage() {
  const profile = useGameStore((s) => s.profile);
  const router = useRouter();
  if (!profile) return null;

  const modes = [
    {
      key: "challenge",
      title: "チャレンジ",
      desc: "10問でスコアにちょうせん",
      href: "/play?mode=challenge",
      primary: true,
    },
    {
      key: "practice",
      title: "れんしゅう",
      desc: "じっくり10問ときましょう",
      href: "/play?mode=practice",
      primary: false,
    },
    {
      key: "daily",
      title: "今日の1セット",
      desc: "1日1回・クリアでボーナス",
      href: "/play?mode=daily",
      primary: false,
    },
  ];

  return (
    <div className="mx-auto max-w-2xl pb-24">
      <Hud />

      <main className="px-5">
        {/* あいさつ + 主要スタッツ */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-4"
        >
          <p className="text-sm text-[var(--color-ink-2)]">こんにちは</p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            {profile.nickname} さん
          </h1>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="card flex items-center gap-3 p-4">
              <Target size={20} className="text-[var(--color-ink-3)]" />
              <div>
                <CountUp
                  value={profile.total_score}
                  className="block text-xl font-semibold tabular-nums"
                />
                <div className="text-xs text-[var(--color-ink-2)]">ごうけいスコア</div>
              </div>
            </div>
            <div className="card flex items-center gap-3 p-4">
              <Flame size={20} className="text-[var(--color-ink-3)]" />
              <div>
                <div className="text-xl font-semibold tabular-nums">{profile.current_streak}</div>
                <div className="text-xs text-[var(--color-ink-2)]">連続正解</div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* モード選択 */}
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-[var(--color-ink-2)]">モードをえらぶ</h2>
          <div className="space-y-2.5">
            {modes.map((m, i) => (
              <motion.button
                key={m.key}
                onClick={() => router.push(m.href)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.35 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`flex w-full items-center justify-between rounded-2xl p-5 text-left transition-colors ${
                  m.primary
                    ? "bg-[var(--color-accent)] text-white shadow-[0_10px_28px_-12px_rgba(0,113,227,0.7)] hover:bg-[var(--color-accent-press)]"
                    : "card hover:bg-[#fafafa]"
                }`}
              >
                <span>
                  <span className="block text-lg font-semibold">{m.title}</span>
                  <span
                    className={`block text-sm ${
                      m.primary ? "text-white/80" : "text-[var(--color-ink-2)]"
                    }`}
                  >
                    {m.desc}
                  </span>
                </span>
                <ChevronRight
                  size={20}
                  className={m.primary ? "text-white/80" : "text-[var(--color-ink-3)]"}
                />
              </motion.button>
            ))}
          </div>
        </section>

        <p className="mt-10 text-center text-xs leading-relaxed text-[var(--color-ink-3)]">
          問題はTIMSSの公式問題ではなく、公式の評価枠組みにもとづく
          オリジナルの練習問題です。
        </p>
      </main>

      <BottomNav />
    </div>
  );
}
