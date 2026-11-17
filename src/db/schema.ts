import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { MuscleGroup } from '@/features/exercises/muscleGroups';

// Alle Zeitpunkte sind Millisekunden seit 1970 (Date.now()).
// Änderungen hier brauchen immer eine neue Migration in migrations.ts.

export const exercises = sqliteTable('exercises', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  muscleGroup: text('muscle_group').$type<MuscleGroup>().notNull(),
  defaultRestSec: integer('default_rest_sec').notNull(),
  isCustom: integer('is_custom', { mode: 'boolean' }).notNull(),
  archivedAt: integer('archived_at'),
  createdAt: integer('created_at').notNull(),
});

export const templates = sqliteTable('templates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  sortOrder: integer('sort_order').notNull(),
  createdAt: integer('created_at').notNull(),
});

export const templateExercises = sqliteTable('template_exercises', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  templateId: integer('template_id').notNull(),
  exerciseId: integer('exercise_id').notNull(),
  position: integer('position').notNull(),
  targetSets: integer('target_sets').notNull(),
  /** Abweichende Pause nur in dieser Vorlage; sonst gilt die der Übung. */
  restSec: integer('rest_sec'),
});

export const workouts = sqliteTable('workouts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  templateId: integer('template_id'),
  name: text('name').notNull(),
  startedAt: integer('started_at').notNull(),
  /** `null` = Training läuft noch. */
  endedAt: integer('ended_at'),
});

export const workoutExercises = sqliteTable('workout_exercises', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  workoutId: integer('workout_id').notNull(),
  exerciseId: integer('exercise_id').notNull(),
  position: integer('position').notNull(),
  restSec: integer('rest_sec'),
});

export const sets = sqliteTable('sets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  workoutExerciseId: integer('workout_exercise_id').notNull(),
  position: integer('position').notNull(),
  weightKg: real('weight_kg').notNull(),
  reps: integer('reps').notNull(),
  isWarmup: integer('is_warmup', { mode: 'boolean' }).notNull(),
  /** `null` = Satz noch nicht abgehakt. */
  completedAt: integer('completed_at'),
});

export const appState = sqliteTable('app_state', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export type Exercise = typeof exercises.$inferSelect;
export type Template = typeof templates.$inferSelect;
export type TemplateExercise = typeof templateExercises.$inferSelect;
export type Workout = typeof workouts.$inferSelect;
export type WorkoutExercise = typeof workoutExercises.$inferSelect;
export type WorkoutSet = typeof sets.$inferSelect;
