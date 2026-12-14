/**
 * 本番もぎ：TIMSS と同じ画面。18分（算数か理科の1ブロック・約12問）／36分（算数＋理科）。
 * とちゅうで 正誤は 見せない。旗を立てて、見直し画面から もどれる。時計は「かくす」で 消せる。
 * 終わったら「できた問題」「ふりかえる問題」を 1問ずつ 解説つきで 見る（％と点数は 出さない）。
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, EyeOff, Flag, ChevronLeft, ChevronRight, ListChecks, CheckCircle2, RotateCcw } from 'lucide-react';
import { AppShell } from '../shared/AppShell';
import type { Item } from '../../content/types';
import { SKILL_BY_ID } from '../../content/skills';
import { buildMockBlock } from '../../lib/picker';
import { randomRng } from '../../lib/rng';
import { emptyResp, hasAnswer, judge, matchDiag, answerText, type Resp } from '../../lib/grade';
import { recordSet } from '../../lib/record';
import { useProgressStore } from '../../store/progressStore';
import { QuestionBody } from '../round/QuestionBody';
import { RichText } from '../figures/RichText';

type Mode = 'math' | 'sci' | 'both';
interface Q { item: Item; block: 'math' | 'sci' }

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const blockLabel = (b: 'math' | 'sci') => (b === 'math' ? '算数' : '理科');

export const MockScreen: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [mode, setMode] = useState<Mode | null>(null);
  const [qs, setQs] = useState<Q[]>([]);
  const [phase, setPhase] = useState<'setup' | 'test' | 'review' | 'result' | 'detail'>('setup');
  const [cur, setCur] = useState(0);
  const [resps, setResps] = useState<Resp[]>([]);
  const [reasons, setReasons] = useState<(number | null)[]>([]);
  const [flags, setFlags] = useState<boolean[]>([]);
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
    setReasons(list.map(() => null)); setFlags(list.map(() => false));
    setLeft(m === 'both' ? 36 * 60 : 18 * 60); setCur(0); setPhase('test'); recorded.current = false;
  };

  const answered = (i: number) => hasAnswer(qs[i]!.item.answer, resps[i]!) && (!qs[i]!.item.reason || reasons[i] !== null);

  const finish = () => {
    const oks = qs.map((q, i) => judge(q.item.answer, resps[i]!) && (!q.item.reason || reasons[i] === q.item.reason.correct));
    setOk(oks);
    if (!recorded.current) {
      recorded.current = true;
      for (const b of ['math', 'sci'] as const) {
        const items = qs.map((q, i) => ({ q, i })).filter(({ q }) => q.block === b).map(({ q, i }) => ({ s: q.item.skillId, c: oks[i]! }));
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
      { m: 'math', t: '算数  18分', s: '約12問（1ブロック）', cls: 'border-brand/40 hover:border-brand bg-math-soft' },
      { m: 'sci', t: '理科  18分', s: '約12問（1ブロック）', cls: 'border-sci/40 hover:border-sci bg-sci-soft' },
      { m: 'both', t: '算数＋理科  36分', s: 'TIMSS と 同じ（算数のあとに 理科）', cls: 'border-line hover:border-faint bg-surface' },
    ];
    return (
      <AppShell title="本番もぎ" subtitle="TIMSS と 同じ 画面で れんしゅう" onBack={onExit}>
        <div className="h-full overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto space-y-4">
            <p className="text-lg font-bold text-content">とちゅうでは 正しいか どうかは 出ないよ。わからない ときは 旗を 立てて、あとで もどろう。時計は 「かくす」で 消せるよ。</p>
            {choices.map((c) => (
              <button key={c.m} onClick={() => start(c.m)} className={`tap w-full text-left rounded-3xl border-2 p-5 ${c.cls}`}>
                <div className="text-2xl font-black text-content">{c.t}</div>
                <div className="text-base font-bold text-muted">{c.s}</div>
              </button>
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  // ---------------- 見直し ----------------
  const chips = (onPick: (i: number) => void) => (
    <div className="flex flex-wrap gap-2" role="list">
      {qs.map((q, i) => (
        <button key={i} role="listitem" onClick={() => onPick(i)} aria-label={`${i + 1}ばん ${answered(i) ? 'こたえた' : 'まだ'}${flags[i] ? ' 旗あり' : ''}`}
          className={`tap relative w-12 h-12 rounded-xl border-2 font-black text-lg ${i === cur && phase === 'test' ? 'ring-2 ring-offset-1 ring-brand' : ''} ${answered(i) ? (q.block === 'sci' ? 'border-sci bg-sci-soft text-sci' : 'border-brand bg-math-soft text-math') : 'border-line bg-surface text-muted'}`}>
          {i + 1}
          {flags[i] && <Flag size={14} className="absolute -top-1.5 -right-1.5 text-rose-600 fill-rose-500" />}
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
            <ul className="space-y-1 text-base font-bold text-content">
              <li>まだ こたえていない もんだい：{unanswered.length === 0 ? 'なし' : unanswered.map((i) => i + 1).join('、')}</li>
              <li className="flex items-center gap-1"><Flag size={16} className="text-rose-600 fill-rose-500" /> 旗を 立てた もんだい：{flagged.length === 0 ? 'なし' : flagged.map((i) => i + 1).join('、')}</li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <button onClick={() => { setCur(unanswered[0] ?? flagged[0] ?? 0); setPhase('test'); }} className="tap px-6 py-3 rounded-2xl border-2 border-line font-black text-content inline-flex items-center gap-2"><RotateCcw size={18} /> もんだいに もどる</button>
              <button onClick={finish} className="tap px-8 py-3 rounded-2xl bg-brand text-on-brand font-black text-lg shadow inline-flex items-center gap-2"><CheckCircle2 size={20} /> おわる</button>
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
      <button key={i} onClick={() => { setDetail(i); setPhase('detail'); }} className={`tap text-left rounded-2xl border-2 p-3 min-h-[64px] flex items-center gap-3 ${ok ? 'border-emerald-300 bg-emerald-50' : 'border-amber-300 bg-amber-50'}`}>
        <span className="w-10 h-10 rounded-full bg-surface flex items-center justify-center font-black text-lg text-content shrink-0">{i + 1}</span>
        <span className="font-bold text-content leading-tight"><span className={`text-xs font-black block ${qs[i]!.block === 'sci' ? 'text-sci' : 'text-math'}`}>{blockLabel(qs[i]!.block)}</span>{SKILL_BY_ID[qs[i]!.item.skillId]?.label}</span>
      </button>
    );
    return (
      <AppShell title="ふりかえり" subtitle="1問ずつ 解説を 見よう" onBack={onExit}>
        <div className="h-full overflow-y-auto p-4 md:p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <p className="text-xl font-black text-content">さいごまで やりとおせたね。もんだいを おすと 解説が 出るよ。</p>
            <section><h2 className="text-lg font-black text-emerald-700 mb-2">できた問題</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{good.length ? good.map((i) => tile(i, true)) : <p className="font-bold text-muted">（つぎは もっと 見つかるよ）</p>}</div></section>
            <section><h2 className="text-lg font-black text-amber-700 mb-2">ふりかえる問題</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{back.length ? back.map((i) => tile(i, false)) : <p className="font-bold text-muted">（ぜんぶ できたよ！）</p>}</div></section>
            <button onClick={onExit} className="tap px-10 py-3 rounded-2xl text-xl font-black bg-brand text-on-brand shadow">ホームへ</button>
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
            <div className={`mt-6 rounded-3xl border-2 p-5 space-y-3 ${ok ? 'border-emerald-400 bg-emerald-50' : 'border-amber-300 bg-amber-50'}`}>
              <div className="font-black text-xl text-content">{ok ? 'できた問題' : 'ふりかえる問題'}</div>
              {!ok && <p className="font-bold text-content">ただしい こたえ：<span className="font-black text-lg"><RichText text={answerText(q.item.answer)} /></span></p>}
              {wrongDiag && <p className="font-bold text-content bg-surface rounded-2xl p-3 border border-line"><RichText text={wrongDiag.hint} /></p>}
              <p className="font-bold text-content leading-relaxed"><RichText text={q.item.explain} /></p>
            </div>
          </div>
          <div className="fixed bottom-0 inset-x-0 bg-surface/95 border-t border-line p-3 z-30">
            <div className="max-w-6xl mx-auto flex justify-between">
              <button disabled={detail === 0} onClick={() => setDetail(detail - 1)} className="tap px-6 py-2 rounded-2xl border-2 border-line font-black inline-flex items-center gap-1 disabled:opacity-40"><ChevronLeft /> まえ</button>
              <button onClick={() => setPhase('result')} className="tap px-6 py-2 rounded-2xl border-2 border-line font-black">一覧へ</button>
              <button disabled={detail === qs.length - 1} onClick={() => setDetail(detail + 1)} className="tap px-6 py-2 rounded-2xl border-2 border-line font-black inline-flex items-center gap-1 disabled:opacity-40">つぎ <ChevronRight /></button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  // ---------------- テスト中 ----------------
  const q = qs[cur]!;
  const lastQ = cur === qs.length - 1;
  const setResp = (r: Resp) => setResps((a) => a.map((x, i) => (i === cur ? r : x)));
  const setReason = (k: number) => setReasons((a) => a.map((x, i) => (i === cur ? k : x)));
  return (
    <AppShell title={`${blockLabel(q.block)}  ${cur + 1} / ${qs.length}`} subtitle="こたえが 正しいかは あとで わかるよ" onBack={leave}>
      <div className="h-full flex flex-col">
        <div className="shrink-0 bg-surface border-b border-line px-4 py-2 flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[260px]">{chips(setCur)}</div>
          <div className="flex items-center gap-2">
            {!hideClock && <span className={`inline-flex items-center gap-1 font-black text-xl tabular-nums ${left < 60 ? 'text-rose-600' : 'text-content'}`}><Clock size={20} /> {fmt(Math.max(0, left))}</span>}
            <button onClick={() => setHideClock(!hideClock)} className="tap px-3 rounded-xl border-2 border-line font-black text-muted inline-flex items-center gap-1" aria-pressed={hideClock}>
              {hideClock ? <><Clock size={18} /> 時計を 見る</> : <><EyeOff size={18} /> かくす</>}
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto w-full p-4 md:p-6 pb-28 md:pb-28">
            <QuestionBody key={cur} item={q.item} resp={resps[cur]!} setResp={setResp} reasonResp={reasons[cur]!} setReason={setReason} stage="answer" locked={false} accent={q.block} showReason={hasAnswer(q.item.answer, resps[cur]!)} />
          </div>
        </div>
        <div className="shrink-0 bg-surface border-t border-line p-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 flex-wrap">
            <button onClick={() => setFlags((a) => a.map((x, i) => (i === cur ? !x : x)))} aria-pressed={flags[cur]}
              className={`tap px-5 rounded-2xl border-2 font-black inline-flex items-center gap-2 ${flags[cur] ? 'border-rose-400 bg-rose-50 text-rose-700' : 'border-line text-content'}`}>
              <Flag size={18} className={flags[cur] ? 'fill-rose-500' : ''} /> 旗を 立てる
            </button>
            <div className="flex items-center gap-2">
              <button disabled={cur === 0} onClick={() => setCur(cur - 1)} className="tap px-5 rounded-2xl border-2 border-line font-black inline-flex items-center gap-1 disabled:opacity-40"><ChevronLeft /> まえ</button>
              <button onClick={() => setPhase('review')} className="tap px-5 rounded-2xl border-2 border-line font-black inline-flex items-center gap-1"><ListChecks size={18} /> みなおし</button>
              {lastQ
                ? <button onClick={() => setPhase('review')} className="tap px-8 py-2 rounded-2xl bg-brand text-on-brand font-black text-lg shadow">みなおしへ</button>
                : <button onClick={() => setCur(cur + 1)} className="tap px-8 py-2 rounded-2xl bg-brand text-on-brand font-black text-lg shadow inline-flex items-center gap-1">つぎ <ChevronRight /></button>}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
