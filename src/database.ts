import { useMemo } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { createStore } from './store';

export function useStore() {
  const db = useSQLiteContext();
  return useMemo(() => createStore(db), [db]);
}
