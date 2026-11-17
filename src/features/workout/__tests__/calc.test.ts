import {
  buildPrefill,
  clampWeight,
  detectRecords,
  differsFromTemplate,
  estimateOneRepMax,
  formatDuration,
  formatElapsed,
  formatVolume,
  formatWeight,
  parseReps,
  parseWeight,
  totalVolume,
} from '../calc';

describe('estimateOneRepMax', () => {
  it('rechnet nach Epley', () => {
    expect(estimateOneRepMax(100, 10)).toBeCloseTo(133.33, 2);
  });
  it('gibt bei einer Wiederholung das Gewicht zurück', () => {
    expect(estimateOneRepMax(140, 1)).toBe(140);
  });
  it('ist 0 ohne Gewicht oder Wiederholungen', () => {
    expect(estimateOneRepMax(0, 10)).toBe(0);
    expect(estimateOneRepMax(80, 0)).toBe(0);
  });
});

describe('totalVolume', () => {
  it('zählt nur Arbeitssätze', () => {
    expect(
      totalVolume([
        { weightKg: 40, reps: 10, isWarmup: true },
        { weightKg: 80, reps: 8, isWarmup: false },
        { weightKg: 80, reps: 6, isWarmup: false },
      ]),
    ).toBe(1120);
  });
});

describe('Eingaben', () => {
  it('versteht Komma und Punkt', () => {
    expect(parseWeight('82,5')).toBe(82.5);
    expect(parseWeight('82.5')).toBe(82.5);
    expect(parseWeight(' 100 ')).toBe(100);
  });
  it('lehnt Unsinn ab', () => {
    expect(parseWeight('')).toBeNull();
    expect(parseWeight('abc')).toBeNull();
    expect(parseWeight('-5')).toBeNull();
    expect(parseReps('8,5')).toBeNull();
    expect(parseReps('')).toBeNull();
  });
  it('rundet Gewichte auf 0,25 kg', () => {
    expect(clampWeight(82.6)).toBe(82.5);
    expect(clampWeight(1.13)).toBe(1.25);
  });
  it('formatiert deutsch', () => {
    expect(formatWeight(82.5)).toBe('82,5');
    expect(formatWeight(80)).toBe('80');
    expect(formatVolume(12345)).toBe('12.345 kg');
    expect(formatVolume(123456)).toBe('123,5 t');
  });
});

describe('Zeiten', () => {
  it('formatiert die laufende Dauer', () => {
    expect(formatElapsed(65_000)).toBe('1:05');
    expect(formatElapsed(3_725_000)).toBe('1:02:05');
  });
  it('formatiert die Gesamtdauer', () => {
    expect(formatDuration(52 * 60_000)).toBe('52 min');
    expect(formatDuration(65 * 60_000)).toBe('1 h 05 min');
  });
});

describe('buildPrefill', () => {
  it('übernimmt Aufwärmsätze und Arbeitssätze vom letzten Mal', () => {
    const previous = [
      { weightKg: 40, reps: 10, isWarmup: true },
      { weightKg: 80, reps: 8, isWarmup: false },
      { weightKg: 85, reps: 6, isWarmup: false },
    ];
    expect(buildPrefill(previous, 3)).toEqual([
      { weightKg: 40, reps: 10, isWarmup: true },
      { weightKg: 80, reps: 8, isWarmup: false },
      { weightKg: 85, reps: 6, isWarmup: false },
      { weightKg: 85, reps: 6, isWarmup: false },
    ]);
  });
  it('legt ohne Verlauf leere Sätze an', () => {
    expect(buildPrefill([], 2)).toEqual([
      { weightKg: 0, reps: 0, isWarmup: false },
      { weightKg: 0, reps: 0, isWarmup: false },
    ]);
  });
  it('legt immer mindestens einen Arbeitssatz an', () => {
    expect(buildPrefill([], 0)).toHaveLength(1);
  });
});

describe('detectRecords', () => {
  const history = [
    { weightKg: 80, reps: 8 },
    { weightKg: 85, reps: 5 },
  ];

  it('meldet beim ersten Mal keine Rekorde', () => {
    expect(detectRecords(1, [], [{ weightKg: 100, reps: 5 }])).toEqual([]);
  });

  it('erkennt ein neues Höchstgewicht und 1RM', () => {
    const records = detectRecords(1, history, [{ weightKg: 87.5, reps: 5 }]);
    expect(records.map((r) => r.kind)).toEqual(['weight', 'oneRepMax']);
    expect(records[0]).toMatchObject({ value: 87.5, previous: 85 });
  });

  it('erkennt mehr Wiederholungen bei gleichem Gewicht', () => {
    const records = detectRecords(1, history, [{ weightKg: 80, reps: 9 }]);
    expect(records.find((r) => r.kind === 'reps')).toMatchObject({ value: 9, atWeightKg: 80, previous: 8 });
  });

  it('wertet mehr Wiederholungen bei leichterem Gewicht nicht als Rekord, wenn es schwerer schon mehr gab', () => {
    const records = detectRecords(1, [{ weightKg: 80, reps: 12 }], [{ weightKg: 70, reps: 11 }]);
    expect(records).toEqual([]);
  });

  it('meldet nichts bei gleichen Werten', () => {
    expect(detectRecords(1, history, [{ weightKg: 80, reps: 8 }])).toEqual([]);
  });
});

describe('differsFromTemplate', () => {
  const template = [
    { exerciseId: 1, targetSets: 3 },
    { exerciseId: 2, targetSets: 4 },
  ];
  it('erkennt gleiche Struktur', () => {
    expect(
      differsFromTemplate(template, [
        { exerciseId: 1, workingSets: 3 },
        { exerciseId: 2, workingSets: 4 },
      ]),
    ).toBe(false);
  });
  it('erkennt geänderte Satzzahl, Reihenfolge und Anzahl', () => {
    expect(differsFromTemplate(template, [{ exerciseId: 1, workingSets: 3 }, { exerciseId: 2, workingSets: 5 }])).toBe(true);
    expect(differsFromTemplate(template, [{ exerciseId: 2, workingSets: 4 }, { exerciseId: 1, workingSets: 3 }])).toBe(true);
    expect(differsFromTemplate(template, [{ exerciseId: 1, workingSets: 3 }])).toBe(true);
  });
});
