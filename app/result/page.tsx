"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BADGE_INFO } from "@/lib/catalog";
import BadgeIcon from "@/components/BadgeIcon";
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
    setR(JSON.parse(raw) as FinishSessionResult);
  }, [router]);

  if (!r) return null;

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 py-10">
      <div className="fade-rise card w-full p-8 text-center">
        <p className="text-sm text-[var(--color-ink-2)]">スコア</p>
        <div className="mt-1 text-6xl font-bold tabular-nums text-[var(--color-ink)]">
          {r.score}
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#f5f5f7] p-4">
            <div className="text-2xl font-semibold tabular-nums text-[var(--color-ink)]">
              {r.correct_count}/{r.total_count}
            </div>
            <div className="mt-0.5 text-xs text-[var(--color-ink-2)]">正解</div>
          </div>
          <div className="rounded-2xl bg-[#f5f5f7] p-4">
            <div className="text-2xl font-semibold tabular-nums text-[var(--color-ink)]">
              +{r.coins_earned}
            </div>
            <div className="mt-0.5 text-xs text-[var(--color-ink-2)]">コイン</div>
          </div>
        </div>

        {r.perfect_bonus > 0 && (
          <p className="mt-4 text-sm font-medium text-[var(--color-accent)]">
            全問正解ボーナス +{r.perfect_bonus} コイン
          </p>
        )}

        {r.new_badges.length > 0 && (
          <div className="mt-6 border-t border-[var(--color-line)] pt-5">
            <p className="text-sm text-[var(--color-ink-2)]">新しいバッジ</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {r.new_badges.map((b) => (
                <span key={b.id} className="chip">
                  <BadgeIcon name={BADGE_INFO[b.id]?.icon} size={15} />
                  {BADGE_INFO[b.id]?.name ?? b.name_ja}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {r.breakdown && r.breakdown.length > 0 && (
        <div className="fade-rise card mt-4 w-full p-6">
          <p className="mb-4 text-sm font-semibold text-[var(--color-ink)]">分野べつの結果</p>
          <div className="space-y-3.5">
            {r.breakdown.map((b) => {
              const pct = b.total ? Math.round((b.correct / b.total) * 100) : 0;
              return (
                <div key={b.name}>
                  <div className="mb-1.5 flex justify-between text-xs text-[var(--color-ink-2)]">
                    <span>{b.name}</span>
                    <span className="tabular-nums">
                      {b.correct}/{b.total}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-line)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-accent)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[var(--color-ink-3)]">
            正解が少なかった分野をれんしゅうすると、もっと高いスコアをめざせます。
          </p>
        </div>
      )}

      <div className="mt-6 grid w-full grid-cols-2 gap-3">
        <Link href="/play?mode=challenge" className="btn-primary text-center">
          もう一度
        </Link>
        <Link href="/" className="btn-ghost text-center">
          ホーム
        </Link>
      </div>
      <Link href="/leaderboard" className="mt-4 text-sm font-medium text-[var(--color-accent)]">
        ランキングを見る
      </Link>
    </div>
  );
}
