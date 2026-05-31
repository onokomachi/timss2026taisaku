"use client";

import { Reorder } from "framer-motion";
import { GripVertical } from "lucide-react";

/**
 * ドラッグ＆ドロップで並べ替える対話形式タスク。
 * iPad などタッチ操作でも動くよう Framer Motion の Reorder を使用。
 * 正誤はサーバ側（submit_answer）が判定する。
 */
export default function SortTask({
  order,
  setOrder,
  direction,
  unit,
  disabled,
}: {
  order: (number | string)[];
  setOrder: (o: (number | string)[]) => void;
  direction: "asc" | "desc";
  unit?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <p className="mb-3 text-center text-sm text-[var(--color-ink-2)]">
        上が{direction === "asc" ? "小さい" : "大きい"}、下が
        {direction === "asc" ? "大きい" : "小さい"}じゅんに、カードを動かしましょう
      </p>
      <Reorder.Group axis="y" values={order} onReorder={setOrder} className="space-y-2.5">
        {order.map((v) => (
          <Reorder.Item
            key={v}
            value={v}
            dragListener={!disabled}
            whileDrag={{ scale: 1.02, boxShadow: "0 8px 20px -8px rgba(0,0,0,0.18)" }}
            className={`flex cursor-grab items-center justify-between rounded-2xl border border-[var(--color-line-2)] bg-white px-5 py-4 text-2xl font-semibold text-[var(--color-ink)] active:cursor-grabbing ${
              disabled ? "opacity-80" : ""
            }`}
          >
            <span className="tabular-nums">
              {v}
              {unit ? (
                <span className="ml-1 text-base font-medium text-[var(--color-ink-3)]">{unit}</span>
              ) : null}
            </span>
            <GripVertical className="text-[var(--color-ink-3)]" size={22} />
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}
