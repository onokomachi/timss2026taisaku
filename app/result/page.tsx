"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { bigCelebrate } from "@/lib/effects";
import { BADGE_INFO } from "@/lib/catalog";
import type { FinishSessionResult } from "@/lib/types";

export default function ResultPage() {
  const router = useRouter();
  const [r, setR] = useState<FinishSessionResult | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("lastResult");
    if (!raw) {
      router.replace("/");
      return;
    }
    const parsed = JSON.parse(raw) as FinishSessionResult;
    setR(parsed);
    if (parsed.correct_count === parsed.total_count && parsed.total_count > 0) {
      bigCelebrate();
    }
  }, [router]);

  if (!r) return null;

  const pct = r.total_count ? Math.round((r.correct_count / r.total_count) * 100) : 0;
  const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0;

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 py-10">
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className="card w-full p-8 text-center"
      >
        <p className="text-sm font-bold text-slate-400">クリア！</p>
        <div className="mt-2 flex justify-center gap-1 text-4xl">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2 + i * 0.15 }}
            >
              {i < stars ? "⭐" : "☆"}
            </motion.span>
          ))}
        </div>

        <div className="mt-5 text-6xl font-extrabold text-indigo-600 tabular-nums">{r.score}</div>
        <p className="text-sm font-bold text-slate-500">スコア</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-emerald-50 p-4">
            <div className="text-2xl font-extrabold text-emerald-600">
              {r.correct_count}/{r.total_count}
            </div>
            <div className="text-xs font-bold text-slate-500">せいかい</div>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4">
            <div className="text-2xl font-extrabold text-amber-600">+{r.coins_earned} 🪙</div>
            <div className="text-xs font-bold text-slate-500">コイン</div>
          </div>
        </div>

        {r.perfect_bonus > 0 && (
          <div className="mt-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 p-3 font-extrabold text-white">
            💯 パーフェクトボーナス +{r.perfect_bonus} コイン！
          </div>
        )}

        {r.new_badges.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-bold text-slate-500">あたらしいバッジ！</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {r.new_badges.map((b) => (
                <motion.div
                  key={b.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="pill bg-indigo-100 text-indigo-700"
                >
                  {b.icon} {BADGE_INFO[b.id]?.name ?? b.name_ja}
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {r.breakdown && r.breakdown.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card mt-4 w-full p-5"
        >
          <p className="mb-3 text-sm font-extrabold text-slate-600">📊 ぶんやべつの けっか</p>
          <div className="space-y-2.5">
            {r.breakdown.map((b) => {
              const pct = b.total ? Math.round((b.correct / b.total) * 100) : 0;
              const color = pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-rose-500";
              return (
                <div key={b.name}>
                  <div className="mb-1 flex justify-between text-xs font-bold text-slate-500">
                    <span>{b.name}</span>
                    <span className="tabular-nums">
                      {b.correct}/{b.total}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-400">
            赤・黄のぶんやを れんしゅうすると、もっと高とくてんを ねらえるよ！
          </p>
        </motion.div>
      )}

      <div className="mt-6 grid w-full grid-cols-2 gap-3">
        <Link href="/play?mode=challenge" className="btn-primary text-center">
          もう一回！
        </Link>
        <Link href="/" className="btn-ghost text-center">
          ホームへ
        </Link>
      </div>
      <Link href="/leaderboard" className="mt-3 text-sm font-bold text-indigo-600">
        🏆 ランキングをみる
      </Link>
    </div>
  );
}
