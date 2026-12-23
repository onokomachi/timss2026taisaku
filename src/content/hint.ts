/**
 * 図のヒント（算数の練習で 子どもが 自分で ひらく。見て 正解したら △）。設計は docs/HINT-DESIGN.md。
 * types.ts は 直さない約束なので、Item に help を ここで 足す。
 */
import type { Answer, Figure, Item } from './types';

export interface Help {
  /** 考え方の 入口を 1〜2文。答え・さいごの計算の結果は 書かない */
  text: string;
  /** 考えやすくする 図。答えに なる 所は「？」で 出す */
  figure?: Figure;
}
declare module './types' {
  interface Item { help?: Help }
}

const nums = (t: string): string[] => (t.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?(?:\/\d+)?/g) ?? []);

/** 図に 字として 出るもの（数の params は 形を 決めるだけなので 見ない。字は 文字列で わたす） */
function figTexts(f: Figure | undefined): string {
  if (!f) return '';
  switch (f.type) {
    case 'table': return [...f.head, ...f.rows.flat().map(String)].join(' ');
    case 'svg': return Object.values(f.params ?? {}).filter((v) => typeof v === 'string').join(' ');
    case 'emoji': return f.items.map((i) => i.label ?? '').join(' ');
    default: return `${f.title ?? ''} ${f.labels.join(' ')} ${f.values.join(' ')}`;
  }
}
const answerOf = (a: Answer): string[] => (a.kind === 'number' ? [String(a.correct)] : a.kind === 'choice' ? [a.choices[a.correct]!] : a.kind === 'ruler' ? [String(a.lengthMm)] : []);

/** ヒントに 答えが そのまま 出ていないか（問題文に もともと ある数は よい） */
export function helpLeaks(item: Item): boolean {
  if (!item.help) return false;
  const t = `${item.help.text} ${figTexts(item.help.figure)}`;
  const inStem = nums(item.stem), inHelp = nums(t);
  return answerOf(item.answer).some((ans) => {
    const n = nums(ans);
    if (n.length === 1) return inHelp.includes(n[0]!) && !inStem.includes(n[0]!);
    return n.length === 0 && ans.length >= 2 && t.includes(ans) && !item.stem.includes(ans);
  });
}
