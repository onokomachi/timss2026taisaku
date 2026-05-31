"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/lib/store";
import { createProfile } from "@/lib/api";
import { COLOR_THEMES, initial } from "@/lib/catalog";

// 開始時に選べる無料テーマ
const FREE_THEMES = ["blue", "graphite"];

export default function OnboardingPage() {
  const router = useRouter();
  const setProfile = useGameStore((s) => s.setProfile);
  const [nickname, setNickname] = useState("");
  const [theme, setTheme] = useState("blue");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    const name = nickname.trim();
    if (!name) {
      setError("名前を入力してください");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const profile = await createProfile(name, theme);
      setProfile(profile);
      router.replace("/");
    } catch (e) {
      setError("はじめられませんでした。もう一度お試しください");
      console.error(e);
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-12">
      <div className="fade-rise">
        <h1 className="text-center text-3xl font-bold tracking-tight text-[var(--color-ink)]">
          さんすうトレーニング
        </h1>
        <p className="mt-2 text-center text-[15px] text-[var(--color-ink-2)]">
          TIMSS 小学4年生 算数
        </p>
      </div>

      <div className="card mt-10 p-7">
        {/* プレビュー */}
        <div className="flex flex-col items-center">
          <span
            className="inline-flex h-20 w-20 items-center justify-center rounded-full text-3xl font-semibold text-white"
            style={{ background: COLOR_THEMES[theme].color }}
          >
            {initial(nickname)}
          </span>
        </div>

        <label className="mt-7 block text-sm font-medium text-[var(--color-ink-2)]">名前</label>
        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={20}
          placeholder="ニックネームを入力"
          className="field mt-2"
        />

        <p className="mt-6 text-sm font-medium text-[var(--color-ink-2)]">色をえらぶ</p>
        <div className="mt-3 flex justify-center gap-4">
          {FREE_THEMES.map((id) => (
            <button
              key={id}
              onClick={() => setTheme(id)}
              aria-label={COLOR_THEMES[id].name}
              className="flex flex-col items-center gap-1.5"
            >
              <span
                className="h-12 w-12 rounded-full transition-transform"
                style={{
                  background: COLOR_THEMES[id].color,
                  outline: theme === id ? "2px solid var(--color-ink)" : "none",
                  outlineOffset: 3,
                  transform: theme === id ? "scale(1.05)" : "scale(1)",
                }}
              />
              <span className="text-xs text-[var(--color-ink-2)]">{COLOR_THEMES[id].name}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-center text-xs text-[var(--color-ink-3)]">
          ほかの色はあとでショップで手に入ります
        </p>

        {error && <p className="mt-5 text-center text-sm text-[var(--color-accent)]">{error}</p>}

        <button onClick={start} disabled={loading} className="btn-primary mt-7 w-full text-lg">
          {loading ? "じゅんび中…" : "はじめる"}
        </button>
      </div>

      <p className="mt-7 text-center text-xs leading-relaxed text-[var(--color-ink-3)]">
        この問題はTIMSSの公式問題ではなく、公式の評価枠組みにもとづく
        オリジナルの練習問題です。
      </p>
    </div>
  );
}
