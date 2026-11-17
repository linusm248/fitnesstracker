import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ActionSheetIOS, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, EmptyState } from '@/components/ui';
import type { WorkoutSet } from '@/db/schema';
import { formatElapsed, formatVolume, formatWeight, totalVolume, type LoggedSet } from '@/features/workout/calc';
import {
  addSet,
  countOpenSets,
  deleteSet,
  discardWorkout,
  finishWorkout,
  moveWorkoutExercise,
  removeWorkoutExercise,
  setCompleted,
  updateSet,
  useActiveWorkout,
  useWorkoutDetail,
  type WorkoutExerciseDetail,
} from '@/features/workout/repository';
import { SetEditor } from '@/features/workout/SetEditor';
import { useNow } from '@/lib/useNow';
import { colors, font, radius, spacing } from '@/theme';

type Editing = { set: WorkoutSet; title: string } | null;

export default function ActiveWorkoutScreen() {
  const active = useActiveWorkout();
  const detail = useWorkoutDetail(active?.id ?? null);
  const [editing, setEditing] = useState<Editing>(null);

  if (!active || !detail) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ title: 'Training' }} />
        <EmptyState icon="checkmark.circle" title="Kein laufendes Training" text="Starte ein Training auf der Startseite." />
      </View>
    );
  }

  const workoutId = active.id;
  const allSets = detail.exercises.flatMap((e) => e.sets);
  const doneSets = allSets.filter((s) => s.completedAt != null);

  const finish = () => {
    if (doneSets.length === 0) {
      Alert.alert('Noch kein Satz abgehakt', 'Ohne abgehakte Sätze wird nichts gespeichert. Training verwerfen?', [
        { text: 'Weiter trainieren', style: 'cancel' },
        { text: 'Verwerfen', style: 'destructive', onPress: discard },
      ]);
      return;
    }
    const open = countOpenSets(workoutId);
    const doFinish = () => {
      finishWorkout(workoutId);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace({ pathname: '/workout/summary/[id]', params: { id: String(workoutId) } });
    };
    Alert.alert(
      'Training beenden?',
      open > 0
        ? `${open} ${open === 1 ? 'Satz ist' : 'Sätze sind'} nicht abgehakt und ${open === 1 ? 'wird' : 'werden'} nicht gespeichert.`
        : 'Alle Sätze sind abgehakt.',
      [
        { text: 'Weiter trainieren', style: 'cancel' },
        { text: 'Beenden', onPress: doFinish },
      ],
    );
  };

  const discard = () => {
    discardWorkout(workoutId);
    router.back();
  };

  const confirmDiscard = () =>
    Alert.alert('Training verwerfen?', 'Alle Sätze dieses Trainings werden gelöscht.', [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Verwerfen', style: 'destructive', onPress: discard },
    ]);

  return (
    <>
      <Stack.Screen
        options={{
          title: active.name,
          headerLeft: () => (
            <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Minimieren" accessibilityRole="button">
              <SymbolView name="chevron.down" size={20} tintColor={colors.accent} />
            </Pressable>
          ),
          headerRight: () => (
            <Pressable onPress={finish} hitSlop={12} accessibilityRole="button">
              <Text style={styles.finishLabel}>Beenden</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Header startedAt={active.startedAt} done={doneSets.length} total={allSets.length} volume={totalVolume(doneSets)} />

        {detail.exercises.length === 0 ? (
          <EmptyState icon="dumbbell" title="Leeres Training" text="Füge deine erste Übung hinzu." />
        ) : null}

        {detail.exercises.map((exercise, index) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            isFirst={index === 0}
            isLast={index === detail.exercises.length - 1}
            onEditSet={(set, label) => setEditing({ set, title: `${exercise.name} · ${label}` })}
          />
        ))}

        <Button
          label="+ Übung hinzufügen"
          onPress={() => router.push({ pathname: '/pick-exercise', params: { target: 'workout', id: String(workoutId) } })}
        />
        <View style={styles.footer}>
          <Button label="Training beenden" variant="primary" onPress={finish} />
          <Button label="Training verwerfen" variant="danger" onPress={confirmDiscard} />
        </View>
      </ScrollView>

      {editing ? (
        <SetEditor
          key={editing.set.id}
          set={editing.set}
          title={editing.title}
          onClose={() => setEditing(null)}
          onDelete={() => {
            deleteSet(editing.set.id);
            setEditing(null);
          }}
          onSave={(values, complete) => {
            updateSet(editing.set.id, values);
            if (complete) {
              setCompleted(editing.set.id, true);
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}

function Header({ startedAt, done, total, volume }: { startedAt: number; done: number; total: number; volume: number }) {
  const now = useNow();
  return (
    <View style={styles.header}>
      <Stat label="Dauer" value={formatElapsed(now - startedAt)} />
      <Stat label="Sätze" value={`${done}/${total}`} />
      <Stat label="Volumen" value={formatVolume(volume)} />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/** Beschriftung der Sätze: Aufwärmsätze „A", Arbeitssätze fortlaufend 1, 2, 3 … */
function setLabels(sets: readonly WorkoutSet[]): string[] {
  let working = 0;
  return sets.map((s) => (s.isWarmup ? 'A' : String(++working)));
}

function formatPrevious(previous: LoggedSet | undefined): string {
  if (!previous || previous.reps === 0) return '–';
  return `${formatWeight(previous.weightKg)} × ${previous.reps}`;
}

function ExerciseCard({
  exercise,
  isFirst,
  isLast,
  onEditSet,
}: {
  exercise: WorkoutExerciseDetail;
  isFirst: boolean;
  isLast: boolean;
  onEditSet: (set: WorkoutSet, label: string) => void;
}) {
  const labels = setLabels(exercise.sets);

  const openMenu = () => {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: exercise.name,
        options: ['Nach oben', 'Nach unten', 'Übung entfernen', 'Abbrechen'],
        destructiveButtonIndex: 2,
        cancelButtonIndex: 3,
        disabledButtonIndices: [...(isFirst ? [0] : []), ...(isLast ? [1] : [])],
      },
      (index) => {
        if (index === 0) moveWorkoutExercise(exercise.id, -1);
        if (index === 1) moveWorkoutExercise(exercise.id, 1);
        if (index === 2) {
          const done = exercise.sets.filter((s) => s.completedAt != null).length;
          if (done === 0) {
            removeWorkoutExercise(exercise.id);
            return;
          }
          Alert.alert(`„${exercise.name}" entfernen?`, `${done} abgehakte ${done === 1 ? 'Satz geht' : 'Sätze gehen'} verloren.`, [
            { text: 'Abbrechen', style: 'cancel' },
            { text: 'Entfernen', style: 'destructive', onPress: () => removeWorkoutExercise(exercise.id) },
          ]);
        }
      },
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {exercise.name}
        </Text>
        <Pressable onPress={openMenu} hitSlop={10} accessibilityLabel="Weitere Aktionen" accessibilityRole="button">
          <SymbolView name="ellipsis.circle" size={22} tintColor={colors.textMuted} />
        </Pressable>
      </View>

      <View style={styles.columns}>
        <Text style={[styles.columnLabel, styles.colSet]}>Satz</Text>
        <Text style={[styles.columnLabel, styles.colPrev]}>Vorher</Text>
        <Text style={[styles.columnLabel, styles.colValue]}>kg</Text>
        <Text style={[styles.columnLabel, styles.colValue]}>Wdh.</Text>
        <View style={styles.colCheck} />
      </View>

      {exercise.sets.map((set, index) => {
        const done = set.completedAt != null;
        return (
          <View key={set.id} style={[styles.setRow, done && styles.setRowDone]}>
            <Pressable
              onPress={() => onEditSet(set, labels[index] === 'A' ? 'Aufwärmsatz' : `Satz ${labels[index]}`)}
              accessibilityRole="button"
              accessibilityLabel={`Satz ${labels[index]} bearbeiten`}
              style={({ pressed }) => [styles.setMain, pressed && styles.pressed]}>
              <Text style={[styles.setLabel, styles.colSet, set.isWarmup && styles.warmupLabel]}>{labels[index]}</Text>
              <Text style={[styles.prevText, styles.colPrev]} numberOfLines={1}>
                {formatPrevious(exercise.previous[index])}
              </Text>
              <Text style={[styles.valueText, styles.colValue, set.weightKg === 0 && styles.placeholder]}>
                {set.weightKg > 0 ? formatWeight(set.weightKg) : '–'}
              </Text>
              <Text style={[styles.valueText, styles.colValue, set.reps === 0 && styles.placeholder]}>
                {set.reps > 0 ? set.reps : '–'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (!done && set.reps === 0) {
                  onEditSet(set, labels[index] === 'A' ? 'Aufwärmsatz' : `Satz ${labels[index]}`);
                  return;
                }
                setCompleted(set.id, !done);
                if (!done) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }}
              hitSlop={8}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={`Satz ${labels[index]} abhaken`}
              style={[styles.colCheck, styles.check, done && styles.checkDone]}>
              <SymbolView name="checkmark" size={16} tintColor={done ? colors.onAccent : colors.textFaint} weight="bold" />
            </Pressable>
          </View>
        );
      })}

      <Pressable onPress={() => addSet(exercise.id)} accessibilityRole="button" style={({ pressed }) => [styles.addSet, pressed && styles.pressed]}>
        <Text style={styles.addSetLabel}>+ Satz</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl * 2 },
  pressed: { opacity: 0.6 },
  finishLabel: { ...font.body, fontWeight: '600', color: colors.accent },
  header: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 22, fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
  statLabel: { ...font.caption, color: colors.textMuted },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.sm,
  },
  cardTitle: { ...font.heading, color: colors.accent, flex: 1 },
  columns: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xs },
  columnLabel: { ...font.caption, color: colors.textMuted },
  colSet: { width: 40, textAlign: 'center' },
  colPrev: { flex: 1, textAlign: 'center' },
  colValue: { width: 64, textAlign: 'center' },
  colCheck: { width: 44, marginLeft: spacing.xs },
  setRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.sm, paddingHorizontal: spacing.xs },
  setRowDone: { backgroundColor: colors.accentSoft },
  setMain: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  setLabel: { ...font.body, fontWeight: '600', color: colors.text },
  warmupLabel: { color: colors.textMuted },
  prevText: { ...font.small, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  valueText: { fontSize: 18, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
  placeholder: { color: colors.textFaint },
  check: {
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.accent },
  addSet: { alignItems: 'center', paddingVertical: spacing.md, marginTop: spacing.xs },
  addSetLabel: { ...font.body, color: colors.accent, fontWeight: '600' },
  footer: { gap: spacing.md, marginTop: spacing.lg },
});
