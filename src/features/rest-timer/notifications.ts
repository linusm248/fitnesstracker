import * as Notifications from 'expo-notifications';

const REST_END_ID = 'rest-end';

/**
 * „Ton" der Pausenende-Benachrichtigung: eine stille Datei. iOS vibriert zu einem
 * Benachrichtigungston, gibt aber nichts Hörbares aus – so entsteht „nur Vibration".
 */
const SILENT_SOUND = 'silence.wav';

/** Legt fest, dass die Benachrichtigung auch bei geöffneter App erscheint. */
export function configureNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: false,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function getNotificationStatus(): Promise<string> {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return requested.granted;
}

/** Plant die Vibration zum Pausenende und ersetzt eine zuvor geplante. */
export async function scheduleRestEnd(endsAt: number): Promise<void> {
  await cancelRestEnd();
  if (endsAt <= Date.now()) return;
  await Notifications.scheduleNotificationAsync({
    identifier: REST_END_ID,
    content: {
      title: 'Pause vorbei',
      body: 'Weiter mit dem nächsten Satz.',
      sound: SILENT_SOUND,
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(endsAt) },
  });
}

export async function cancelRestEnd(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(REST_END_ID);
  await Notifications.dismissNotificationAsync(REST_END_ID).catch(() => {});
}
