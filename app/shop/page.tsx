"use client";

import { useEffect, useState } from "react";
import { Check, Lock } from "lucide-react";
import Hud from "@/components/Hud";
import BottomNav from "@/components/BottomNav";
import { supabase } from "@/lib/supabase";
import { useGameStore } from "@/lib/store";
import { buyItem, updateProfileBasics } from "@/lib/api";
import { initial } from "@/lib/catalog";

interface ThemeItem {
  id: string;
  name_ja: string;
  emoji: string | null; // ここには色(hex)が入る
  price_coins: number;
}

export default function ShopPage() {
  const profile = useGameStore((s) => s.profile);
  const inventory = useGameStore((s) => s.inventory);
  const applyBuy = useGameStore((s) => s.applyBuy);
  const setProfile = useGameStore((s) => s.setProfile);
  const refreshProfile = useGameStore((s) => s.refreshProfile);

  const [items, setItems] = useState<ThemeItem[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("avatar_items")
      .select("id,name_ja,emoji,price_coins")
      .order("sort_order")
      .then(({ data }) => setItems((data ?? []) as ThemeItem[]));
  }, []);

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(null), 2200);
  };

  const handleBuy = async (item: ThemeItem) => {
    if (!profile) return;
    if (profile.coins < item.price_coins) {
      flash("コインがたりません。問題をといてためましょう。");
      return;
    }
    setBusy(item.id);
    try {
      const res = await buyItem(item.id);
      applyBuy(item.id, res.coins);
      flash(`「${item.name_ja}」を手に入れました。`);
    } catch (e) {
      console.error(e);
      flash("こうにゅうできませんでした。");
    } finally {
      setBusy(null);
    }
  };

  const equip = async (item: ThemeItem) => {
    if (!profile) return;
    setProfile({ ...profile, avatar_id: item.id });
    try {
      await updateProfileBasics(profile.nickname, item.id);
    } catch {
      refreshProfile();
    }
  };

  return (
    <div className="mx-auto max-w-2xl pb-24">
      <Hud />
      <div className="px-5">
        <h1 className="mt-2 text-center text-2xl font-bold tracking-tight text-[var(--color-ink)]">
          テーマ
        </h1>
        <p className="mt-1 text-center text-sm text-[var(--color-ink-2)]">
          コインでアイコンの色をかえられます
        </p>

        {msg && (
          <div className="fade-rise mt-4 rounded-2xl bg-[#f0f0f3] p-3 text-center text-sm text-[var(--color-ink)]">
            {msg}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item) => {
            const owned = inventory.includes(item.id);
            const equipped = profile?.avatar_id === item.id;
            const color = item.emoji ?? "#0071e3";
            return (
              <div key={item.id} className="card flex flex-col items-center p-5">
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-full text-xl font-semibold text-white"
                  style={{ background: color }}
                >
                  {initial(profile?.nickname)}
                </span>
                <div className="mt-2.5 text-sm font-medium text-[var(--color-ink)]">
                  {item.name_ja}
                </div>

                {owned ? (
                  <button
                    onClick={() => equip(item)}
                    disabled={equipped}
                    className={`mt-3 flex w-full items-center justify-center gap-1 rounded-xl py-2 text-sm font-medium transition-colors ${
                      equipped
                        ? "bg-[#f0f0f3] text-[var(--color-ink-2)]"
                        : "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                    }`}
                  >
                    {equipped ? (
                      <>
                        <Check size={15} /> 使用中
                      </>
                    ) : (
                      "使う"
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => handleBuy(item)}
                    disabled={busy === item.id}
                    className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-[var(--color-accent)] py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-press)] disabled:opacity-50"
                  >
                    {(profile?.coins ?? 0) < item.price_coins && <Lock size={13} />}
                    {item.price_coins} コイン
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
