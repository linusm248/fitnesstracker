import { router } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { Button, EmptyState } from '@/components/ui';
import { useExercises } from '@/features/exercises/repository';
import { colors, spacing } from '@/theme';

/** Wird in Meilenstein 2 zur Startseite mit Vorlagen und laufendem Training. */
export default function TrainingScreen() {
  const exercises = useExercises(false);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <EmptyState
        icon="figure.strengthtraining.traditional"
        title="Trainings kommen als Nächstes"
        text={`Vorlagen und das laufende Training folgen in Meilenstein 2. Deine Übungsliste ist schon bereit: ${exercises.length} Übungen.`}
      />
      <Button label="Übungen ansehen" onPress={() => router.push('/exercises')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
});
