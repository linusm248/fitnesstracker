import { isMuscleGroup } from './muscleGroups';

export const REST_MIN_SEC = 15;
export const REST_MAX_SEC = 600;
export const REST_STEP_SEC = 15;
export const DEFAULT_REST_SEC = 90;
export const NAME_MAX_LENGTH = 60;

export type ExerciseInput = {
  name: string;
  muscleGroup: string;
  defaultRestSec: number;
};

/** Entfernt doppelte und randständige Leerzeichen. */
export function normalizeExerciseName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

/** Gleicher Vergleich wie der eindeutige Index in der Datenbank (Groß-/Kleinschreibung egal). */
export function sameExerciseName(a: string, b: string): boolean {
  return normalizeExerciseName(a).toLocaleLowerCase('de-DE') === normalizeExerciseName(b).toLocaleLowerCase('de-DE');
}

/** Rundet auf 15-Sekunden-Schritte und hält die Pause im erlaubten Bereich. */
export function clampRestSec(seconds: number): number {
  if (!Number.isFinite(seconds)) return DEFAULT_REST_SEC;
  const stepped = Math.round(seconds / REST_STEP_SEC) * REST_STEP_SEC;
  return Math.min(REST_MAX_SEC, Math.max(REST_MIN_SEC, stepped));
}

/**
 * Prüft eine Übung vor dem Speichern. Gibt eine Fehlermeldung zurück oder `null`.
 * `existing` sind alle anderen Übungen (auch archivierte), `selfId` die eigene beim Bearbeiten.
 */
export function validateExercise(
  input: ExerciseInput,
  existing: readonly { id: number; name: string; archivedAt: number | null }[],
  selfId?: number,
): string | null {
  const name = normalizeExerciseName(input.name);
  if (name.length === 0) return 'Bitte einen Namen eingeben.';
  if (name.length > NAME_MAX_LENGTH) return `Der Name darf höchstens ${NAME_MAX_LENGTH} Zeichen lang sein.`;
  if (!isMuscleGroup(input.muscleGroup)) return 'Bitte eine Muskelgruppe wählen.';
  if (input.defaultRestSec < REST_MIN_SEC || input.defaultRestSec > REST_MAX_SEC) {
    return 'Die Pause muss zwischen 0:15 und 10:00 liegen.';
  }
  const clash = existing.find((e) => e.id !== selfId && sameExerciseName(e.name, name));
  if (clash) {
    return clash.archivedAt != null
      ? `„${clash.name}" gibt es schon im Archiv. Du kannst sie dort wiederherstellen.`
      : `„${clash.name}" gibt es schon.`;
  }
  return null;
}
