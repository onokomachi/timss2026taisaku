/**
 * ドラッグ（Pointer Events）。iPad の Safari では HTML5 の drag and drop が動かないので、自分で作る。
 * ・動かした距離が 8px 未満なら「タップ」（onTap）。それ以上なら「ドラッグ」で、指をはなした所の [data-drop] に onDrop。
 * ・ドラッグできる部品には touch-action:none（.drag）を付けて、ページのスクロールと取りあわない。
 * ・どの部品も「タップで選んで、タップで置く」だけでも答えられるように、使う側が onTap を決める。
 */
import React, { useRef, useState } from 'react';

interface Opts {
  onDrop: (src: string, target: string | null) => void;
  onTap: (src: string) => void;
  disabled?: boolean;
}

interface Ghost { x: number; y: number; w: number; h: number; label: React.ReactNode }

export function targetAt(x: number, y: number): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const d = (el as HTMLElement).closest?.('[data-drop]') as HTMLElement | null;
    if (d) return d.dataset.drop ?? null;
  }
  return null;
}

export function useDnD({ onDrop, onTap, disabled }: Opts) {
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const cur = useRef<{ id: string; sx: number; sy: number; moved: boolean; label: React.ReactNode; w: number; h: number; pid: number } | null>(null);

  const end = () => { cur.current = null; setGhost(null); setOver(null); setDragging(null); };

  const bind = (id: string, label: React.ReactNode) => ({
    role: 'button' as const,
    tabIndex: 0,
    'data-drag': id,
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (disabled) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const r = e.currentTarget.getBoundingClientRect();
      cur.current = { id, sx: e.clientX, sy: e.clientY, moved: false, label, w: r.width, h: r.height, pid: e.pointerId };
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* 古いブラウザ */ }
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const c = cur.current;
      if (!c || c.pid !== e.pointerId) return;
      if (!c.moved && Math.hypot(e.clientX - c.sx, e.clientY - c.sy) < 8) return;
      if (!c.moved) setDragging(c.id);
      c.moved = true;
      setGhost({ x: e.clientX, y: e.clientY, w: c.w, h: c.h, label: c.label });
      setOver(targetAt(e.clientX, e.clientY));
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      const c = cur.current;
      if (!c || c.pid !== e.pointerId) return;
      const moved = c.moved;
      end();
      if (moved) onDrop(c.id, targetAt(e.clientX, e.clientY)); else onTap(c.id);
    },
    onPointerCancel: end,
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(id); } },
  });

  const ghostEl = ghost ? (
    <div aria-hidden style={{ position: 'fixed', left: ghost.x - ghost.w / 2, top: ghost.y - ghost.h / 2 - 8, width: ghost.w, minHeight: ghost.h, zIndex: 400, pointerEvents: 'none', opacity: 0.92 }}
      className="rounded-2xl border-2 border-brand bg-surface shadow-xl flex items-center justify-center font-black text-xl text-content px-3">
      {ghost.label}
    </div>
  ) : null;

  return { bind, ghostEl, over, dragging };
}

/** 配列の要素を from から to へ動かす */
export function arrayMove<T>(xs: readonly T[], from: number, to: number): T[] {
  const a = [...xs];
  const [x] = a.splice(from, 1);
  a.splice(to, 0, x!);
  return a;
}
