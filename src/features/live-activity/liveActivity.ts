import { Platform } from 'react-native';

import type { WorkoutActivityProps } from './WorkoutActivity';

type Factory = typeof import('./WorkoutActivity').default;
type Instance = ReturnType<Factory['start']>;

/** Deep-Link, den iOS beim Tippen auf die Live-Aktivität öffnet. */
const ACTIVITY_URL = 'fitnesstracker://';

let factory: Factory | null | undefined;

/**
 * Lädt die Live-Aktivität erst bei Bedarf. Außerhalb eines iOS-Builds mit
 * Widget-Erweiterung (Web, Expo Go) gibt es das native Modul nicht; dann
 * bleibt die Funktion still wirkungslos, statt die App beim Start abstürzen zu lassen.
 */
function getFactory(): Factory | null {
  if (factory !== undefined) return factory;
  if (Platform.OS !== 'ios') {
    factory = null;
    return factory;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    factory = (require('./WorkoutActivity') as { default: Factory }).default;
  } catch {
    factory = null;
  }
  return factory;
}

function current(): Instance | null {
  return getFactory()?.getInstances()[0] ?? null;
}

export function isLiveActivityAvailable(): boolean {
  return getFactory() != null;
}

/** Startet die Live-Aktivität oder aktualisiert eine bereits laufende. */
export async function showWorkoutActivity(props: WorkoutActivityProps): Promise<void> {
  const f = getFactory();
  if (!f) throw new Error('Live-Aktivitäten sind in diesem Build nicht verfügbar.');
  const running = current();
  if (running) {
    await running.update(props);
  } else {
    f.start(props, ACTIVITY_URL);
  }
}

/** Beendet alle laufenden Live-Aktivitäten dieser App sofort. */
export async function endWorkoutActivity(): Promise<void> {
  const instances = getFactory()?.getInstances() ?? [];
  await Promise.all(instances.map((instance) => instance.end('immediate')));
}

export function countRunningActivities(): number {
  return getFactory()?.getInstances().length ?? 0;
}
