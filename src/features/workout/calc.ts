/** Reine Rechenfunktionen rund ums Training – ohne Datenbank, dadurch testbar. */

export const WEIGHT_STEP_KG = 2.5;
export const MAX_WEIGHT_KG = 1000;
export const MAX_REPS = 999;

export type SetValues = { weightKg: number; reps: number };
export type LoggedSet = SetValues & { isWarmup: boolean };

/** Geschätztes 1RM nach Epley. Bei einer Wiederholung ist es das Gewicht selbst. */
export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

/** Bewegtes Gewicht (kg × Wdh.) der Arbeitssätze; Aufwärmsätze zählen nicht. */
export function totalVolume(sets: readonly LoggedSet[]): number {
  return sets.reduce((sum, s) => (s.isWarmup ? sum : sum + s.weightKg * s.reps), 0);
}

/** Rundet auf 0,25 kg und hält das Gewicht im erlaubten Bereich. */
export function clampWeight(kg: number): number {
  if (!Number.isFinite(kg)) return 0;
  return Math.min(MAX_WEIGHT_KG, Math.max(0, Math.round(kg * 4) / 4));
}

export function clampReps(reps: number): number {
  if (!Number.isFinite(reps)) return 0;
  return Math.min(MAX_REPS, Math.max(0, Math.round(reps)));
}

/** „82,5" oder „82.5" → 82.5. Leere oder ungültige Eingaben → `null`. */
export function parseWeight(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (normalized === '') return null;
  const value = Number(normalized);
  return Number.isFinite(value) && value >= 0 ? clampWeight(value) : null;
}

export function parseReps(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  return clampReps(Number(trimmed));
}

/** 82.5 → „82,5", 80 → „80". */
export function formatWeight(kg: number): string {
  return kg.toLocaleString('de-DE', { maximumFractionDigits: 2 });
}

/** Volumen kompakt: 12345 → „12.345 kg", 1234567 → „1,23 t". */
export function formatVolume(kg: number): string {
  if (kg >= 100_000) return `${(kg / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} t`;
  return `${Math.round(kg).toLocaleString('de-DE')} kg`;
}

/** Laufende Dauer als „m:ss" bzw. „h:mm:ss". */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = s.toString().padStart(2, '0');
  return h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Abgeschlossene Dauer als „52 min" bzw. „1 h 05 min". */
export function formatDuration(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h} h ${m.toString().padStart(2, '0')} min` : `${m} min`;
}

/**
 * Vorbelegung neuer Sätze aus dem letzten Training dieser Übung:
 * Aufwärmsätze werden übernommen, danach `workingCount` Arbeitssätze mit den
 * Werten von damals (fehlende wiederholen den letzten Arbeitssatz).
 * Ohne Verlauf entstehen leere Arbeitssätze.
 */
export function buildPrefill(previous: readonly LoggedSet[], workingCount: number): LoggedSet[] {
  const warmups = previous.filter((s) => s.isWarmup);
  const working = previous.filter((s) => !s.isWarmup);
  const count = Math.max(1, workingCount);
  const result: LoggedSet[] = warmups.map((s) => ({ ...s }));
  for (let i = 0; i < count; i++) {
    const source = working[Math.min(i, working.length - 1)];
    result.push(source ? { weightKg: source.weightKg, reps: source.reps, isWarmup: false } : { weightKg: 0, reps: 0, isWarmup: false });
  }
  return result;
}

export type RecordKind = 'weight' | 'oneRepMax' | 'reps';

export type PersonalRecord = {
  exerciseId: number;
  kind: RecordKind;
  /** Neuer Bestwert (kg bzw. Wiederholungen). */
  value: number;
  /** Bei Wiederholungsrekorden: das Gewicht, mit dem er erzielt wurde. */
  atWeightKg?: number;
  previous: number;
};

/**
 * Vergleicht die Arbeitssätze eines Trainings mit allen früheren Arbeitssätzen
 * derselben Übung. Ohne Vorgeschichte gibt es keine Rekorde (erstes Mal ist kein Rekord).
 * - Gewicht: schwerster Satz
 * - 1RM: höchstes geschätztes 1RM
 * - Wiederholungen: mehr Wdh. als je zuvor bei mindestens diesem Gewicht
 */
export function detectRecords(
  exerciseId: number,
  history: readonly SetValues[],
  session: readonly SetValues[],
): PersonalRecord[] {
  const past = history.filter((s) => s.reps > 0 && s.weightKg > 0);
  const now = session.filter((s) => s.reps > 0 && s.weightKg > 0);
  if (past.length === 0 || now.length === 0) return [];

  const records: PersonalRecord[] = [];

  const pastMaxWeight = Math.max(...past.map((s) => s.weightKg));
  const nowMaxWeight = Math.max(...now.map((s) => s.weightKg));
  if (nowMaxWeight > pastMaxWeight) {
    records.push({ exerciseId, kind: 'weight', value: nowMaxWeight, previous: pastMaxWeight });
  }

  const pastBest1rm = Math.max(...past.map((s) => estimateOneRepMax(s.weightKg, s.reps)));
  const nowBest1rm = Math.max(...now.map((s) => estimateOneRepMax(s.weightKg, s.reps)));
  if (nowBest1rm > pastBest1rm + 0.05) {
    records.push({ exerciseId, kind: 'oneRepMax', value: nowBest1rm, previous: pastBest1rm });
  }

  let bestRepRecord: PersonalRecord | null = null;
  for (const set of now) {
    const pastAtOrAbove = past.filter((p) => p.weightKg >= set.weightKg);
    if (pastAtOrAbove.length === 0) continue; // schwerer als je zuvor: zählt schon als Gewichtsrekord
    const pastMaxReps = Math.max(...pastAtOrAbove.map((p) => p.reps));
    if (set.reps > pastMaxReps && (!bestRepRecord || set.weightKg > (bestRepRecord.atWeightKg ?? 0))) {
      bestRepRecord = { exerciseId, kind: 'reps', value: set.reps, atWeightKg: set.weightKg, previous: pastMaxReps };
    }
  }
  if (bestRepRecord) records.push(bestRepRecord);

  return records;
}

/** Ob sich der Aufbau eines Trainings von der Vorlage unterscheidet (Übungen, Reihenfolge, Satzzahl). */
export function differsFromTemplate(
  template: readonly { exerciseId: number; targetSets: number }[],
  workout: readonly { exerciseId: number; workingSets: number }[],
): boolean {
  if (template.length !== workout.length) return true;
  return template.some(
    (t, i) => t.exerciseId !== workout[i].exerciseId || t.targetSets !== workout[i].workingSets,
  );
}
