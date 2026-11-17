import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { EmptyState, ListRow, SectionHeader } from '@/components/ui';
import { MUSCLE_GROUP_LABELS } from '@/features/exercises/muscleGroups';
import { groupByMuscle, useExercises } from '@/features/exercises/repository';
import { formatSeconds } from '@/lib/format';
import { colors, font, radius, spacing } from '@/theme';

export default function ExercisesScreen() {
  const [query, setQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const exercises = useExercises(showArchived);

  const sections = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('de-DE');
    const filtered = needle
      ? exercises.filter((e) => e.name.toLocaleLowerCase('de-DE').includes(needle))
      : exercises;
    return groupByMuscle(filtered).map(({ group, items }) => ({
      title: MUSCLE_GROUP_LABELS[group],
      data: items,
    }));
  }, [exercises, query]);

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/exercises/new')}
              accessibilityRole="button"
              accessibilityLabel="Neue Übung"
              hitSlop={12}>
              <SymbolView name="plus" size={22} tintColor={colors.accent} />
            </Pressable>
          ),
        }}
      />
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
            <View style={styles.archivedToggle}>
              <Text style={styles.archivedLabel}>Archivierte anzeigen</Text>
              <Switch
                value={showArchived}
                onValueChange={setShowArchived}
                trackColor={{ true: colors.accent, false: colors.surfaceRaised }}
              />
            </View>
          </View>
        }
        renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
        renderItem={({ item, index, section }) => (
          <ListRow
            title={item.name}
            subtitle={item.archivedAt != null ? 'Archiviert' : item.isCustom ? 'Eigene Übung' : undefined}
            value={formatSeconds(item.defaultRestSec)}
            dimmed={item.archivedAt != null}
            onPress={() => router.push({ pathname: '/exercises/[id]', params: { id: String(item.id) } })}
            first={index === 0}
            last={index === section.data.length - 1}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="magnifyingglass"
            title="Keine Übung gefunden"
            text={query ? `Nichts passt zu „${query}". Über + legst du sie neu an.` : 'Über + legst du deine erste Übung an.'}
          />
        }
      />
    </>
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
  archivedToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  archivedLabel: { ...font.small, color: colors.textMuted },
});
