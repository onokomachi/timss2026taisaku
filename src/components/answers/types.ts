import type { Answer } from '../../content/types';
import type { Resp } from '../../lib/grade';

export interface AnsProps<K extends Answer['kind']> {
  a: Extract<Answer, { kind: K }>;
  r: Extract<Resp, { kind: K }>;
  set: (r: Resp) => void;
  /** 「こたえる」を おしたあと（さわれない） */
  locked: boolean;
  /** 正しい 答えを 色で 見せる（ふりかえり） */
  reveal?: boolean;
  /** 理科は 緑、算数は 青 */
  accent?: 'math' | 'sci';
}

export const chipBase = 'tap rounded-2xl border-2 font-black text-xl px-4 py-2 min-h-[48px] inline-flex items-center justify-center gap-1 select-none';
