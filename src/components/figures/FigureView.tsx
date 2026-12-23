/** 問題の図：絵・表・棒・折れ線・円・絵グラフ・作図（svg） */
import React from 'react';
import type { Figure } from '../../content/types';
import { SVG_FIGS } from './svgFigures';
import { axisLabels, keepIn, textPx, useFigWidth } from './fit';
import { RichText } from './RichText';

const INK = '#1e293b';
const BLUE = '#2563eb';
const PALETTE = ['#2563eb', '#f59e0b', '#16a34a', '#dc2626', '#7c3aed', '#0891b2'];

const Title: React.FC<{ t?: string }> = ({ t }) => (t ? <div className="text-center font-black text-content text-base mb-1">{t}</div> : null);

/** 横の じくの 名前（せまい ときは 1つおきに 下げる・折り返す） */
const XLabels: React.FC<{ labels: string[]; items: { dy: number; lines: string[] }[]; x: (i: number) => number; y: number; fs: number; W: number }> = ({ labels, items, x, y, fs, W }) => (
  <>
    {items.map((it, i) => (
      <text key={labels[i]! + i} textAnchor="middle" fontSize={fs} fontWeight={800} fill={INK}>
        {it.lines.map((l, j) => <tspan key={j} x={keepIn(x(i), it.lines, fs, W)} y={y + it.dy + j * (fs + 4)}>{l}</tspan>)}
      </text>
    ))}
  </>
);

/** グラフの 大きさ。広い 画面は いつもの 560×290、せまい 画面は 入れ物の はばに 合わせる */
function useChart(labels: string[], unit: string | undefined, wideR: number) {
  const { ref, narrow, W } = useFigWidth(560);
  const fs = narrow ? 13 : 15;
  const L = Math.max(narrow ? 46 : 54, unit ? textPx(`（${unit}）`, 14) + 12 : 0);
  const R = narrow ? 8 : wideR;
  const slot = (W - L - R) / labels.length;
  const ax = axisLabels(labels, slot, fs);
  const T = 24, B = 54 + ax.extra, H = (narrow ? 260 : 290) + ax.extra;
  return { ref, W, H, L, R, T, B, fs: ax.fs, slot, items: ax.items, x: (i: number) => L + (i + 0.5) * slot };
}

function Bars({ f }: { f: Extract<Figure, { type: 'bars' }> }) {
  const { ref, W, H, L, R, T, B, fs, slot, items, x } = useChart(f.labels, f.unit, 16);
  const bw = Math.min(64, slot * 0.6);
  const y = (v: number) => T + (1 - v / f.max) * (H - T - B);
  const ticks: number[] = [];
  for (let v = 0; v <= f.max + 1e-9; v += f.step) ticks.push(v);
  const labelEvery = ticks.length > 14 ? 2 : 1;
  return (
    <div ref={ref} className="w-full">
      <Title t={f.title} />
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${f.title ?? ''}棒グラフ`} className="mx-auto block max-w-full" style={{ width: W, height: 'auto' }}>
        {ticks.map((v, i) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 0 ? INK : '#cbd5e1'} strokeWidth={v === 0 ? 2 : 1} />
            {i % labelEvery === 0 && <text x={L - 8} y={y(v) + 5} textAnchor="end" fontSize={14} fontWeight={700} fill={INK}>{v}</text>}
          </g>
        ))}
        {f.unit && <text x={L - 8} y={T - 8} textAnchor="end" fontSize={14} fontWeight={700} fill="#526277">（{f.unit}）</text>}
        {f.labels.map((lab, i) => <rect key={lab + i} x={x(i) - bw / 2} y={y(f.values[i]!)} width={bw} height={Math.max(0, y(0) - y(f.values[i]!))} fill={BLUE} rx={3} />)}
        <XLabels labels={f.labels} items={items} x={x} y={H - B + 22} fs={fs} W={W} />
      </svg>
    </div>
  );
}

function Line({ f }: { f: Extract<Figure, { type: 'line' }> }) {
  const { ref, W, H, L, R, T, B, fs, items, x } = useChart(f.labels, f.unit, 24);
  const y = (v: number) => T + (1 - v / f.max) * (H - T - B);
  const ticks: number[] = [];
  for (let v = 0; v <= f.max + 1e-9; v += f.step) ticks.push(v);
  return (
    <div ref={ref} className="w-full">
      <Title t={f.title} />
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${f.title ?? ''}折れ線グラフ`} className="mx-auto block max-w-full" style={{ width: W, height: 'auto' }}>
        {ticks.map((v, i) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 0 ? INK : '#cbd5e1'} strokeWidth={v === 0 ? 2 : 1} />
            {(ticks.length <= 14 || i % 2 === 0) && <text x={L - 8} y={y(v) + 5} textAnchor="end" fontSize={14} fontWeight={700} fill={INK}>{v}</text>}
          </g>
        ))}
        {f.unit && <text x={L - 8} y={T - 8} textAnchor="end" fontSize={14} fontWeight={700} fill="#526277">（{f.unit}）</text>}
        <polyline points={f.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={BLUE} strokeWidth={3} strokeLinejoin="round" />
        {f.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={5} fill={BLUE} stroke="#fff" strokeWidth={2} />)}
        <XLabels labels={f.labels} items={items} x={x} y={H - B + 22} fs={fs} W={W} />
      </svg>
    </div>
  );
}

function Pie({ f }: { f: Extract<Figure, { type: 'pie' }> }) {
  const total = f.values.reduce((a, b) => a + b, 0), pct = Math.abs(total - 100) < 1e-9;
  const R = 100, C = 120;
  let a0 = -Math.PI / 2;
  const paths = f.values.map((v, i) => {
    const a1 = a0 + (v / total) * Math.PI * 2, large = a1 - a0 > Math.PI ? 1 : 0;
    const p = `M${C},${C} L${C + R * Math.cos(a0)},${C + R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${C + R * Math.cos(a1)},${C + R * Math.sin(a1)} Z`;
    const mid = (a0 + a1) / 2;
    const out = { p, i, lx: C + R * 0.62 * Math.cos(mid), ly: C + R * 0.62 * Math.sin(mid) };
    a0 = a1;
    return out;
  });
  return (
    <div>
      <Title t={f.title} />
      <div className="flex items-center justify-center gap-6 flex-wrap">
        <svg viewBox="0 0 240 240" role="img" aria-label={`${f.title ?? ''}円グラフ`} style={{ width: 230, height: 230 }}>
          {paths.map(({ p, i, lx, ly }) => (
            <g key={i}>
              <path d={p} fill={PALETTE[i % PALETTE.length]} stroke="#fff" strokeWidth={3} />
              {pct && <text x={lx} y={ly + 5} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">{f.values[i]}%</text>}
            </g>
          ))}
          {/* ％を つかわない 円グラフ（合計 8）：まるを 8つに 分ける しるし */}
          {total === 8 && Array.from({ length: 8 }, (_, i) => {
            const t = (i * Math.PI) / 4;
            return <line key={i} x1={C + (R + 3) * Math.cos(t)} y1={C + (R + 3) * Math.sin(t)} x2={C + (R + 12) * Math.cos(t)} y2={C + (R + 12) * Math.sin(t)} stroke="#475569" strokeWidth={2.5} strokeLinecap="round" />;
          })}
        </svg>
        <ul className="space-y-1">
          {f.labels.map((l, i) => (
            <li key={l} className="flex items-center gap-2 text-sm font-bold text-content">
              <span className="inline-block w-4 h-4 rounded" style={{ background: PALETTE[i % PALETTE.length] }} />{l}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Picto({ f }: { f: Extract<Figure, { type: 'picto' }> }) {
  return (
    <div>
      <Title t={f.title} />
      <table className="mx-auto border-collapse">
        <tbody>
          {f.labels.map((l, i) => {
            const k = f.values[i]! / f.per, whole = Math.floor(k), half = k - whole >= 0.5;
            return (
              <tr key={l} className="border-b border-line">
                <th className="text-right pr-3 py-1 font-black text-content text-sm whitespace-nowrap">{l}</th>
                <td className="py-1">
                  <span className="inline-flex flex-wrap gap-1 items-center">
                    {Array.from({ length: whole }, (_, j) => <span key={j} className="inline-block w-6 h-6 rounded-full" style={{ background: BLUE }} aria-hidden />)}
                    {half && <span className="inline-block w-6 h-6 rounded-full" style={{ background: `linear-gradient(90deg, ${BLUE} 50%, #dbeafe 50%)` }} aria-hidden />}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="text-center text-sm font-bold text-muted mt-1">
        <span className="inline-block w-4 h-4 rounded-full align-middle mr-1" style={{ background: BLUE }} aria-hidden />
        1こ ＝ {f.per}
      </div>
    </div>
  );
}

function Table({ f }: { f: Extract<Figure, { type: 'table' }> }) {
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto border-collapse text-center">
        <thead>
          <tr>{f.head.map((h, i) => <th key={i} className="border border-line bg-surface-3 px-1 sm:px-3 py-2 text-xs sm:text-sm tracking-tighter sm:tracking-normal font-black text-content whitespace-nowrap"><RichText text={h} /></th>)}</tr>
        </thead>
        <tbody>
          {f.rows.map((row, ri) => (
            <tr key={ri}>{row.map((c, ci) => <td key={ci} className={`border border-line px-1 sm:px-3 py-2 text-base ${ci === 0 ? 'bg-surface-2 font-black' : 'font-bold'} text-content whitespace-nowrap`}><RichText text={String(c)} /></td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const FigureView: React.FC<{ figure: Figure }> = ({ figure }) => {
  switch (figure.type) {
    case 'emoji':
      return (
        <div className="flex flex-wrap justify-center gap-4">
          {figure.items.map((it, i) => (
            <div key={i} className="text-center"><div className="text-4xl" aria-hidden>{it.emoji}</div>{it.label && <div className="text-sm font-bold text-muted">{it.label}</div>}</div>
          ))}
        </div>
      );
    case 'table': return <Table f={figure} />;
    case 'bars': return <Bars f={figure} />;
    case 'line': return <Line f={figure} />;
    case 'pie': return <Pie f={figure} />;
    case 'picto': return <Picto f={figure} />;
    case 'svg': {
      const C = SVG_FIGS[figure.name];
      return C ? <C p={figure.params} /> : null;
    }
  }
};
