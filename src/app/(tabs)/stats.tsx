import { ScrollView, StyleSheet } from 'react-native';

import { EmptyState } from '@/components/ui';
import { colors, spacing } from '@/theme';

export default function StatsScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <EmptyState
        icon="chart.xyaxis.line"
        title="Noch keine Statistik"
        text="Fortschritt pro Übung, Rekorde, Volumen und Häufigkeit folgen in Meilenstein 5."
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
});
