import { and, asc, desc, eq, gt, inArray, isNotNull, isNull, lt, max, ne, sql } from 'drizzle-orm';

import { db } from '@/db/client';
import { exercises, sets, templateExercises, templates, workoutExercises, workouts, type Workout, type WorkoutSet } from '@/db/schema';
import { useLiveData } from '@/db/useLiveData';
import type { MuscleGroup } from '@/features/exercises/muscleGroups';
import { DEFAULT_TARGET_SETS, getTemplate, replaceTemplateItems } from '@/features/templates/repository';

import {
  buildPrefill,
  clampReps,
  clampWeight,
  detectRecords,
  differsFromTemplate,
  totalVolume,
  type LoggedSet,
  type PersonalRecord,
} from './calc';

const WORKOUT_TABLES = ['workouts', 'workout_exercises', 'sets', 'exercises'] as const;

// ---------------------------------------------------------------------------
// Lesen
// ---------------------------------------------------------------------------

export function getActiveWorkout(): Workout | null {
  return db.select().from(workouts).where(isNull(workouts.endedAt)).orderBy(desc(workouts.startedAt)).get() ?? null;
}

export function useActiveWorkout(): Workout | null {
  return useLiveData(getActiveWorkout, ['workouts']);
}

/**
 * Sätze des letzten abgeschlossenen Trainings mit dieser Übung (nur abgehakte),
 * in ihrer Reihenfolge. Grundlage für „Vorher" und die Vorbelegung.
 */
export function getLastSessionSets(exerciseId: number, excludeWorkoutId?: number): LoggedSet[] {
  const last = db
    .select({ workoutExerciseId: workoutExercises.id })
    .from(workoutExercises)
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .innerJoin(sets, and(eq(sets.workoutExerciseId, workoutExercises.id), isNotNull(sets.completedAt)))
    .where(
      and(
        eq(workoutExercises.exerciseId, exerciseId),
        isNotNull(workouts.endedAt),
        excludeWorkoutId != null ? ne(workouts.id, excludeWorkoutId) : undefined,
      ),
    )
    .orderBy(desc(workouts.startedAt), desc(workoutExercises.position))
    .get();
  if (!last) return [];
  return db
    .select({ weightKg: sets.weightKg, reps: sets.reps, isWarmup: sets.isWarmup })
    .from(sets)
    .where(and(eq(sets.workoutExerciseId, last.workoutExerciseId), isNotNull(sets.completedAt)))
    .orderBy(asc(sets.position))
    .all();
}

export type WorkoutExerciseDetail = {
  id: number;
  exerciseId: number;
  name: string;
  muscleGroup: MuscleGroup;
  position: number;
  restSec: number;
  sets: WorkoutSet[];
  /** Sätze vom letzten Mal, nach Position – für die Spalte „Vorher". */
  previous: LoggedSet[];
};

export type WorkoutDetail = { workout: Workout; exercises: WorkoutExerciseDetail[] };

export function getWorkoutDetail(workoutId: number): WorkoutDetail | null {
  const workout = db.select().from(workouts).where(eq(workouts.id, workoutId)).get();
  if (!workout) return null;
  const rows = db
    .select({
      id: workoutExercises.id,
      exerciseId: workoutExercises.exerciseId,
      name: exercises.name,
      muscleGroup: exercises.muscleGroup,
      position: workoutExercises.position,
      restSec: sql<number>`coalesce(${workoutExercises.restSec}, ${exercises.defaultRestSec})`,
    })
    .from(workoutExercises)
    .innerJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .where(eq(workoutExercises.workoutId, workoutId))
    .orderBy(asc(workoutExercises.position))
    .all();
  const allSets = rows.length
    ? db
        .select()
        .from(sets)
        .where(inArray(sets.workoutExerciseId, rows.map((r) => r.id)))
        .orderBy(asc(sets.position))
        .all()
    : [];
  return {
    workout,
    exercises: rows.map((row) => ({
      ...row,
      sets: allSets.filter((s) => s.workoutExerciseId === row.id),
      previous: getLastSessionSets(row.exerciseId, workoutId),
    })),
  };
}

export function useWorkoutDetail(workoutId: number | null): WorkoutDetail | null {
  return useLiveData(() => (workoutId == null ? null : getWorkoutDetail(workoutId)), WORKOUT_TABLES, workoutId);
}

// ---------------------------------------------------------------------------
// Training starten
// ---------------------------------------------------------------------------

function nextPosition(workoutId: number): number {
  const last = db
    .select({ value: max(workoutExercises.position) })
    .from(workoutExercises)
    .where(eq(workoutExercises.workoutId, workoutId))
    .get()?.value;
  return (last ?? -1) + 1;
}

function insertExerciseWithSets(workoutId: number, exerciseId: number, position: number, workingSets: number) {
  const prefill = buildPrefill(getLastSessionSets(exerciseId), workingSets);
  const row = db
    .insert(workoutExercises)
    .values({ workoutId, exerciseId, position })
    .returning({ id: workoutExercises.id })
    .get();
  prefill.forEach((set, index) => {
    db.insert(sets)
      .values({ workoutExerciseId: row.id, position: index, weightKg: set.weightKg, reps: set.reps, isWarmup: set.isWarmup })
      .run();
  });
}

/** Startet ein Training, leer oder aus einer Vorlage. Läuft schon eines, wird dessen ID zurückgegeben. */
export function startWorkout(templateId: number | null): number {
  const active = getActiveWorkout();
  if (active) return active.id;
  const source = templateId != null ? getTemplate(templateId) : null;
  let workoutId = -1;
  db.transaction(() => {
    workoutId = db
      .insert(workouts)
      .values({ templateId: source?.template.id ?? null, name: source?.template.name ?? 'Training', startedAt: Date.now() })
      .returning({ id: workouts.id })
      .get().id;
    source?.items.forEach((item, position) => insertExerciseWithSets(workoutId, item.exerciseId, position, item.targetSets));
  });
  return workoutId;
}

export function addExerciseToWorkout(workoutId: number, exerciseId: number): void {
  const previousWorking = getLastSessionSets(exerciseId).filter((s) => !s.isWarmup).length;
  db.transaction(() => {
    insertExerciseWithSets(workoutId, exerciseId, nextPosition(workoutId), previousWorking || DEFAULT_TARGET_SETS);
  });
}

export function renameWorkout(workoutId: number, name: string): void {
  const trimmed = name.trim();
  if (trimmed) db.update(workouts).set({ name: trimmed }).where(eq(workouts.id, workoutId)).run();
}

// ---------------------------------------------------------------------------
// Übungen und Sätze im laufenden Training
// ---------------------------------------------------------------------------

export function removeWorkoutExercise(workoutExerciseId: number): void {
  const item = db.select().from(workoutExercises).where(eq(workoutExercises.id, workoutExerciseId)).get();
  if (!item) return;
  db.transaction((tx) => {
    tx.delete(workoutExercises).where(eq(workoutExercises.id, workoutExerciseId)).run();
    tx.update(workoutExercises)
      .set({ position: sql`${workoutExercises.position} - 1` })
      .where(and(eq(workoutExercises.workoutId, item.workoutId), gt(workoutExercises.position, item.position)))
      .run();
  });
}

export function moveWorkoutExercise(workoutExerciseId: number, direction: -1 | 1): void {
  const item = db.select().from(workoutExercises).where(eq(workoutExercises.id, workoutExerciseId)).get();
  if (!item) return;
  const neighbour = db
    .select()
    .from(workoutExercises)
    .where(
      and(
        eq(workoutExercises.workoutId, item.workoutId),
        direction < 0 ? lt(workoutExercises.position, item.position) : gt(workoutExercises.position, item.position),
      ),
    )
    .orderBy(direction < 0 ? desc(workoutExercises.position) : asc(workoutExercises.position))
    .get();
  if (!neighbour) return;
  db.transaction((tx) => {
    tx.update(workoutExercises).set({ position: neighbour.position }).where(eq(workoutExercises.id, item.id)).run();
    tx.update(workoutExercises).set({ position: item.position }).where(eq(workoutExercises.id, neighbour.id)).run();
  });
}

/** Neuer Satz am Ende, mit den Werten des bisher letzten Satzes. */
export function addSet(workoutExerciseId: number): void {
  const last = db
    .select()
    .from(sets)
    .where(eq(sets.workoutExerciseId, workoutExerciseId))
    .orderBy(desc(sets.position))
    .get();
  db.insert(sets)
    .values({
      workoutExerciseId,
      position: (last?.position ?? -1) + 1,
      weightKg: last?.weightKg ?? 0,
      reps: last?.reps ?? 0,
      isWarmup: false,
    })
    .run();
}

export function updateSet(setId: number, values: { weightKg?: number; reps?: number; isWarmup?: boolean }): void {
  db.update(sets)
    .set({
      ...(values.weightKg != null ? { weightKg: clampWeight(values.weightKg) } : {}),
      ...(values.reps != null ? { reps: clampReps(values.reps) } : {}),
      ...(values.isWarmup != null ? { isWarmup: values.isWarmup } : {}),
    })
    .where(eq(sets.id, setId))
    .run();
}

export function setCompleted(setId: number, completed: boolean): void {
  db.update(sets).set({ completedAt: completed ? Date.now() : null }).where(eq(sets.id, setId)).run();
}

export function deleteSet(setId: number): void {
  const item = db.select().from(sets).where(eq(sets.id, setId)).get();
  if (!item) return;
  db.transaction((tx) => {
    tx.delete(sets).where(eq(sets.id, setId)).run();
    tx.update(sets)
      .set({ position: sql`${sets.position} - 1` })
      .where(and(eq(sets.workoutExerciseId, item.workoutExerciseId), gt(sets.position, item.position)))
      .run();
  });
}

// ---------------------------------------------------------------------------
// Beenden
// ---------------------------------------------------------------------------

/** Alle früheren abgehakten Arbeitssätze je Übung, ohne das angegebene Training. */
function getHistory(exerciseIds: readonly number[], excludeWorkoutId: number) {
  if (exerciseIds.length === 0) return new Map<number, { weightKg: number; reps: number }[]>();
  const rows = db
    .select({ exerciseId: workoutExercises.exerciseId, weightKg: sets.weightKg, reps: sets.reps })
    .from(sets)
    .innerJoin(workoutExercises, eq(workoutExercises.id, sets.workoutExerciseId))
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .where(
      and(
        inArray(workoutExercises.exerciseId, [...exerciseIds]),
        ne(workouts.id, excludeWorkoutId),
        isNotNull(workouts.endedAt),
        isNotNull(sets.completedAt),
        eq(sets.isWarmup, false),
      ),
    )
    .all();
  const byExercise = new Map<number, { weightKg: number; reps: number }[]>();
  for (const row of rows) {
    const list = byExercise.get(row.exerciseId) ?? [];
    list.push({ weightKg: row.weightKg, reps: row.reps });
    byExercise.set(row.exerciseId, list);
  }
  return byExercise;
}

export type WorkoutSummary = {
  workoutId: number;
  name: string;
  startedAt: number;
  endedAt: number;
  exerciseCount: number;
  workingSets: number;
  warmupSets: number;
  volumeKg: number;
  records: (PersonalRecord & { exerciseName: string })[];
  /** Gesetzt, wenn das Training aus einer Vorlage kam und davon abweicht. */
  templateUpdate: { templateId: number; templateName: string } | null;
};

/** Auswertung eines beendeten Trainings; nur abgehakte Sätze zählen. */
export function getWorkoutSummary(workoutId: number): WorkoutSummary | null {
  const detail = getWorkoutDetail(workoutId);
  if (!detail || detail.workout.endedAt == null) return null;
  const done = detail.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.completedAt != null) }));
  const history = getHistory(done.map((e) => e.exerciseId), workoutId);

  const records = done.flatMap((e) =>
    detectRecords(
      e.exerciseId,
      history.get(e.exerciseId) ?? [],
      e.sets.filter((s) => !s.isWarmup),
    ).map((r) => ({ ...r, exerciseName: e.name })),
  );

  let templateUpdate: WorkoutSummary['templateUpdate'] = null;
  if (detail.workout.templateId != null) {
    const template = getTemplate(detail.workout.templateId);
    const structure = done.map((e) => ({ exerciseId: e.exerciseId, workingSets: e.sets.filter((s) => !s.isWarmup).length }));
    if (template && differsFromTemplate(template.items, structure)) {
      templateUpdate = { templateId: template.template.id, templateName: template.template.name };
    }
  }

  const allSets = done.flatMap((e) => e.sets);
  return {
    workoutId,
    name: detail.workout.name,
    startedAt: detail.workout.startedAt,
    endedAt: detail.workout.endedAt,
    exerciseCount: done.filter((e) => e.sets.length > 0).length,
    workingSets: allSets.filter((s) => !s.isWarmup).length,
    warmupSets: allSets.filter((s) => s.isWarmup).length,
    volumeKg: totalVolume(allSets),
    records,
    templateUpdate,
  };
}

/** Zählt Sätze, die beim Beenden verworfen würden. */
export function countOpenSets(workoutId: number): number {
  const row = db
    .select({ count: sql<number>`count(*)` })
    .from(sets)
    .innerJoin(workoutExercises, eq(workoutExercises.id, sets.workoutExerciseId))
    .where(and(eq(workoutExercises.workoutId, workoutId), isNull(sets.completedAt)))
    .get();
  return Number(row?.count ?? 0);
}

/**
 * Beendet das Training: nicht abgehakte Sätze und Übungen ohne abgehakte Sätze
 * werden entfernt, dann wird die Endzeit gesetzt.
 */
export function finishWorkout(workoutId: number): void {
  db.transaction((tx) => {
    const exerciseIds = tx
      .select({ id: workoutExercises.id })
      .from(workoutExercises)
      .where(eq(workoutExercises.workoutId, workoutId))
      .all()
      .map((r) => r.id);
    if (exerciseIds.length) {
      tx.delete(sets).where(and(inArray(sets.workoutExerciseId, exerciseIds), isNull(sets.completedAt))).run();
      tx.delete(workoutExercises)
        .where(
          and(
            eq(workoutExercises.workoutId, workoutId),
            sql`not exists (select 1 from ${sets} where ${sets.workoutExerciseId} = ${workoutExercises.id})`,
          ),
        )
        .run();
      // Positionen lückenlos neu vergeben.
      tx.select({ id: workoutExercises.id })
        .from(workoutExercises)
        .where(eq(workoutExercises.workoutId, workoutId))
        .orderBy(asc(workoutExercises.position))
        .all()
        .forEach((row, position) => {
          tx.update(workoutExercises).set({ position }).where(eq(workoutExercises.id, row.id)).run();
        });
    }
    tx.update(workouts).set({ endedAt: Date.now() }).where(eq(workouts.id, workoutId)).run();
  });
}

/** Verwirft ein Training komplett (z. B. versehentlich gestartet). */
export function discardWorkout(workoutId: number): void {
  db.delete(workouts).where(eq(workouts.id, workoutId)).run();
}

/** Übernimmt Übungen und Arbeitssatz-Anzahl eines Trainings in seine Vorlage. */
export function updateTemplateFromWorkout(workoutId: number): void {
  const detail = getWorkoutDetail(workoutId);
  if (!detail?.workout.templateId) return;
  replaceTemplateItems(
    detail.workout.templateId,
    detail.exercises.map((e) => ({
      exerciseId: e.exerciseId,
      targetSets: Math.max(1, e.sets.filter((s) => !s.isWarmup).length),
    })),
  );
}

/** Ob die Vorlage zum Training noch existiert (sie könnte gelöscht worden sein). */
export function templateExists(templateId: number): boolean {
  return db.select({ id: templates.id }).from(templates).where(eq(templates.id, templateId)).get() != null;
}

// Wird von der Vorlagen-Seite genutzt, um vor dem Löschen zu warnen.
export function countTemplateItems(templateId: number): number {
  const row = db
    .select({ count: sql<number>`count(*)` })
    .from(templateExercises)
    .where(eq(templateExercises.templateId, templateId))
    .get();
  return Number(row?.count ?? 0);
}
