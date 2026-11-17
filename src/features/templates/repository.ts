import { and, asc, eq, gt, lt, max, sql } from 'drizzle-orm';

import { db } from '@/db/client';
import { exercises, templateExercises, templates, type Template } from '@/db/schema';
import { useLiveData } from '@/db/useLiveData';
import type { MuscleGroup } from '@/features/exercises/muscleGroups';

export const MIN_TARGET_SETS = 1;
export const MAX_TARGET_SETS = 10;
export const DEFAULT_TARGET_SETS = 3;

export type TemplateSummary = Template & { exerciseNames: string[] };

export type TemplateItem = {
  id: number;
  exerciseId: number;
  name: string;
  muscleGroup: MuscleGroup;
  targetSets: number;
  position: number;
};

export function listTemplates(): TemplateSummary[] {
  const rows = db.select().from(templates).orderBy(asc(templates.sortOrder), asc(templates.id)).all();
  const items = db
    .select({ templateId: templateExercises.templateId, name: exercises.name })
    .from(templateExercises)
    .innerJoin(exercises, eq(exercises.id, templateExercises.exerciseId))
    .orderBy(asc(templateExercises.position))
    .all();
  return rows.map((t) => ({
    ...t,
    exerciseNames: items.filter((i) => i.templateId === t.id).map((i) => i.name),
  }));
}

export function useTemplates(): TemplateSummary[] {
  return useLiveData(listTemplates, ['templates', 'template_exercises', 'exercises']);
}

export function getTemplate(id: number): { template: Template; items: TemplateItem[] } | null {
  const template = db.select().from(templates).where(eq(templates.id, id)).get();
  if (!template) return null;
  const items = db
    .select({
      id: templateExercises.id,
      exerciseId: templateExercises.exerciseId,
      name: exercises.name,
      muscleGroup: exercises.muscleGroup,
      targetSets: templateExercises.targetSets,
      position: templateExercises.position,
    })
    .from(templateExercises)
    .innerJoin(exercises, eq(exercises.id, templateExercises.exerciseId))
    .where(eq(templateExercises.templateId, id))
    .orderBy(asc(templateExercises.position))
    .all();
  return { template, items };
}

export function useTemplate(id: number) {
  return useLiveData(() => getTemplate(id), ['templates', 'template_exercises', 'exercises'], id);
}

export function createTemplate(name: string): number {
  const nextOrder = db.select({ value: max(templates.sortOrder) }).from(templates).get()?.value ?? 0;
  const row = db
    .insert(templates)
    .values({ name: name.trim() || 'Neue Vorlage', sortOrder: nextOrder + 1, createdAt: Date.now() })
    .returning({ id: templates.id })
    .get();
  return row.id;
}

export function renameTemplate(id: number, name: string): void {
  const trimmed = name.trim();
  if (!trimmed) return;
  db.update(templates).set({ name: trimmed }).where(eq(templates.id, id)).run();
}

/** Vergangene Trainings behalten ihre Daten; ihr Verweis auf die Vorlage wird geleert. */
export function deleteTemplate(id: number): void {
  db.delete(templates).where(eq(templates.id, id)).run();
}

export function addExerciseToTemplate(templateId: number, exerciseId: number): void {
  const last = db
    .select({ value: max(templateExercises.position) })
    .from(templateExercises)
    .where(eq(templateExercises.templateId, templateId))
    .get()?.value;
  db.insert(templateExercises)
    .values({ templateId, exerciseId, position: (last ?? -1) + 1, targetSets: DEFAULT_TARGET_SETS })
    .run();
}

export function setTargetSets(itemId: number, targetSets: number): void {
  const clamped = Math.min(MAX_TARGET_SETS, Math.max(MIN_TARGET_SETS, Math.round(targetSets)));
  db.update(templateExercises).set({ targetSets: clamped }).where(eq(templateExercises.id, itemId)).run();
}

export function removeTemplateItem(itemId: number): void {
  const item = db.select().from(templateExercises).where(eq(templateExercises.id, itemId)).get();
  if (!item) return;
  db.transaction((tx) => {
    tx.delete(templateExercises).where(eq(templateExercises.id, itemId)).run();
    tx.update(templateExercises)
      .set({ position: sql`${templateExercises.position} - 1` })
      .where(and(eq(templateExercises.templateId, item.templateId), gt(templateExercises.position, item.position)))
      .run();
  });
}

/** Tauscht die Position mit dem Nachbarn darüber (−1) oder darunter (+1). */
export function moveTemplateItem(itemId: number, direction: -1 | 1): void {
  const item = db.select().from(templateExercises).where(eq(templateExercises.id, itemId)).get();
  if (!item) return;
  const neighbour = db
    .select()
    .from(templateExercises)
    .where(
      and(
        eq(templateExercises.templateId, item.templateId),
        direction < 0 ? lt(templateExercises.position, item.position) : gt(templateExercises.position, item.position),
      ),
    )
    .orderBy(direction < 0 ? sql`${templateExercises.position} DESC` : asc(templateExercises.position))
    .get();
  if (!neighbour) return;
  db.transaction((tx) => {
    tx.update(templateExercises).set({ position: neighbour.position }).where(eq(templateExercises.id, item.id)).run();
    tx.update(templateExercises).set({ position: item.position }).where(eq(templateExercises.id, neighbour.id)).run();
  });
}

/** Ersetzt den Aufbau einer Vorlage, z. B. durch den eines gerade beendeten Trainings. */
export function replaceTemplateItems(templateId: number, items: readonly { exerciseId: number; targetSets: number }[]): void {
  db.transaction((tx) => {
    tx.delete(templateExercises).where(eq(templateExercises.templateId, templateId)).run();
    items.forEach((item, position) => {
      tx.insert(templateExercises)
        .values({
          templateId,
          exerciseId: item.exerciseId,
          position,
          targetSets: Math.min(MAX_TARGET_SETS, Math.max(MIN_TARGET_SETS, item.targetSets)),
        })
        .run();
    });
  });
}
