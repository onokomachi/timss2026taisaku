"use client";

import { Delete } from "lucide-react";

export default function NumericPad({
  value,
  onChange,
  unit,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  unit?: string | null;
  disabled?: boolean;
}) {
  const press = (k: string) => {
    if (disabled) return;
    if (k === "del") {
      onChange(value.slice(0, -1));
      return;
    }
    if (k === ".") {
      if (value.includes(".")) return;
      onChange((value === "" ? "0" : value) + ".");
      return;
    }
    if (value.length >= 8) return;
    onChange(value + k);
  };

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"];

  return (
    <div>
      <div className="mb-3 flex items-center justify-center gap-2">
        <div className="min-w-32 rounded-2xl border border-[var(--color-line-2)] bg-white px-5 py-3 text-center text-3xl font-semibold tabular-nums text-[var(--color-ink)]">
          {value || <span className="text-[var(--color-ink-3)]">0</span>}
        </div>
        {unit && <span className="text-xl font-medium text-[var(--color-ink-2)]">{unit}</span>}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {keys.map((k) => (
          <button
            key={k}
            onClick={() => press(k)}
            disabled={disabled}
            className="flex h-14 items-center justify-center rounded-2xl border border-[var(--color-line)] bg-white text-2xl font-medium text-[var(--color-ink)] transition-colors hover:bg-[#fafafa] active:bg-[#f0f0f3] disabled:opacity-50"
          >
            {k === "del" ? <Delete size={22} /> : k}
          </button>
        ))}
      </div>
    </div>
  );
}
