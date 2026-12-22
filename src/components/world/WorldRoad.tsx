/**
 * 「せかいの 中の きみ」の 道：同じ幅の 15マス（1マス＝1歩）。3マスずつ 区間の名前。
 * 上（せまい画面では右）に「きみ」と ゆれの帯、同じ道に えらんだ国の 平均と 世界の 平均の 旗。
 * 幅が 640px より せまいと 縦向き（下から 上へ すすむ）。pos が null のときは うすい見本。
 */
import React from 'react';
import { Flag, Globe2 } from 'lucide-react';
import { STAGES, WORLD_COUNTRIES, type Subject } from '../../content/world';
import { countryAt, ROAD_STEPS, type WorldPos } from '../../lib/world';

const SECTIONS = ['スタートの 手前', ...STAGES.map((s) => `${s.no} ${s.name}`)];
/** 縦の道は せまいので 2行に（ことばの 途中で 折らない） */
const SECTIONS_2 = [['スタートの', '手前'], ...STAGES.map((s) => [`ステージ${s.no}`, s.name])];
const CELLS = Array.from({ length: ROAD_STEPS }, (_, i) => i);
const pct = (v: number) => `${(v / ROAD_STEPS) * 100}%`;
/** 札が 道の はしから はみ出さない 左の位置 */
const inside = (v: number, half: number) => `clamp(${half}px, ${pct(v)}, calc(100% - ${half}px))`;

const stageOfStep = (step: number) => Math.min(4, Math.floor(step / 3));
const stageText = (stage: number) => (stage === 0 ? 'ステージ1の 手前' : `ステージ${stage} ${STAGES[stage - 1]!.name}`);

const Me = ({ sci }: { sci: boolean }) => (
  <span className={`inline-flex items-center justify-center rounded-full min-h-[28px] px-3 text-sm font-black text-white whitespace-nowrap shadow-md border-2 border-white ${sci ? 'bg-sci' : 'bg-brand'}`}>きみ</span>
);
const CountryTag = ({ name }: { name: string }) => (
  <span className="inline-flex items-center gap-1 rounded-lg bg-content text-white px-2 min-h-[26px] text-xs font-black whitespace-nowrap shadow-sm"><Flag size={13} strokeWidth={2.6} className="shrink-0" />{name}の 平均</span>
);
const WorldTag = () => (
  <span className="inline-flex items-center gap-1 rounded-lg bg-white text-content border-2 border-dashed border-muted px-2 min-h-[26px] text-xs font-black whitespace-nowrap"><Globe2 size={13} strokeWidth={2.6} className="shrink-0" />世界の 平均</span>
);

const Cell = ({ on, sci, className }: { on: boolean; sci: boolean; className: string }) => (
  <span data-accent={sci ? 'sci' : 'math'} className={`block ${className} ${on ? 'bar-on rounded-lg border border-white/70' : 'nm-inset nm-sm !rounded-lg !bg-surface-3'}`} />
);

interface Props { subject: Subject; pos: WorldPos | null; countryId: string }

/** 縦の道：札が かさならないように、上から じゅんに 30px ずつ あける */
function spread(ys: number[], gap: number, max: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  order.forEach((o, k) => { o.y = Math.max(o.y, k ? order[k - 1]!.y + gap : gap / 2); });
  for (let k = order.length - 1; k >= 0; k--) order[k]!.y = Math.min(order[k]!.y, k === order.length - 1 ? max - gap / 2 : order[k + 1]!.y - gap);
  const out: number[] = [];
  order.forEach((o) => { out[o.i] = o.y; });
  return out;
}

export const WorldRoad: React.FC<Props> = ({ subject, pos, countryId }) => {
  const sci = subject === 'sci';
  const name = WORLD_COUNTRIES.find((c) => c.id === countryId)!.name;
  const home = countryAt(countryId, subject), world = countryAt('mid', subject);
  const tint = sci ? 'border-sci/60 bg-sci/20' : 'border-brand/60 bg-brand/20';
  const here = pos ? stageOfStep(pos.step) : -1;
  const sectionCls = (i: number) => (i === here ? `${sci ? 'text-sci' : 'text-brand-strong'} underline underline-offset-4 decoration-[3px]` : 'text-content');
  const where = (v: number) => `${Math.floor(v) + 1}マスめ（${stageText(stageOfStep(Math.floor(v)))}）`;
  const label = `${sci ? '理科' : '算数'}の 道。ステージ1の 手前から ステージ4まで、ぜんぶで ${ROAD_STEPS}マス。`
    + (pos ? `きみは ${pos.step + 1}マスめ（${stageText(pos.stage)}）。このあたりは ${pos.low + 1}マスめから ${pos.high + 1}マスめ。` : 'きみの 場所は 本番もぎを やると 出るよ。')
    + `${name}の 平均は ${where(home)}。世界の 平均は ${where(world)}。`;

  // ---- 縦の道の 寸法（px）
  const ROW = 30, H = ROW * ROAD_STEPS;
  const at = (v: number) => (ROAD_STEPS - v) * ROW;
  const marks = [
    ...(pos ? [{ key: 'me', y: at(pos.step + 0.5), node: <Me sci={sci} /> }] : []),
    { key: 'home', y: at(home), node: <CountryTag name={name} /> },
    { key: 'world', y: at(world), node: <WorldTag /> },
  ];
  const ys = spread(marks.map((m) => m.y), 32, H);

  return (
    <div role="img" aria-label={label}>
      {/* ひろい画面：横の道 */}
      <div className="hidden sm:block" aria-hidden>
        <div className="grid grid-cols-5 text-center text-xs md:text-sm font-black leading-tight">
          {SECTIONS.map((s, i) => <span key={s} className={`px-0.5 ${sectionCls(i)}`}>{s}</span>)}
        </div>
        <div className={`relative mt-1 ${pos ? 'h-11' : 'h-2'}`}>
          {pos && (
            <>
              <span className="absolute top-0 -translate-x-1/2" style={{ left: inside(pos.step + 0.5, 30) }}><Me sci={sci} /></span>
              <span className={`absolute top-[28px] -translate-x-1/2 border-x-[7px] border-x-transparent border-t-[9px] ${sci ? 'border-t-sci' : 'border-t-brand'}`} style={{ left: pct(pos.step + 0.5) }} />
            </>
          )}
        </div>
        <div className="relative py-1.5">
          {pos && <span className={`absolute inset-y-0 rounded-xl border-2 ${tint}`} style={{ left: pct(pos.low), width: pct(pos.high - pos.low + 1) }} />}
          <span className="relative grid" style={{ gridTemplateColumns: `repeat(${ROAD_STEPS}, minmax(0, 1fr))` }}>
            {CELLS.map((i) => (
              <span key={i} className={`block pr-[2px] ${i % 3 === 0 ? 'pl-[5px]' : 'pl-[2px]'}`}><Cell on={!!pos && i <= pos.step} sci={sci} className="h-10" /></span>
            ))}
          </span>
        </div>
        <div className="relative h-[84px]">
          <span className="absolute top-0 w-0.5 h-[26px] -translate-x-1/2 bg-content" style={{ left: pct(home) }} />
          <span className="absolute top-0 w-0.5 h-[56px] -translate-x-1/2 bg-muted" style={{ left: pct(world) }} />
          {pos && <span className="absolute top-0.5 -translate-x-1/2 rounded-full bg-white/95 px-2 text-xs font-black text-content whitespace-nowrap" style={{ left: inside((pos.low + pos.high + 1) / 2, 40) }}>このあたり</span>}
          <span className="absolute top-[26px] -translate-x-1/2" style={{ left: inside(home, 86) }}><CountryTag name={name} /></span>
          <span className="absolute top-[56px] -translate-x-1/2" style={{ left: inside(world, 56) }}><WorldTag /></span>
        </div>
      </div>

      {/* せまい画面：縦の道（下から 上へ） */}
      <div className="sm:hidden" aria-hidden>
        <div className="flex">
          <div className="w-[92px] shrink-0">
            {SECTIONS_2.map((s, i) => ({ s, i })).reverse().map(({ s, i }) => (
              <span key={i} className={`flex flex-col items-end justify-center pr-1.5 text-xs font-black leading-snug ${sectionCls(i)}`} style={{ height: ROW * 3 }}>
                <span className="whitespace-nowrap">{s[0]}</span><span className="whitespace-nowrap">{s[1]}</span>
              </span>
            ))}
          </div>
          <div className="relative w-11 shrink-0">
            {pos && <span className={`absolute inset-x-0 rounded-xl border-2 ${tint}`} style={{ top: at(pos.high + 1), height: (pos.high - pos.low + 1) * ROW }} />}
            <span className="relative block px-1.5">
              {[...CELLS].reverse().map((i) => (
                <span key={i} className={`block pb-[2px] ${i % 3 === 2 ? 'pt-[5px]' : 'pt-[2px]'}`} style={{ height: ROW }}><Cell on={!!pos && i <= pos.step} sci={sci} className="h-full" /></span>
              ))}
            </span>
          </div>
          <svg width="18" height={H} className="shrink-0 overflow-visible">
            {marks.map((m, k) => <path key={m.key} d={`M0 ${m.y} L18 ${ys[k]}`} fill="none" strokeWidth="2" className={m.key === 'me' ? (sci ? 'stroke-sci' : 'stroke-brand') : m.key === 'home' ? 'stroke-content' : 'stroke-muted'} />)}
          </svg>
          <div className="relative flex-1 min-w-0">
            {marks.map((m, k) => <span key={m.key} className="absolute left-0 -translate-y-1/2 flex" style={{ top: ys[k] }}>{m.node}</span>)}
          </div>
        </div>
        {pos && <p className="mt-2 flex items-center justify-center gap-2 text-xs font-black text-content"><span className={`inline-block w-6 h-4 rounded border-2 ${tint}`} />うすい 帯は「このあたり」</p>}
      </div>
    </div>
  );
};
