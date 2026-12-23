/**
 * Figure の type:'svg' で name から呼ばれる作図関数。params（数または文字）の決まり：
 *
 * numberline : min, max, step（数字を出す間かく）, sub（step の間の目もりの数。既定1）, point（しるしの位置）, mark（しるしの名前。既定「ア」）, hideNum（1で数字を出さない）
 * angle      : deg（0〜180）, lab1（角のなかに出す文字）, line（1で一直線にする）, lab2（反対がわの角の文字）
 * angles     : n（1〜4）, d1..d4（角度）, l1..l4（辺の長さ。長くても角は同じ）  → ア・イ・ウ・エ
 * lines      : segs（"x1,y1,x2,y2;…" 0〜240×0〜180）, labels（"ア,イ,…"）
 * grid       : w, h, cells（"x,y;…" ぬる方眼）, tri（"x,y,q;…" 半分の方眼。q=0:左下 1:右上 2:左上 3:右下）, cap（下の文字）
 * cubes      : h（"2,1;1,3" 行はうしろ→手前、列は左→右。つみ上げた数）
 * net        : top, bottom（0〜3：ならんだ4まいの何ばんめにつながるか）, labels（"上,左1,左2,左3,左4,下" 6こ）, mark（しるしをつける面 0〜5）
 * symm       : pts（"d,y;…" 軸からの きょりと たかさ）, a（左の点の名前 "A,B,C"）, b（右の点の名前 "ア,イ,ウ"）
 * clock      : h, m
 * scale      : kind（cyl:メスシリンダー／dial:はかり）, max, major, minor, value, unit
 * rulerRead  : start（mm）, len（mm）, total（定規の長さ mm。既定120）
 * fracbar    : n1, d1, n2, d2（2つめは省略できる）, la, lb（名前）
 */
import React from 'react';
import { HINT_FIGS } from './hintFigs';
import { textPx, useFigWidth } from './fit';
import { SCI_FIGS } from './sciFigs';

type P = Record<string, number | string> | undefined;
const n = (p: P, k: string, d = 0): number => (p && p[k] !== undefined ? Number(p[k]) : d);
const s = (p: P, k: string, d = ''): string => (p && p[k] !== undefined ? String(p[k]) : d);
const INK = '#1e293b';
const BLUE = '#2563eb';
const SOFT = '#bfdbfe';
const TXT = { fontFamily: 'inherit', fill: INK, fontWeight: 700 } as const;

const Svg: React.FC<{ w: number; h: number; children: React.ReactNode; label?: string }> = ({ w, h, children, label }) => (
  <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="mx-auto block max-w-full" style={{ width: Math.min(w, 700), height: 'auto' }}>
    {children}
  </svg>
);

const NumberLine: React.FC<{ p: P }> = ({ p }) => {
  const min = n(p, 'min'), max = n(p, 'max', 100), step = n(p, 'step', 10), sub = n(p, 'sub', 1);
  const pt = p && p.point !== undefined ? n(p, 'point') : null;
  // せまい 画面では viewBox を 入れ物の はばに 合わせ、目もりの 数は 段を ずらして ぜんぶ 出す
  const { ref, narrow, W } = useFigWidth(640);
  const x = (v: number) => 40 + ((v - min) / (max - min)) * (W - 80);
  const ticks: React.ReactNode[] = [];
  const unit = step / sub;
  const fs = narrow ? 14 : 16;
  const gap = ((W - 80) * step) / (max - min);
  const rows = narrow ? Math.min(3, Math.max(1, Math.ceil((textPx(max.toLocaleString('en-US'), fs) + 4) / gap))) : 1;
  for (let v = min, i = 0, m = 0; v <= max + 1e-9; v += unit, i++) {
    const major = i % sub === 0;
    const row = major ? m++ % rows : 0;
    ticks.push(
      <g key={i}>
        <line x1={x(v)} x2={x(v)} y1={60} y2={major ? 78 : 70} stroke={INK} strokeWidth={2} />
        {major && !n(p, 'hideNum') && row > 0 && <line x1={x(v)} x2={x(v)} y1={78} y2={86 + (row - 1) * 20} stroke="#94a3b8" strokeWidth={1} />}
        {major && !n(p, 'hideNum') && <text x={x(v)} y={100 + row * 20} textAnchor="middle" fontSize={fs} {...TXT}>{v.toLocaleString('en-US')}</text>}
      </g>,
    );
  }
  return (
    <div ref={ref} className="w-full">
      <Svg w={W} h={118 + (rows - 1) * 20} label="数直線">
        <line x1={30} x2={W - 30} y1={60} y2={60} stroke={INK} strokeWidth={3} />
        {ticks}
        {pt !== null && (
          <g>
            <polygon points={`${x(pt)},58 ${x(pt) - 9},38 ${x(pt) + 9},38`} fill={BLUE} />
            <text x={x(pt)} y={28} textAnchor="middle" fontSize={20} {...TXT} fill={BLUE}>{s(p, 'mark', 'ア')}</text>
          </g>
        )}
      </Svg>
    </div>
  );
};

const arcPath = (cx: number, cy: number, r: number, deg: number) => {
  const rad = (deg * Math.PI) / 180;
  return `M ${cx + r} ${cy} A ${r} ${r} 0 ${deg > 180 ? 1 : 0} 0 ${cx + r * Math.cos(rad)} ${cy - r * Math.sin(rad)}`;
};

const Angle: React.FC<{ p: P }> = ({ p }) => {
  const deg = n(p, 'deg', 60);
  const cx = 130, cy = 130, L = 100;
  const rad = (deg * Math.PI) / 180;
  const line = n(p, 'line') === 1;
  const mid = (deg / 2) * (Math.PI / 180);
  const mid2 = ((deg + (180 - deg) / 2) * Math.PI) / 180;
  return (
    <Svg w={260} h={160} label={`角 ${deg}度`}>
      <line x1={cx} y1={cy} x2={cx + L} y2={cy} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={cx + L * Math.cos(rad)} y2={cy - L * Math.sin(rad)} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      {line && <line x1={cx} y1={cy} x2={cx - L} y2={cy} stroke={INK} strokeWidth={3} strokeLinecap="round" />}
      {deg === 90 ? (
        <path d={`M ${cx + 16} ${cy} L ${cx + 16} ${cy - 16} L ${cx} ${cy - 16}`} fill="none" stroke={BLUE} strokeWidth={2.5} />
      ) : (
        <path d={arcPath(cx, cy, 26, deg)} fill="none" stroke={BLUE} strokeWidth={2.5} />
      )}
      {s(p, 'lab1') && <text x={cx + 46 * Math.cos(mid)} y={cy - 46 * Math.sin(mid) + 5} textAnchor="middle" fontSize={17} {...TXT} fill={BLUE}>{s(p, 'lab1')}</text>}
      {line && s(p, 'lab2') && <text x={cx + 46 * Math.cos(mid2)} y={cy - 46 * Math.sin(mid2) + 5} textAnchor="middle" fontSize={17} {...TXT} fill={BLUE}>{s(p, 'lab2')}</text>}
    </Svg>
  );
};

const Angles: React.FC<{ p: P }> = ({ p }) => {
  const cnt = n(p, 'n', 2);
  const names = ['ア', 'イ', 'ウ', 'エ'];
  // 名前の 字（20）が 12px を 下回る せまさの ときは 2つずつ 2段に ならべる
  // 開いた 角（90度より 大きい）の 辺が 左に はみ出さないように、そのぶん 左を あける
  const pad = Math.max(0, ...Array.from({ length: cnt }, (_, i) => -n(p, `l${i + 1}`, 90) * Math.cos((n(p, `d${i + 1}`, 60) * Math.PI) / 180) - 14));
  const cell = 170 + pad;
  const { ref, box } = useFigWidth(cell * cnt);
  const per = cnt > 2 && box > 0 && box < cell * cnt * 0.6 ? 2 : cnt;
  return (
    <div ref={ref} className="w-full">
    <Svg w={cell * per} h={170 * Math.ceil(cnt / per)} label="角の大きさくらべ">
      {Array.from({ length: cnt }, (_, i) => {
        const deg = n(p, `d${i + 1}`, 60), L = n(p, `l${i + 1}`, 90);
        const cx = 20 + pad + (i % per) * cell, cy = 130 + Math.floor(i / per) * 170;
        const rad = (deg * Math.PI) / 180;
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={cx + L} y2={cy} stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <line x1={cx} y1={cy} x2={cx + L * Math.cos(rad)} y2={cy - L * Math.sin(rad)} stroke={INK} strokeWidth={3} strokeLinecap="round" />
            {deg === 90 ? <path d={`M ${cx + 14} ${cy} L ${cx + 14} ${cy - 14} L ${cx} ${cy - 14}`} fill="none" stroke={BLUE} strokeWidth={2} /> : <path d={arcPath(cx, cy, 22, deg)} fill="none" stroke={BLUE} strokeWidth={2} />}
            <text x={cx + 56} y={cy + 30} textAnchor="middle" fontSize={20} {...TXT}>{names[i]}</text>
          </g>
        );
      })}
    </Svg>
    </div>
  );
};

const Lines: React.FC<{ p: P }> = ({ p }) => {
  const segs = s(p, 'segs').split(';').filter(Boolean).map((t) => t.split(',').map(Number));
  const labels = s(p, 'labels').split(',');
  return (
    <Svg w={260} h={200} label="直線">
      <rect x={1} y={1} width={258} height={198} rx={10} fill="#f8fafc" stroke="#e2e8f0" />
      {segs.map(([x1, y1, x2, y2], i) => {
        const dx = x2! - x1!, dy = y2! - y1!, len = Math.hypot(dx, dy) || 1;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <text x={x2! + (dx / len) * 14 - 6} y={y2! + (dy / len) * 14 + 6} fontSize={18} {...TXT} fill={BLUE}>{labels[i]}</text>
          </g>
        );
      })}
    </Svg>
  );
};

const Grid: React.FC<{ p: P }> = ({ p }) => {
  const w = n(p, 'w', 6), h = n(p, 'h', 5), c = 30;
  const cells = s(p, 'cells').split(';').filter(Boolean).map((t) => t.split(',').map(Number));
  const tris = s(p, 'tri').split(';').filter(Boolean).map((t) => t.split(',').map(Number));
  const triPts = (x: number, y: number, q: number) => {
    const X = 10 + x * c, Y = 10 + y * c;
    const pts = [[[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[1, 0], [1, 1], [0, 1]]][q] ?? [];
    return pts.map(([a, b]) => `${X + a! * c},${Y + b! * c}`).join(' ');
  };
  return (
    <Svg w={w * c + 20} h={h * c + 20 + (s(p, 'cap') ? 24 : 0)} label="方眼の図形">
      {cells.map(([x, y], i) => <rect key={i} x={10 + x! * c} y={10 + y! * c} width={c} height={c} fill={SOFT} />)}
      {tris.map(([x, y, q], i) => <polygon key={`t${i}`} points={triPts(x!, y!, q!)} fill={SOFT} />)}
      {Array.from({ length: w + 1 }, (_, i) => <line key={`v${i}`} x1={10 + i * c} x2={10 + i * c} y1={10} y2={10 + h * c} stroke="#94a3b8" strokeWidth={1} />)}
      {Array.from({ length: h + 1 }, (_, i) => <line key={`h${i}`} y1={10 + i * c} y2={10 + i * c} x1={10} x2={10 + w * c} stroke="#94a3b8" strokeWidth={1} />)}
      {s(p, 'cap') && <text x={10} y={h * c + 32} fontSize={14} {...TXT}>{s(p, 'cap')}</text>}
    </Svg>
  );
};

const Cubes: React.FC<{ p: P }> = ({ p }) => {
  const rows = s(p, 'h').split(';').map((r) => r.split(',').map(Number));
  const R = rows.length, C = Math.max(...rows.map((r) => r.length));
  const sz = 30, a = sz * 0.866, b = sz * 0.5;
  const maxH = Math.max(...rows.flat());
  const ox = R * a + 12, oy = maxH * sz + 12;
  const P3 = (c: number, r: number, z: number) => `${ox + (c - r) * a},${oy + (c + r) * b - z * sz}`;
  const cubes: { c: number; r: number; z: number }[] = [];
  rows.forEach((row, r) => row.forEach((hh, c) => { for (let z = 0; z < hh; z++) cubes.push({ c, r, z }); }));
  cubes.sort((u, v) => (u.c + u.r) - (v.c + v.r) || u.z - v.z);
  const W = (R + C) * a + 24, H = (R + C) * b + maxH * sz + 24;
  return (
    <Svg w={W} h={H} label="つみ木">
      {cubes.map(({ c, r, z }, i) => (
        <g key={i} stroke="#334155" strokeWidth={1.2} strokeLinejoin="round">
          <polygon points={[P3(c, r, z + 1), P3(c + 1, r, z + 1), P3(c + 1, r + 1, z + 1), P3(c, r + 1, z + 1)].join(' ')} fill="#e0f2fe" />
          <polygon points={[P3(c, r + 1, z), P3(c + 1, r + 1, z), P3(c + 1, r + 1, z + 1), P3(c, r + 1, z + 1)].join(' ')} fill="#93c5fd" />
          <polygon points={[P3(c + 1, r, z), P3(c + 1, r + 1, z), P3(c + 1, r + 1, z + 1), P3(c + 1, r, z + 1)].join(' ')} fill="#60a5fa" />
        </g>
      ))}
    </Svg>
  );
};

const Net: React.FC<{ p: P }> = ({ p }) => {
  const top = n(p, 'top'), bottom = n(p, 'bottom');
  const labels = s(p, 'labels').split(',');
  const mark = n(p, 'mark', -1);
  const c = 56;
  const pos: [number, number][] = [[top, 0], [0, 1], [1, 1], [2, 1], [3, 1], [bottom, 2]];
  return (
    <Svg w={4 * c + 20} h={3 * c + 20} label="立方体の展開図">
      {pos.map(([x, y], i) => (
        <g key={i}>
          <rect x={10 + x * c} y={10 + y * c} width={c} height={c} fill={i === mark ? '#fde68a' : '#f1f5f9'} stroke={INK} strokeWidth={2} />
          <text x={10 + x * c + c / 2} y={10 + y * c + c / 2 + 7} textAnchor="middle" fontSize={20} {...TXT}>{labels[i]}</text>
        </g>
      ))}
    </Svg>
  );
};

const Symm: React.FC<{ p: P }> = ({ p }) => {
  const u = 20, ax = 170;
  const pts = s(p, 'pts').split(';').filter(Boolean).map((t) => t.split(',').map(Number));
  const A = s(p, 'a').split(','), B = s(p, 'b').split(',');
  const L = pts.map(([d, y]) => [ax - d! * u, 20 + y! * u]);
  const Rr = pts.map(([d, y]) => [ax + d! * u, 20 + y! * u]);
  const poly = (q: number[][]) => q.map((v) => v.join(',')).join(' ');
  return (
    <Svg w={340} h={250} label="線対称">
      <line x1={ax} x2={ax} y1={6} y2={240} stroke={BLUE} strokeWidth={2} strokeDasharray="7 5" />
      <polygon points={poly(L)} fill={SOFT} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <polygon points={poly(Rr)} fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeDasharray="0" />
      {L.map(([x, y], i) => <text key={`l${i}`} x={x! - 16} y={y! + 5} fontSize={18} {...TXT}>{A[i]}</text>)}
      {Rr.map(([x, y], i) => <text key={`r${i}`} x={x! + 6} y={y! + 5} fontSize={18} {...TXT} fill={BLUE}>{B[i]}</text>)}
    </Svg>
  );
};

const Clock: React.FC<{ p: P }> = ({ p }) => {
  const h = n(p, 'h', 3), m = n(p, 'm', 0);
  const cx = 100, cy = 100;
  const hand = (deg: number, len: number, w: number) => {
    const r = ((deg - 90) * Math.PI) / 180;
    return <line x1={cx} y1={cy} x2={cx + len * Math.cos(r)} y2={cy + len * Math.sin(r)} stroke={INK} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <Svg w={200} h={200} label="時計">
      <circle cx={cx} cy={cy} r={92} fill="#fff" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 60 }, (_, i) => {
        const r = ((i * 6 - 90) * Math.PI) / 180, big = i % 5 === 0;
        return <line key={i} x1={cx + (big ? 78 : 85) * Math.cos(r)} y1={cy + (big ? 78 : 85) * Math.sin(r)} x2={cx + 90 * Math.cos(r)} y2={cy + 90 * Math.sin(r)} stroke={INK} strokeWidth={big ? 2.5 : 1} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const r = (((i + 1) * 30 - 90) * Math.PI) / 180;
        return <text key={i} x={cx + 64 * Math.cos(r)} y={cy + 64 * Math.sin(r) + 6} textAnchor="middle" fontSize={18} {...TXT}>{i + 1}</text>;
      })}
      {hand(((h % 12) + m / 60) * 30, 46, 6)}
      {hand(m * 6, 72, 4)}
      <circle cx={cx} cy={cy} r={5} fill={INK} />
    </Svg>
  );
};

const Scale: React.FC<{ p: P }> = ({ p }) => {
  const kind = s(p, 'kind', 'cyl'), max = n(p, 'max', 100), major = n(p, 'major', 10), minor = n(p, 'minor', 5), value = n(p, 'value', 0);
  const unit = s(p, 'unit', 'mL');
  if (kind === 'cyl') {
    const top = 20, bot = 270, H = bot - top;
    const y = (v: number) => bot - (v / max) * H;
    const ticks = [];
    for (let v = 0; v <= max + 1e-9; v += minor) {
      const isMajor = Math.abs(v / major - Math.round(v / major)) < 1e-9;
      ticks.push(
        <g key={v}>
          <line x1={90} x2={isMajor ? 112 : 102} y1={y(v)} y2={y(v)} stroke={INK} strokeWidth={isMajor ? 2 : 1.2} />
          {isMajor && <text x={120} y={y(v) + 5} fontSize={15} {...TXT}>{v}</text>}
        </g>,
      );
    }
    return (
      <Svg w={220} h={310} label="メスシリンダー">
        <rect x={50} y={y(value)} width={40} height={bot - y(value)} fill="#93c5fd" />
        <path d={`M 50 ${top} L 50 ${bot} L 90 ${bot} L 90 ${top}`} fill="none" stroke={INK} strokeWidth={3} />
        <line x1={44} x2={96} y1={bot + 1} y2={bot + 1} stroke={INK} strokeWidth={4} />
        {ticks}
        <text x={176} y={22} fontSize={15} {...TXT}>{unit}</text>
      </Svg>
    );
  }
  // はかり（針の目もり）
  const cx = 130, cy = 140, R = 100;
  const ang = (v: number) => ((-135 + (v / max) * 270 - 90) * Math.PI) / 180;
  const ticks = [];
  for (let v = 0; v < max - 1e-9; v += minor) {
    const isMajor = Math.abs(v / major - Math.round(v / major)) < 1e-9;
    const a = ang(v);
    ticks.push(
      <g key={v}>
        <line x1={cx + (isMajor ? 80 : 88) * Math.cos(a)} y1={cy + (isMajor ? 80 : 88) * Math.sin(a)} x2={cx + R * Math.cos(a)} y2={cy + R * Math.sin(a)} stroke={INK} strokeWidth={isMajor ? 2.5 : 1.2} />
        {isMajor && <text x={cx + 66 * Math.cos(a)} y={cy + 66 * Math.sin(a) + 5} textAnchor="middle" fontSize={15} {...TXT}>{v}</text>}
      </g>,
    );
  }
  const na = ang(value);
  return (
    <Svg w={260} h={260} label="はかり">
      <circle cx={cx} cy={cy} r={R + 12} fill="#fff" stroke={INK} strokeWidth={4} />
      {ticks}
      <line x1={cx} y1={cy} x2={cx + 82 * Math.cos(na)} y2={cy + 82 * Math.sin(na)} stroke="#dc2626" strokeWidth={4} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={7} fill="#dc2626" />
      <text x={cx} y={cy + 52} textAnchor="middle" fontSize={16} {...TXT}>{unit}</text>
    </Svg>
  );
};

const RulerRead: React.FC<{ p: P }> = ({ p }) => {
  const start = n(p, 'start'), len = n(p, 'len', 50), full = n(p, 'total', 120);
  // せまい 画面では 定規の 先の 使わない ところを 切って（目もりの 間を できるだけ 広く）、はばに 合わせる
  const { ref, narrow, W } = useFigWidth(full * 5 + 40);
  const total = narrow ? Math.min(full, (Math.ceil((start + len) / 10) + 1) * 10) : full;
  const x0 = 20, k = narrow ? (W - 2 * x0) / total : 5;
  return (
    <div ref={ref} className="w-full">
    <Svg w={total * k + 40} h={130} label="定規で はかった ようす">
      <rect x={x0 + start * k} y={10} width={len * k} height={28} rx={4} fill="#fde68a" stroke="#b45309" strokeWidth={2} />
      <polygon points={`${x0 + (start + len) * k},10 ${x0 + (start + len) * k + 18},24 ${x0 + (start + len) * k},38`} fill="#92400e" />
      <rect x={x0} y={44} width={total * k} height={70} fill="#f8fafc" stroke={INK} strokeWidth={2} />
      {Array.from({ length: total + 1 }, (_, i) => {
        const cm = i % 10 === 0, half = i % 5 === 0;
        return (
          <g key={i}>
            <line x1={x0 + i * k} x2={x0 + i * k} y1={44} y2={44 + (cm ? 26 : half ? 18 : 11)} stroke={INK} strokeWidth={cm ? 2 : 1.2} />
            {cm && <text x={x0 + i * k} y={102} textAnchor="middle" fontSize={16} {...TXT}>{i / 10}</text>}
          </g>
        );
      })}
      {narrow
        ? <text x={x0 + total * k - 3} y={86} textAnchor="end" fontSize={14} {...TXT}>cm</text>
        : <text x={x0 + total * k - 20} y={32} fontSize={16} {...TXT}>cm</text>}
    </Svg>
    </div>
  );
};

const FracBar: React.FC<{ p: P }> = ({ p }) => {
  const bars = [[n(p, 'n1'), n(p, 'd1', 1), s(p, 'la', '')], ...(p && p.d2 !== undefined ? [[n(p, 'n2'), n(p, 'd2', 1), s(p, 'lb', '')]] : [])] as [number, number, string][];
  // 左の 余白は 名前の 長さに 合わせる。図ぜんたいの はばは 変えず（字が 小さくならないように）、ぼうを 短くする
  const nameW = Math.max(0, ...bars.map(([, , lab]) => [...lab].reduce((a, c) => a + (c.charCodeAt(0) < 128 ? 11 : 18), 0)));
  const x0 = Math.min(160, Math.max(40, nameW + 14));
  const W = 400 - x0;
  return (
    <Svg w={420} h={bars.length * 54 + 10} label="分数のぼう">
      {bars.map(([nn, d, lab], bi) => (
        <g key={bi}>
          {lab && <text x={4} y={bi * 54 + 36} fontSize={18} {...TXT}>{lab}</text>}
          {Array.from({ length: d }, (_, i) => (
            <rect key={i} x={x0 + (i * W) / d} y={bi * 54 + 12} width={W / d} height={36} fill={i < nn ? '#86efac' : '#fff'} stroke={INK} strokeWidth={2} />
          ))}
        </g>
      ))}
    </Svg>
  );
};

export const SVG_FIGS: Record<string, React.FC<{ p: P }>> = {
  numberline: NumberLine, angle: Angle, angles: Angles, lines: Lines, grid: Grid, cubes: Cubes,
  net: Net, symm: Symm, clock: Clock, scale: Scale, rulerRead: RulerRead, fracbar: FracBar,
  ...HINT_FIGS,
  ...SCI_FIGS,
};
