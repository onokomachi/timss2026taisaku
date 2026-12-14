/** 名乗った子の情報（学級ポータル）。名乗っていない・体験中は null */
import { useSyncExternalStore } from 'react';
import { getStudent, subscribeStudent, type StudentIdentity } from 'learning-app-kit/sync';

let cached: StudentIdentity | null = getStudent();
const listeners = new Set<() => void>();
subscribeStudent((s) => { cached = s; listeners.forEach((l) => l()); });

export function useStudent(): StudentIdentity | null {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => cached,
    () => null,
  );
}
