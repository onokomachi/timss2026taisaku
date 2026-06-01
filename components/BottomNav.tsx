"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BarChart3, Palette, User } from "lucide-react";

const items = [
  { href: "/", label: "ホーム", icon: Home },
  { href: "/leaderboard", label: "ランキング", icon: BarChart3 },
  { href: "/shop", label: "テーマ", icon: Palette },
  { href: "/profile", label: "マイページ", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="glass fixed inset-x-0 bottom-0 z-30 border-t border-white/50">
      <div className="mx-auto flex max-w-2xl items-center justify-around px-2 py-1.5">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                active ? "text-[var(--color-accent)]" : "text-[var(--color-ink-3)]"
              }`}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.4 : 2}
                className={`transition-transform duration-300 ${active ? "-translate-y-0.5 scale-110" : ""}`}
              />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
