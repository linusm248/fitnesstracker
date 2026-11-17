import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { ExerciseSectionList } from '@/features/exercises/ExerciseSectionList';
import { formatSeconds } from '@/lib/format';
import { colors, font } from '@/theme';

export default function ExercisesScreen() {
  const [showArchived, setShowArchived] = useState(false);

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
      <ExerciseSectionList
        includeArchived={showArchived}
        onPress={(item) => router.push({ pathname: '/exercises/[id]', params: { id: String(item.id) } })}
        value={(item) => formatSeconds(item.defaultRestSec)}
        subtitle={(item) => (item.archivedAt != null ? 'Archiviert' : item.isCustom ? 'Eigene Übung' : undefined)}
        emptyHint="Über + legst du eine Übung an."
        headerExtra={
          <View style={styles.archivedToggle}>
            <Text style={styles.archivedLabel}>Archivierte anzeigen</Text>
            <Switch
              value={showArchived}
              onValueChange={setShowArchived}
              trackColor={{ true: colors.accent, false: colors.surfaceRaised }}
            />
          </View>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  archivedToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  archivedLabel: { ...font.small, color: colors.textMuted },
});
