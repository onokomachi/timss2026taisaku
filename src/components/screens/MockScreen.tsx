/**
 * 本番もぎ：TIMSS と同じ画面。18分（算数か理科の1ブロック・約12問）／36分（算数＋理科）。
 * とちゅうで 正誤は 見せない。旗を立てて、見直し画面から もどれる。時計は「かくす」で 消せる。
 * 終わったら「できた問題」「ふりかえる問題」を 1問ずつ 解説つきで 見る（％と点数は 出さない）。
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, EyeOff, Flag, ChevronLeft, ChevronRight, ListChecks, CheckCircle2, RotateCcw, Check, Globe2 } from 'lucide-react';
import { AppShell } from '../shared/AppShell';
import type { Item } from '../../content/types';
import { SKILL_BY_ID } from '../../content/skills';
import { buildMockBlock } from '../../lib/picker';
import { randomRng } from '../../lib/rng';
import { emptyResp, hasAnswer, judge, matchDiag, answerText, type Resp } from '../../lib/grade';
import { recordSet } from '../../lib/record';
import { useAnswerStore } from '../../store/answerStore';
import { useProgressStore } from '../../store/progressStore';
import { QuestionBody } from '../round/QuestionBody';
import { RichText } from '../figures/RichText';
import { RoomIcon } from '../ui/RoomIcon';

type Mode = 'math' | 'sci' | 'both';
interface Q { item: Item; block: 'math' | 'sci' }

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const blockLabel = (b: 'math' | 'sci') => (b === 'math' ? '算数' : '理科');

export const MockScreen: React.FC<{ onExit: () => void; onWorld: (subject: 'math' | 'sci') => void }> = ({ onExit, onWorld }) => {
  const [mode, setMode] = useState<Mode | null>(null);
  const [qs, setQs] = useState<Q[]>([]);
  const [phase, setPhase] = useState<'setup' | 'test' | 'review' | 'result' | 'detail'>('setup');
  const [cur, setCur] = useState(0);
  const [resps, setResps] = useState<Resp[]>([]);
  const [reasons, setReasons] = useState<(number | null)[]>([]);
  const [flags, setFlags] = useState<boolean[]>([]);
  /** 答えの 欄を 動かした 問題。ならべかえ・グラフは はじめから 形が あるので、これで 「こたえた」を 見分ける */
  const [touched, setTouched] = useState<boolean[]>([]);
  const [left, setLeft] = useState(0);
  const [hideClock, setHideClock] = useState(false);
  const [okList, setOk] = useState<boolean[]>([]);
  const [detail, setDetail] = useState(0);
  const recorded = useRef(false);

  const start = (m: Mode) => {
    const rng = randomRng();
    const list: Q[] = [
      ...(m !== 'sci' ? buildMockBlock('math', rng).map((item) => ({ item, block: 'math' as const })) : []),
      ...(m !== 'math' ? buildMockBlock('sci', rng).map((item) => ({ item, block: 'sci' as const })) : []),
    ];
    setMode(m); setQs(list);
    setResps(list.map((q) => emptyResp(q.item.answer)));
    setReasons(list.map(() => null)); setFlags(list.map(() => false)); setTouched(list.map(() => false));
    setLeft(m === 'both' ? 36 * 60 : 18 * 60); setCur(0); setPhase('test'); recorded.current = false;
  };

  const answered = (i: number) => {
    const { answer, reason } = qs[i]!.item;
    if ((answer.kind === 'order' || answer.kind === 'graph') && !touched[i]) return false;
    return hasAnswer(answer, resps[i]!) && (!reason || reasons[i] !== null);
  };

  const finish = () => {
    const oks = qs.map((q, i) => judge(q.item.answer, resps[i]!) && (!q.item.reason || reasons[i] === q.item.reason.correct));
    setOk(oks);
    if (!recorded.current) {
      recorded.current = true;
      for (const b of ['math', 'sci'] as const) {
        const items = qs.map((q, i) => ({ q, i })).filter(({ q }) => q.block === b).map(({ q, i }) => ({ s: q.item.skillId, c: oks[i]! }));
        // 世界の めやす用（この端末だけ）。半分も 答えていない回は 力の めやすに ならないので 入れない
        const tried = qs.filter((q, i) => q.block === b && answered(i)).length;
        if (items.length && tried * 2 >= items.length) useAnswerStore.getState().addMock(b, qs.flatMap((q, i) => (q.block === b ? [{ s: q.item.skillId, l: q.item.level, g: q.item.cog, c: oks[i] ? 1 as const : 0 as const }] : [])));
        if (items.length) recordSet(b === 'math' ? 'mock-math' : 'mock-sci', b === 'math' ? 'mock-math' : 'mock-sci', b === 'math' ? '本番もぎ（算数）' : '本番もぎ（理科）', items);
      }
    }
    setPhase('result');
  };

  // 時計（本番もぎだけ）。0に なったら 自動で おわる
  const finishRef = useRef(finish); finishRef.current = finish;
  useEffect(() => {
    if (phase !== 'test' && phase !== 'review') return;
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => { if ((phase === 'test' || phase === 'review') && left <= 0) finishRef.current(); }, [left, phase]);

  const leave = () => {
    if ((phase === 'test' || phase === 'review') && !recorded.current && qs.length) {
      useProgressStore.getState().recordResult({ moduleId: mode === 'sci' ? 'mock-sci' : 'mock-math', skillId: mode === 'sci' ? 'mock-sci' : 'mock-math', label: '本番もぎ', correct: false, abandoned: true });
    }
    onExit();
  };

  const title = phase === 'result' || phase === 'detail' ? 'ふりかえり' : '本番もぎ';

  // ---------------- はじめ ----------------
  if (phase === 'setup') {
    const choices: { m: Mode; t: string; s: string; cls: string }[] = [
      { m: 'math', t: '算数  18分', s: '約12問（1ブロック）', cls: 'bg-brand' },
      { m: 'sci', t: '理科  18分', s: '約12問（1ブロック）', cls: 'bg-sci' },
      { m: 'both', t: '算数＋理科  36分', s: 'TIMSS と 同じ（算数のあとに 理科）', cls: 'bg-linear-to-b from-brand from-50% to-sci to-50%' },
    ];
    return (
      <AppShell title="本番もぎ" subtitle="TIMSS と 同じ 画面で れんしゅう" onBack={onExit}>
        <div className="h-full overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto space-y-5">
            <p className="nm-inset p-4 text-lg font-bold text-content">とちゅうでは 正しいか どうかは 出ないよ。わからない ときは 旗を 立てて、あとで もどろう。時計は 「かくす」で 消せるよ。</p>
            {choices.map((c) => (
              <button key={c.m} onClick={() => start(c.m)} className="nm-raised w-full text-left whitespace-normal p-5 flex items-center gap-4">
                <span className={`w-3 self-stretch rounded-full shrink-0 ${c.cls}`} aria-hidden />
                <span className="flex-1 min-w-0">
                  <span className="block text-2xl font-black text-content whitespace-pre-wrap">{c.t}</span>
                  <span className="block text-base font-bold text-muted">{c.s}</span>
                </span>
                <ChevronRight size={24} strokeWidth={3} className="shrink-0 text-muted" aria-hidden />
              </button>
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  // ---------------- 見直し ----------------
  const chips = (onPick: (i: number) => void) => (
    <div className="flex flex-wrap gap-2 sm:gap-3" role="list">
      {qs.map((q, i) => (
        <button key={i} role="listitem" onClick={() => onPick(i)} aria-label={`${i + 1}ばん ${answered(i) ? 'こたえた' : 'まだ'}${flags[i] ? ' 旗あり' : ''}`}
          data-accent={q.block}
          className={`relative w-12 h-12 !rounded-2xl font-black text-lg ${i === cur && phase === 'test' ? 'outline-[3px] outline-solid outline-offset-2 outline-content' : ''} ${answered(i) ? 'nm-selected' : 'nm-raised nm-sm text-muted'}`}>
          {i + 1}
          {answered(i) && <Check size={13} strokeWidth={4} className="absolute right-1 bottom-1" aria-hidden />}
          {flags[i] && <Flag size={16} className="absolute -top-1.5 -right-1.5 text-rose-700 fill-rose-600" />}
        </button>
      ))}
    </div>
  );

  if (phase === 'review') {
    const unanswered = qs.map((_, i) => i).filter((i) => !answered(i));
    const flagged = qs.map((_, i) => i).filter((i) => flags[i]);
    return (
      <AppShell title="みなおし" subtitle={hideClock ? undefined : `のこり ${fmt(Math.max(0, left))}`} onBack={leave}>
        <div className="h-full overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-5">
            <p className="text-lg font-bold text-content">もんだいの 番号を おすと、その もんだいに もどれるよ。</p>
            {chips((i) => { setCur(i); setPhase('test'); })}
            <ul className="nm-inset p-4 space-y-1 text-base font-bold text-content">
              <li>まだ こたえていない もんだい：{unanswered.length === 0 ? 'なし' : unanswered.map((i) => i + 1).join('、')}</li>
              <li className="flex items-center gap-1"><Flag size={16} className="text-rose-600 fill-rose-500" /> 旗を 立てた もんだい：{flagged.length === 0 ? 'なし' : flagged.map((i) => i + 1).join('、')}</li>
            </ul>
            <div className="flex flex-wrap gap-5 pt-2">
              <button onClick={() => { setCur(unanswered[0] ?? flagged[0] ?? 0); setPhase('test'); }} className="nm-raised !rounded-full min-h-[56px] px-6 font-black text-content inline-flex items-center gap-2"><RotateCcw size={18} /> もんだいに もどる</button>
              <button onClick={finish} className="nm-primary min-h-[56px] px-10 font-black text-lg inline-flex items-center gap-2"><CheckCircle2 size={20} /> おわる</button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  // ---------------- 結果（％・点数なし） ----------------
  if (phase === 'result') {
    const good = qs.map((_, i) => i).filter((i) => okList[i]);
    const back = qs.map((_, i) => i).filter((i) => !okList[i]);
    const tile = (i: number, ok: boolean) => (
      <button key={i} onClick={() => { setDetail(i); setPhase('detail'); }} className={`nm-feedback !rounded-3xl text-left whitespace-normal border-2 p-3 min-h-[72px] flex items-center gap-3 active:scale-[.98] ${ok ? 'border-emerald-300 bg-emerald-50' : 'border-amber-300 bg-amber-50'}`}>
        <span className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center font-black text-lg text-content shrink-0">{i + 1}</span>
        <span className="flex-1 min-w-0 font-bold text-content leading-tight"><span className={`text-xs font-black block ${qs[i]!.block === 'sci' ? 'text-sci' : 'text-math'}`}>{blockLabel(qs[i]!.block)}</span>{SKILL_BY_ID[qs[i]!.item.skillId]?.label}</span>
        <ChevronRight size={20} strokeWidth={3} className="shrink-0 text-muted" aria-hidden />
      </button>
    );
    return (
      <AppShell title="ふりかえり" subtitle="1問ずつ 解説を 見よう" onBack={onExit}>
        <div className="h-full overflow-y-auto p-4 md:p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <p className="nm-inset p-4 text-xl font-black text-content">さいごまで やりとおせたね。もんだいを おすと 解説が 出るよ。</p>
            <section><h2 className="text-lg font-black text-emerald-800 mb-3">できた問題</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{good.length ? good.map((i) => tile(i, true)) : <p className="font-bold text-muted">（つぎは もっと 見つかるよ）</p>}</div></section>
            <section><h2 className="text-lg font-black text-amber-800 mb-3">ふりかえる問題</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{back.length ? back.map((i) => tile(i, false)) : <p className="font-bold text-muted">（ぜんぶ できたよ！）</p>}</div></section>
            <button onClick={() => onWorld(mode === 'sci' ? 'sci' : 'math')} className="nm-raised w-full text-left whitespace-normal p-4 sm:p-5 flex items-center gap-4">
              <RoomIcon icon={Globe2} />
              <span className="flex-1 min-w-0"><span className="block text-xl font-black text-content leading-snug">せかいの 中の どのあたり？</span><span className="block text-sm font-bold text-muted">本番もぎから 出す めやすを 見よう</span></span>
              <ChevronRight size={24} strokeWidth={3} className="shrink-0 text-brand" aria-hidden />
            </button>
            <button onClick={onExit} className="nm-primary min-h-[64px] px-12 text-xl font-black">ホームへ</button>
          </div>
        </div>
      </AppShell>
    );
  }

  if (phase === 'detail') {
    const q = qs[detail]!, ok = okList[detail]!;
    const wrongDiag = !ok ? matchDiag(q.item, resps[detail]!) : null;
    return (
      <AppShell title={`${detail + 1}ばん の ふりかえり`} subtitle={`${blockLabel(q.block)}：${SKILL_BY_ID[q.item.skillId]?.label}`} onBack={() => setPhase('result')}>
        <div className="h-full overflow-y-auto">
          <div className="max-w-6xl mx-auto w-full p-4 md:p-6 pb-28 md:pb-28">
            <QuestionBody item={q.item} resp={resps[detail]!} setResp={() => {}} reasonResp={reasons[detail]!} setReason={() => {}} stage="reason" locked reveal accent={q.block} showReason />
            <div className={`nm-feedback mt-7 border-2 p-5 sm:p-6 space-y-3 ${ok ? 'border-emerald-400 bg-emerald-50' : 'border-amber-300 bg-amber-50'}`}>
              <div className="font-black text-xl text-content">{ok ? 'できた問題' : 'ふりかえる問題'}</div>
              {!ok && <p className="font-bold text-content">ただしい こたえ：<span className="font-black text-lg"><RichText text={answerText(q.item.answer)} /></span></p>}
              {wrongDiag && <p className="font-bold text-content bg-white rounded-2xl p-3 border border-line"><RichText text={wrongDiag.hint} /></p>}
              <p className="font-bold text-content leading-relaxed"><RichText text={q.item.explain} /></p>
            </div>
          </div>
          <div className="fixed bottom-0 inset-x-0 glass-bar glass-bottom p-3 z-30">
            <div className="max-w-6xl mx-auto flex justify-between gap-3">
              <button disabled={detail === 0} onClick={() => setDetail(detail - 1)} className="nm-raised nm-sm !rounded-full min-h-[52px] px-6 font-black inline-flex items-center gap-1"><ChevronLeft /> まえ</button>
              <button onClick={() => setPhase('result')} className="nm-raised nm-sm !rounded-full min-h-[52px] px-6 font-black">一覧へ</button>
              <button disabled={detail === qs.length - 1} onClick={() => setDetail(detail + 1)} className="nm-raised nm-sm !rounded-full min-h-[52px] px-6 font-black inline-flex items-center gap-1">つぎ <ChevronRight /></button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  // ---------------- テスト中 ----------------
  const q = qs[cur]!;
  const lastQ = cur === qs.length - 1;
  const setResp = (r: Resp) => {
    setResps((a) => a.map((x, i) => (i === cur ? r : x)));
    setTouched((a) => a.map((x, i) => x || i === cur));
  };
  const setReason = (k: number) => setReasons((a) => a.map((x, i) => (i === cur ? k : x)));
  return (
    <AppShell title={`${blockLabel(q.block)}  ${cur + 1} / ${qs.length}`} subtitle="こたえが 正しいかは あとで わかるよ" onBack={leave}>
      <div className="h-full flex flex-col">
        <div className="shrink-0 bg-surface px-4 py-3 flex items-center gap-4 flex-wrap shadow-[0_6px_14px_rgb(163_177_198/.28)] relative z-10">
          <div className="flex-1 min-w-[260px]">{chips(setCur)}</div>
          <div className="flex items-center gap-2">
            {!hideClock && <span className={`nm-inset nm-sm !rounded-full px-4 min-h-[48px] inline-flex items-center gap-1.5 font-black text-xl tabular-nums ${left < 60 ? 'text-rose-700' : 'text-content'}`}><Clock size={20} /> {fmt(Math.max(0, left))}</span>}
            <button onClick={() => setHideClock(!hideClock)} className="nm-raised nm-sm !rounded-full min-h-[48px] px-4 font-black text-muted inline-flex items-center gap-1.5" aria-pressed={hideClock}>
              {hideClock ? <><Clock size={18} /> 時計を 見る</> : <><EyeOff size={18} /> かくす</>}
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto w-full p-4 md:p-6 pb-28 md:pb-28">
            <QuestionBody key={cur} item={q.item} resp={resps[cur]!} setResp={setResp} reasonResp={reasons[cur]!} setReason={setReason} stage="answer" locked={false} accent={q.block} showReason={hasAnswer(q.item.answer, resps[cur]!)} />
          </div>
        </div>
        <div className="shrink-0 glass-bar glass-bottom p-3 relative z-10">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 flex-wrap">
            <button onClick={() => setFlags((a) => a.map((x, i) => (i === cur ? !x : x)))} aria-pressed={flags[cur]}
              className={`!rounded-full min-h-[52px] px-5 font-black inline-flex items-center gap-2 ${flags[cur] ? 'nm-selected bg-none bg-rose-700' : 'nm-raised nm-sm text-content'}`}>
              <Flag size={18} className={flags[cur] ? 'fill-white' : ''} /> 旗を 立てる{flags[cur] && <Check size={18} strokeWidth={3.5} aria-hidden />}
            </button>
            <div className="flex items-center gap-3">
              <button disabled={cur === 0} onClick={() => setCur(cur - 1)} className="nm-raised nm-sm !rounded-full min-h-[52px] px-4 sm:px-5 font-black inline-flex items-center gap-1"><ChevronLeft /> まえ</button>
              <button onClick={() => setPhase('review')} className="nm-raised nm-sm !rounded-full min-h-[52px] px-4 sm:px-5 font-black inline-flex items-center gap-1"><ListChecks size={18} /> みなおし</button>
              {lastQ
                ? <button onClick={() => setPhase('review')} className="nm-primary nm-sm min-h-[52px] px-6 sm:px-8 font-black text-lg">みなおしへ</button>
                : <button onClick={() => setCur(cur + 1)} className="nm-primary nm-sm min-h-[52px] px-6 sm:px-8 font-black text-lg inline-flex items-center gap-1">つぎ <ChevronRight /></button>}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
