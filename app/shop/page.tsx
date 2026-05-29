"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Lock } from "lucide-react";
import Hud from "@/components/Hud";
import BottomNav from "@/components/BottomNav";
import { supabase } from "@/lib/supabase";
import { useGameStore } from "@/lib/store";
import { buyItem, updateProfileBasics } from "@/lib/api";
import { ITEM_EMOJI } from "@/lib/catalog";
import { playCoin } from "@/lib/effects";

interface Item {
  id: string;
  name_ja: string;
  category: string;
  price_coins: number;
}

const CAT_LABEL: Record<string, string> = {
  avatar: "アバター",
  frame: "フレーム",
  background: "はいけい",
};

export default function ShopPage() {
  const profile = useGameStore((s) => s.profile);
  const inventory = useGameStore((s) => s.inventory);
  const applyBuy = useGameStore((s) => s.applyBuy);
  const setProfile = useGameStore((s) => s.setProfile);
  const refreshProfile = useGameStore((s) => s.refreshProfile);
  const soundOn = useGameStore((s) => s.soundOn);

  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("avatar_items")
      .select("id,name_ja,category,price_coins")
      .order("sort_order")
      .then(({ data }) => setItems((data ?? []) as Item[]));
  }, []);

  const handleBuy = async (item: Item) => {
    if (!profile) return;
    if (profile.coins < item.price_coins) {
      setMsg("コインがたりないよ！もっとクイズをといてためよう 🪙");
      setTimeout(() => setMsg(null), 2500);
      return;
    }
    setBusy(item.id);
    try {
      const r = await buyItem(item.id);
      applyBuy(item.id, r.coins);
      playCoin(soundOn);
      setMsg(`「${item.name_ja}」をてにいれた！🎉`);
      setTimeout(() => setMsg(null), 2000);
    } catch (e) {
      console.error(e);
      setMsg("こうにゅうできませんでした");
      setTimeout(() => setMsg(null), 2000);
    } finally {
      setBusy(null);
    }
  };

  const equip = async (item: Item) => {
    if (!profile || item.category !== "avatar") return;
    setProfile({ ...profile, avatar_id: item.id });
    try {
      await updateProfileBasics(profile.nickname, item.id);
    } catch {
      refreshProfile();
    }
  };

  const cats = ["avatar", "frame", "background"];

  return (
    <div className="mx-auto max-w-2xl pb-28">
      <Hud />
      <div className="px-5">
        <h1 className="mt-2 text-center text-2xl font-extrabold text-indigo-700">🛍️ ショップ</h1>
        <p className="mt-1 text-center text-sm text-slate-500">
          コインでアバターや かざりを ゲットしよう
        </p>

        {msg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-2xl bg-indigo-100 p-3 text-center text-sm font-bold text-indigo-700"
          >
            {msg}
          </motion.div>
        )}

        {cats.map((cat) => {
          const list = items.filter((i) => i.category === cat);
          if (list.length === 0) return null;
          return (
            <div key={cat} className="mt-6">
              <h2 className="mb-2 text-sm font-extrabold text-slate-600">{CAT_LABEL[cat]}</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {list.map((item) => {
                  const owned = inventory.includes(item.id);
                  const equipped = profile?.avatar_id === item.id;
                  return (
                    <div key={item.id} className="card flex flex-col items-center p-4">
                      <div className="text-4xl">{ITEM_EMOJI[item.id] ?? "🎁"}</div>
                      <div className="mt-1 text-sm font-bold text-slate-700">{item.name_ja}</div>
                      {owned ? (
                        item.category === "avatar" ? (
                          <button
                            onClick={() => equip(item)}
                            disabled={equipped}
                            className={`mt-2 w-full rounded-xl py-1.5 text-sm font-bold ${
                              equipped
                                ? "bg-emerald-100 text-emerald-600"
                                : "bg-indigo-500 text-white active:scale-95"
                            }`}
                          >
                            {equipped ? "そうびちゅう" : "そうびする"}
                          </button>
                        ) : (
                          <div className="mt-2 flex w-full items-center justify-center gap-1 rounded-xl bg-emerald-100 py-1.5 text-sm font-bold text-emerald-600">
                            <Check size={14} /> しょゆうずみ
                          </div>
                        )
                      ) : (
                        <button
                          onClick={() => handleBuy(item)}
                          disabled={busy === item.id}
                          className="mt-2 flex w-full items-center justify-center gap-1 rounded-xl bg-amber-400 py-1.5 text-sm font-extrabold text-white active:scale-95 disabled:opacity-50"
                        >
                          {(profile?.coins ?? 0) < item.price_coins && <Lock size={13} />}
                          {item.price_coins} 🪙
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <BottomNav />
    </div>
  );
}
