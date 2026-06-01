"use client";

import { motion } from "framer-motion";

/**
 * 問題図（図形・グラフ・数直線など）を描画するコンポーネント。
 *
 * 設計：図は「生の画像(PNG)」でも「生のSVG文字列」でもなく、
 * questions.assets(jsonb) に保存した“構造化パラメータ”から SVG を生成する。
 *  - ベクターなので iPad/Retina でも拡大してもにじまない（弱視対応・WCAG適合）
 *  - 画像ファイル不要 → ストレージ/帯域を消費しない
 *  - role="img" + aria-label で読み上げ対応
 *  - アプリのテーマ色で統一、安全（HTMLインジェクションなし）
 *  - 描画アニメーション（棒が伸びる/線が引かれる/針が回る）で理解と華やかさを両立。
 *    reduced-motion は globals.css の media query で自動的に無効化される。
 * 出典(エビデンス高): W3C「Accessibility Features of SVG」/ Deque / A11Y Collective
 */

export type FigureSpec =
  | { kind: "bar_chart"; unit?: string; step?: number; bars: { label: string; value: number; color?: string }[] }
  | { kind: "pictograph"; icon: string; per: number; rows: { label: string; count: number }[] }
  | { kind: "fraction_bar"; parts: number; shaded: number }
  | { kind: "number_line"; min: number; max: number; step: number; mark?: number }
  | { kind: "clock"; hour: number; minute: number }
  | { kind: "area_grid"; rows: number; cols: number; filledRows?: number; filledCols?: number; unit?: string }
  | { kind: "shape"; type: "rectangle" | "square" | "triangle"; width?: number; height?: number; base?: number; labels?: { w?: string; h?: string; b?: string } }
  | { kind: "data_table"; headers: string[]; rows: (string | number)[][] };

// 差し色（ブルー）の濃淡で統一。多色は使わない。
const PALETTE = ["#0071e3", "#3a92ea", "#62a9ef", "#8cc0f4", "#b3d6f8", "#1a5fa8"];

export default function Figure({ spec, label }: { spec: unknown; label?: string }) {
  const fig = normalize(spec);
  if (!fig) return null;

  return (
    <div className="my-4 flex justify-center" role="img" aria-label={label ?? describe(fig)}>
      <div className="w-full max-w-sm rounded-2xl border border-[var(--color-line)] bg-white p-4">
        {render(fig)}
      </div>
    </div>
  );
}

function normalize(spec: unknown): FigureSpec | null {
  if (!spec || typeof spec !== "object") return null;
  const s = spec as any;
  const f = s.figure ?? s;
  if (!f || typeof f !== "object" || !f.kind) return null;
  return f as FigureSpec;
}

function render(f: FigureSpec) {
  switch (f.kind) {
    case "bar_chart": return <BarChart f={f} />;
    case "pictograph": return <Pictograph f={f} />;
    case "fraction_bar": return <FractionBar f={f} />;
    case "number_line": return <NumberLine f={f} />;
    case "clock": return <Clock f={f} />;
    case "area_grid": return <AreaGrid f={f} />;
    case "shape": return <Shape f={f} />;
    case "data_table": return <DataTable f={f} />;
    default: return null;
  }
}

function describe(f: FigureSpec): string {
  switch (f.kind) {
    case "bar_chart": return "ぼうグラフ：" + f.bars.map((b) => `${b.label}は${b.value}`).join("、");
    case "pictograph": return "絵グラフ：" + f.rows.map((r) => `${r.label}は${r.count}`).join("、");
    case "fraction_bar": return `分数の図：${f.parts}つに分けたうち${f.shaded}つ分`;
    case "number_line": return `数直線：${f.min}から${f.max}` + (f.mark != null ? `、印は${f.mark}` : "");
    case "clock": return `時計：${f.hour}時${f.minute}分`;
    case "area_grid": return `ますめの図：たて${f.rows}・横${f.cols}`;
    case "shape": return `図形：${f.type}`;
    case "data_table": return "表";
    default: return "図";
  }
}

/* ===================== 各図のレンダラー ===================== */

function BarChart({ f }: { f: Extract<FigureSpec, { kind: "bar_chart" }> }) {
  const W = 320, H = 210, padL = 34, padB = 36, padT = 14;
  const max = Math.max(...f.bars.map((b) => b.value), 1);
  const step = f.step ?? niceStep(max);
  const top = Math.ceil(max / step) * step;
  const plotH = H - padB - padT;
  const plotW = W - padL - 12;
  const bw = (plotW / f.bars.length) * 0.6;
  const gap = (plotW / f.bars.length) * 0.4;

  const gridLines = [];
  for (let v = 0; v <= top; v += step) {
    const y = padT + plotH - (v / top) * plotH;
    gridLines.push(
      <g key={v}>
        <line x1={padL} y1={y} x2={W - 12} y2={y} stroke="#e2e8f0" strokeWidth={1} />
        <text x={padL - 6} y={y + 4} textAnchor="end" fontSize={10} fill="#94a3b8">{v}</text>
      </g>,
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {f.unit && <text x={6} y={11} fontSize={10} fill="#94a3b8">({f.unit})</text>}
      {gridLines}
      {f.bars.map((b, i) => {
        const h = (b.value / top) * plotH;
        const x = padL + 8 + i * (bw + gap);
        const y = padT + plotH - h;
        const baseY = padT + plotH;
        return (
          <g key={i}>
            {/* 下端を軸に、棒が下から伸びる */}
            <motion.rect
              x={x}
              width={bw}
              rx={4}
              fill={b.color ?? PALETTE[i % PALETTE.length]}
              initial={{ y: baseY, height: 0 }}
              animate={{ y, height: h }}
              transition={{ duration: 0.6, delay: 0.1 + i * 0.1, ease: "easeOut" }}
            />
            <motion.text
              x={x + bw / 2} y={y - 5} textAnchor="middle" fontSize={11} fontWeight={700} fill="#475569"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.5 + i * 0.1 }}
            >
              {b.value}
            </motion.text>
            <text x={x + bw / 2} y={H - padB + 16} textAnchor="middle" fontSize={11} fill="#475569">{b.label}</text>
          </g>
        );
      })}
      <line x1={padL} y1={padT + plotH} x2={W - 12} y2={padT + plotH} stroke="#94a3b8" strokeWidth={1.5} />
    </svg>
  );
}

function Pictograph({ f }: { f: Extract<FigureSpec, { kind: "pictograph" }> }) {
  return (
    <div className="space-y-1.5">
      {f.rows.map((r, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-14 shrink-0 text-sm font-bold text-slate-600">{r.label}</span>
          <span className="text-lg leading-none">{f.icon.repeat(r.count)}</span>
        </div>
      ))}
      <div className="pt-1 text-[11px] text-slate-400">{f.icon} = {f.per}</div>
    </div>
  );
}

function FractionBar({ f }: { f: Extract<FigureSpec, { kind: "fraction_bar" }> }) {
  const W = 300, H = 60, pad = 6;
  const cw = (W - pad * 2) / f.parts;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {Array.from({ length: f.parts }).map((_, i) => (
        <motion.rect
          key={i}
          x={pad + i * cw}
          y={pad}
          width={cw}
          height={H - pad * 2}
          fill={i < f.shaded ? "#0071e3" : "#e8f1fd"}
          stroke="#0071e3"
          strokeWidth={1.5}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.08 * i, duration: 0.3 }}
        />
      ))}
    </svg>
  );
}

function NumberLine({ f }: { f: Extract<FigureSpec, { kind: "number_line" }> }) {
  const W = 320, H = 64, pad = 20;
  const n = Math.round((f.max - f.min) / f.step);
  const xOf = (v: number) => pad + ((v - f.min) / (f.max - f.min)) * (W - pad * 2);
  const y = 34;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <motion.line
        x1={pad} y1={y} y2={y} stroke="#475569" strokeWidth={2}
        initial={{ x2: pad }} animate={{ x2: W - pad }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
      {Array.from({ length: n + 1 }).map((_, i) => {
        const v = f.min + i * f.step;
        const x = xOf(v);
        return (
          <motion.g
            key={i}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: 0.2 + (i / (n + 1)) * 0.5 }}
          >
            <line x1={x} y1={y - 6} x2={x} y2={y + 6} stroke="#475569" strokeWidth={2} />
            <text x={x} y={y + 22} textAnchor="middle" fontSize={11} fill="#475569">{v}</text>
          </motion.g>
        );
      })}
      {f.mark != null && (
        <motion.g
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ delay: 0.7, type: "spring", stiffness: 300, damping: 15 }}
          style={{ transformOrigin: `${xOf(f.mark)}px ${y}px` }}
        >
          <circle cx={xOf(f.mark)} cy={y} r={7} fill="#0071e3" />
          <text x={xOf(f.mark)} y={y - 12} textAnchor="middle" fontSize={12} fontWeight={700} fill="#0071e3">?</text>
        </motion.g>
      )}
    </svg>
  );
}

function Clock({ f }: { f: Extract<FigureSpec, { kind: "clock" }> }) {
  const cx = 80, cy = 80, r = 70;
  const minAngle = (f.minute / 60) * 360 - 90;
  const hrAngle = ((f.hour % 12) / 12) * 360 + (f.minute / 60) * 30 - 90;
  const pt = (ang: number, len: number) => [cx + len * Math.cos((ang * Math.PI) / 180), cy + len * Math.sin((ang * Math.PI) / 180)];
  const [hx, hy] = pt(hrAngle, r * 0.5);
  const [mx, my] = pt(minAngle, r * 0.75);
  return (
    <svg viewBox="0 0 160 160" className="mx-auto w-40">
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke="#334155" strokeWidth={3} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * 360 - 90;
        const [x1, y1] = pt(a, r - 6);
        const [x2, y2] = pt(a, r);
        const [tx, ty] = pt(a, r - 18);
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#334155" strokeWidth={2} />
            <text x={tx} y={ty + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="#334155">{i === 0 ? 12 : i}</text>
          </g>
        );
      })}
      {/* 針が 12時位置から回って止まる */}
      <motion.line
        x1={cx} y1={cy} x2={hx} y2={hy} stroke="#1e293b" strokeWidth={4} strokeLinecap="round"
        initial={{ rotate: -90 }} animate={{ rotate: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      />
      <motion.line
        x1={cx} y1={cy} x2={mx} y2={my} stroke="#0071e3" strokeWidth={3} strokeLinecap="round"
        initial={{ rotate: -90 }} animate={{ rotate: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      />
      <circle cx={cx} cy={cy} r={4} fill="#1e293b" />
    </svg>
  );
}

function AreaGrid({ f }: { f: Extract<FigureSpec, { kind: "area_grid" }> }) {
  const cell = Math.min(28, Math.floor(260 / Math.max(f.cols, f.rows)));
  const W = f.cols * cell + 2, H = f.rows * cell + 2;
  const fr = f.filledRows ?? f.rows;
  const fc = f.filledCols ?? f.cols;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto" style={{ width: W }}>
      {Array.from({ length: f.rows }).map((_, r) =>
        Array.from({ length: f.cols }).map((_, c) => {
          const filled = r < fr && c < fc;
          return (
            <motion.rect
              key={`${r}-${c}`}
              x={1 + c * cell}
              y={1 + r * cell}
              width={cell}
              height={cell}
              fill={filled ? "#bcd9fa" : "#f8fafc"}
              stroke="#0071e3"
              strokeWidth={1}
              initial={{ opacity: filled ? 0 : 1 }}
              animate={{ opacity: 1 }}
              transition={{ delay: filled ? 0.15 + (r * fc + c) * 0.04 : 0, duration: 0.25 }}
            />
          );
        }),
      )}
    </svg>
  );
}

function Shape({ f }: { f: Extract<FigureSpec, { kind: "shape" }> }) {
  const W = 240, H = 160;
  if (f.type === "triangle") {
    const b = 160, h = 110, x0 = (W - b) / 2, y0 = 130;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <polygon points={`${x0},${y0} ${x0 + b},${y0} ${x0 + b / 2},${y0 - h}`} fill="#e8f1fd" stroke="#0071e3" strokeWidth={2.5} />
        {f.labels?.b && <text x={x0 + b / 2} y={y0 + 18} textAnchor="middle" fontSize={13} fontWeight={700} fill="#475569">{f.labels.b}</text>}
        {f.labels?.h && <text x={x0 + b / 2 + 10} y={y0 - h / 2} fontSize={13} fontWeight={700} fill="#475569">{f.labels.h}</text>}
      </svg>
    );
  }
  const w = f.type === "square" ? 120 : 170;
  const h = f.type === "square" ? 120 : 100;
  const x0 = (W - w) / 2, y0 = (H - h) / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <rect x={x0} y={y0} width={w} height={h} rx={4} fill="#e8f1fd" stroke="#0071e3" strokeWidth={2.5} />
      {f.labels?.w && <text x={x0 + w / 2} y={y0 + h + 18} textAnchor="middle" fontSize={13} fontWeight={700} fill="#475569">{f.labels.w}</text>}
      {f.labels?.h && <text x={x0 - 6} y={y0 + h / 2 + 4} textAnchor="end" fontSize={13} fontWeight={700} fill="#475569">{f.labels.h}</text>}
    </svg>
  );
}

function DataTable({ f }: { f: Extract<FigureSpec, { kind: "data_table" }> }) {
  // 表は SVG ではなく本物の <table>（スクリーンリーダー対応・WCAG適合）
  return (
    <table className="w-full border-collapse text-center text-sm">
      <thead>
        <tr>
          {f.headers.map((h, i) => (
            <th key={i} className="border border-slate-200 bg-indigo-50 px-2 py-1.5 font-bold text-slate-700">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {f.rows.map((row, i) => (
          <tr key={i}>
            {row.map((c, j) => (
              <td key={j} className="border border-slate-200 px-2 py-1.5 text-slate-700">{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function niceStep(max: number): number {
  if (max <= 5) return 1;
  if (max <= 10) return 2;
  if (max <= 20) return 5;
  if (max <= 50) return 10;
  if (max <= 100) return 20;
  return Math.ceil(max / 5 / 10) * 10;
}
