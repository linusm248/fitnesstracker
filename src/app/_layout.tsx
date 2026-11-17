import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ensureDatabaseReady } from '@/db/client';
import { configureNotifications } from '@/features/rest-timer/notifications';
import { colors, font, spacing } from '@/theme';

configureNotifications();

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
    primary: colors.accent,
  },
};

export default function RootLayout() {
  const database = ensureDatabaseReady();

  return (
    <ThemeProvider value={theme}>
      <StatusBar style="light" />
      {database.ok ? (
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: colors.background },
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.accent,
            headerTitleStyle: { color: colors.text },
            headerShadowVisible: false,
            headerBackTitle: 'Zurück',
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="exercises/index" options={{ title: 'Übungen' }} />
          <Stack.Screen name="exercises/[id]" options={{ title: 'Übung', presentation: 'modal' }} />
          <Stack.Screen name="template/[id]" options={{ title: 'Vorlage' }} />
          <Stack.Screen name="workout/active" options={{ title: 'Training', presentation: 'fullScreenModal' }} />
          <Stack.Screen name="workout/summary/[id]" options={{ title: 'Geschafft', presentation: 'fullScreenModal' }} />
          <Stack.Screen name="pick-exercise" options={{ title: 'Übung hinzufügen', presentation: 'modal' }} />
          <Stack.Screen name="dev/live-activity" options={{ title: 'Live-Aktivität testen' }} />
        </Stack>
      ) : (
        <DatabaseError error={database.error} />
      )}
    </ThemeProvider>
  );
}

/** Sollte nie erscheinen. Falls doch, zeigt es den Fehler, statt dass die App leer bleibt. */
function DatabaseError({ error }: { error: Error }) {
  return (
    <SafeAreaView style={styles.errorScreen}>
      <ScrollView contentContainerStyle={styles.errorContent}>
        <Text style={styles.errorTitle}>Datenbank konnte nicht geöffnet werden</Text>
        <Text style={styles.errorText}>
          Deine Daten sind nicht gelöscht. Bitte einen Screenshot dieser Meldung schicken.
        </Text>
        <Text style={styles.errorDetail} selectable>
          {error.message}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  errorScreen: { flex: 1, backgroundColor: colors.background },
  errorContent: { padding: spacing.lg, gap: spacing.md },
  errorTitle: { ...font.title, color: colors.danger },
  errorText: { ...font.body, color: colors.text, lineHeight: 22 },
  errorDetail: { ...font.small, color: colors.textMuted, fontFamily: 'Menlo' },
});
