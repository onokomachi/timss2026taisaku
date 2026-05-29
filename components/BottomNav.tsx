"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Trophy, ShoppingBag, User } from "lucide-react";

const items = [
  { href: "/", label: "ホーム", icon: Home },
  { href: "/leaderboard", label: "ランキング", icon: Trophy },
  { href: "/shop", label: "ショップ", icon: ShoppingBag },
  { href: "/profile", label: "マイページ", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-2xl px-4 pb-3">
      <div className="flex items-center justify-around rounded-3xl bg-white/90 p-1.5 shadow-[0_-6px_30px_-10px_rgba(79,70,229,0.3)] backdrop-blur">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold transition-colors ${
                active ? "bg-indigo-100 text-indigo-700" : "text-slate-400"
              }`}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
