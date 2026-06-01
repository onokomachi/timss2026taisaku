"use client";

import { useEffect, useState } from "react";

/**
 * OS の「視差効果を減らす / 動きを減らす」設定を検知する。
 * true の場合はアニメーションを止める/簡略化する（WCAG / vestibular 配慮）。
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}
