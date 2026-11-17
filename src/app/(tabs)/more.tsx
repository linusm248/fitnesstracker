import * as Application from 'expo-application';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { ListRow, SectionHeader } from '@/components/ui';
import { useExercises } from '@/features/exercises/repository';
import { colors, font, spacing } from '@/theme';

export default function MoreScreen() {
  const exercises = useExercises(false);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionHeader title="Daten" />
      <ListRow
        icon="dumbbell.fill"
        title="Übungen"
        value={String(exercises.length)}
        onPress={() => router.push('/exercises')}
        first
        last
      />

      <SectionHeader title="Entwicklung" />
      <ListRow
        icon="waveform.path.ecg"
        title="Live-Aktivität testen"
        onPress={() => router.push('/dev/live-activity')}
        first
        last
      />

      <Text style={styles.footer}>
        Fitnesstracker {Application.nativeApplicationVersion ?? ''} · Daten nur auf diesem Gerät
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 0 },
  footer: { ...font.caption, color: colors.textFaint, textAlign: 'center', marginTop: spacing.xxl },
});
