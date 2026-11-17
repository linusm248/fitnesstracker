import { addDatabaseChangeListener } from 'expo-sqlite';
import { useEffect, useState } from 'react';

export type TableName =
  | 'exercises'
  | 'templates'
  | 'template_exercises'
  | 'workouts'
  | 'workout_exercises'
  | 'sets'
  | 'app_state';

/**
 * Liest Daten synchron aus der Datenbank und liest neu, sobald sich eine der
 * genannten Tabellen ändert. Anders als `useLiveQuery` von Drizzle reagiert
 * das auch auf Änderungen in verknüpften Tabellen (z. B. Sätze eines Trainings).
 */
export function useLiveData<T>(read: () => T, tables: readonly TableName[], key: string | number | null = null): T {
  const [revision, setRevision] = useState(0);
  const tableKey = tables.join(',');

  useEffect(() => {
    const watched = new Set(tableKey.split(','));
    const subscription = addDatabaseChangeListener(({ tableName }) => {
      if (watched.has(tableName)) setRevision((r) => r + 1);
    });
    return () => subscription.remove();
  }, [tableKey]);

  const [state, setState] = useState(() => ({ value: read(), revision, key }));
  if (state.revision !== revision || state.key !== key) {
    // Während des Renderns neu lesen statt in einem Effekt: kein Flackern mit alten Daten.
    const next = { value: read(), revision, key };
    setState(next);
    return next.value;
  }
  return state.value;
}
