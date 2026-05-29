"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useGameStore } from "@/lib/store";
import { createProfile } from "@/lib/api";
import { AVATAR_EMOJI, STARTER_AVATARS } from "@/lib/catalog";

export default function OnboardingPage() {
  const router = useRouter();
  const setProfile = useGameStore((s) => s.setProfile);
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState("fox");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    const name = nickname.trim();
    if (!name) {
      setError("ニックネームをいれてね");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const profile = await createProfile(name, avatar);
      setProfile(profile);
      router.replace("/");
    } catch (e: any) {
      setError("はじめられませんでした。もう一度ためしてね");
      console.error(e);
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center"
      >
        <div className="text-6xl">🧮✨</div>
        <h1 className="mt-3 text-3xl font-extrabold text-indigo-700">さんすうクエスト</h1>
        <p className="mt-1 text-sm text-slate-500">TIMSS 小4 算数にチャレンジ！</p>
      </motion.div>

      <div className="card mt-8 p-6">
        <label className="text-sm font-bold text-slate-600">ニックネーム</label>
        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={20}
          placeholder="れい：さんすうマスター"
          className="mt-2 w-full rounded-2xl border border-indigo-100 bg-white px-4 py-3 text-lg outline-none focus:border-indigo-400"
        />

        <p className="mt-6 text-sm font-bold text-slate-600">アバターをえらぼう</p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {STARTER_AVATARS.map((id) => (
            <button
              key={id}
              onClick={() => setAvatar(id)}
              className={`flex aspect-square items-center justify-center rounded-2xl text-4xl transition-all ${
                avatar === id
                  ? "scale-105 bg-indigo-100 ring-2 ring-indigo-400"
                  : "bg-white/70"
              }`}
            >
              {AVATAR_EMOJI[id]}
            </button>
          ))}
        </div>

        {error && <p className="mt-4 text-center text-sm font-bold text-rose-500">{error}</p>}

        <button onClick={start} disabled={loading} className="btn-primary mt-6 w-full text-lg">
          {loading ? "じゅんびちゅう…" : "はじめる！"}
        </button>
      </div>

      <p className="mt-6 text-center text-[11px] leading-relaxed text-slate-400">
        ※ このアプリの問題は TIMSS の公式問題ではなく、公式の評価枠組みにもとづいた
        オリジナルの練習問題です。
      </p>
    </div>
  );
}
