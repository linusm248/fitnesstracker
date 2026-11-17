import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ActionSheetIOS, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, EmptyState } from '@/components/ui';
import { MUSCLE_GROUP_LABELS } from '@/features/exercises/muscleGroups';
import {
  deleteTemplate,
  MAX_TARGET_SETS,
  MIN_TARGET_SETS,
  moveTemplateItem,
  removeTemplateItem,
  renameTemplate,
  setTargetSets,
  useTemplate,
  type TemplateItem,
} from '@/features/templates/repository';
import { getActiveWorkout, startWorkout } from '@/features/workout/repository';
import { colors, font, radius, spacing } from '@/theme';

export default function TemplateScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Number(params.id);
  const data = useTemplate(id);

  if (!data) return <View style={styles.screen} />;
  const { template, items } = data;

  const start = () => {
    const active = getActiveWorkout();
    if (active) {
      Alert.alert('Es läuft schon ein Training', `„${active.name}" ist noch nicht beendet.`, [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Fortsetzen', onPress: () => router.push('/workout/active') },
      ]);
      return;
    }
    startWorkout(id);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/workout/active');
  };

  const confirmDelete = () => {
    Alert.alert(
      `„${template.name}" löschen?`,
      'Nur die Vorlage wird gelöscht. Trainings, die du damit gemacht hast, bleiben erhalten.',
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Löschen',
          style: 'destructive',
          onPress: () => {
            router.back();
            deleteTemplate(id);
          },
        },
      ],
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Vorlage' }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <NameField key={template.id} initial={template.name} onCommit={(name) => renameTemplate(id, name)} />

        {items.length === 0 ? (
          <EmptyState
            icon="dumbbell"
            title="Noch keine Übungen"
            text="Füge die Übungen in der Reihenfolge hinzu, in der du sie trainierst, und lege die Satzzahl fest."
          />
        ) : (
          <View style={styles.items}>
            {items.map((item, index) => (
              <TemplateItemRow key={item.id} item={item} isFirst={index === 0} isLast={index === items.length - 1} />
            ))}
          </View>
        )}

        <Button
          label="+ Übung hinzufügen"
          onPress={() => router.push({ pathname: '/pick-exercise', params: { target: 'template', id: String(id) } })}
        />

        <View style={styles.footer}>
          <Button label="Training starten" variant="primary" onPress={start} />
          <Button label="Vorlage löschen" variant="danger" onPress={confirmDelete} />
        </View>
      </ScrollView>
    </>
  );
}

function NameField({ initial, onCommit }: { initial: string; onCommit: (name: string) => void }) {
  const [name, setName] = useState(initial);
  return (
    <TextInput
      value={name}
      onChangeText={setName}
      onEndEditing={() => (name.trim() ? onCommit(name) : setName(initial))}
      placeholder="Name der Vorlage"
      placeholderTextColor={colors.textFaint}
      style={styles.nameInput}
      returnKeyType="done"
      maxLength={40}
    />
  );
}

function TemplateItemRow({ item, isFirst, isLast }: { item: TemplateItem; isFirst: boolean; isLast: boolean }) {
  const openMenu = () => {
    const options = ['Nach oben', 'Nach unten', 'Entfernen', 'Abbrechen'];
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: item.name,
        options,
        destructiveButtonIndex: 2,
        cancelButtonIndex: 3,
        disabledButtonIndices: [...(isFirst ? [0] : []), ...(isLast ? [1] : [])],
      },
      (index) => {
        if (index === 0) moveTemplateItem(item.id, -1);
        if (index === 1) moveTemplateItem(item.id, 1);
        if (index === 2) removeTemplateItem(item.id);
      },
    );
  };

  return (
    <View style={styles.itemRow}>
      <View style={styles.itemText}>
        <Text style={styles.itemName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.itemGroup}>{MUSCLE_GROUP_LABELS[item.muscleGroup]}</Text>
      </View>
      <View style={styles.setsStepper}>
        <Pressable
          onPress={() => setTargetSets(item.id, item.targetSets - 1)}
          disabled={item.targetSets <= MIN_TARGET_SETS}
          hitSlop={6}
          accessibilityLabel="Einen Satz weniger"
          style={({ pressed }) => [styles.miniButton, pressed && styles.pressed]}>
          <Text style={styles.miniButtonLabel}>−</Text>
        </Pressable>
        <Text style={styles.setsValue}>{item.targetSets} Sätze</Text>
        <Pressable
          onPress={() => setTargetSets(item.id, item.targetSets + 1)}
          disabled={item.targetSets >= MAX_TARGET_SETS}
          hitSlop={6}
          accessibilityLabel="Einen Satz mehr"
          style={({ pressed }) => [styles.miniButton, pressed && styles.pressed]}>
          <Text style={styles.miniButtonLabel}>+</Text>
        </Pressable>
      </View>
      <Pressable onPress={openMenu} hitSlop={10} accessibilityLabel="Weitere Aktionen" accessibilityRole="button">
        <SymbolView name="ellipsis" size={20} tintColor={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  pressed: { opacity: 0.6 },
  nameInput: {
    ...font.title,
    color: colors.text,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  items: { gap: spacing.sm },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  itemText: { flex: 1, gap: 2 },
  itemName: { ...font.body, color: colors.text },
  itemGroup: { ...font.caption, color: colors.textMuted },
  setsStepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  miniButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniButtonLabel: { ...font.body, fontWeight: '700', color: colors.accent },
  setsValue: { ...font.small, color: colors.text, minWidth: 58, textAlign: 'center', fontVariant: ['tabular-nums'] },
  footer: { gap: spacing.md, marginTop: spacing.xl },
});
