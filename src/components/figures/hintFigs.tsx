/**
 * ヒントの 図（Figure の type:'svg'）。params の決まり。**画面に 出す 字は 文字列、形を 決める 数は 数値で わたす**
 * （答えもれの検査 content/hint.ts が 文字列だけを 見るため）。「?」の 字・区切りは 点線わく＋青い ？ で えがく。
 *
 * dotsq   : n（数値。ならべる 正方形の数 1〜3 を 左から）, labs（"1だん|1×1;2だん|2×2;3だん|3×3" 各図の下の 字）, next（"9だん|？×？" 右はしに 点線の 正方形と 字。省略可）
 * tape    : rows（"名前|区切り,区切り;名前|…"。区切り＝"長さ:字[:種類]"。長さは 比だけに使う数。種類 q=もとめる所（点線）, x=なくなった所（しゃ線）, g=うすい灰。名前は 空でもよい）,
 *           total（1段めの 上の 全体の 字。省略可）, diff（1なら 1段めと 2段めの 長さの ちがいに 矢印を つける）, difflab（その字）
 * groups  : k（数値。まとまりの数）, n（数値。1つに 入る 数。12以下は 点、それより 多いと 点を かかず 字だけ）, lab（1つずつの 字 例 "3こ"）, all（全体の 字 例 "ぜんぶで ？こ"）, rest（数値。あまりの点）, unk（1なら まとまりの数が わからない：2つかいて「…」）。k が 6より 大きいときは 自動で「…」
 * jump    : min, max（数値）, ticks（"0:0;10:10;25:?" 位置:字）, arcs（"0>10:＋10;10>25:＋15" から>まで:字）
 * rect    : w, h（数値。比）, lw, lh（横・たての 字）, lin（中の字）, cells（1なら w×h の ますを かく）, path（1なら まわりを 太い 青で なぞる）, w2, h2, lw2, lh2, lin2（右に 2つめの 長方形）
 * overlap : a, b, lap（数値）, la, lb, llap, lall（字）, k（数値。同じ長さ a を k本 つなぐとき。3本＋…で かく）
 * flow    : steps（"□;×3;＋5;26" 箱→する→する→箱。1つめと さいごが 箱）, back（"÷3;－5" steps の「する」と 同じ順の もどる 字。省略可）
 * balance : left, right（"17;12"／"?;11" 皿の上の 箱の 字）
 * hund    : n（数値。ぬる ます 0〜200。100を こえたら 2まい）, by（数値 10 なら たて1列ずつの 太い線）, lab（下の 字）, n2, lab2（くらべる 2つめ）
 * solid   : kind（"cube|cuboid|cyl|cone|sphere|prism3|pyr" の 1つ、または ";"区切りで 6つまで。4つ以上は 折り返す）, labs（";"区切りの 下の字）, view（"top" なら 上から 見る 矢印、"side" 横から）。線画（見えない 辺は 点線）。問題の図にも 使う
 * solidnet: kinds（"cube|cuboid|cyl" を ";"区切り 4つまで。うしろに "!" が つくと 組み立てられない 展開図：cube! は 2面が 重なる、cuboid! は 1面 たりない、cyl! は 円が 同じ側に 2つ）, labs（";"区切りの 下の字）
 * shapes  : kinds（";"区切り 6つまで：square rect rhomb para trap kite tri3 tri2 tri1 rtri circle semi pent hex star heart）, labs, fold（1なら 折ってみる 点線を 1本ずつ。図形ごとに 変えるときは "v;h;d;n"）, right（1なら 直角の しるし）, sides（1なら 同じ長さの 辺に しるし）
 */
import React, { useId } from 'react';

type P = Record<string, number | string> | undefined;

// ---------------- 色・字（svgFigures.tsx と そろえる） ----------------
const INK = '#1e293b';
const BLUE = '#2563eb';
const SOFT = '#bfdbfe';
const PALE = '#eff6ff';
const AMBER = '#fde68a';
const GRAY = '#e2e8f0';
/** 字の 大きさ（viewBox の 中）。はば 340 の 図が スマホ（はば 290px ほど）で 12px より 小さくならない 大きさ */
const FS = 17;
const MIN_FS = 14.5;
const W = 340;

// ---------------- params の 読み（こわれた値でも 落ちない） ----------------
const has = (p: P, k: string) => p?.[k] !== undefined && p[k] !== '';
const num = (p: P, k: string, d: number, lo = -1e9, hi = 1e9): number => {
  const v = has(p, k) ? Number(p![k]) : NaN;
  return Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : d));
};
const str = (p: P, k: string): string => (p?.[k] !== undefined ? String(p[k]) : '');
const list = (s: string, sep = ';', max = 12): string[] => (s ? s.split(sep).slice(0, max) : []);
const own = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);
const pos = (v: unknown, d = 1): number => { const x = Number(v); return Number.isFinite(x) && x > 0 ? Math.min(x, 1e9) : d; };

// ---------------- 字 ----------------
const charW = (c: string): number => (/[0-9]/.test(c) ? 0.62 : c === ' ' ? 0.32 : /[.,:;'!|]/.test(c) ? 0.3 : /[MWm]/.test(c) ? 0.88 : c.charCodeAt(0) < 128 ? 0.6 : 1);
const Q = /[？?]/;
const boxW = (fs: number) => fs * 1.3;
/** 「3/4」は 分子・分母を たてに ならべる（本文の RichText と 同じ 見せ方） */
const FRAC = /((?:\d+|[？?□])\/(?:\d+|[？?□]))/;
const plainW = (t: string, fs: number): number => [...t].reduce((a, c) => a + (Q.test(c) ? boxW(fs) + 4 : charW(c) * fs), 0);
const fracW = (f: string, fs: number): number => Math.max(...f.split('/').map((v) => [...v].reduce((a, c) => a + (Q.test(c) ? 1 : charW(c)) * fs, 0))) + 8;
/** 字の はば（だいたい）。「？」は 点線わくの ぶん 広い */
const textW = (t: string, fs = FS): number => t.split(FRAC).reduce((a, v, i) => a + (i % 2 ? fracW(v, fs) : plainW(v, fs)), 0);
/** 分数が ある ときに 上下に よけいに いる 高さ */
const tall = (...t: string[]) => (t.some((v) => FRAC.test(v)) ? 10 : 0);
/** はばに 入る 大きさ（MIN_FS より 小さくしない） */
const fit = (t: string, max: number, fs = FS): number => Math.max(MIN_FS, Math.min(fs, (fs * max) / Math.max(1, textW(t, fs))));

interface LabProps { x: number; y: number; t: string; fs?: number; anchor?: 'start' | 'middle' | 'end'; fill?: string; /** 「？」を 点線わくで かこむ */ box?: boolean; /** 線と 重なっても 読めるように 白い ふちを つける */ halo?: boolean }
/** 字 1行。「？」は 点線わく＋青い 太字。「3/4」は たての 分数 */
const Lab: React.FC<LabProps> = ({ x, y, t, fs = FS, anchor = 'middle', fill = INK, box = true, halo }) => {
  if (!t) return null;
  const base = { fontFamily: 'inherit', fontWeight: 700, fontSize: fs, ...(halo ? { stroke: '#fff', strokeWidth: 5, strokeLinejoin: 'round' as const, paintOrder: 'stroke' } : {}) } as const;
  if (FRAC.test(t)) {
    const parts = t.split(FRAC);
    const total = textW(t, fs);
    let cur = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x;
    const spans = parts.map((v, i) => { const w = i % 2 ? fracW(v, fs) : plainW(v, fs); const l = cur; cur += w; return { v, l, w }; });
    const ink = Q.test(t) && !box ? BLUE : fill;
    return (
      <g>
        {spans.map((sp, i) => {
          if (!sp.v) return null;
          // 分数の 前の 字は わくの 左に そろえ、うしろの 字は 右に そろえる（はばの 見積もりが ずれても 重ならない）
          if (i % 2 === 0) return <Lab key={i} x={i === 0 ? sp.l + sp.w : sp.l} y={y} t={sp.v} fs={fs} anchor={i === 0 ? 'end' : 'start'} fill={fill} box={box} halo={halo} />;
          const [nu, de] = sp.v.split('/') as [string, string];
          const cx = sp.l + sp.w / 2;
          return (
            <g key={i}>
              <Lab x={cx} y={y - fs * 0.68} t={nu} fs={fs * 0.95} fill={ink} box={false} />
              <line x1={sp.l + 2} x2={sp.l + sp.w - 2} y1={y - fs * 0.4} y2={y - fs * 0.4} stroke={Q.test(sp.v) ? BLUE : ink} strokeWidth={2} />
              <Lab x={cx} y={y + fs * 0.52} t={de} fs={fs * 0.95} fill={ink} box={false} />
            </g>
          );
        })}
      </g>
    );
  }
  if (!Q.test(t)) return <text x={x} y={y} textAnchor={anchor} {...base} fill={fill}>{t}</text>;
  if (!box) return <text x={x} y={y} textAnchor={anchor} {...base} fontWeight={900} fill={BLUE}>{t.replace(/\?/g, '？')}</text>;
  const parts = t.split(/[？?]/);
  const n = parts.length - 1;
  const total = textW(t, fs);
  let cur = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x;
  const boxes: number[] = [];
  for (let i = 0; i < n; i++) {
    cur += textW(parts[i]!, fs);
    boxes.push(cur + 2);
    cur += boxW(fs) + 4;
  }
  const bw = boxW(fs);
  return (
    <g>
      {boxes.map((bx, i) => (
        <g key={i}>
          <rect x={bx} y={y - fs} width={bw} height={fs * 1.3} rx={4} fill="#fff" stroke={BLUE} strokeWidth={1.8} strokeDasharray="4 3" />
          <text x={bx + bw / 2} y={y} textAnchor="middle" {...base} fontWeight={900} fill={BLUE}>？</text>
        </g>
      ))}
      {parts.map((s, i) => {
        if (!s) return null;
        // わくに 合わせて 置くので、はばの 見積もりが ずれても 重ならない
        const [tx, a] = i === 0 ? [boxes[0]! - 2, 'end'] as const : i === n ? [boxes[n - 1]! + bw + 2, 'start'] as const : [(boxes[i - 1]! + bw + boxes[i]!) / 2, 'middle'] as const;
        return <text key={`s${i}`} x={tx} y={y} textAnchor={a} xmlSpace="preserve" {...base} fill={fill}>{s}</text>;
      })}
    </g>
  );
};

const Svg: React.FC<{ w: number; h: number; label: string; children: React.ReactNode }> = ({ w, h, label, children }) => (
  <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="mx-auto block" style={{ width: '100%', maxWidth: Math.round(w * 1.3), height: 'auto' }}>
    {children}
  </svg>
);
const say = (head: string, parts: string[]) => [head, ...parts.filter(Boolean)].join('　').replace(/[|;:>]/g, ' ');

/** 上むき・下むきの かっこ（全体の はば） */
const Brace: React.FC<{ x1: number; x2: number; y: number; up?: boolean }> = ({ x1, x2, y, up }) => {
  const d = up ? 8 : -8;
  return <path d={`M ${x1} ${y + d} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y + d}`} fill="none" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />;
};

// ---------------- おはじきの 正方形 ----------------
const DotSq: React.FC<{ p: P }> = ({ p }) => {
  const cnt = Math.round(num(p, 'n', 3, 1, 3));
  const labs = list(str(p, 'labs'), ';', 3).map((t) => t.split('|'));
  const next = str(p, 'next') ? str(p, 'next').split('|') : null;
  const d = 21, gap = 14;
  const cols = Array.from({ length: cnt }, (_, i) => {
    const lab = labs[i] ?? [];
    return { k: i + 1, lab, w: Math.max((i + 1) * d, ...lab.map((t) => textW(t, 16)), 24) };
  });
  const nextW = next ? Math.max(76, ...next.map((t) => textW(t, 16))) : 0;
  const lines = Math.max(0, ...cols.map((c) => c.lab.length), next?.length ?? 0);
  const area = next ? 76 : cnt * d;
  const total = cols.reduce((a, c) => a + c.w, 0) + gap * (cnt - 1) + (next ? gap * 2 + 24 + nextW : 0);
  const vw = Math.max(200, total + 16);
  let x = (vw - total) / 2;
  const base = 8 + area;
  const h = base + 10 + lines * 21 + 4;
  return (
    <Svg w={vw} h={h} label={say('大きくなる おはじきの 正方形', [str(p, 'labs'), str(p, 'next')])}>
      {cols.map((c) => {
        const cx = x + c.w / 2;
        x += c.w + gap;
        const left = cx - (c.k * d) / 2;
        return (
          <g key={c.k}>
            {Array.from({ length: c.k * c.k }, (_, i) => <circle key={i} cx={left + (i % c.k) * d + d / 2} cy={base - c.k * d + Math.floor(i / c.k) * d + d / 2} r={7.5} fill={BLUE} />)}
            {c.lab.map((t, j) => <Lab key={j} x={cx} y={base + 22 + j * 21} t={t} fs={16} />)}
          </g>
        );
      })}
      {next && (
        <g>
          <text x={x + 12} y={base - 26} textAnchor="middle" fontSize={18} fontWeight={700} fill={INK}>…</text>
          <rect x={x + 24 + gap + (nextW - 72) / 2} y={base - 74} width={72} height={72} rx={8} fill={PALE} stroke={BLUE} strokeWidth={2} strokeDasharray="6 4" />
          <text x={x + 24 + gap + nextW / 2} y={base - 27} textAnchor="middle" fontSize={30} fontWeight={900} fill={BLUE}>？</text>
          {next.map((t, j) => <Lab key={j} x={x + 24 + gap + nextW / 2} y={base + 22 + j * 21} t={t} fs={16} />)}
        </g>
      )}
    </Svg>
  );
};

// ---------------- テープ図 ----------------
interface Seg { len: number; lab: string; type: '' | 'q' | 'x' | 'g' }
const parseSeg = (t: string): Seg => {
  const a = t.split(':');
  const last = a[a.length - 1]!;
  const type = a.length >= 3 && (last === 'q' || last === 'x' || last === 'g') ? last : '';
  return { len: pos(a[0]), lab: a.slice(1, type ? -1 : undefined).join(':'), type };
};

const Tape: React.FC<{ p: P }> = ({ p }) => {
  const hatch = `h${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const rows = list(str(p, 'rows'), ';', 6).map((r) => {
    const i = r.indexOf('|');
    // 区切りの「,」は「数:」の 前だけ（「1,000m」の コンマは 字の ままに する）
    const body = i < 0 ? r : r.slice(i + 1);
    return { name: i < 0 ? '' : r.slice(0, i), segs: body ? body.split(/,(?=\s*\d+(?:\.\d+)?:)/).slice(0, 10).map(parseSeg) : [] };
  }).filter((r) => r.segs.length);
  if (!rows.length) return null;
  const nameW = Math.max(0, ...rows.map((r) => textW(r.name, 15)));
  const side = nameW > 0 && nameW <= 92;
  const x0 = side ? nameW + 12 : 6;
  const maxLen = Math.max(...rows.map((r) => r.segs.reduce((a, s) => a + s.len, 0)));
  const minW = (s: Seg) => Math.max(18, textW(s.lab, 15) + 10);
  const widthAt = (sc: number) => Math.max(...rows.map((r) => r.segs.reduce((a, s) => a + Math.max(s.len * sc, minW(s)), 0)));
  // 字が 入る はばを 守りながら、いちばん長い テープが はばに 合う 比を さがす
  const vw = Math.min(480, Math.max(W, Math.ceil(widthAt(0) + x0 + 6)));
  const avail = vw - x0 - 6;
  let lo = 0, hi = avail / maxLen;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (widthAt(m) <= avail) lo = m; else hi = m; }
  const shrink = Math.min(1, avail / widthAt(lo));
  const ws = rows.map((r) => r.segs.map((s) => Math.max(s.len * lo, minW(s)) * shrink));
  const rowW = ws.map((r) => r.reduce((a, b) => a + b, 0));
  const total = str(p, 'total');
  const H = 36;
  const step = H + 12 + (side || !nameW ? 0 : 20);
  const tt = tall(total), td = tall(str(p, 'difflab'));
  const top = (total ? 36 + tt * 2 : 4) + (side || !nameW ? 0 : 20);
  const yOf = (i: number) => top + i * step;
  const wantDiff = num(p, 'diff', 0) === 1 && rows.length >= 2;
  const diff = wantDiff && Math.abs(rowW[0]! - rowW[1]!) > 4;
  const difflab = wantDiff ? str(p, 'difflab') : '';
  const bottom = yOf(rows.length - 1) + H;
  // 差が 小さくて 矢印が かけないときも、字（difflab）は 出す
  const h = bottom + (diff ? 22 : 6) + (difflab ? 22 + td * 2 : 0);
  const short = x0 + Math.min(rowW[0]!, rowW[1] ?? rowW[0]!), long = x0 + Math.max(rowW[0]!, rowW[1] ?? rowW[0]!);
  return (
    <Svg w={vw} h={h} label={say('テープの 図', [total, ...rows.flatMap((r) => [r.name, ...r.segs.map((s) => s.lab)]), difflab])}>
      <defs>
        <pattern id={hatch} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={8} height={8} fill="#fff" />
          <line x1={0} y1={0} x2={0} y2={8} stroke="#64748b" strokeWidth={2} />
        </pattern>
      </defs>
      {total && (
        <g>
          <Lab x={x0 + rowW[0]! / 2} y={18 + tt} t={total} />
          <Brace x1={x0} x2={x0 + rowW[0]!} y={top - (side || !nameW ? 9 : 29)} up />
        </g>
      )}
      {rows.map((r, i) => {
        let x = x0;
        const y = yOf(i);
        return (
          <g key={i}>
            {r.name && (side
              ? <Lab x={x0 - 8} y={y + H / 2 + 5} t={r.name} fs={15} anchor="end" />
              : <Lab x={x0} y={y - 7} t={r.name} fs={15} anchor="start" />)}
            {r.segs.map((s, j) => {
              const w = ws[i]![j]!, sx = x;
              x += w;
              const fill = s.type === 'q' ? PALE : s.type === 'x' ? `url(#${hatch})` : s.type === 'g' ? GRAY : SOFT;
              const fs = fit(s.lab, w - 6, 16);
              return (
                <g key={j}>
                  <rect x={sx} y={y} width={w} height={H} fill={fill} stroke={s.type === 'q' ? BLUE : INK} strokeWidth={2} strokeDasharray={s.type === 'q' ? '6 4' : undefined} />
                  {s.type === 'x' && s.lab && <rect x={sx + w / 2 - textW(s.lab, fs) / 2 - 3} y={y + 7} width={textW(s.lab, fs) + 6} height={H - 14} rx={4} fill="#fff" />}
                  <Lab x={sx + w / 2} y={y + H / 2 + fs * 0.36} t={s.lab} fs={fs} box={s.type !== 'q'} />
                </g>
              );
            })}
          </g>
        );
      })}
      {diff && (
        <g>
          {[short, long].map((x, i) => <line key={i} x1={x} x2={x} y1={yOf(0) + H} y2={bottom + 16} stroke={BLUE} strokeWidth={1.5} strokeDasharray="4 3" />)}
          <line x1={short + 2} x2={long - 2} y1={bottom + 12} y2={bottom + 12} stroke={BLUE} strokeWidth={2.5} />
          <polygon points={`${short},${bottom + 12} ${short + 8},${bottom + 7} ${short + 8},${bottom + 17}`} fill={BLUE} />
          <polygon points={`${long},${bottom + 12} ${long - 8},${bottom + 7} ${long - 8},${bottom + 17}`} fill={BLUE} />
        </g>
      )}
      {difflab && <Lab x={Math.min(vw - textW(difflab, 16) / 2 - 4, Math.max(textW(difflab, 16) / 2 + 4, (short + long) / 2))} y={bottom + (diff ? 37 : 21) + td} t={difflab} fs={16} fill={BLUE} />}
    </Svg>
  );
};

// ---------------- 同じ数ずつの まとまり ----------------
const Groups: React.FC<{ p: P }> = ({ p }) => {
  const unk = num(p, 'unk', 0) === 1;
  const k = Math.round(num(p, 'k', 3, 1, 1000));
  const n = Math.round(num(p, 'n', 0, 0, 100000));
  const rest = Math.round(num(p, 'rest', 0, 0, 20));
  const lab = str(p, 'lab'), all = str(p, 'all');
  const shown = unk ? 2 : k > 6 ? 4 : k;
  const more = unk || k > 6;
  const perRow = shown <= 4 ? shown : 3;
  const nRows = Math.ceil(shown / perRow);
  const dots = n > 0 && n <= 12 ? n : 0;
  const dCols = dots > 6 ? 4 : dots > 4 ? 3 : 2;
  const bw = Math.min(96, Math.floor((W - 12 - (more ? 34 : 0)) / perRow) - 8);
  const d = Math.min(17, (bw - 8) / dCols);
  const bh = dots ? Math.max(40, Math.ceil(dots / dCols) * d + 14) : 48;
  const tl = tall(lab), tz = tall(all);
  const below = dots && lab ? 24 + tl * 2 : 0;
  const rowH = bh + below + 8;
  const rowW = perRow * (bw + 8) - 8 + (more ? 34 : 0);
  const x0 = (W - rowW) / 2;
  const boxesBottom = 6 + nRows * rowH - 8;
  const restTop = boxesBottom + 8;
  const restBottom = rest ? restTop + 14 + Math.floor((rest - 1) / 10) * 18 : boxesBottom;
  const allTop = restBottom + 8;
  const h = (all ? allTop + 36 + tz * 2 : restBottom) + 6;
  const lfs = fit(lab, dots ? bw + 8 : bw - 6, 16);
  return (
    <Svg w={W} h={h} label={say('同じ数ずつの まとまりの 図', [unk ? 'まとまりの 数は わからない' : `まとまり ${k}こ`, lab, all, rest ? 'あまりが ある' : ''])}>
      {Array.from({ length: shown }, (_, i) => {
        const x = x0 + (i % perRow) * (bw + 8), y = 6 + Math.floor(i / perRow) * rowH;
        const cols = Math.min(dCols, dots || 1);
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw} height={bh} rx={12} fill={PALE} stroke={INK} strokeWidth={2} />
            {Array.from({ length: dots }, (_, j) => <circle key={j} cx={x + (bw - cols * d) / 2 + (j % dCols) * d + d / 2} cy={y + (bh - Math.ceil(dots / dCols) * d) / 2 + Math.floor(j / dCols) * d + d / 2} r={d * 0.34} fill={BLUE} />)}
            {lab && <Lab x={x + bw / 2} y={dots ? y + bh + 19 + tl : y + bh / 2 + 6} t={lab} fs={lfs} />}
          </g>
        );
      })}
      {more && <text x={x0 + rowW - 14} y={6 + bh / 2 + 6} textAnchor="middle" fontSize={22} fontWeight={900} fill={INK}>…</text>}
      {rest > 0 && (
        <g>
          <text x={W / 2 - (Math.min(rest, 10) * 18) / 2 - 8} y={restTop + 13} textAnchor="end" fontSize={15} fontWeight={700} fill={INK}>あまり</text>
          {Array.from({ length: rest }, (_, i) => <circle key={i} cx={W / 2 - (Math.min(rest, 10) * 18) / 2 + (i % 10) * 18 + 9} cy={restTop + 8 + Math.floor(i / 10) * 18} r={6.5} fill="#f59e0b" stroke="#92400e" strokeWidth={1.5} />)}
        </g>
      )}
      {all && (
        <g>
          <Brace x1={x0} x2={x0 + rowW} y={allTop + 9} />
          <Lab x={W / 2} y={allTop + 32 + tz} t={all} />
        </g>
      )}
    </Svg>
  );
};

// ---------------- 数直線の 上を とぶ 矢印 ----------------
const Jump: React.FC<{ p: P }> = ({ p }) => {
  const ticks = list(str(p, 'ticks'), ';', 14).map((t) => { const i = t.indexOf(':'); return { v: Number(i < 0 ? t : t.slice(0, i)), lab: i < 0 ? t : t.slice(i + 1) }; }).filter((t) => Number.isFinite(t.v));
  const arcs = list(str(p, 'arcs'), ';', 8).map((t) => {
    const i = t.indexOf(':');
    const [a, b] = (i < 0 ? t : t.slice(0, i)).split('>').map(Number);
    return { a: a!, b: b!, lab: i < 0 ? '' : t.slice(i + 1) };
  }).filter((a) => Number.isFinite(a.a) && Number.isFinite(a.b));
  const vals = [...ticks.map((t) => t.v), ...arcs.flatMap((a) => [a.a, a.b])];
  let min = num(p, 'min', vals.length ? Math.min(...vals) : 0), max = num(p, 'max', vals.length ? Math.max(...vals) : 10);
  if (!(max > min)) { min = vals.length ? Math.min(...vals) : min; max = vals.length ? Math.max(...vals) : min + 10; }
  if (!(max > min)) max = min + 10;
  const x = (v: number) => 26 + ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * (W - 52);
  const clampX = (cx: number, w: number) => Math.min(W - w / 2 - 2, Math.max(w / 2 + 2, cx));
  // 矢印や 字が 重なるときは、上の 段に 上げる
  const placed: { l: number; r: number; lvl: number }[] = [];
  const jumps = arcs.map((a) => {
    const x1 = x(a.a), x2 = x(a.b), mid = (x1 + x2) / 2, w = textW(a.lab, 16), lx = clampX(mid, w);
    const l = Math.min(x1, x2, lx - w / 2), r = Math.max(x1, x2, lx + w / 2);
    let lvl = 0;
    while (placed.some((o) => o.lvl === lvl && l < o.r - 3 && r > o.l + 3)) lvl++;
    placed.push({ l, r, lvl });
    return { ...a, x1, x2, lx, lvl };
  });
  const top = Math.max(0, ...jumps.map((j) => j.lvl));
  const ta = tall(...arcs.map((a) => a.lab)), tk = tall(...ticks.map((t) => t.lab));
  const y = arcs.length ? 58 + top * 30 + ta * 2 : 16;
  let lastR = [-1e9, -1e9];
  const tl = [...ticks].sort((a, b) => a.v - b.v).map((t) => {
    const w = textW(t.lab, 16), cx = clampX(x(t.v), w);
    const row = cx - w / 2 > lastR[0]! + 4 ? 0 : 1;
    lastR = row === 0 ? [cx + w / 2, lastR[1]!] : [lastR[0]!, cx + w / 2];
    return { ...t, cx, row };
  });
  const h = y + (tl.some((t) => t.row === 1) ? 54 + tk * 3 : 34 + tk * 2);
  return (
    <Svg w={W} h={h} label={say('数直線の 上を とぶ 矢印', [ticks.map((t) => t.lab).join(' '), arcs.map((a) => a.lab).join(' ')])}>
      <line x1={10} x2={W - 10} y1={y} y2={y} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      {tl.map((t, i) => (
        <g key={i}>
          <line x1={x(t.v)} x2={x(t.v)} y1={y - 7} y2={y + 7} stroke={INK} strokeWidth={2.5} />
          <Lab x={t.cx} y={y + 26 + tk + t.row * (20 + tk * 2)} t={t.lab} fs={16} />
        </g>
      ))}
      {jumps.map((j, i) => {
        const hh = 24 + j.lvl * 30, mid = (j.x1 + j.x2) / 2;
        // 2次ベジェ：頂上は y - hh。終わりの 向きに 矢じりを つける
        const cy = y - 4 - hh * 2;
        const ang = Math.atan2(y - 4 - cy, j.x2 - mid);
        const tip = (da: number) => `${j.x2 - 10 * Math.cos(ang + da)},${y - 4 - 10 * Math.sin(ang + da)}`;
        return (
          <g key={i}>
            <path d={`M ${j.x1} ${y - 4} Q ${mid} ${cy} ${j.x2} ${y - 4}`} fill="none" stroke={BLUE} strokeWidth={2.5} />
            <polygon points={`${j.x2},${y - 3} ${tip(0.45)} ${tip(-0.45)}`} fill={BLUE} />
          </g>
        );
      })}
      {jumps.map((j, i) => <Lab key={`t${i}`} x={j.lx} y={y - (24 + j.lvl * 30) - 12 - ta} t={j.lab} fs={16} fill={BLUE} halo />)}
    </Svg>
  );
};

// ---------------- 辺の 長さの ついた 長方形 ----------------
const Rects: React.FC<{ p: P }> = ({ p }) => {
  const make = (s: '' | '2') => {
    let w = pos(p?.[`w${s}`], 4), h = pos(p?.[`h${s}`], 3);
    return { rw: w, rh: h, lw: str(p, `lw${s}`), lh: str(p, `lh${s}`), lin: str(p, `lin${s}`), get w() { return w; }, set w(v: number) { w = v; }, get h() { return h; }, set h(v: number) { h = v; } };
  };
  const two = has(p, 'w2') || has(p, 'h2') || has(p, 'lin2');
  const rs = two ? [make(''), make('2')] : [make('')];
  const gap = two ? 18 : 0;
  const lhW = rs.map((r) => (r.lh ? textW(r.lh, 16) + 8 : 4));
  const avail = W - 8 - gap - lhW.reduce((a, b) => a + b, 0);
  const sc = Math.min(avail / rs.reduce((a, r) => a + r.rw, 0), 140 / Math.max(...rs.map((r) => r.rh)));
  // 細長すぎる・小さすぎる 長方形は、見える 大きさに する（比は 目やす）
  const sizes = rs.map((r) => ({ w: Math.max(56, r.rw * sc), h: Math.max(44, r.rh * sc) }));
  const over = sizes.reduce((a, s) => a + s.w, 0);
  if (over > avail) sizes.forEach((s) => { s.w *= avail / over; });
  const inside = rs.map((r, i) => textW(r.lin, fit(r.lin, sizes[i]!.w - 8, 16)) <= sizes[i]!.w - 6);
  const cols = rs.map((r, i) => Math.max(sizes[i]!.w, textW(r.lw, 16), inside[i] ? 0 : textW(r.lin, 16)));
  const total = cols.reduce((a, b) => a + b, 0) + lhW.reduce((a, b) => a + b, 0) + gap;
  const vw = Math.max(W, total + 8);
  const H = Math.max(...sizes.map((s) => s.h));
  const below = Math.max(...rs.map((r, i) => (r.lw ? 24 : 0) + (r.lin && !inside[i] ? 22 : 0)));
  const h = 8 + H + below + 8;
  let x = (vw - total) / 2;
  const cells = num(p, 'cells', 0) === 1, path = num(p, 'path', 0) === 1;
  return (
    <Svg w={vw} h={h} label={say('長方形の 図', rs.map((r) => [r.lw && `よこ ${r.lw}`, r.lh && `たて ${r.lh}`, r.lin].filter(Boolean).join(' ')))}>
      {rs.map((r, i) => {
        const { w, h: rh } = sizes[i]!;
        const left = x + lhW[i]! + (cols[i]! - w) / 2;
        const lhX = left - 6;
        x += lhW[i]! + cols[i]! + gap;
        const y = 8 + H - rh;
        const nx = Math.round(r.rw), ny = Math.round(r.rh);
        const grid = cells && i === 0 && nx === r.rw && ny === r.rh && nx <= 30 && ny <= 30;
        const fs = fit(r.lin, inside[i] ? w - 8 : cols[i]!, 16);
        return (
          <g key={i}>
            <rect x={left} y={y} width={w} height={rh} fill={PALE} stroke={INK} strokeWidth={2.5} />
            {grid && Array.from({ length: nx - 1 }, (_, j) => <line key={`v${j}`} x1={left + ((j + 1) * w) / nx} x2={left + ((j + 1) * w) / nx} y1={y} y2={y + rh} stroke="#64748b" strokeWidth={1} />)}
            {grid && Array.from({ length: ny - 1 }, (_, j) => <line key={`h${j}`} x1={left} x2={left + w} y1={y + ((j + 1) * rh) / ny} y2={y + ((j + 1) * rh) / ny} stroke="#64748b" strokeWidth={1} />)}
            {path && i === 0 && <rect x={left} y={y} width={w} height={rh} fill="none" stroke={BLUE} strokeWidth={6} strokeLinejoin="round" />}
            {r.lh && <Lab x={lhX} y={y + rh / 2 + 6} t={r.lh} fs={16} anchor="end" />}
            {r.lw && <Lab x={left + w / 2} y={8 + H + 21} t={r.lw} fs={16} />}
            {r.lin && inside[i] && grid && <rect x={left + w / 2 - textW(r.lin, fs) / 2 - 4} y={y + rh / 2 - fs * 0.75} width={textW(r.lin, fs) + 8} height={fs * 1.5} rx={5} fill="#fff" />}
            {r.lin && <Lab x={left + w / 2} y={inside[i] ? y + rh / 2 + fs * 0.36 : 8 + H + (r.lw ? 43 : 21)} t={r.lin} fs={fs} />}
          </g>
        );
      })}
    </Svg>
  );
};

// ---------------- 重ねて つないだ テープ ----------------
const Overlap: React.FC<{ p: P }> = ({ p }) => {
  const hatch = `o${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const many = has(p, 'k');
  const k = many ? Math.round(num(p, 'k', 3, 2, 1000)) : 2;
  const a = pos(p?.a, 10), b = many ? a : pos(p?.b, a);
  const lap = Math.min(pos(p?.lap, Math.min(a, b) / 5), Math.min(a, b) * 0.6);
  const m = Math.min(k, 3);
  const lens = many ? Array.from({ length: m }, () => a) : [a, b];
  const la = str(p, 'la'), lb = many ? la : str(p, 'lb'), llap = str(p, 'llap'), lall = str(p, 'lall');
  const dotW = k > 3 ? 34 : 0;
  const sc = (W - 16 - dotW) / (lens.reduce((x, y) => x + y, 0) - lap * (m - 1));
  const lapW = Math.max(14, lap * sc);
  const bars: { x: number; w: number; y: number; lab: string }[] = [];
  let x = 8;
  lens.forEach((len, i) => {
    bars.push({ x, w: len * sc, y: 34 + (i % 2) * 14, lab: i === 1 && !many ? lb : la });
    x += len * sc - lapW;
  });
  const end = bars[bars.length - 1]!.x + bars[bars.length - 1]!.w + dotW;
  const H = 30;
  /** 重なりを よけた 字の 置き場 */
  const free = (i: number) => ({ l: bars[i]!.x + (i > 0 ? lapW : 0), r: bars[i]!.x + bars[i]!.w - (i < m - 1 ? lapW : 0) });
  const fitsIn = bars.every((bar, i) => textW(bar.lab, MIN_FS) <= free(i).r - free(i).l - 2);
  const barsBottom = 34 + 14 + H;
  const outY = barsBottom + 20;
  const base = fitsIn ? barsBottom : outY + 4;
  const h = base + (lall ? 40 + tall(lall) * 2 : 10);
  const lapX = bars[1]!.x;
  return (
    <Svg w={W} h={h} label={say('テープを 重ねて つないだ 図', [many ? `${k}本` : '', la, many ? '' : lb, llap && `重なり ${llap}`, lall && `全体 ${lall}`])}>
      <defs>
        <pattern id={hatch} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={7} stroke={INK} strokeWidth={2} />
        </pattern>
      </defs>
      {bars.map((bar, i) => <rect key={i} x={bar.x} y={bar.y} width={bar.w} height={H} fill={i % 2 ? AMBER : SOFT} fillOpacity={0.85} stroke={INK} strokeWidth={2} />)}
      {bars.slice(1).map((bar, i) => <rect key={i} x={bar.x} y={48} width={lapW} height={H - 14} fill={`url(#${hatch})`} stroke={INK} strokeWidth={1.5} />)}
      {bars.map((bar, i) => {
        const f = free(i), cx = (f.l + f.r) / 2;
        if (fitsIn) return <Lab key={`l${i}`} x={cx} y={bar.y + H / 2 + 6} t={bar.lab} fs={fit(bar.lab, f.r - f.l - 4, 16)} />;
        // 入らない ときは 上の テープは 上に、下の テープは 下に
        const w = textW(bar.lab, 16);
        return <Lab key={`l${i}`} x={Math.min(W - w / 2 - 2, Math.max(w / 2 + 2, cx))} y={i % 2 ? outY : 28} t={bar.lab} fs={16} />;
      })}
      {llap && (
        <g>
          <Lab x={Math.min(W - textW(llap, 16) / 2 - 2, Math.max(textW(llap, 16) / 2 + 2, lapX + lapW / 2))} y={17} t={llap} fs={16} fill={BLUE} />
          <line x1={lapX + lapW / 2} x2={lapX + lapW / 2} y1={23} y2={46} stroke={BLUE} strokeWidth={2} />
          <circle cx={lapX + lapW / 2} cy={50} r={3.5} fill={BLUE} />
        </g>
      )}
      {k > 3 && <text x={end - 17} y={66} textAnchor="middle" fontSize={24} fontWeight={900} fill={INK}>…</text>}
      {lall && (
        <g>
          <Brace x1={8} x2={end} y={base + 14} />
          <Lab x={(8 + end) / 2} y={base + 35 + tall(lall)} t={lall} />
        </g>
      )}
    </Svg>
  );
};

// ---------------- 入れる→する→出る の ながれ ----------------
const Flow: React.FC<{ p: P }> = ({ p }) => {
  const steps = list(str(p, 'steps'), ';', 6);
  if (steps.length < 2) return null;
  const first = steps[0]!, last = steps[steps.length - 1]!, ops = steps.slice(1, -1);
  const back = list(str(p, 'back'), ';', 6);
  const k = Math.max(1, ops.length);
  const bw = (t: string) => Math.max(52, textW(t, 18) + 18);
  const w1 = bw(first), w2 = bw(last), mid = 22;
  const need = Math.max(44, ...ops.map((t) => textW(t, 17) + 8), ...back.map((t) => textW(t, 16) + 8));
  const vw = Math.min(480, Math.max(W, Math.ceil(w1 + w2 + mid * (k - 1) + need * k + 8)));
  const arrow = (vw - 8 - w1 - w2 - mid * (k - 1)) / k;
  const y = 36, H = 44;
  const box = (x: number, w: number, t: string) => {
    const unknown = Q.test(t) || t.includes('□');
    return (
      <g>
        <rect x={x} y={y} width={w} height={H} rx={10} fill={unknown ? '#fff' : PALE} stroke={unknown ? BLUE : INK} strokeWidth={2.5} strokeDasharray={unknown ? '6 4' : undefined} />
        <Lab x={x + w / 2} y={y + H / 2 + 7} t={t} fs={fit(t, w - 8, 19)} box={false} fill={unknown ? BLUE : INK} />
      </g>
    );
  };
  return (
    <Svg w={vw} h={back.length ? 128 + tall(...back) * 2 : 90} label={say('じゅんに 計算する ながれの 図', [steps.join(' '), back.length ? `もどる ${back.join(' ')}` : ''])}>
      {box(4, w1, first)}
      {Array.from({ length: k }, (_, i) => {
        const x = 4 + w1 + i * (arrow + mid);
        return (
          <g key={i}>
            <line x1={x + 3} x2={x + arrow - 8} y1={y + H / 2} y2={y + H / 2} stroke={INK} strokeWidth={2.5} />
            <polygon points={`${x + arrow - 2},${y + H / 2} ${x + arrow - 11},${y + H / 2 - 6} ${x + arrow - 11},${y + H / 2 + 6}`} fill={INK} />
            <Lab x={x + arrow / 2} y={y + H / 2 - 11} t={ops[i] ?? ''} />
            {i < k - 1 && <circle cx={x + arrow + mid / 2} cy={y + H / 2} r={mid / 2 - 2} fill="#fff" stroke={INK} strokeWidth={2} />}
            {back[i] && (
              <g>
                <line x1={x + arrow - 4} x2={x + 10} y1={y + H + 14} y2={y + H + 14} stroke={BLUE} strokeWidth={2.5} strokeDasharray="6 4" />
                <polygon points={`${x + 3},${y + H + 14} ${x + 12},${y + H + 8} ${x + 12},${y + H + 20}`} fill={BLUE} />
                <Lab x={x + arrow / 2} y={y + H + 38 + tall(...back)} t={back[i]!} fs={16} fill={BLUE} />
              </g>
            )}
          </g>
        );
      })}
      {box(vw - 4 - w2, w2, last)}
    </Svg>
  );
};

// ---------------- てんびん ----------------
const Balance: React.FC<{ p: P }> = ({ p }) => {
  const sides = [list(str(p, 'left'), ';', 6), list(str(p, 'right'), ';', 6)];
  const H = 36;
  const layout = sides.map((items) => {
    const rows: { t: string; w: number }[][] = [[]];
    items.forEach((t) => {
      const w = Math.min(150, Math.max(40, textW(t, 18) + 14));
      const row = rows[rows.length - 1]!;
      if (row.length && row.reduce((a, b) => a + b.w + 4, 0) + w > 150) rows.push([{ t, w }]); else row.push({ t, w });
    });
    return rows;
  });
  const nRows = Math.max(...layout.map((r) => r.length));
  const pan = 8 + nRows * (H + 4);
  const beam = pan + 24;
  return (
    <Svg w={W} h={beam + 48} label={say('左右が つりあう てんびん', [`左 ${sides[0]!.join(' と ')}`, `右 ${sides[1]!.join(' と ')}`])}>
      {layout.map((rows, s) => {
        const cx = s === 0 ? 86 : 254;
        return (
          <g key={s}>
            {rows.map((row, ri) => {
              let x = cx - (row.reduce((a, b) => a + b.w + 4, 0) - 4) / 2;
              const y = pan - (rows.length - ri) * (H + 4) + 2;
              return row.map((b, i) => {
                const bx = x;
                x += b.w + 4;
                const unknown = Q.test(b.t) || b.t.includes('□');
                return (
                  <g key={`${ri}-${i}`}>
                    <rect x={bx} y={y} width={b.w} height={H} rx={6} fill={unknown ? '#fff' : SOFT} stroke={unknown ? BLUE : INK} strokeWidth={2} strokeDasharray={unknown ? '6 4' : undefined} />
                    <Lab x={bx + b.w / 2} y={y + H / 2 + 6} t={b.t} fs={fit(b.t, b.w - 6, 18)} box={false} fill={unknown ? BLUE : INK} />
                  </g>
                );
              });
            })}
            <path d={`M ${cx - 80} ${pan} L ${cx + 80} ${pan} L ${cx + 68} ${pan + 8} L ${cx - 68} ${pan + 8} Z`} fill={GRAY} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <line x1={cx} x2={cx} y1={pan + 8} y2={beam} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <line x1={80} x2={260} y1={beam} y2={beam} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${W / 2} ${beam + 2} L ${W / 2 + 22} ${beam + 36} L ${W / 2 - 22} ${beam + 36} Z`} fill="#94a3b8" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <line x1={W / 2 - 56} x2={W / 2 + 56} y1={beam + 38} y2={beam + 38} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </Svg>
  );
};

// ---------------- 100ますの 図 ----------------
const Hund: React.FC<{ p: P }> = ({ p }) => {
  const by10 = num(p, 'by', 0) === 10;
  const groups = (['', '2'] as const).filter((s) => s === '' || has(p, `n${s}`)).map((s) => {
    const n = Math.round(num(p, `n${s}`, 0, 0, 200));
    return { n, lab: str(p, `lab${s}`), grids: n > 100 ? 2 : 1 };
  });
  const c = 13, G = c * 10, gap = 14, between = 32;
  const count = groups.reduce((a, g) => a + g.grids, 0);
  const oneRow = count <= 2;
  const widthOf = (g: { grids: number; lab: string }) => Math.max(g.grids * G + (g.grids - 1) * gap, oneRow && groups.length === 2 ? G : textW(g.lab, 16));
  const rowsW = oneRow ? groups.reduce((a, g) => a + widthOf(g), 0) + (groups.length - 1) * between : Math.max(...groups.map(widthOf));
  const vw = Math.max(groups.length === 1 && groups[0]!.grids === 1 ? 200 : W, rowsW + 12);
  const th = tall(...groups.map((g) => g.lab));
  const labH = groups.some((g) => g.lab) ? 28 + th * 2 : 6;
  const rowH = 6 + G + labH;
  let x = (vw - rowsW) / 2;
  return (
    <Svg w={vw} h={(oneRow ? 1 : groups.length) * rowH} label={say('100ますの 図', groups.map((g) => g.lab || `ぬった ますの 図`))}>
      {groups.map((g, gi) => {
        const w = widthOf(g);
        const left = oneRow ? x : (vw - w) / 2;
        if (oneRow) x += w + between;
        const y = 6 + (oneRow ? 0 : gi * rowH);
        const gx0 = left + (w - (g.grids * G + (g.grids - 1) * gap)) / 2;
        return (
          <g key={gi}>
            {Array.from({ length: g.grids }, (_, k) => {
              const gx = gx0 + k * (G + gap);
              const fill = Math.max(0, Math.min(100, g.n - k * 100));
              return (
                <g key={k}>
                  <rect x={gx} y={y} width={G} height={G} fill="#fff" />
                  {/* たて1列ずつ（左から）ぬる */}
                  {Array.from({ length: fill }, (_, i) => <rect key={i} x={gx + Math.floor(i / 10) * c} y={y + (i % 10) * c} width={c} height={c} fill={gi ? '#fcd34d' : '#93c5fd'} />)}
                  {Array.from({ length: 11 }, (_, i) => <line key={`h${i}`} x1={gx} x2={gx + G} y1={y + i * c} y2={y + i * c} stroke="#64748b" strokeWidth={0.8} />)}
                  {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={gx + i * c} x2={gx + i * c} y1={y} y2={y + G} stroke={by10 ? INK : '#64748b'} strokeWidth={by10 ? 2 : 0.8} />)}
                  <rect x={gx} y={y} width={G} height={G} fill="none" stroke={INK} strokeWidth={2.5} />
                </g>
              );
            })}
            {g.lab && <Lab x={left + w / 2} y={y + G + 21 + th} t={g.lab} fs={fit(g.lab, w + between - 6, 16)} />}
          </g>
        );
      })}
    </Svg>
  );
};

// ---------------- 立体の 見取り図 ----------------
type Kind3 = 'cube' | 'cuboid' | 'cyl' | 'cone' | 'sphere' | 'prism3' | 'pyr';
const KIND3: Record<Kind3, string> = { cube: '立方体', cuboid: '直方体', cyl: '円柱', cone: '円すい', sphere: '球', prism3: '三角柱', pyr: '四角すい' };
const DASH = { strokeDasharray: '5 4', strokeWidth: 1.6, stroke: '#475569', fill: 'none' } as const;
const EDGE = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** わくいっぱいに 見せる ための ばいりつと まん中（下の solidShape の 座標） */
const SOLID_FIT: Record<Kind3, [number, number, number]> = {
  cube: [1.2, 51, 51], cuboid: [1.06, 50, 57], cyl: [1.12, 50, 50], cone: [1.12, 50, 50], sphere: [1.18, 50, 50], prism3: [1.2, 50, 56], pyr: [1.12, 51, 49],
};
/** 100×100 の 中に かく。かくれた 線は 点線 */
const solidShape = (k: Kind3): React.ReactNode => {
  switch (k) {
    case 'cube':
    case 'cuboid': {
      const [x, y, w, h] = k === 'cube' ? [14, 34, 52, 52] : [6, 46, 66, 40];
      const dx = 22, dy = -18;
      return (
        <g>
          <path d={`M ${x} ${y} h ${w} v ${h} h ${-w} Z`} fill="#fff" {...EDGE} />
          <path d={`M ${x} ${y} l ${dx} ${dy} h ${w} l ${-dx} ${-dy} Z`} fill="#fff" {...EDGE} />
          <path d={`M ${x + w} ${y} l ${dx} ${dy} v ${h} l ${-dx} ${-dy} Z`} fill="#fff" {...EDGE} />
          <path d={`M ${x} ${y + h} l ${dx} ${dy} h ${w} M ${x + dx} ${y + dy} v ${h}`} {...DASH} />
        </g>
      );
    }
    case 'cyl':
      return (
        <g>
          <path d="M 18 20 V 80 A 32 12 0 0 0 82 80 V 20" fill="#fff" {...EDGE} />
          <ellipse cx={50} cy={20} rx={32} ry={12} fill="#fff" {...EDGE} />
          <path d="M 18 80 A 32 12 0 0 1 82 80" {...DASH} />
        </g>
      );
    case 'cone':
      return (
        <g>
          <path d="M 50 8 L 18 80 A 32 12 0 0 0 82 80 Z" fill="#fff" {...EDGE} />
          <path d="M 18 80 A 32 12 0 0 1 82 80" {...DASH} />
        </g>
      );
    case 'sphere':
      return (
        <g>
          <circle cx={50} cy={50} r={38} fill="#fff" {...EDGE} />
          <path d="M 12 50 A 38 12 0 0 0 88 50" fill="none" {...EDGE} strokeWidth={1.6} />
          <path d="M 12 50 A 38 12 0 0 1 88 50" {...DASH} />
        </g>
      );
    case 'prism3':
      // 上と 下が 三角形（立てた 三角柱）
      return (
        <g>
          <path d="M 14 24 L 44 42 V 92 L 14 74 Z" fill="#fff" {...EDGE} />
          <path d="M 44 42 L 86 20 V 70 L 44 92 Z" fill="#fff" {...EDGE} />
          <path d="M 14 24 L 86 20 L 44 42 Z" fill="#fff" {...EDGE} />
          <path d="M 14 74 L 86 70" {...DASH} />
        </g>
      );
    case 'pyr':
      return (
        <g>
          <path d="M 50 8 L 12 82 L 66 90 Z" fill="#fff" {...EDGE} />
          <path d="M 50 8 L 66 90 L 90 68 Z" fill="#fff" {...EDGE} />
          <path d="M 12 82 L 36 60 L 90 68 M 36 60 L 50 8" {...DASH} />
        </g>
      );
  }
};

const Solid: React.FC<{ p: P }> = ({ p }) => {
  const kinds = list(str(p, 'kind'), ';', 6).filter((k): k is Kind3 => own(KIND3, k));
  if (!kinds.length) return null;
  const labs = str(p, 'labs').split(';');
  const view = str(p, 'view');
  const top = view === 'top' ? 56 : 4;
  const sideW = view === 'side' ? 52 : 0;
  const n = kinds.length;
  // 4つ以上は 折り返す（スマホでも 1つが 90px 以上に 見える 大きさ）
  const perRow = sideW ? Math.min(n, 2) : n <= 3 ? n : n === 4 ? 2 : 3;
  const size = 112;
  const cell = perRow === 1 ? Math.max(160, size + sideW * 2, textW(labs[0] ?? '', 16) + 10) : perRow === 2 ? 168 : 112;
  const vw = cell * perRow;
  const draw = Math.min(size, cell - sideW - 2);
  const sc = draw / 100;
  const labH = str(p, 'labs') ? 26 : 2;
  const rowH = top + draw + labH + 8;
  const nRows = Math.ceil(n / perRow);
  // 問題の図にも 使うので、読み上げに 立体の 名前は 入れない（答えに なる）
  return (
    <Svg w={vw} h={nRows * rowH} label={say('立体の 図', [str(p, 'labs').replace(/;/g, ' '), view === 'top' ? '上から 見る' : view === 'side' ? '横から 見る' : ''])}>
      {kinds.map((k, i) => {
        const inRow = Math.min(perRow, n - Math.floor(i / perRow) * perRow);
        const cx = (vw - cell * inRow) / 2 + cell * (i % perRow) + (cell - sideW) / 2;
        const oy = Math.floor(i / perRow) * rowH;
        const midY = oy + top + 56 * sc;
        return (
          <g key={i}>
            {view === 'top' && (
              <g>
                <text x={cx} y={oy + 17} textAnchor="middle" fontSize={16} fontWeight={700} fill={BLUE}>上から</text>
                <line x1={cx} x2={cx} y1={oy + 23} y2={oy + 44} stroke={BLUE} strokeWidth={4} />
                <polygon points={`${cx},${oy + 55} ${cx - 9},${oy + 41} ${cx + 9},${oy + 41}`} fill={BLUE} />
              </g>
            )}
            <g transform={`translate(${cx} ${oy + top + 50 * sc}) scale(${sc * SOLID_FIT[k][0]}) translate(${-SOLID_FIT[k][1]} ${-SOLID_FIT[k][2]})`}>{solidShape(k)}</g>
            {view === 'side' && (
              <g>
                <line x1={cx + 50 * sc + sideW - 4} x2={cx + 50 * sc + 12} y1={midY} y2={midY} stroke={BLUE} strokeWidth={4} />
                <polygon points={`${cx + 50 * sc + 2},${midY} ${cx + 50 * sc + 15},${midY - 9} ${cx + 50 * sc + 15},${midY + 9}`} fill={BLUE} />
                <text x={cx + 50 * sc + sideW / 2 + 1} y={midY - 14} textAnchor="middle" fontSize={15} fontWeight={700} fill={BLUE}>横から</text>
              </g>
            )}
            {labs[i] && <Lab x={cx} y={oy + top + draw + 21} t={labs[i]!} fs={fit(labs[i]!, cell - 4, 16)} />}
          </g>
        );
      })}
    </Svg>
  );
};

// ---------------- 立体の 展開図 ----------------
type KindNet = 'cube' | 'cuboid' | 'cyl';
const KINDNET: Record<KindNet, 1> = { cube: 1, cuboid: 1, cyl: 1 };
const FACE = { fill: '#fff', stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' } as const;

/** まん中が (0,0)。はば 150・高さ 140 の 中に かく。bad は 組み立てられない 形 */
const netShape = (k: KindNet, bad: boolean): React.ReactNode => {
  if (k === 'cyl') {
    // 横の 長さは 円の まわり（2×3.14×19 ≒ 120）
    const r = 19, w = 120, h = 58;
    const top = bad ? -(h + 2 * r) / 2 + 2 * r : -h / 2;
    return (
      <g>
        <rect x={-w / 2} y={top} width={w} height={h} {...FACE} />
        {bad
          ? [-30, 30].map((x) => <circle key={x} cx={x} cy={top - r} r={r} {...FACE} />)
          : [top - r, top + h + r].map((y) => <circle key={y} cx={-18} cy={y} r={r} {...FACE} />)}
      </g>
    );
  }
  // 4まいが 横に ならび、上と 下に 1まいずつ（直方体は よこ a・高さ b・おく c）
  const [a, b, c] = k === 'cube' ? [36, 36, 36] : [46, 40, 27];
  const ws = [c, a, c, a];
  const x0 = -(2 * a + 2 * c) / 2;
  const xs = ws.map((_, i) => x0 + ws.slice(0, i).reduce((s, v) => s + v, 0));
  // cube! は 上に 2まい（重なる）・下に なし。cuboid! は 下の 面が たりない
  const flaps: { x: number; y: number }[] = [{ x: xs[1]!, y: -b / 2 - c }];
  if (!bad) flaps.push({ x: xs[1]!, y: b / 2 });
  else if (k === 'cube') flaps.push({ x: xs[3]!, y: -b / 2 - c });
  const dy = bad ? c / 2 : 0;
  return (
    <g transform={`translate(0 ${dy})`}>
      {ws.map((w, i) => <rect key={i} x={xs[i]} y={-b / 2} width={w} height={b} {...FACE} />)}
      {flaps.map((f, i) => <rect key={`f${i}`} x={f.x} y={f.y} width={a} height={c} {...FACE} />)}
    </g>
  );
};

const SolidNet: React.FC<{ p: P }> = ({ p }) => {
  const kinds = list(str(p, 'kinds'), ';', 4)
    .map((t) => ({ k: t.replace(/!+$/, '') as KindNet, bad: t.endsWith('!') }))
    .filter((x) => own(KINDNET, x.k));
  if (!kinds.length) return null;
  const labs = str(p, 'labs').split(';');
  const n = kinds.length;
  const perRow = n === 1 ? 1 : 2;
  const cell = perRow === 1 ? 200 : 170;
  const vw = cell * perRow;
  const labH = str(p, 'labs') ? 26 : 0;
  const box = 164;
  const rowH = box + labH;
  return (
    <Svg w={vw} h={Math.ceil(n / perRow) * rowH} label={say('立体の 展開図', [str(p, 'labs').replace(/;/g, ' ')])}>
      {kinds.map((x, i) => {
        const inRow = Math.min(perRow, n - Math.floor(i / perRow) * perRow);
        const cx = (vw - cell * inRow) / 2 + cell * (i % perRow) + cell / 2;
        const oy = Math.floor(i / perRow) * rowH;
        return (
          <g key={i}>
            <g transform={`translate(${cx} ${oy + box / 2})`}>{netShape(x.k, x.bad)}</g>
            {labs[i] && <Lab x={cx} y={oy + box + 18} t={labs[i]!} fs={fit(labs[i]!, cell - 6, 17)} />}
          </g>
        );
      })}
    </Svg>
  );
};

// ---------------- 平面の 図形 ----------------
type Pt = [number, number];
/** まん中が (0,0)。はんけい およそ 40。ticks は 辺（i番目の 点から 次の 点）の 同じ長さの しるしの 本数 */
const POLY: Record<string, { pts: Pt[]; ticks?: number[]; right?: number[] }> = {
  square: { pts: [[-32, -32], [32, -32], [32, 32], [-32, 32]], ticks: [1, 1, 1, 1], right: [0, 1, 2, 3] },
  rect: { pts: [[-42, -25], [42, -25], [42, 25], [-42, 25]], ticks: [1, 2, 1, 2], right: [0, 1, 2, 3] },
  rhomb: { pts: [[0, -40], [27, 0], [0, 40], [-27, 0]], ticks: [1, 1, 1, 1] },
  para: { pts: [[-24, -24], [44, -24], [24, 24], [-44, 24]], ticks: [1, 2, 1, 2] },
  // ふつうの 台形（線対称では ない）
  trap: { pts: [[-24, -26], [12, -26], [42, 26], [-40, 26]] },
  kite: { pts: [[0, -40], [28, -12], [0, 40], [-28, -12]], ticks: [1, 2, 2, 1] },
  tri3: { pts: [[0, -35], [38, 31], [-38, 31]], ticks: [1, 1, 1] },
  tri2: { pts: [[0, -40], [28, 34], [-28, 34]], ticks: [1, 0, 1] },
  tri1: { pts: [[-18, -32], [42, 28], [-40, 28]] },
  rtri: { pts: [[-30, -34], [40, 30], [-30, 30]], right: [2] },
  pent: { pts: [0, 1, 2, 3, 4].map((i): Pt => [38 * Math.sin((i * 2 * Math.PI) / 5), -38 * Math.cos((i * 2 * Math.PI) / 5)]), ticks: [1, 1, 1, 1, 1] },
  hex: { pts: [0, 1, 2, 3, 4, 5].map((i): Pt => [39 * Math.cos((i * Math.PI) / 3), 39 * Math.sin((i * Math.PI) / 3)]), ticks: [1, 1, 1, 1, 1, 1] },
  star: { pts: Array.from({ length: 10 }, (_, i): Pt => { const r = i % 2 ? 17 : 40, a = (i * Math.PI) / 5; return [r * Math.sin(a), -r * Math.cos(a)]; }) },
};
const SHAPE_NAME: Record<string, string> = { square: '正方形', rect: '長方形', rhomb: 'ひし形', para: '平行四辺形', trap: '台形', kite: 'たこ形', tri3: '正三角形', tri2: '二等辺三角形', tri1: '三角形', rtri: '直角三角形', circle: '円', semi: '半円', pent: '正五角形', hex: '正六角形', star: '星の形', heart: 'ハートの形' };

const shapeBody = (k: string) => {
  const st = { fill: PALE, stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' } as const;
  if (POLY[k]) return <polygon points={POLY[k]!.pts.map((q) => q.join(',')).join(' ')} {...st} />;
  if (k === 'circle') return <circle r={37} {...st} />;
  if (k === 'semi') return <path d="M -40 18 A 40 40 0 0 1 40 18 Z" {...st} />;
  if (k === 'heart') return <path d="M 0 36 C -26 16 -40 2 -40 -14 C -40 -28 -30 -36 -20 -36 C -10 -36 -3 -30 0 -22 C 3 -30 10 -36 20 -36 C 30 -36 40 -28 40 -14 C 40 2 26 16 0 36 Z" {...st} />;
  return null;
};
/** 折ってみる 点線（v たて・h よこ・d ななめ） */
const foldLine = (k: string, f: string) => {
  const st = { stroke: BLUE, strokeWidth: 2.4, strokeDasharray: '6 4' } as const;
  if (f === 'v') return <line x1={0} x2={0} y1={-46} y2={46} {...st} />;
  if (f === 'h') return <line x1={-49} x2={49} y1={0} y2={0} {...st} />;
  if (f !== 'd') return null;
  const q = POLY[k]?.pts;
  // 四角形は 向かいあう 頂点を むすぶ 線（ひし形・たこ形は たて・よこに なるので 45度）
  const [x, y] = q && ['square', 'rect', 'para', 'trap'].includes(k) ? q[2]! : [34, 34];
  const s = 1.2;
  return <line x1={-x * s} y1={-y * s} x2={x * s} y2={y * s} {...st} />;
};
const marks = (k: string, right: boolean, sides: boolean) => {
  const g = POLY[k];
  if (!g) return null;
  const n = g.pts.length;
  const unit = (a: Pt, b: Pt): Pt => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  return (
    <g fill="none" stroke={BLUE} strokeWidth={2}>
      {right && g.right?.map((i) => {
        const c = g.pts[i]!, u = unit(c, g.pts[(i + 1) % n]!), v = unit(c, g.pts[(i + n - 1) % n]!), s = 9;
        return <path key={`r${i}`} d={`M ${c[0] + u[0] * s} ${c[1] + u[1] * s} L ${c[0] + (u[0] + v[0]) * s} ${c[1] + (u[1] + v[1]) * s} L ${c[0] + v[0] * s} ${c[1] + v[1] * s}`} />;
      })}
      {sides && g.ticks?.map((t, i) => {
        const a = g.pts[i]!, b = g.pts[(i + 1) % n]!, u = unit(a, b), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        return Array.from({ length: t }, (_, j) => {
          const o = (j - (t - 1) / 2) * 5;
          return <line key={`s${i}-${j}`} x1={mx + u[0] * o - u[1] * 6} y1={my + u[1] * o + u[0] * 6} x2={mx + u[0] * o + u[1] * 6} y2={my + u[1] * o - u[0] * 6} />;
        });
      })}
    </g>
  );
};

const Shapes: React.FC<{ p: P }> = ({ p }) => {
  const kinds = list(str(p, 'kinds'), ';', 6).filter((k) => own(SHAPE_NAME, k));
  if (!kinds.length) return null;
  const labs = str(p, 'labs').split(';');
  const fold = str(p, 'fold');
  const folds = fold === '1' ? kinds.map(() => 'v') : fold.split(';');
  const right = num(p, 'right', 0) === 1, sides = num(p, 'sides', 0) === 1;
  const perRow = kinds.length <= 3 ? kinds.length : kinds.length === 4 ? 2 : 3;
  const cw = perRow >= 3 ? 112 : 160;
  const vw = Math.max(200, cw * perRow);
  const labH = str(p, 'labs') ? 26 : 0;
  const rowH = 100 + labH;
  return (
    <Svg w={vw} h={Math.ceil(kinds.length / perRow) * rowH} label={say('図形の 図', [str(p, 'labs').replace(/;/g, ' '), fold && fold !== '0' ? '点線で 折ってみる' : ''])}>
      {kinds.map((k, i) => {
        const inRow = Math.min(perRow, kinds.length - Math.floor(i / perRow) * perRow);
        const cx = (vw - cw * inRow) / 2 + cw * (i % perRow) + cw / 2, y = Math.floor(i / perRow) * rowH;
        return (
          <g key={i}>
            <g transform={`translate(${cx} ${y + 50})`}>
              {shapeBody(k)}
              {marks(k, right, sides)}
              {foldLine(k, folds[i] ?? 'n')}
            </g>
            {labs[i] && <Lab x={cx} y={y + 119} t={labs[i]!} fs={fit(labs[i]!, cw - 4, 16)} />}
          </g>
        );
      })}
    </Svg>
  );
};

export const HINT_FIGS: Record<string, React.FC<{ p: P }>> = {
  dotsq: DotSq, tape: Tape, groups: Groups, jump: Jump, rect: Rects, overlap: Overlap,
  flow: Flow, balance: Balance, hund: Hund, solid: Solid, shapes: Shapes, solidnet: SolidNet,
};
