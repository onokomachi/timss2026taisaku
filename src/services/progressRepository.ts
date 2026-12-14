/**
 * 進捗データの保存先。正本は localStorage。学級ポータル(Supabase)へは、端末に書いたあとで非同期に送るだけ
 * （learning-app-kit/sync）。ネットが切れても学習は続き、環境変数が無ければ端末の中だけで動く。
 * VITE_SUPABASE_* は publishable key（公開前提）。secret key / service_role key は絶対に置かない。
 */
import type { StateStorage } from 'zustand/middleware';
import { createSyncedStorage } from 'learning-app-kit/sync';
import { PORTAL } from '../lib/portal';

/** カタログ(learning-app-kit/catalog)の app_id と一致させること。 */
export const APP_ID = 'timss4';

const storage = createSyncedStorage({ appId: APP_ID, supabaseUrl: PORTAL.supabaseUrl, supabaseKey: PORTAL.supabaseKey });

export function getProgressStorage(): StateStorage {
  return storage;
}
