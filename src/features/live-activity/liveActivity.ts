import { requireOptionalNativeModule } from 'expo';

/**
 * Inhalt der Live-Aktivität. Zeiten sind Millisekunden seit 1970; iOS zählt die
 * Timer daraus selbst, die App muss dafür nicht laufen.
 */
export type WorkoutActivityProps = {
  title: string;
  /** Zeile unter dem Titel, z. B. „Bankdrücken · Satz 2/4". */
  subtitle: string;
  startedAt: number;
  restStartedAt: number | null;
  restEndsAt: number | null;
};

type WorkoutActivityModule = {
  areActivitiesEnabled(): boolean;
  runningCount(): number;
  show(props: WorkoutActivityProps): Promise<void>;
  end(): Promise<void>;
};

/**
 * Natives Modul aus modules/workout-activity. Fehlt außerhalb des iOS-Builds
 * (Web, Expo Go); dann sind alle Funktionen still wirkungslos.
 */
const native = requireOptionalNativeModule<WorkoutActivityModule>('WorkoutActivity');

export function isLiveActivityAvailable(): boolean {
  return native != null;
}

export function areLiveActivitiesEnabled(): boolean {
  return native?.areActivitiesEnabled() ?? false;
}

export function countRunningActivities(): number {
  return native?.runningCount() ?? 0;
}

/** Startet die Live-Aktivität oder aktualisiert eine bereits laufende. */
export async function showWorkoutActivity(props: WorkoutActivityProps): Promise<void> {
  if (!native) throw new Error('Live-Aktivitäten sind in diesem Build nicht verfügbar.');
  await native.show(props);
}

/** Beendet alle laufenden Live-Aktivitäten dieser App sofort. */
export async function endWorkoutActivity(): Promise<void> {
  await native?.end();
}
