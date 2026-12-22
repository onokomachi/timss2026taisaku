/** 画面を よみこんでいる あいだの 表示（子ども向け）。0.3秒より早く読めたときは 出さない（ちらつき防止）。 */
import React, { useEffect, useState } from 'react';

export const Loading: React.FC<{ message?: string }> = ({ message = 'よみこみちゅう…' }) => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setShow(true), 300);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="w-full h-full grid place-items-center bg-bg" role="status" aria-live="polite">
      {show && (
        <div className="nm-panel flex flex-col items-center gap-3 px-10 py-7">
          <div className="w-8 h-8 rounded-full border-4 border-line border-t-brand animate-spin motion-reduce:[animation-duration:2.4s]" aria-hidden />
          <div className="text-lg font-black text-content">TIMSS ワールドチャレンジ</div>
          <div className="text-sm font-bold text-muted">{message}</div>
        </div>
      )}
    </div>
  );
};

/** 画面の 読みこみに しっぱいしたとき（ネットが とぎれた など）。もういちど ためせる。 */
export class LoadErrorBoundary extends React.Component<{ onBack: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="w-full h-full grid place-items-center bg-bg p-6" role="alert">
        <div className="nm-panel flex flex-col items-center gap-4 px-8 py-7 text-center max-w-sm">
          <div className="text-lg font-black text-content">よみこめなかったよ</div>
          <p className="text-sm font-bold text-muted">インターネットが つながっているか たしかめて、もういちど ためしてね。</p>
          <div className="flex gap-4">
            <button className="nm-primary min-h-[52px] min-w-[44px] px-6 font-black whitespace-nowrap" onClick={() => window.location.reload()}>もういちど</button>
            <button className="nm-raised nm-sm !rounded-full min-h-[52px] min-w-[44px] px-6 font-black text-content whitespace-nowrap" onClick={() => { this.setState({ failed: false }); this.props.onBack(); }}>ホームへ</button>
          </div>
        </div>
      </div>
    );
  }
}
