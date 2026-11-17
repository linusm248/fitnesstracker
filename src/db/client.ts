import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import { migrate } from './migrations';
import * as schema from './schema';

/** Eine einzige Verbindung für die ganze App. Änderungen lösen Live-Abfragen neu aus. */
export const sqlite = openDatabaseSync('fitnesstracker.db', { enableChangeListener: true });

export const db = drizzle(sqlite, { schema });

let migrationResult: { ok: true; version: number } | { ok: false; error: Error } | null = null;

/** Führt die Migrationen genau einmal aus und merkt sich das Ergebnis. */
export function ensureDatabaseReady() {
  if (!migrationResult) {
    try {
      migrationResult = { ok: true, version: migrate(sqlite) };
    } catch (error) {
      migrationResult = { ok: false, error: error instanceof Error ? error : new Error(String(error)) };
    }
  }
  return migrationResult;
}
