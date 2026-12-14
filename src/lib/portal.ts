/**
 * 学級ポータルへの接続先（環境変数）。設定していないアプリでは名乗りの画面そのものが出ず、
 * 記録は端末の localStorage だけに残る（今までと完全に同じ挙動）。
 *
 * import.meta.env をそのまま読まない：Vite の外（`npm run verify` を tsx で走らせるとき）では
 * import.meta.env が undefined で、読んだ瞬間に落ちる。
 */
const env = (import.meta as { env?: Record<string, string | undefined> }).env;

export const PORTAL = {
  supabaseUrl: env?.VITE_SUPABASE_URL,
  supabaseKey: env?.VITE_SUPABASE_PUBLISHABLE_KEY,
};
