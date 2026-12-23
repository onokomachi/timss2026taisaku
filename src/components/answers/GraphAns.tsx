/** グラフを つくる。棒の 先を ドラッグ（step ずつ 止まる）。＋／－ ボタンでも うごかせる */
import React, { useRef, useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import type { AnsProps } from './types';
import { axisLabels, keepIn, useFigWidth } from '../figures/fit';

const L = 58, R = 18, T = 30;

export const GraphAns: React.FC<AnsProps<'graph'>> = ({ a, r, set, locked }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ i: number; pid: number } | null>(null);
  const [active, setActive] = useState<number | null>(null);
  // せまい 画面では viewBox を 入れ物の はばに 合わせる（字が 12px を 下回らない・つまみも 大きく なる）
  const { ref, narrow, W } = useFigWidth(640);
  const n = a.labels.length, slot = (W - L - R) / n, bw = Math.min(70, slot * 0.55);
  const ax = axisLabels(a.labels, slot, narrow ? 13 : 16);
  const fs = ax.fs;
  const B = 58 + ax.extra, H = (narrow ? 300 : 330) + ax.extra;
  const y = (v: number) => T + (1 - v / a.max) * (H - T - B);
  const vals = r.vals;
  const setVal = (i: number, v: number) => {
    const x = Math.min(a.max, Math.max(0, Math.round(v / a.step) * a.step));
    if (x === vals[i]) return;
    const next = [...vals]; next[i] = x; set({ kind: 'graph', vals: next });
  };
  const fromPointer = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return ((H - B - p.y) / (H - T - B)) * a.max;
  };
  const ticks: number[] = [];
  for (let v = 0; v <= a.max + 1e-9; v += a.step) ticks.push(v);
  const editable = (i: number) => a.values[i] === null && !locked;

  return (
    <div ref={ref} className="space-y-3 w-full">
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="グラフ" className="block w-full max-w-[640px] mx-auto" style={{ touchAction: 'none' }}>
        {ticks.map((v, k) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 0 ? '#1e293b' : '#cbd5e1'} strokeWidth={v === 0 ? 2 : 1} />
            {(ticks.length <= 16 || k % 2 === 0) && <text x={L - 8} y={y(v) + 5} textAnchor="end" fontSize={narrow ? 14 : 16} fontWeight={700} fill="#1e293b">{v}</text>}
          </g>
        ))}
        {a.labels.map((lab, i) => {
          const cx = L + (i + 0.5) * slot, v = vals[i]!, ed = editable(i);
          return (
            <g key={lab + i}>
              <rect x={cx - bw / 2} y={y(v)} width={bw} height={Math.max(0, y(0) - y(v))} rx={3} fill={ed ? '#60a5fa' : '#2563eb'} />
              {ed && (
                <g onPointerDown={(e) => { drag.current = { i, pid: e.pointerId }; setActive(i); (e.currentTarget as SVGGElement).setPointerCapture(e.pointerId); e.preventDefault(); }}
                  onPointerMove={(e) => { if (drag.current?.i === i && drag.current.pid === e.pointerId) setVal(i, fromPointer(e)); }}
                  onPointerUp={(e) => { if (drag.current?.pid === e.pointerId) drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
                  style={{ cursor: 'ns-resize', touchAction: 'none' }}>
                  <circle cx={cx} cy={y(v)} r={Math.min(26, slot / 2)} fill="transparent" />
                  <circle cx={cx} cy={y(v)} r={14} fill="#fff" stroke="#2563eb" strokeWidth={4} />
                  <path d={`M${cx - 5},${y(v) - 2} l5,-5 l5,5 M${cx - 5},${y(v) + 2} l5,5 l5,-5`} fill="none" stroke="#2563eb" strokeWidth={2} />
                </g>
              )}
              {ed && <text x={cx} y={Math.max(T - 8, y(v) - 34)} textAnchor="middle" fontSize={18} fontWeight={900} fill="#2563eb">{v}</text>}
              <text textAnchor="middle" fontSize={fs} fontWeight={800} fill="#1e293b">
                {ax.items[i]!.lines.map((l, j) => <tspan key={j} x={keepIn(cx, ax.items[i]!.lines, fs, W)} y={H - B + 32 + ax.items[i]!.dy + j * (fs + 4)}>{l}</tspan>)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap justify-center gap-4">
        {a.labels.map((lab, i) => editable(i) && (
          <div key={lab + i} className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2 ${active === i ? 'border-brand bg-math-soft' : 'border-line bg-surface'}`}>
            <span className="font-black text-content">{lab}</span>
            <button className="tap rounded-xl border-2 border-line bg-surface w-11 flex items-center justify-center hover:border-faint" aria-label={`${lab}の 棒を ${a.step} へらす`} onClick={() => { setActive(i); setVal(i, vals[i]! - a.step); }}><Minus size={20} /></button>
            <span className="text-2xl font-black tabular-nums min-w-[2.2em] text-center text-brand">{vals[i]}</span>
            <button className="tap rounded-xl border-2 border-line bg-surface w-11 flex items-center justify-center hover:border-faint" aria-label={`${lab}の 棒を ${a.step} ふやす`} onClick={() => { setActive(i); setVal(i, vals[i]! + a.step); }}><Plus size={20} /></button>
          </div>
        ))}
      </div>
      <p className="text-sm font-bold text-muted text-center">あおい 丸を 上下に ドラッグ（{a.step}ずつ）。または ＋ ／ － ボタンで 棒を のばそう。</p>
    </div>
  );
};
