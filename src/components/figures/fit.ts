/**
 * せまい 画面（スマホ 390px）で 図の 字が 12px を 下回らないための 道具。
 * viewBox を そのまま ちぢめると 字も ちぢむので、入れ物が NARROW より せまい ときは
 * viewBox の はばを 入れ物の はばに 合わせて かきなおす。広い 画面（iPad）の 見た目は かえない。
 */
import { useLayoutEffect, useRef, useState } from 'react';

const NARROW = 480;

/** 入れ物（w-full の div に ref を つける）の はば。full＝広い ときの viewBox の はば */
export function useFigWidth(full: number): { ref: React.RefObject<HTMLDivElement | null>; box: number; narrow: boolean; W: number } {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setBox(el.clientWidth);
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const narrow = box > 0 && box < NARROW;
  return { ref, box, narrow, W: narrow ? Math.max(280, box) : full };
}

/** 字の 中心を、はみ出さない 所へ よせる */
export const keepIn = (x: number, lines: string[], fs: number, W: number) => { const h = Math.max(...lines.map((l) => textPx(l, fs))) / 2 + 1; return Math.min(W - h, Math.max(h, x)); };

export const textPx = (t: string, fs: number) => [...t].reduce((a, c) => a + (c.charCodeAt(0) < 128 ? fs * 0.62 : fs), 0);

/**
 * 横の じくの 名前の 置き方。1つ分の はば（slot）に 入らないときは
 * 1つおきに 下げる → それでも 入らないときは 折り返す。名前は 1つも 消さない。
 */
export function axisLabels(labels: string[], slot: number, fs: number): { items: { dy: number; lines: string[] }[]; extra: number; fs: number } {
  const lh = fs + 4;
  const widest = Math.max(0, ...labels.map((l) => textPx(l, fs)));
  if (widest <= slot - 2) return { items: labels.map((l) => ({ dy: 0, lines: [l] })), extra: 0, fs };
  if (widest <= slot * 2 - 3) return { items: labels.map((l, i) => ({ dy: i % 2 ? lh : 0, lines: [l] })), extra: lh, fs };
  // 折り返す ときは 字を 12px まで 小さくして、ことばが 細かく 切れないように する。数字の まとまりは 切らない
  const small = Math.min(fs, 12), sh = small + 4;
  if (Math.max(0, ...labels.map((l) => textPx(l, small))) <= slot * 2) return { items: labels.map((l, i) => ({ dy: i % 2 ? sh : 0, lines: [l] })), extra: sh, fs: small };
  const items = labels.map((l) => {
    const lines: string[] = [''];
    for (const c of l.match(/\d+|./g) ?? []) {
      const cur = lines[lines.length - 1]!;
      if (!cur || textPx(cur + c, small) <= slot - 1) { lines[lines.length - 1] = cur + c; continue; }
      // 小さい かなや「ー」は 行の はじめに しない（前の 字も いっしょに 次の 行へ）
      if ('っッゃゅょャュョぁぃぅぇぉァィゥェォー'.includes(c) && cur.length > 1) { lines[lines.length - 1] = cur.slice(0, -1); lines.push(cur.slice(-1) + c); } else lines.push(c);
    }
    return { dy: 0, lines };
  });
  return { items, extra: (Math.max(...items.map((x) => x.lines.length)) - 1) * sh, fs: small };
}
