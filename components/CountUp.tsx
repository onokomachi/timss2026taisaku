"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

/**
 * 数値が 0（または from）から value までスプリング的に増える表示。
 * reduced-motion 時は即座に最終値を表示する。
 */
export default function CountUp({
  value,
  from = 0,
  duration = 900,
  prefix = "",
  className,
}: {
  value: number;
  from?: number;
  duration?: number;
  prefix?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : from);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const delta = value - from;
    // easeOutCubic
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(from + delta * ease(t)));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, from, duration, reduced]);

  return (
    <span className={className}>
      {prefix}
      {display.toLocaleString()}
    </span>
  );
}
