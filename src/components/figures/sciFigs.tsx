/**
 * 理科の 問題の 図（Figure の type:'svg'）。回路は 記号を つかわず、電池・豆電球の 絵で かく。
 * **光って いるか どうかは かかない**（つくか どうかは 子どもが 図から 考える）。params の 決まり（";" 区切りの 文字列）：
 *
 * circuit : kinds（つなぎ方 5つまで：ok＝輪に なって いる／samepole＝2本とも 電池の ＋極／samespot＝2本とも 豆電球の 同じ ところ／
 *           cut＝どう線が 切れて いる／plus＝＋極がわ だけ／minus＝－極がわ だけ／nobattery＝電池が ない／
 *           clip＝とちゅうに 金ぞくの クリップ／rubber＝ゴム／wood＝木／plastic＝プラスチック）,
 *           labels（図の 名前。はじめは "ア;イ;ウ;エ;オ"）, res（図の 下の 字 例 "ついた;つかない"。省略可）
 * lever   : kind（rock＝岩を 動かす てこ〔はじめ〕／seesaw＝シーソー）,
 *           pts（"きょり:字;…" 支点からの きょり。rock は ぼうの はしを 1、seesaw は 左の 人を 1と する）,
 *           fl（支点の 字）, load（岩の 字）, push（おす 所の 字。あれば 矢印を かく）, left（左に すわる 人の 名前）, lm（左の 人の きょりの 字）
 */
import React from 'react';

type P = Record<string, number | string> | undefined;
const str = (p: P, k: string, d = ''): string => (p?.[k] !== undefined ? String(p[k]) : d);
const list = (p: P, k: string): string[] => str(p, k).split(';').filter(Boolean);
const INK = '#1e293b';
const BLUE = '#2563eb';
const WIRE = '#334155';
const TXT = { fontFamily: 'inherit', fill: INK, fontWeight: 800 } as const;

// ---------------- 回路 ----------------
const Wire: React.FC<{ d: string }> = ({ d }) => <path d={d} fill="none" stroke={WIRE} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />;
const Dot: React.FC<{ x: number; y: number }> = ({ x, y }) => <circle cx={x} cy={y} r={4.5} fill={WIRE} />;
/** どう線の 先（どこにも つながって いない） */
const End: React.FC<{ x: number; y: number }> = ({ x, y }) => <circle cx={x} cy={y} r={4} fill="#fff" stroke={WIRE} strokeWidth={2.5} />;

/** 左の 線：豆電球の 左の ねじ → 電池の －極。右の 線：右の ねじ → 電池の ＋極 */
const LEFT = 'M 58 75 H 20 V 135 H 50';
const RIGHT = 'M 122 75 H 158 V 135 H 127';

/** 右の 線の とちゅうに ものを はさむ とき の 線（すき間 y=92〜122） */
const RightWithGap: React.FC = () => (
  <>
    <Wire d="M 122 75 H 158 V 92" />
    <Wire d="M 158 122 V 135 H 127" />
  </>
);

const Label2: React.FC<{ a: string; b?: string }> = ({ a, b }) => (
  <g>
    <text x={146} y={b ? 99 : 111} textAnchor="end" fontSize={15} {...TXT}>{a}</text>
    {b && <text x={146} y={115} textAnchor="end" fontSize={15} {...TXT}>{b}</text>}
  </g>
);

function wires(kind: string): React.ReactNode {
  switch (kind) {
    case 'samepole':
      return (<><Wire d="M 58 75 H 20 V 162 H 124 V 141" /><Wire d={RIGHT} /><Dot x={58} y={75} /><Dot x={122} y={75} /><Dot x={124} y={142} /><Dot x={127} y={135} /></>);
    case 'samespot':
      return (<><Wire d={LEFT} /><Wire d="M 127 135 H 158 V 101 H 58 V 75" /><Dot x={58} y={75} /><Dot x={50} y={135} /><Dot x={127} y={135} /></>);
    case 'cut':
      return (<><Wire d={LEFT} /><Wire d="M 122 75 H 158 V 90" /><Wire d="M 158 120 V 135 H 127" /><End x={158} y={92} /><End x={158} y={118} /><Dot x={58} y={75} /><Dot x={122} y={75} /><Dot x={50} y={135} /><Dot x={127} y={135} /></>);
    case 'plus':
      return (<><Wire d="M 58 75 H 20 V 106" /><End x={20} y={108} /><Wire d={RIGHT} /><Dot x={58} y={75} /><Dot x={122} y={75} /><Dot x={127} y={135} /></>);
    case 'minus':
      return (<><Wire d={LEFT} /><Wire d="M 122 75 H 158 V 106" /><End x={158} y={108} /><Dot x={58} y={75} /><Dot x={122} y={75} /><Dot x={50} y={135} /></>);
    case 'nobattery':
      return (<><Wire d="M 58 75 H 20 V 135 H 158 V 75 H 122" /><Dot x={58} y={75} /><Dot x={122} y={75} /></>);
    case 'clip':
      return (
        <>
          <Wire d={LEFT} /><RightWithGap />
          {/* ゼムクリップ */}
          <path d="M 154 114 V 99 a 4 4 0 0 1 8 0 V 118 a 6 6 0 0 1 -12 0 V 96 a 8 8 0 0 1 16 0 V 114" fill="none" stroke="#64748b" strokeWidth={2.5} strokeLinecap="round" />
          <Label2 a="クリップ" b="（金ぞく）" />
          <Dot x={58} y={75} /><Dot x={122} y={75} /><Dot x={50} y={135} /><Dot x={127} y={135} />
        </>
      );
    case 'rubber':
    case 'wood':
    case 'plastic': {
      const fill = kind === 'rubber' ? '#f9a8d4' : kind === 'wood' ? '#d6a66a' : '#a7f3d0';
      return (
        <>
          <Wire d={LEFT} /><RightWithGap />
          <rect x={150} y={90} width={16} height={34} rx={kind === 'wood' ? 1 : 4} fill={fill} stroke={INK} strokeWidth={2} />
          {kind === 'wood' && <path d="M 155 93 V 121 M 161 93 V 121" stroke="#92400e" strokeWidth={1} />}
          <Label2 a={kind === 'rubber' ? 'ゴム' : kind === 'wood' ? '木の ぼう' : 'プラスチック'} />
          <Dot x={58} y={75} /><Dot x={122} y={75} /><Dot x={50} y={135} /><Dot x={127} y={135} />
        </>
      );
    }
    default:
      return (<><Wire d={LEFT} /><Wire d={RIGHT} /><Dot x={58} y={75} /><Dot x={122} y={75} /><Dot x={50} y={135} /><Dot x={127} y={135} /></>);
  }
}

/** 絵を 見られない 人の ための 説明（つくか どうかは 言わない） */
const DESC: Record<string, string> = {
  ok: 'どう線が 1本は 電池の －極、もう1本は ＋極に つながり、豆電球の 左と 右に つないで ある',
  samepole: '豆電球の 左と 右からの どう線が、2本とも 電池の ＋極に つないで ある',
  samespot: '電池の －極と ＋極からの どう線が、2本とも 豆電球の 左の 同じ ところに つないで ある',
  cut: '右の どう線が とちゅうで 切れて いる',
  plus: '電池の ＋極だけに どう線が つながって いる',
  minus: '電池の －極だけに どう線が つながって いる',
  nobattery: '電池が なく、豆電球と どう線だけ',
  clip: '右の どう線の とちゅうに 金ぞくの クリップを はさんで いる',
  rubber: '右の どう線の とちゅうに ゴムを はさんで いる',
  wood: '右の どう線の とちゅうに 木の ぼうを はさんで いる',
  plastic: '右の どう線の とちゅうに プラスチックを はさんで いる',
};

/** 豆電球（ねじの 台に のせた もの）。台の 左右の ねじに どう線を つなぐ */
const Bulb: React.FC = () => (
  <g>
    <circle cx={90} cy={32} r={24} fill="#f8fafc" stroke={INK} strokeWidth={2.5} />
    <path d="M 82 56 L 82 36 l 4 -6 l 4 6 l 4 -6 l 4 6 L 98 56" fill="none" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
    <rect x={78} y={53} width={24} height={13} fill="#cbd5e1" stroke={INK} strokeWidth={2} />
    <path d="M 78 57.5 H 102 M 78 61.5 H 102" stroke={INK} strokeWidth={1} />
    <rect x={52} y={66} width={76} height={18} rx={5} fill="#e7e5e4" stroke={INK} strokeWidth={2} />
    <circle cx={58} cy={75} r={7} fill="#cbd5e1" stroke={INK} strokeWidth={2} />
    <circle cx={122} cy={75} r={7} fill="#cbd5e1" stroke={INK} strokeWidth={2} />
  </g>
);

/** かん電池：左が 平らな －極、右が 出っぱった ＋極 */
const Battery: React.FC = () => (
  <g>
    <rect x={54} y={121} width={66} height={28} rx={4} fill="#fcd34d" stroke={INK} strokeWidth={2.5} />
    <rect x={50} y={124} width={5} height={22} fill="#94a3b8" stroke={INK} strokeWidth={1.5} />
    <rect x={120} y={129} width={8} height={12} rx={1.5} fill="#94a3b8" stroke={INK} strokeWidth={1.5} />
    <text x={67} y={141} textAnchor="middle" fontSize={18} {...TXT}>－</text>
    <text x={106} y={141} textAnchor="middle" fontSize={18} {...TXT}>＋</text>
  </g>
);

const Circuit: React.FC<{ p: P }> = ({ p }) => {
  const kinds = list(p, 'kinds').slice(0, 5);
  const labels = str(p, 'labels', 'ア;イ;ウ;エ;オ').split(';');
  const res = list(p, 'res');
  const H = res.length ? 194 : 170;
  return (
    // はばが せまい ときは 2列、ひろい ときは 3列に 折り返す
    <div className="flex flex-wrap justify-center gap-2">
      {kinds.map((kind, i) => (
        <div key={i} data-circuit={kind} className="rounded-xl border border-line bg-surface"
          style={{ width: 'max(calc(33.333% - 6px), min(150px, calc(50% - 4px)))', maxWidth: 220 }}>
          <svg viewBox={`0 0 176 ${H}`} role="img" aria-label={`${labels[i] ?? ''}：${DESC[kind] ?? DESC.ok}${res[i] ? `。${res[i]}` : ''}`} className="block w-full" style={{ height: 'auto' }}>
            {kind !== 'nobattery' && <Battery />}
            <Bulb />
            {wires(kind)}
            <text x={8} y={24} fontSize={21} {...TXT} fill={BLUE}>{labels[i]}</text>
            {res[i] && <text x={88} y={187} textAnchor="middle" fontSize={18} {...TXT}>{res[i]}</text>}
          </svg>
        </div>
      ))}
    </div>
  );
};

// ---------------- てこ・シーソー ----------------
const marks = (p: P): { f: number; t: string }[] =>
  list(p, 'pts').map((v) => { const [f, t] = v.split(':'); return { f: Number(f) || 0, t: t ?? '' }; });

const Mark: React.FC<{ x: number; y: number; t: string }> = ({ x, y, t }) => (
  <g>
    <circle cx={x} cy={y} r={5.5} fill={BLUE} stroke="#fff" strokeWidth={2} />
    <text x={x} y={y - 13} textAnchor="middle" fontSize={19} {...TXT} fill={BLUE}>{t}</text>
  </g>
);

const Frame: React.FC<{ h: number; label: string; children: React.ReactNode }> = ({ h, label, children }) => (
  <svg viewBox={`0 0 360 ${h}`} role="img" aria-label={label} className="mx-auto block w-full" style={{ maxWidth: 520, height: 'auto' }}>
    {children}
  </svg>
);

const Seesaw: React.FC<{ p: P }> = ({ p }) => {
  const C = 180, U = 90, Y = 96; // まん中・左の 人の きょり・板の 高さ
  const who = str(p, 'left'), lm = str(p, 'lm'), fl = str(p, 'fl');
  return (
    <Frame h={162} label="シーソー">
      <line x1={8} x2={352} y1={134} y2={134} stroke="#94a3b8" strokeWidth={2} />
      <polygon points={`${C},${Y + 4} ${C - 18},134 ${C + 18},134`} fill="#cbd5e1" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <rect x={10} y={Y - 4} width={342} height={8} rx={3} fill="#d6a66a" stroke={INK} strokeWidth={1.5} />
      {/* 左に すわる 人 */}
      <g stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none">
        <circle cx={C - U} cy={47} r={12} fill="#fde68a" />
        <path d={`M ${C - U} 59 V 90 H ${C - U + 22} V 104 M ${C - U} 70 L ${C - U + 17} 79`} />
      </g>
      {who && <text x={C - U} y={24} textAnchor="middle" fontSize={17} {...TXT}>{who}</text>}
      {lm && (
        <g>
          <path d={`M ${C - U} 112 H ${C - 14} M ${C - U} 106 V 118 M ${C} 106 V 92`} stroke={BLUE} strokeWidth={2} />
          <text x={C - U / 2 - 6} y={129} textAnchor="middle" fontSize={17} {...TXT} fill={BLUE}>{lm}</text>
        </g>
      )}
      {marks(p).map((m, i) => <Mark key={i} x={C + m.f * U} y={Y - 4} t={m.t} />)}
      {fl && <text x={C} y={154} textAnchor="middle" fontSize={16} {...TXT}>{fl}</text>}
    </Frame>
  );
};

const RockLever: React.FC<{ p: P }> = ({ p }) => {
  const fl = str(p, 'fl'), load = str(p, 'load'), push = str(p, 'push');
  // ぼう：左はし(44,132) → 支点(120,108) → 右はし(330,42)
  const FX = 120, FY = 108, EX = 330, EY = 42;
  const at = (f: number) => ({ x: FX + (EX - FX) * f, y: FY + (EY - FY) * f });
  return (
    <Frame h={170} label="てこ：長い ぼうを 小さな 石で ささえて、大きな 岩を 動かす">
      <line x1={6} x2={354} y1={141} y2={141} stroke="#94a3b8" strokeWidth={2} />
      <path d="M 10 118 L 18 84 L 40 68 L 68 76 L 80 104 L 72 126 L 40 132 L 18 130 Z" fill="#a8a29e" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <polygon points="100,140 112,113 130,113 142,140" fill="#78716c" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <line x1={44} y1={132} x2={EX} y2={EY} stroke="#b45309" strokeWidth={9} strokeLinecap="round" />
      {push && (
        <g>
          <path d={`M ${EX - 6} 6 V 27`} stroke={BLUE} strokeWidth={6} strokeLinecap="round" />
          <polygon points={`${EX - 17},23 ${EX + 5},23 ${EX - 6},37`} fill={BLUE} />
          <text x={EX - 22} y={24} textAnchor="end" fontSize={18} {...TXT} fill={BLUE}>{push}</text>
        </g>
      )}
      {marks(p).map((m, i) => { const q = at(m.f); return <Mark key={i} x={q.x} y={q.y} t={m.t} />; })}
      {load && <text x={40} y={161} textAnchor="middle" fontSize={16} {...TXT}>{load}</text>}
      {fl && <text x={98} y={161} fontSize={16} {...TXT}>{fl}</text>}
    </Frame>
  );
};

const Lever: React.FC<{ p: P }> = ({ p }) => (str(p, 'kind', 'rock') === 'seesaw' ? <Seesaw p={p} /> : <RockLever p={p} />);

export const SCI_FIGS: Record<string, React.FC<{ p: P }>> = { circuit: Circuit, lever: Lever };
