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
      <p className="mb-3 text-center text-sm font-bold text-indigo-600">
        ⬆ 上が {direction === "asc" ? "小さい" : "大きい"}・⬇ 下が{" "}
        {direction === "asc" ? "大きい" : "小さい"}
        　（カードをドラッグして動かそう）
      </p>
      <Reorder.Group axis="y" values={order} onReorder={setOrder} className="space-y-2.5">
        {order.map((v) => (
          <Reorder.Item
            key={v}
            value={v}
            dragListener={!disabled}
            whileDrag={{ scale: 1.04, boxShadow: "0 12px 24px -8px rgba(79,70,229,0.5)" }}
            className={`flex cursor-grab items-center justify-between rounded-2xl border-2 border-indigo-200 bg-white px-5 py-4 text-2xl font-extrabold text-slate-800 shadow-sm active:cursor-grabbing ${
              disabled ? "opacity-80" : ""
            }`}
          >
            <span className="tabular-nums">
              {v}
              {unit ? <span className="ml-1 text-base font-bold text-slate-400">{unit}</span> : null}
            </span>
            <GripVertical className="text-indigo-300" size={22} />
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}
