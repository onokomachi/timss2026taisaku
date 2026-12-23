/** 問題1つの 画面（問題文・図・答え方・推論の2段目）。採点はしない（採点は QuestionRound や 本番もぎ） */
import React from 'react';
import type { Item } from '../../content/types';
import type { Resp } from '../../lib/grade';
import { RichText } from '../figures/RichText';
import { FigureView } from '../figures/FigureView';
import { AnswerView } from '../answers/AnswerView';
import { ReasonAns } from '../answers/ReasonAns';

export type Stage = 'answer' | 'reason';

interface Props {
  item: Item;
  resp: Resp;
  setResp: (r: Resp) => void;
  reasonResp: number | null;
  setReason: (i: number) => void;
  stage: Stage;
  /** 「こたえる」のあと：さわれない */
  locked: boolean;
  reveal?: boolean;
  accent?: 'math' | 'sci';
  /** 半分見本：先に 出す ヒント */
  hint?: string;
  /** 問題文の すぐ下に 出す 図のヒント（練習だけ。本番もぎは 出さない） */
  help?: React.ReactNode;
  /** 問題文の上に 出す 小さな 見出し（たんけん課題の 「1/5」 など） */
  kicker?: React.ReactNode;
  /** 本番もぎ：答えを えらんだら 理由も 出しておく（練習は こたえるを おしたあとに 出る） */
  showReason?: boolean;
}

export const QuestionBody: React.FC<Props> = ({ item, resp, setResp, reasonResp, setReason, stage, locked, reveal, accent = 'math', hint, help, kicker, showReason }) => {
  const wide = item.answer.kind === 'ruler' || item.answer.kind === 'graph';
  const ansLocked = locked || stage === 'reason';
  const tone = accent === 'sci' ? 'border-sci/30 bg-sci-soft' : 'border-brand/20 bg-math-soft';
  return (
    <div className={`q-sheet gap-6 ${wide ? 'space-y-5' : 'lg:grid lg:grid-cols-2 lg:items-start space-y-5 lg:space-y-0'}`}>
      <div className="space-y-4">
        {kicker && <div className="text-sm font-black text-muted">{kicker}</div>}
        <div className={`rounded-3xl border-2 p-5 ${tone}`}>
          <p className="text-xl md:text-2xl font-black text-content leading-relaxed"><RichText text={item.stem} /></p>
        </div>
        {hint && <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-base font-bold text-amber-900" role="note">💡 ヒント：<RichText text={hint} /></div>}
        {help}
        {item.figure && (
          <div className="rounded-3xl border border-line bg-surface p-4"><FigureView figure={item.figure} /></div>
        )}
      </div>
      <div className="space-y-6">
        <AnswerView a={item.answer} r={resp} set={setResp} locked={ansLocked} reveal={reveal} />
        {item.reason && (stage === 'reason' || showReason) && (
          <div className="rounded-3xl border-2 border-line bg-surface p-4">
            <ReasonAns step={item.reason} i={reasonResp} onPick={setReason} locked={locked} reveal={reveal} />
          </div>
        )}
      </div>
    </div>
  );
};
