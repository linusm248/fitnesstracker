import { ScrollView, StyleSheet } from 'react-native';

import { EmptyState } from '@/components/ui';
import { colors, spacing } from '@/theme';

export default function CalendarScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <EmptyState
        icon="calendar"
        title="Noch kein Kalender"
        text="Hier erscheinen ab Meilenstein 4 deine Trainings im Monatsraster, mit Uhrzeit und Dauer."
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
});
