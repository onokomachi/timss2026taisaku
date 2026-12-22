/** 作品の絵（かざり）。public/art の webp。読めないときは絵だけ消して、場所は そのまま（こわれた絵の印を出さない） */
import React, { useState } from 'react';

interface Props {
  /** 分野の記号（wn・eq…）か 'hero' */
  name: string;
  className?: string;
  /** はじめの画面に出る絵は eager */
  eager?: boolean;
}

export const Art: React.FC<Props> = ({ name, className = '', eager }) => {
  const [failed, setFailed] = useState<string | null>(null);
  const hero = name === 'hero';
  return (
    <span className={`art ${failed === name ? 'art-empty' : ''} ${className}`} aria-hidden>
      {failed !== name && (
        <img key={name} src={`/art/${name}.webp`} alt="" width={hero ? 1400 : 640} height={hero ? 900 : 480}
          loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} onError={() => setFailed(name)} />
      )}
    </span>
  );
};
