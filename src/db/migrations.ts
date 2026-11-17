import { SEED_EXERCISES } from '@/features/exercises/seedExercises';

/** Was eine Migration von der Datenbank braucht (Teilmenge von expo-sqlite). */
export type MigrationDb = {
  execSync(source: string): void;
  runSync(source: string, ...params: (string | number | null)[]): unknown;
  getFirstSync<T>(source: string): T | null;
  withTransactionSync(task: () => void): void;
};

type Migration = { version: number; up: (db: MigrationDb) => void };

/**
 * Migrationen werden nur angehängt, nie nachträglich geändert: Auf dem iPhone
 * sind die alten bereits gelaufen. Der Stand steht in `PRAGMA user_version`.
 */
export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    up: (db) => {
      db.execSync(`
        CREATE TABLE exercises (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          muscle_group TEXT NOT NULL,
          default_rest_sec INTEGER NOT NULL,
          is_custom INTEGER NOT NULL DEFAULT 0,
          archived_at INTEGER,
          created_at INTEGER NOT NULL
        );
        CREATE UNIQUE INDEX exercises_name_unique ON exercises (name COLLATE NOCASE);

        CREATE TABLE templates (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          sort_order INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        );

        CREATE TABLE template_exercises (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          template_id INTEGER NOT NULL REFERENCES templates (id) ON DELETE CASCADE,
          exercise_id INTEGER NOT NULL REFERENCES exercises (id),
          position INTEGER NOT NULL,
          target_sets INTEGER NOT NULL,
          rest_sec INTEGER
        );
        CREATE INDEX template_exercises_template ON template_exercises (template_id, position);

        CREATE TABLE workouts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          template_id INTEGER REFERENCES templates (id) ON DELETE SET NULL,
          name TEXT NOT NULL,
          started_at INTEGER NOT NULL,
          ended_at INTEGER
        );
        CREATE INDEX workouts_started_at ON workouts (started_at);

        CREATE TABLE workout_exercises (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          workout_id INTEGER NOT NULL REFERENCES workouts (id) ON DELETE CASCADE,
          exercise_id INTEGER NOT NULL REFERENCES exercises (id),
          position INTEGER NOT NULL,
          rest_sec INTEGER
        );
        CREATE INDEX workout_exercises_workout ON workout_exercises (workout_id, position);
        CREATE INDEX workout_exercises_exercise ON workout_exercises (exercise_id);

        CREATE TABLE sets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          workout_exercise_id INTEGER NOT NULL REFERENCES workout_exercises (id) ON DELETE CASCADE,
          position INTEGER NOT NULL,
          weight_kg REAL NOT NULL,
          reps INTEGER NOT NULL,
          is_warmup INTEGER NOT NULL DEFAULT 0,
          completed_at INTEGER
        );
        CREATE INDEX sets_workout_exercise ON sets (workout_exercise_id, position);

        CREATE TABLE app_state (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `);

      const now = Date.now();
      for (const exercise of SEED_EXERCISES) {
        db.runSync(
          'INSERT INTO exercises (name, muscle_group, default_rest_sec, is_custom, created_at) VALUES (?, ?, ?, 0, ?)',
          exercise.name,
          exercise.muscleGroup,
          exercise.restSec,
          now,
        );
      }
    },
  },
];

/** Bringt die Datenbank auf den neuesten Stand. Jede Migration läuft in einer eigenen Transaktion. */
export function migrate(db: MigrationDb): number {
  db.execSync('PRAGMA foreign_keys = ON;');
  db.execSync('PRAGMA journal_mode = WAL;');
  let version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  for (const migration of MIGRATIONS) {
    if (migration.version <= version) continue;
    db.withTransactionSync(() => {
      migration.up(db);
      db.execSync(`PRAGMA user_version = ${migration.version}`);
    });
    version = migration.version;
  }
  return version;
}
