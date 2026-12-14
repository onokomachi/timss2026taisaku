/** ホーム：きょうの5問／せかい たんけん（算数・理科の地図）／本番もぎ／たんけん課題／ずかん／この週に やった日 */
import React, { useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Settings as SettingsIcon, Play, Timer, Compass, BookMarked, Map as MapIcon, CalendarDays, Check } from 'lucide-react';
import { ForgettingChip, ClassGoalMeter, useClassWeekGoal } from 'learning-app-kit/react';
import { isMastered } from 'learning-app-kit/review';
import { Settings } from '../Settings';
import { GoalRing } from '../ui/GoalRing';
import { MATH_MODULES, SCI_MODULES, SKILLS, SKILL_BY_ID } from '../../content/skills';
import { useProgressStore } from '../../store/progressStore';
import { useProfileStore, WHEN_LABEL } from '../../store/profileStore';
import { dueSkills, allSkillIds } from '../../lib/picker';
import { useContentReady } from '../../lib/contentLoader';
import { useDue } from '../../lib/useDue';
import { useStudent } from '../../lib/useStudent';
import { PORTAL } from '../../lib/portal';

export interface HomeProps {
  onToday: () => void;
  onExplore: (module?: string) => void;
  onMock: () => void;
  onPsi: (k: 'ensoku' | 'mebae') => void;
  onZukan: () => void;
}

const DOW = ['月', '火', '水', '木', '金', '土', '日'];
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function weekDays(): { key: string; dow: string; today: boolean }[] {
  const now = new Date();
  const mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return DOW.map((dow, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return { key: dayKey(d), dow, today: dayKey(d) === dayKey(now) }; });
}

export const Home: React.FC<HomeProps> = ({ onToday, onExplore, onMock, onPsi, onZukan }) => {
  const [showSettings, setShowSettings] = useState(false);
  const mastery = useProgressStore((s) => s.mastery);
  const review = useProgressStore((s) => s.review);
  const days = useProgressStore((s) => s.days);
  const when = useProfileStore((s) => s.when);
  const student = useStudent();
  const { serverDue } = useDue();
  const goal = useClassWeekGoal(PORTAL, student?.studentId);

  const due = useMemo(() => dueSkills({ mastery, review, serverDue }), [mastery, review, serverDue]);
  const week = useMemo(weekDays, []);
  const contentReady = useContentReady();
  const availableSkills = useMemo(() => { const ok = new Set(allSkillIds()); return SKILLS.filter((s) => ok.has(s.id)); }, [contentReady]);
  const done = (id: string) => isMastered(mastery[id] as never);

  const region = (key: string, name: string, subj: 'math' | 'sci') => {
    const list = availableSkills.filter((s) => s.module === key);
    const n = list.filter((s) => done(s.id)).length;
    return (
      <button key={key} onClick={() => onExplore(key)} className={`tap text-left rounded-2xl border-2 p-4 min-h-[84px] bg-surface hover:shadow-md transition ${subj === 'sci' ? 'border-sci/30 hover:border-sci' : 'border-brand/25 hover:border-brand'}`}>
        <div className={`font-black text-lg ${subj === 'sci' ? 'text-sci' : 'text-math'}`}>{name}</div>
        <div className="text-sm font-bold text-muted mt-1">できるように なった：<span className="font-black text-content text-base">{n}</span> / {list.length} スキル</div>
        <div className="flex gap-1 mt-2" aria-hidden>{list.map((s) => <span key={s.id} className={`h-2.5 flex-1 rounded-full ${done(s.id) ? (subj === 'sci' ? 'bg-sci' : 'bg-brand') : 'bg-surface-3'}`} />)}</div>
      </button>
    );
  };

  return (
    <div className="h-screen overflow-y-auto bg-bg">
      <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-line">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div><h1 className="text-xl md:text-2xl font-black text-content leading-tight">せかい たんけん</h1><p className="text-xs md:text-sm font-bold text-muted">TIMSS たいさく｜算数と 理科</p></div>
          <div className="flex items-center gap-2">
            <GoalRing />
            <button onClick={() => setShowSettings(true)} className="tap px-3 rounded-xl text-muted hover:bg-surface-2 inline-flex items-center gap-2 font-bold" aria-label="せってい"><SettingsIcon size={22} /><span className="hidden md:inline">せってい</span></button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
        {/* きょうの5問 */}
        <section className="rounded-3xl border-2 border-brand/30 bg-math-soft p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-2xl font-black text-content">きょうの 5問</h2>
              <p className="text-base font-bold text-muted">{when.length ? `${when.map((w) => WHEN_LABEL[w]).join('・')} に やる` : 'いつ やるかは せっていで きめられるよ'}</p>
            </div>
            <button onClick={onToday} className="tap px-10 py-4 rounded-3xl bg-brand text-on-brand text-2xl font-black shadow-lg inline-flex items-center gap-3 pulse-ring"><Play size={28} /> はじめる</button>
          </div>
          {due.length > 0 && (
            <div className="flex flex-wrap gap-2" aria-label="わすれかけ">
              {due.slice(0, 4).map((d) => (
                <span key={d.skillId} className="inline-flex items-center gap-2 rounded-xl bg-surface border border-line px-3 py-1.5 text-sm font-black text-content">
                  {SKILL_BY_ID[d.skillId]?.label} <ForgettingChip kind={d.kind} />
                </span>
              ))}
            </div>
          )}
          <ClassGoalMeter goal={goal} accent="#2563eb" doneColor="#d97706" textColor="#1e293b" trackColor="#dbeafe" style={{ background: '#fff', borderRadius: 16, border: '1px solid #dde4ee' }} />
        </section>

        {/* この週 */}
        <section className="rounded-3xl border border-line bg-surface p-4">
          <h2 className="flex items-center gap-2 text-lg font-black text-content mb-3"><CalendarDays size={20} /> この週に やった日</h2>
          <div className="grid grid-cols-7 gap-2 text-center">
            {week.map((d) => {
              const on = days.includes(d.key);
              return (
                <div key={d.key} className={`rounded-2xl border-2 py-2 ${d.today ? 'border-brand' : 'border-line'} ${on ? 'bg-math-soft' : 'bg-surface'}`} aria-label={`${d.dow}曜日 ${on ? 'やった' : ''}`}>
                  <div className="text-sm font-black text-muted">{d.dow}</div>
                  <div className="h-8 flex items-center justify-center">{on ? <Check className="text-brand" size={26} /> : <span className="w-3 h-3 rounded-full bg-surface-3" />}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* せかい たんけん */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-2xl font-black text-content"><MapIcon /> せかい たんけん</h2>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl border-2 border-brand/25 bg-math-soft/60 p-4 space-y-3">
              <h3 className="text-xl font-black text-math">算数の 地方</h3>
              <div className="grid gap-3 sm:grid-cols-2">{Object.entries(MATH_MODULES).map(([k, v]) => region(k, v, 'math'))}</div>
            </div>
            <div className="rounded-3xl border-2 border-sci/25 bg-sci-soft/70 p-4 space-y-3">
              <h3 className="text-xl font-black text-sci">理科の 地方</h3>
              <div className="grid gap-3 sm:grid-cols-2">{Object.entries(SCI_MODULES).map(([k, v]) => region(k, v, 'sci'))}</div>
            </div>
          </div>
          <button onClick={() => onExplore()} className="tap px-6 py-2 rounded-2xl border-2 border-line bg-surface font-black text-content inline-flex items-center gap-2"><Compass size={20} /> ぜんぶの スキルを 見る</button>
        </section>

        {/* 本番もぎ・たんけん課題・ずかん */}
        <section className="grid gap-4 md:grid-cols-3">
          <button onClick={onMock} className="tap text-left rounded-3xl border-2 border-line bg-surface p-5 hover:border-faint min-h-[120px]"><Timer className="text-brand mb-2" size={30} /><div className="text-xl font-black text-content">本番もぎ</div><div className="text-sm font-bold text-muted">TIMSS と 同じ 画面で 18分・36分</div></button>
          <div className="rounded-3xl border-2 border-line bg-surface p-5 space-y-2">
            <div className="flex items-center gap-2 text-xl font-black text-content"><Compass className="text-amber-600" size={26} /> たんけん課題</div>
            <div className="flex flex-col gap-2">
              <button onClick={() => onPsi('ensoku')} className="tap rounded-xl border-2 border-brand/30 bg-math-soft px-4 py-2 text-left font-black text-math">算数：えんそくの けいかく</button>
              <button onClick={() => onPsi('mebae')} className="tap rounded-xl border-2 border-sci/30 bg-sci-soft px-4 py-2 text-left font-black text-sci">理科：たねの めばえ 実験</button>
            </div>
          </div>
          <button onClick={onZukan} className="tap text-left rounded-3xl border-2 border-line bg-surface p-5 hover:border-faint min-h-[120px]"><BookMarked className="text-sci mb-2" size={30} /><div className="text-xl font-black text-content">ずかん</div><div className="text-sm font-bold text-muted">理科の カードを あつめよう</div></button>
        </section>
      </main>
      <AnimatePresence>{showSettings && <Settings onClose={() => setShowSettings(false)} />}</AnimatePresence>
    </div>
  );
};
