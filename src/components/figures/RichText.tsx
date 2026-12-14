/** 文字の中の「3/4」を 分子・分母を 縦にならべた 分数にして 出す。改行は <br/> */
import React from 'react';

const FRAC = /(\d+)\/(\d+)/g;

export const RichText: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const lines = text.split('\n');
  return (
    <span className={className}>
      {lines.map((line, li) => {
        const parts: React.ReactNode[] = [];
        let last = 0;
        let m: RegExpExecArray | null;
        FRAC.lastIndex = 0;
        while ((m = FRAC.exec(line))) {
          if (m.index > last) parts.push(line.slice(last, m.index));
          parts.push(<span key={`${li}-${m.index}`} className="frac" aria-label={`${m[2]}ぶんの${m[1]}`}><span>{m[1]}</span><span>{m[2]}</span></span>);
          last = m.index + m[0].length;
        }
        if (last < line.length) parts.push(line.slice(last));
        return <React.Fragment key={li}>{li > 0 && <br />}{parts}</React.Fragment>;
      })}
    </span>
  );
};
