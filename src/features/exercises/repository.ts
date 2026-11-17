import { asc, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { exercises, type Exercise } from '@/db/schema';
import { compareGerman } from '@/lib/format';

import { MUSCLE_GROUPS, type MuscleGroup } from './muscleGroups';
import { clampRestSec, normalizeExerciseName, validateExercise, type ExerciseInput } from './validation';

export type SaveResult = { ok: true; id: number } | { ok: false; error: string };

/** Alle Übungen, live aktualisiert. Archivierte nur auf Wunsch. */
export function useExercises(includeArchived: boolean): Exercise[] {
  const query = includeArchived
    ? db.select().from(exercises).orderBy(asc(exercises.name))
    : db.select().from(exercises).where(isNull(exercises.archivedAt)).orderBy(asc(exercises.name));
  const { data } = useLiveQuery(query, [includeArchived]);
  return data ?? [];
}

export function useExercise(id: number | null): Exercise | undefined {
  const { data } = useLiveQuery(db.select().from(exercises).where(eq(exercises.id, id ?? -1)), [id]);
  return data?.[0];
}

/** Gruppiert nach Muskelgruppe in fester Reihenfolge, innerhalb alphabetisch (deutsch). */
export function groupByMuscle(list: readonly Exercise[]): { group: MuscleGroup; items: Exercise[] }[] {
  return MUSCLE_GROUPS.map((group) => ({
    group,
    items: list.filter((e) => e.muscleGroup === group).sort((a, b) => compareGerman(a.name, b.name)),
  })).filter((section) => section.items.length > 0);
}

function allExercises() {
  return db
    .select({ id: exercises.id, name: exercises.name, archivedAt: exercises.archivedAt })
    .from(exercises)
    .all();
}

export function createExercise(input: ExerciseInput): SaveResult {
  const error = validateExercise(input, allExercises());
  if (error) return { ok: false, error };
  const [row] = db
    .insert(exercises)
    .values({
      name: normalizeExerciseName(input.name),
      muscleGroup: input.muscleGroup as MuscleGroup,
      defaultRestSec: clampRestSec(input.defaultRestSec),
      isCustom: true,
      createdAt: Date.now(),
    })
    .returning({ id: exercises.id })
    .all();
  return { ok: true, id: row.id };
}

export function updateExercise(id: number, input: ExerciseInput): SaveResult {
  const error = validateExercise(input, allExercises(), id);
  if (error) return { ok: false, error };
  db.update(exercises)
    .set({
      name: normalizeExerciseName(input.name),
      muscleGroup: input.muscleGroup as MuscleGroup,
      defaultRestSec: clampRestSec(input.defaultRestSec),
    })
    .where(eq(exercises.id, id))
    .run();
  return { ok: true, id };
}

/**
 * Archivieren statt löschen: Vergangene Trainings verweisen weiter auf die Übung,
 * sie verschwindet nur aus der Auswahl.
 */
export function setExerciseArchived(id: number, archived: boolean): void {
  db.update(exercises)
    .set({ archivedAt: archived ? Date.now() : null })
    .where(eq(exercises.id, id))
    .run();
}
