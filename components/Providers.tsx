"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useGameStore } from "@/lib/store";

export default function Providers({ children }: { children: React.ReactNode }) {
  const init = useGameStore((s) => s.init);
  const ready = useGameStore((s) => s.ready);
  const profile = useGameStore((s) => s.profile);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    init().catch((e) => console.error("init failed", e));
  }, [init]);

  // プロフィール未作成なら必ずオンボーディングへ
  useEffect(() => {
    if (!ready) return;
    if (!profile && pathname !== "/onboarding") {
      router.replace("/onboarding");
    }
  }, [ready, profile, pathname, router]);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <p className="text-[var(--color-ink-2)]">読み込み中…</p>
      </div>
    );
  }

  return <>{children}</>;
}
