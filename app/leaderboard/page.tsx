"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import Hud from "@/components/Hud";
import BottomNav from "@/components/BottomNav";
import { supabase } from "@/lib/supabase";
import { useGameStore } from "@/lib/store";
import { avatarEmoji } from "@/lib/catalog";

interface Row {
  rank: number;
  id: string;
  nickname: string;
  avatar_id: string;
  level: number;
  score: number;
}

export default function LeaderboardPage() {
  const profile = useGameStore((s) => s.profile);
  const [tab, setTab] = useState<"all" | "weekly">("all");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    if (tab === "all") {
      const { data } = await supabase
        .from("leaderboard")
        .select("rank,id,nickname,avatar_id,level,total_score")
        .order("rank", { ascending: true })
        .limit(50);
      setRows(
        (data ?? []).map((d) => ({
          rank: Number(d.rank),
          id: d.id ?? "",
          nickname: d.nickname ?? "?",
          avatar_id: d.avatar_id ?? "fox",
          level: d.level ?? 1,
          score: d.total_score ?? 0,
        })),
      );
    } else {
      const { data } = await supabase.rpc("get_weekly_leaderboard", { p_limit: 50 });
      setRows(
        (data ?? []).map((d: any) => ({
          rank: Number(d.rank),
          id: d.id,
          nickname: d.nickname,
          avatar_id: d.avatar_id,
          level: d.level,
          score: Number(d.weekly_score),
        })),
      );
    }
    setLoading(false);
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  // Realtime: プロフィール更新があれば全期間ランキングを更新
  useEffect(() => {
    const ch = supabase
      .channel("lb-profiles")
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => {
        if (tab === "all") load();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [tab, load]);

  const medal = (rank: number) =>
    rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `${rank}`;

  return (
    <div className="mx-auto max-w-2xl pb-28">
      <Hud />
      <div className="px-5">
        <h1 className="mt-2 text-center text-2xl font-extrabold text-indigo-700">🏆 ランキング</h1>

        <div className="mt-4 flex rounded-2xl bg-white/70 p-1">
          {(["all", "weekly"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-xl py-2 text-sm font-bold transition-colors ${
                tab === t ? "bg-indigo-500 text-white shadow" : "text-slate-500"
              }`}
            >
              {t === "all" ? "ぜんきかん" : "こんしゅう"}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="mt-10 text-center font-bold text-slate-400">よみこみちゅう…</p>
        ) : rows.length === 0 ? (
          <div className="card mt-8 p-8 text-center">
            <div className="text-4xl">🎯</div>
            <p className="mt-3 font-bold text-slate-500">
              まだだれもいないよ。<br />さいしょのチャンピオンになろう！
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            {rows.map((r, i) => {
              const me = r.id === profile?.id;
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.5) }}
                  className={`flex items-center gap-3 rounded-2xl p-3 ${
                    me ? "bg-indigo-100 ring-2 ring-indigo-300" : "bg-white/80"
                  } shadow-sm`}
                >
                  <div className="w-9 text-center text-lg font-extrabold text-slate-500">
                    {medal(r.rank)}
                  </div>
                  <span className="text-2xl">{avatarEmoji(r.avatar_id)}</span>
                  <div className="flex-1">
                    <div className="font-bold text-slate-800">
                      {r.nickname} {me && <span className="text-xs text-indigo-500">(あなた)</span>}
                    </div>
                    <div className="text-xs text-slate-400">Lv.{r.level}</div>
                  </div>
                  <div className="font-extrabold text-indigo-600 tabular-nums">{r.score}</div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
