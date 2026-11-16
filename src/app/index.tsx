import * as Application from 'expo-application';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  countRunningActivities,
  endWorkoutActivity,
  isLiveActivityAvailable,
  showWorkoutActivity,
} from '@/features/live-activity/liveActivity';
import {
  cancelRestEnd,
  getNotificationStatus,
  requestNotificationPermission,
  scheduleRestEnd,
} from '@/features/rest-timer/notifications';
import { colors, radius, spacing } from '@/theme';

const REST_SECONDS = 30;

type Diagnostics = {
  bundleId: string;
  version: string;
  appGroup: string;
  liveActivity: string;
  notifications: string;
  running: number;
};

/** Liest die Werte, an denen sich erkennen lässt, ob das Signieren etwas zerstört hat. */
async function readDiagnostics(): Promise<Diagnostics> {
  let appGroup = 'nicht geprüft';
  if (Platform.OS === 'ios') {
    try {
      // Bewusst verzögert geladen: das native Modul fehlt außerhalb des iOS-Builds.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { widgetsDirectory } = require('expo-widgets') as { widgetsDirectory: string | null };
      appGroup = widgetsDirectory ? 'erreichbar' : 'NICHT erreichbar';
    } catch (error) {
      appGroup = `Fehler: ${String(error)}`;
    }
  }
  return {
    bundleId: Application.applicationId ?? 'unbekannt',
    version: `${Application.nativeApplicationVersion ?? '?'} (${Application.nativeBuildVersion ?? '?'})`,
    appGroup,
    liveActivity: isLiveActivityAvailable() ? 'Modul geladen' : 'Modul fehlt',
    notifications: await getNotificationStatus().catch((error) => `Fehler: ${String(error)}`),
    running: countRunningActivities(),
  };
}

/** Meilenstein 0: prüft Live-Aktivität und Vibrations-Benachrichtigung auf dem echten Gerät. */
export default function SpikeScreen() {
  const [diagnostics, setDiagnostics] = useState<Diagnostics | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const note = (message: string) =>
    setLog((entries) => [`${new Date().toLocaleTimeString('de-DE')}  ${message}`, ...entries].slice(0, 12));

  const refresh = () => readDiagnostics().then(setDiagnostics);

  useEffect(() => {
    readDiagnostics().then(setDiagnostics);
  }, []);

  const run = async (label: string, action: () => Promise<void>) => {
    try {
      await action();
      note(`${label}: ok`);
    } catch (error) {
      note(`${label}: FEHLER – ${error instanceof Error ? error.message : String(error)}`);
    }
    await refresh();
  };

  const startRest = (workoutStart: number) => async () => {
    const now = Date.now();
    const restEndsAt = now + REST_SECONDS * 1000;
    await showWorkoutActivity({
      title: 'Testtraining',
      subtitle: 'Bankdrücken · Satz 2/4',
      startedAt: workoutStart,
      restStartedAt: now,
      restEndsAt,
    });
    await scheduleRestEnd(restEndsAt);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const onPermission = () =>
    run('Benachrichtigungen', async () => {
      const granted = await requestNotificationPermission();
      if (!granted) throw new Error('nicht erlaubt – bitte in den iOS-Einstellungen aktivieren');
    });

  const onStart = () => {
    const workoutStart = Date.now();
    setStartedAt(workoutStart);
    return run('Start', startRest(workoutStart));
  };

  const onRestartRest = () => run('Neue Pause', startRest(startedAt ?? Date.now()));

  const onClearRest = () =>
    run('Pause beenden', async () => {
      await cancelRestEnd();
      await showWorkoutActivity({
        title: 'Testtraining',
        subtitle: 'Bankdrücken · Satz 3/4',
        startedAt: startedAt ?? Date.now(),
        restStartedAt: null,
        restEndsAt: null,
      });
    });

  const onEnd = () =>
    run('Beenden', async () => {
      await cancelRestEnd();
      await endWorkoutActivity();
      setStartedAt(null);
    });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Risiko-Test</Text>
        <Text style={styles.lead}>
          Prüft, ob Live-Aktivität und Vibration mit der kostenlosen Signatur funktionieren.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ablauf</Text>
          <Text style={styles.step}>1. Benachrichtigungen erlauben</Text>
          <Text style={styles.step}>2. Test starten, dann iPhone sofort sperren</Text>
          <Text style={styles.step}>3. Sperrbildschirm: läuft der {REST_SECONDS}-s-Countdown?</Text>
          <Text style={styles.step}>4. Nach {REST_SECONDS} s: vibriert es ohne Ton?</Text>
          <Text style={styles.step}>5. Entsperren, App wegwischen: laufen die Timer weiter?</Text>
        </View>

        <Button label="1 · Benachrichtigungen erlauben" onPress={onPermission} />
        <Button label={`2 · Test starten (${REST_SECONDS} s Pause)`} onPress={onStart} primary />
        <Button label="Neue Pause starten" onPress={onRestartRest} />
        <Button label="Pause beenden (nur Gesamtzeit)" onPress={onClearRest} />
        <Button label="Live-Aktivität beenden" onPress={onEnd} />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Diagnose</Text>
          <Row label="Bundle-ID" value={diagnostics?.bundleId} />
          <Row label="Version" value={diagnostics?.version} />
          <Row label="App Group" value={diagnostics?.appGroup} />
          <Row label="Live-Aktivität" value={diagnostics?.liveActivity} />
          <Row label="Laufende Aktivitäten" value={diagnostics ? String(diagnostics.running) : undefined} />
          <Row label="Benachrichtigungen" value={diagnostics?.notifications} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Protokoll</Text>
          {log.length === 0 ? <Text style={styles.muted}>Noch keine Aktion.</Text> : null}
          {log.map((entry, index) => (
            <Text key={`${index}-${entry}`} style={styles.logEntry}>
              {entry}
            </Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Button({ label, onPress, primary }: { label: string; onPress: () => void; primary?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary && styles.buttonPrimary, pressed && styles.pressed]}>
      <Text style={[styles.buttonLabel, primary && styles.buttonLabelPrimary]}>{label}</Text>
    </Pressable>
  );
}

function Row({ label, value }: { label: string; value: string | undefined }) {
  return (
    <View style={styles.row}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.rowValue} selectable>
        {value ?? '…'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { color: colors.text, fontSize: 32, fontWeight: '700' },
  lead: { color: colors.textMuted, fontSize: 15, lineHeight: 21 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTitle: { color: colors.text, fontSize: 17, fontWeight: '600' },
  step: { color: colors.text, fontSize: 15, lineHeight: 21 },
  muted: { color: colors.textMuted, fontSize: 14 },
  button: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  buttonPrimary: { backgroundColor: colors.accent },
  pressed: { opacity: 0.7 },
  buttonLabel: { color: colors.text, fontSize: 16, fontWeight: '600' },
  buttonLabelPrimary: { color: colors.onAccent },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  rowValue: { color: colors.text, fontSize: 14, flexShrink: 1, textAlign: 'right' },
  logEntry: { color: colors.text, fontSize: 13, fontVariant: ['tabular-nums'] },
});
