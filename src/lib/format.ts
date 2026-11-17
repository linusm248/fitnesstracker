/** Sekunden als „m:ss", z. B. 90 → „1:30". */
export function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/** Vergleich für deutsche Sortierung (Umlaute an der richtigen Stelle). */
export function compareGerman(a: string, b: string): number {
  return a.localeCompare(b, 'de-DE', { sensitivity: 'base' });
}
