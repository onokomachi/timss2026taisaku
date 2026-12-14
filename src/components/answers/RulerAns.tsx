/**
 * 画面の定規。10cm・1mm 目もり。ドラッグで うごかし、つまみで まわし、ボタンでも うごかせる。
 * 図の線分（angleDeg の向き・lengthMm の長さ。1mm ＝ 4px）に 0の目もりを 合わせて、目もりを 読み、数字パッドで 答える。
 */
import React, { useRef, useState } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw, RotateCw } from 'lucide-react';
import { RULER_VIEW } from '../../content/validate';
import { NumberPad } from './NumberAns';
import type { AnsProps } from './types';

const { w: VW, h: VH, pxPerMm: PX } = RULER_VIEW;
const RL = 420; // 定規の長さ（px）。0の目もりは 左はしから 10px
const RH = 64;
const X0 = -RL / 2 + 10; // 0 の目もりの x
const KNOB = { x: RL / 2 + 34, y: 0 };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const RulerAns: React.FC<AnsProps<'ruler'>> = ({ a, r, set, locked }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [pose, setPose] = useState({ x: 360, y: 410, deg: 0 });
  const drag = useRef<{ kind: 'move' | 'rot'; dx: number; dy: number; pid: number } | null>(null);

  const toSvg = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x, y: p.y };
  };
  const place = (p: Partial<typeof pose>) => setPose((s) => ({ ...s, ...p, x: clamp(p.x ?? s.x, 150, 570), y: clamp(p.y ?? s.y, 60, 440) }));

  const down = (kind: 'move' | 'rot') => (e: React.PointerEvent<SVGElement>) => {
    if (locked) return;
    const p = toSvg(e);
    drag.current = { kind, dx: pose.x - p.x, dy: pose.y - p.y, pid: e.pointerId };
    (e.currentTarget as SVGElement).setPointerCapture(e.pointerId);
    e.preventDefault();
  };
  const move = (e: React.PointerEvent<SVGElement>) => {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    const p = toSvg(e);
    if (d.kind === 'move') place({ x: p.x + d.dx, y: p.y + d.dy });
    else setPose((s) => ({ ...s, deg: Math.round((Math.atan2(p.y - s.y, p.x - s.x) * 180) / Math.PI) }));
  };
  const up = (e: React.PointerEvent<SVGElement>) => { if (drag.current?.pid === e.pointerId) drag.current = null; };

  // 図の線分（まん中 360,240）
  const rad = (a.angleDeg * Math.PI) / 180, half = (a.lengthMm * PX) / 2;
  const sx1 = 360 - half * Math.cos(rad), sy1 = 240 - half * Math.sin(rad), sx2 = 360 + half * Math.cos(rad), sy2 = 240 + half * Math.sin(rad);

  const ticks: React.ReactNode[] = [];
  for (let i = 0; i <= 100; i++) {
    const x = X0 + i * PX, cm = i % 10 === 0, half5 = i % 5 === 0;
    ticks.push(<line key={i} x1={x} x2={x} y1={-RH / 2} y2={-RH / 2 + (cm ? 22 : half5 ? 15 : 9)} stroke="#1e293b" strokeWidth={cm ? 2 : 1} />);
    if (cm) ticks.push(<text key={`t${i}`} x={x} y={-RH / 2 + 42} textAnchor="middle" fontSize={16} fontWeight={800} fill="#1e293b">{i / 10}</text>);
  }
  const nudge = (dx: number, dy: number) => place({ x: pose.x + dx, y: pose.y + dy });
  const btn = 'tap rounded-xl border-2 border-line bg-surface font-black text-content inline-flex items-center justify-center disabled:opacity-40 hover:border-faint';

  return (
    <div className="space-y-4 min-[1100px]:space-y-0 min-[1100px]:grid min-[1100px]:grid-cols-[minmax(0,1fr)_320px] min-[1100px]:gap-6 min-[1100px]:items-start">
      <div className="space-y-4 min-w-0">
      <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} role="img" aria-label="線の 長さを 定規で はかろう" className="block w-full max-w-[720px] mx-auto rounded-2xl border-2 border-line bg-surface-2 no-select" style={{ touchAction: 'none' }}>
        <rect x={0} y={0} width={VW} height={VH} fill="#f8fafc" />
        {/* はかる 線 */}
        <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke="#16a34a" strokeWidth={8} strokeLinecap="round" />
        <circle cx={sx1} cy={sy1} r={5} fill="#166534" /><circle cx={sx2} cy={sy2} r={5} fill="#166534" />
        {/* 定規 */}
        <g transform={`translate(${pose.x} ${pose.y}) rotate(${pose.deg})`}>
          <rect x={-RL / 2} y={-RH / 2} width={RL} height={RH} rx={6} fill="rgba(255,236,170,0.82)" stroke="#a16207" strokeWidth={2} onPointerDown={down('move')} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ cursor: 'grab', touchAction: 'none' }} />
          <g pointerEvents="none">{ticks}</g>
          <line x1={RL / 2} y1={0} x2={KNOB.x - 22} y2={0} stroke="#a16207" strokeWidth={3} pointerEvents="none" />
          <circle cx={KNOB.x} cy={KNOB.y} r={24} fill="#2563eb" stroke="#fff" strokeWidth={3} onPointerDown={down('rot')} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ cursor: 'grab', touchAction: 'none' }} />
          <text x={KNOB.x} y={KNOB.y + 6} textAnchor="middle" fontSize={16} fontWeight={900} fill="#fff" pointerEvents="none">⟳</text>
        </g>
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-2" aria-label="定規を うごかす ボタン">
        <button className={`${btn} w-12`} disabled={locked} onClick={() => nudge(-8, 0)} aria-label="定規を ひだりへ"><ArrowLeft size={20} /></button>
        <button className={`${btn} w-12`} disabled={locked} onClick={() => nudge(0, -8)} aria-label="定規を うえへ"><ArrowUp size={20} /></button>
        <button className={`${btn} w-12`} disabled={locked} onClick={() => nudge(0, 8)} aria-label="定規を したへ"><ArrowDown size={20} /></button>
        <button className={`${btn} w-12`} disabled={locked} onClick={() => nudge(8, 0)} aria-label="定規を みぎへ"><ArrowRight size={20} /></button>
        <span className="w-3" />
        <button className={`${btn} px-3 gap-1`} disabled={locked} onClick={() => place({ deg: pose.deg - 5 })} aria-label="ひだりに 5度 まわす"><RotateCcw size={18} /> 5°</button>
        <button className={`${btn} px-3 gap-1`} disabled={locked} onClick={() => place({ deg: pose.deg - 1 })} aria-label="ひだりに 1度 まわす"><RotateCcw size={18} /> 1°</button>
        <button className={`${btn} px-3 gap-1`} disabled={locked} onClick={() => place({ deg: pose.deg + 1 })} aria-label="みぎに 1度 まわす"><RotateCw size={18} /> 1°</button>
        <button className={`${btn} px-3 gap-1`} disabled={locked} onClick={() => place({ deg: pose.deg + 5 })} aria-label="みぎに 5度 まわす"><RotateCw size={18} /> 5°</button>
      </div>
      <p className="text-sm font-bold text-muted text-center">定規を ドラッグで うごかし、青い つまみで まわして、線に 合わせよう。0の 目もりを 線の はしに。</p>
      </div>

      <div>
        <p className="text-center font-black text-content mb-2">線の 長さは？（{a.unit === 'cm' ? 'cm で 小数も つかえる' : 'mm'}）</p>
        <NumberPad text={r.text} onText={(t) => set({ kind: 'ruler', text: t })} decimal={a.unit === 'cm'} unit={a.unit} locked={locked} />
      </div>
    </div>
  );
};
