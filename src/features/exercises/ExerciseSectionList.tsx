import { SymbolView } from 'expo-symbols';
import { useMemo, useState, type ReactNode } from 'react';
import { SectionList, StyleSheet, TextInput, View } from 'react-native';

import { EmptyState, ListRow, SectionHeader } from '@/components/ui';
import type { Exercise } from '@/db/schema';
import { colors, font, radius, spacing } from '@/theme';

import { MUSCLE_GROUP_LABELS } from './muscleGroups';
import { groupByMuscle, useExercises } from './repository';

/** Durchsuchbare, nach Muskelgruppe gruppierte Übungsliste – für Verwaltung und Auswahl. */
export function ExerciseSectionList({
  includeArchived,
  onPress,
  value,
  subtitle,
  headerExtra,
  emptyHint,
}: {
  includeArchived: boolean;
  onPress: (exercise: Exercise) => void;
  value?: (exercise: Exercise) => string | undefined;
  subtitle?: (exercise: Exercise) => string | undefined;
  headerExtra?: ReactNode;
  emptyHint: string;
}) {
  const [query, setQuery] = useState('');
  const exercises = useExercises(includeArchived);

  const sections = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('de-DE');
    const filtered = needle ? exercises.filter((e) => e.name.toLocaleLowerCase('de-DE').includes(needle)) : exercises;
    return groupByMuscle(filtered).map(({ group, items }) => ({ title: MUSCLE_GROUP_LABELS[group], data: items }));
  }, [exercises, query]);

  return (
    <SectionList
      style={styles.screen}
      contentContainerStyle={styles.content}
      sections={sections}
      keyExtractor={(item) => String(item.id)}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.search}>
            <SymbolView name="magnifyingglass" size={16} tintColor={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Übung suchen"
              placeholderTextColor={colors.textFaint}
              style={styles.searchInput}
              autoCorrect={false}
              clearButtonMode="while-editing"
              returnKeyType="search"
            />
          </View>
          {headerExtra}
        </View>
      }
      renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
      renderItem={({ item, index, section }) => (
        <ListRow
          title={item.name}
          subtitle={subtitle?.(item)}
          value={value?.(item)}
          dimmed={item.archivedAt != null}
          onPress={() => onPress(item)}
          first={index === 0}
          last={index === section.data.length - 1}
        />
      )}
      ListEmptyComponent={
        <EmptyState
          icon="magnifyingglass"
          title="Keine Übung gefunden"
          text={query ? `Nichts passt zu „${query}". ${emptyHint}` : emptyHint}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  header: { gap: spacing.md, paddingTop: spacing.sm },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, ...font.body, color: colors.text, paddingVertical: spacing.md },
});
