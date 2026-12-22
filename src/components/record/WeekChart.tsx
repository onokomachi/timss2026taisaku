/** 週ごとの 力：6週の 折れ線。目もりは 0〜10 に 固定。5問より 少ない週は 印を 出さず、線は となりあう週だけ むすぶ */
import React from 'react';
import { outOf10, weeks } from '../../lib/insight';
import type { Subject } from '../../content/world';
import type { Answer1 } from '../../store/answerStore';

const W = 300, H = 180, L = 30, R = 20, T = 22, B = 28;
const x = (i: number) => L + 8 + (i * (W - L - R - 8)) / 5;
const y = (v: number) => T + ((10 - v) * (H - T - B)) / 10;

export const WeekChart: React.FC<{ answers: readonly Answer1[]; subject: Subject; title: string }> = ({ answers, subject, title }) => {
  const sci = subject === 'sci';
  const list = weeks(answers).map((w, i) => ({ v: outOf10(w.stat), day: i === 5 ? '今週' : `${w.start.getMonth() + 1}/${w.start.getDate()}` }));
  const shown = list.filter((p) => p.v !== null);
  const label = `${title}の 週ごとの 力。10問中 何問 できたか。`
    + (shown.length ? shown.map((p) => `${p.day === '今週' ? '今週' : `${p.day}の 週`}は ${p.v}問`).join('、') : 'まだ 印が ないよ') + '。';
  return (
    <figure className="nm-inset p-3 space-y-1">
      <figcaption className={`text-base font-black ${sci ? 'text-sci' : 'text-math'}`}>{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full max-w-[460px] mx-auto" role="img" aria-label={label}>
        {[0, 5, 10].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - 6} y1={y(v)} y2={y(v)} stroke="#b7c3da" strokeWidth="1" />
            <text x={L - 7} y={y(v) + 4} textAnchor="end" fontSize="12" className="fill-muted font-bold">{v}</text>
          </g>
        ))}
        {list.map((p, i) => <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="12" className="fill-muted font-bold">{p.day}</text>)}
        {list.map((p, i) => {
          const q = list[i + 1];
          return p.v !== null && q && q.v !== null
            ? <line key={i} x1={x(i)} y1={y(p.v)} x2={x(i + 1)} y2={y(q.v)} strokeWidth="2.5" strokeLinecap="round" className={sci ? 'stroke-sci' : 'stroke-brand'} />
            : null;
        })}
        {list.map((p, i) => p.v !== null && (
          <g key={i}>
            <circle cx={x(i)} cy={y(p.v)} r="5.5" strokeWidth="2" stroke="#fff" className={sci ? 'fill-sci' : 'fill-brand'} />
            <text x={x(i)} y={y(p.v) - 10} textAnchor="middle" fontSize="13" className="fill-content font-black">{p.v}</text>
          </g>
        ))}
      </svg>
      {!shown.length && <p className="text-xs font-bold text-muted text-center">1週間に 5問 とくと 印が 出るよ</p>}
    </figure>
  );
};
