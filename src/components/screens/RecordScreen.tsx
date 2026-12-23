/**
 * がくしゅうの きろく（docs/WORLD-RECORD.md）。くらべる相手は いつも「前の自分」。
 * やった日・といた数 → とくい・のび → ねらうと 力がつく → エリアと 考え方の 力 → 週ごと → さいきんの きろく。
 */
import React from 'react';
import { CalendarCheck, ChevronRight, Lightbulb, Pencil, Play, Sparkles, TrendingUp, Trophy, type LucideIcon } from 'lucide-react';
import { isMastered } from 'learning-app-kit/review';
import { AppShell } from '../shared/AppShell';
import { RoomIcon } from '../ui/RoomIcon';
import { WeekChart } from '../record/WeekChart';
import { RecentLogs } from '../record/RecentLogs';
import { MATH_MODULES, SCI_MODULES, SKILLS, SKILL_BY_ID } from '../../content/skills';
import { cogStat, growing, moduleStat, outOf10, strengths, targets, type Stat } from '../../lib/insight';
import { missLabel } from '../../lib/missTypes';
import { useAnswerStore } from '../../store/answerStore';
import { useProgressStore } from '../../store/progressStore';

const SUBJECTS = [['math', '算数', MATH_MODULES], ['sci', '理科', SCI_MODULES]] as const;
const COGS = [['K', '知る'], ['A', '使う'], ['R', '考える']] as const;
const moduleName = (m: string) => MATH_MODULES[m] ?? SCI_MODULES[m] ?? m;
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** この週（月曜〜日曜）に やった日の 数 */
function daysThisWeek(days: string[]): number {
  const mon = new Date(); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return dayKey(d); }).filter((k) => days.includes(k)).length;
}

/** 多かった まちがいの型（2回以上・上位3） */
function topMisses(types: (string | undefined)[]): string[] {
  const count = new Map<string, number>();
  // 「ヒントを見てできた」は まちがいでは ないので 数えない
  for (const t of types) if (t && missLabel(t) !== missLabel('other') && missLabel(t) !== missLabel('hint-used')) count.set(missLabel(t), (count.get(missLabel(t)) ?? 0) + 1);
  return [...count].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
}

/** 力の 長さ（10問中 何問）。名前と 字で 伝える（色だけに しない） */
const StatBar: React.FC<{ name: React.ReactNode; stat: Stat; sci: boolean }> = ({ name, stat, sci }) => {
  const v = outOf10(stat);
  return (
    <li className="space-y-1.5">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-black text-content">{name}</span>
        {!v
          ? <span className="text-xs font-bold text-muted">{v === null ? 'もう少し やると 出るよ' : 'これから のびるよ'}</span>
          : <span className="text-sm font-black text-content tabular-nums whitespace-nowrap">10問中 {v}問</span>}
      </span>
      <span className="nm-inset nm-sm !rounded-full !bg-surface-3 block h-4 p-[3px]" aria-hidden>
        {v !== null && v > 0 && <span data-accent={sci ? 'sci' : 'math'} className="bar-on block h-full rounded-full" style={{ width: `${v * 10}%` }} />}
      </span>
    </li>
  );
};

const Panel: React.FC<{ icon?: LucideIcon; title: string; className?: string; children: React.ReactNode }> = ({ icon: Icon, title, className = '', children }) => (
  <section className={`nm-panel !rounded-[28px] p-4 sm:p-6 space-y-4 ${className}`}>
    <h2 className="flex items-center gap-2 text-lg sm:text-xl font-black text-content">{Icon && <Icon size={22} className="text-brand shrink-0" aria-hidden />}{title}</h2>
    {children}
  </section>
);
const Later = () => <p className="nm-inset p-4 text-sm font-bold text-muted">もう少し やると 出るよ</p>;

export const RecordScreen: React.FC<{ onExit: () => void; onExplore: (module: string) => void; onToday: () => void }> = ({ onExit, onExplore, onToday }) => {
  const answers = useAnswerStore((s) => s.answers);
  const logs = useProgressStore((s) => s.logs);
  const mastery = useProgressStore((s) => s.mastery);
  const days = useProgressStore((s) => s.days);

  const shell = (children: React.ReactNode) => (
    <AppShell title="がくしゅうの きろく" subtitle="前の 自分と くらべよう" onBack={onExit}>
      <div className="h-full overflow-y-auto p-3 sm:p-4 md:p-6"><div className="max-w-5xl mx-auto space-y-6 pb-16">{children}</div></div>
    </AppShell>
  );

  if (!logs.length && !answers.length && !Object.keys(mastery).length) {
    return shell(
      <div className="nm-panel max-w-xl mx-auto p-6 sm:p-8 text-center space-y-5">
        <RoomIcon icon={Pencil} size="lg" />
        <p className="text-xl font-black text-content leading-relaxed">1問 とくと <span className="inline-block">ここに きろくが 出るよ</span></p>
        <button onClick={onToday} className="nm-primary min-h-[64px] px-10 text-xl font-black inline-flex items-center justify-center gap-2"><Play size={22} fill="currentColor" aria-hidden />きょうの 5問</button>
      </div>,
    );
  }

  const solved = SKILLS.reduce((a, s) => a + (mastery[s.id]?.attempts ?? 0), 0);
  const learned = SKILLS.filter((s) => isMastered(mastery[s.id] as never)).length;
  const good = strengths(answers, mastery, 3);
  const up = growing(answers);
  const next = targets(answers, mastery, 3);
  const misses = topMisses(logs.map((l) => l.missType));
  const sum: [LucideIcon, string, string, string][] = [
    [CalendarCheck, 'この週に やった日', `${daysThisWeek(days)}`, '日'],
    [Pencil, 'れんしゅうで といた 問題', `${solved}`, '問'],
    [Trophy, 'できるように なった わざ', `${learned}`, `/ ${SKILLS.length}`],
  ];

  return shell(
    <>
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {sum.map(([Icon, label, value, unit]) => (
          <div key={label} className="nm-panel !rounded-3xl p-2.5 sm:p-5 flex flex-col items-center justify-between gap-2 text-center">
            <Icon size={24} className="text-brand" aria-hidden />
            <span className="text-xs sm:text-sm font-black text-muted leading-snug">{label}</span>
            <span className="font-black text-content whitespace-nowrap"><span className="text-3xl sm:text-4xl tabular-nums">{value}</span> <span className="text-sm">{unit}</span></span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 items-start">
        <Panel icon={Sparkles} title="とくいな わざ">
          {good.length ? (
            <ul className="space-y-3">
              {good.map((p) => {
                const s = SKILL_BY_ID[p.skillId]!;
                return (
                  <li key={p.skillId} className="flex items-center gap-3">
                    <RoomIcon name={s.module} size="sm" />
                    <span className="min-w-0"><span className="block font-black text-content leading-snug">{s.label}</span><span className="block text-xs font-bold text-muted">{s.subject === 'sci' ? '理科' : '算数'}：{moduleName(s.module)}</span></span>
                  </li>
                );
              })}
            </ul>
          ) : <Later />}
        </Panel>
        <Panel icon={TrendingUp} title="のびている エリア">
          {up.length ? (
            <ul className="space-y-3">
              {up.map((g) => (
                <li key={g.module} className="flex items-center gap-3">
                  <RoomIcon name={g.module} size="sm" />
                  <span className="min-w-0"><span className="block font-black text-content leading-snug">{moduleName(g.module)}</span><span className="block text-sm font-bold text-content">前は 10問中 {g.before}問 <span className="inline-block">→ いまは <span className="text-lg font-black text-emerald-800">{g.after}問</span></span></span></span>
                </li>
              ))}
            </ul>
          ) : <Later />}
        </Panel>
      </div>

      <Panel icon={Lightbulb} title="ねらうと 力がつく わざ">
        {next.length ? (
          <ul className="grid gap-4 md:grid-cols-3">
            {next.map((p) => {
              const s = SKILL_BY_ID[p.skillId]!;
              return (
                <li key={p.skillId} className="nm-inset p-3 flex flex-col gap-3">
                  <span className="flex items-center gap-3">
                    <RoomIcon name={s.module} size="sm" />
                    <span className="min-w-0"><span className="block font-black text-content leading-snug">{s.label}</span><span className="block text-xs font-bold text-muted">{s.subject === 'sci' ? '理科' : '算数'}：{moduleName(s.module)}</span></span>
                  </span>
                  <button onClick={() => onExplore(s.module)} className={`nm-raised nm-sm !rounded-full mt-auto min-h-[48px] px-4 font-black inline-flex items-center justify-center gap-1 ${s.subject === 'sci' ? 'text-sci' : 'text-math'}`}>れんしゅうする <ChevronRight size={20} strokeWidth={3} aria-hidden /></button>
                </li>
              );
            })}
          </ul>
        ) : <p className="nm-inset p-4 text-sm font-bold text-muted">れんしゅうを つづけると ここに 出るよ</p>}
        {misses.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-base font-black text-content">気をつけると よくなる ところ</h3>
            <ul className="flex flex-wrap gap-2">
              {misses.map((m) => <li key={m} className="nm-tag text-sm font-bold text-content">{m}</li>)}
            </ul>
          </div>
        )}
      </Panel>

      <section className="space-y-4">
        <h2 className="text-xl font-black text-content px-1">エリアごとの 力</h2>
        <div className="grid gap-6 md:grid-cols-2 items-start">
          {SUBJECTS.map(([b, name, mods]) => (
            <Panel key={b} title={name}>
              <ul className="space-y-4">{Object.entries(mods).map(([k, v]) => <StatBar key={k} name={v} stat={moduleStat(answers, k)} sci={b === 'sci'} />)}</ul>
            </Panel>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-black text-content px-1">考え方の 力</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {SUBJECTS.map(([b, name]) => (
            <Panel key={b} title={name}>
              <ul className="space-y-4">{COGS.map(([g, label]) => <StatBar key={g} name={label} stat={cogStat(answers, b, g)} sci={b === 'sci'} />)}</ul>
            </Panel>
          ))}
        </div>
      </section>

      <Panel title="週ごとの 力">
        <p className="text-sm font-bold text-muted">10問中 何問 できたか（月曜から 日曜まで）</p>
        <div className="grid gap-4 md:grid-cols-2">
          {SUBJECTS.map(([b, name]) => <WeekChart key={b} answers={answers.filter((a) => SKILL_BY_ID[a.s]?.subject === b)} subject={b} title={name} />)}
        </div>
      </Panel>

      <Panel title="さいきんの きろく">
        {logs.length ? <RecentLogs logs={logs} /> : <p className="nm-inset p-4 text-sm font-bold text-muted">1問 とくと ここに きろくが 出るよ</p>}
      </Panel>
    </>,
  );
};
