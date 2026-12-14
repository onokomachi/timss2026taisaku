/**
 * 問題データ（算数のジェネレーター・理科の問題・カード・見本）を、あとから読みこむ道具。
 * ホームと「きょうの5問」の画面は すぐ出し、データは そのあいだに 別チャンクで読む（起動を軽くする）。
 * - loadContent()  : 読みこみを はじめる（何回よんでも 1回だけ）。画面を出す前に待つ。
 * - content()      : 読みこみずみの データ。まだなら例外（画面は loadContent を待ってから出す）
 * - useContentReady(): 読みこみが 終わったら true（ホームの表示など、待たなくてよい所で使う）
 */
import { useEffect, useState } from 'react';

type Bundle = typeof import('../content/bundle');

let bundle: Bundle | null = null;
let loading: Promise<Bundle> | null = null;
const subs = new Set<() => void>();

export function loadContent(): Promise<Bundle> {
  loading ??= import('../content/bundle')
    .then((m) => { bundle = m; subs.forEach((f) => f()); return m; })
    .catch((e) => { loading = null; throw e; });
  return loading;
}

export const contentReady = (): boolean => bundle !== null;

export function content(): Bundle {
  if (!bundle) throw new Error('問題データが まだ 読みこまれていません（loadContent を待ってから）');
  return bundle;
}

export function useContentReady(): boolean {
  const [ok, setOk] = useState(bundle !== null);
  useEffect(() => {
    if (bundle) { setOk(true); return; }
    const f = () => setOk(true);
    subs.add(f);
    return () => { subs.delete(f); };
  }, []);
  return ok;
}
