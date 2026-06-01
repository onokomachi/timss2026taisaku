"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import Hud from "@/components/Hud";
import BottomNav from "@/components/BottomNav";
import Avatar from "@/components/Avatar";
import { supabase } from "@/lib/supabase";
import { useGameStore } from "@/lib/store";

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

  return (
    <div className="mx-auto max-w-2xl pb-24">
      <Hud />
      <div className="px-5">
        <h1 className="mt-2 text-center text-2xl font-bold tracking-tight text-[var(--color-ink)]">
          ランキング
        </h1>

        <div className="mt-5 flex rounded-2xl bg-[#ececef] p-1">
          {(["all", "weekly"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-xl py-2 text-sm font-medium transition-colors ${
                tab === t ? "bg-white text-[var(--color-ink)] shadow-sm" : "text-[var(--color-ink-2)]"
              }`}
            >
              {t === "all" ? "ぜんきかん" : "今週"}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="mt-10 text-center text-[var(--color-ink-3)]">読み込み中…</p>
        ) : rows.length === 0 ? (
          <div className="card mt-6 p-8 text-center">
            <p className="text-[var(--color-ink-2)]">
              まだ記録がありません。
              <br />
              さいしょの記録をつくりましょう。
            </p>
          </div>
        ) : (
          <div className="card mt-5 divide-y divide-[var(--color-line)] overflow-hidden">
            {rows.map((r, i) => {
              const me = r.id === profile?.id;
              return (
                <motion.div
                  key={r.id}
                  layout
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.5), duration: 0.3 }}
                  className={`flex items-center gap-3 px-4 py-3 ${me ? "bg-[var(--color-accent-soft)]" : ""}`}
                >
                  <div className="w-7 text-center text-base font-semibold tabular-nums text-[var(--color-ink-2)]">
                    {r.rank}
                  </div>
                  <Avatar nickname={r.nickname} themeId={r.avatar_id} size={34} />
                  <div className="flex-1">
                    <div className="font-medium text-[var(--color-ink)]">
                      {r.nickname}
                      {me && <span className="ml-1 text-xs text-[var(--color-accent)]">あなた</span>}
                    </div>
                    <div className="text-xs text-[var(--color-ink-3)]">レベル {r.level}</div>
                  </div>
                  <div className="font-semibold tabular-nums text-[var(--color-ink)]">{r.score}</div>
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
