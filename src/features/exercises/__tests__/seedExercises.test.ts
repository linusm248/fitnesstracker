import { isMuscleGroup, MUSCLE_GROUPS } from '../muscleGroups';
import { SEED_EXERCISES } from '../seedExercises';
import { clampRestSec, normalizeExerciseName, NAME_MAX_LENGTH, sameExerciseName } from '../validation';

describe('Startliste', () => {
  it('hat zwischen 60 und 80 Übungen', () => {
    expect(SEED_EXERCISES.length).toBeGreaterThanOrEqual(60);
    expect(SEED_EXERCISES.length).toBeLessThanOrEqual(80);
  });

  it('enthält keine doppelten Namen (wie der eindeutige Index in der Datenbank)', () => {
    const duplicates = SEED_EXERCISES.filter((a, i) =>
      SEED_EXERCISES.some((b, j) => j < i && sameExerciseName(a.name, b.name)),
    );
    expect(duplicates).toEqual([]);
  });

  it('besteht nur aus gültigen Einträgen', () => {
    for (const exercise of SEED_EXERCISES) {
      expect(normalizeExerciseName(exercise.name)).toBe(exercise.name);
      expect(exercise.name.length).toBeLessThanOrEqual(NAME_MAX_LENGTH);
      expect(isMuscleGroup(exercise.muscleGroup)).toBe(true);
      expect(clampRestSec(exercise.restSec)).toBe(exercise.restSec);
    }
  });

  it('deckt jede Muskelgruppe außer „Sonstiges" ab', () => {
    const covered = new Set(SEED_EXERCISES.map((e) => e.muscleGroup));
    expect(MUSCLE_GROUPS.filter((g) => g !== 'other' && !covered.has(g))).toEqual([]);
  });
});
