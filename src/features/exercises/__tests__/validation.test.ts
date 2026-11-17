import {
  clampRestSec,
  normalizeExerciseName,
  sameExerciseName,
  validateExercise,
} from '../validation';

const existing = [
  { id: 1, name: 'Bankdrücken (Langhantel)', archivedAt: null },
  { id: 2, name: 'Kreuzheben', archivedAt: 1_700_000_000_000 },
];

const valid = { name: 'Butterfly', muscleGroup: 'chest', defaultRestSec: 90 };

describe('normalizeExerciseName', () => {
  it('entfernt Leerzeichen am Rand und doppelte Leerzeichen', () => {
    expect(normalizeExerciseName('  Latzug   (breit) ')).toBe('Latzug (breit)');
  });
});

describe('sameExerciseName', () => {
  it('ignoriert Groß-/Kleinschreibung und Leerzeichen', () => {
    expect(sameExerciseName('bankdrücken  (langhantel)', 'Bankdrücken (Langhantel)')).toBe(true);
    expect(sameExerciseName('Bankdrücken', 'Bankdrücken (Langhantel)')).toBe(false);
  });
});

describe('clampRestSec', () => {
  it('rundet auf 15-Sekunden-Schritte', () => {
    expect(clampRestSec(97)).toBe(90);
    expect(clampRestSec(98)).toBe(105);
  });
  it('hält die Grenzen ein', () => {
    expect(clampRestSec(0)).toBe(15);
    expect(clampRestSec(9999)).toBe(600);
    expect(clampRestSec(Number.NaN)).toBe(90);
  });
});

describe('validateExercise', () => {
  it('akzeptiert eine gültige neue Übung', () => {
    expect(validateExercise(valid, existing)).toBeNull();
  });

  it('verlangt einen Namen', () => {
    expect(validateExercise({ ...valid, name: '   ' }, existing)).toMatch(/Namen/);
  });

  it('verlangt eine gültige Muskelgruppe', () => {
    expect(validateExercise({ ...valid, muscleGroup: '' }, existing)).toMatch(/Muskelgruppe/);
    expect(validateExercise({ ...valid, muscleGroup: 'nacken' }, existing)).toMatch(/Muskelgruppe/);
  });

  it('lehnt doppelte Namen ab, unabhängig von der Schreibweise', () => {
    expect(validateExercise({ ...valid, name: 'bankdrücken (langhantel)' }, existing)).toMatch(/gibt es schon\./);
  });

  it('weist bei archivierten Doppelungen auf das Archiv hin', () => {
    expect(validateExercise({ ...valid, name: 'Kreuzheben' }, existing)).toMatch(/Archiv/);
  });

  it('erlaubt beim Bearbeiten den eigenen Namen', () => {
    expect(validateExercise({ ...valid, name: 'Bankdrücken (Langhantel)' }, existing, 1)).toBeNull();
  });

  it('prüft die Pausengrenzen', () => {
    expect(validateExercise({ ...valid, defaultRestSec: 5 }, existing)).toMatch(/Pause/);
  });
});
