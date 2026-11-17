import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import type { WorkoutSet } from '@/db/schema';
import { colors, font, radius, spacing } from '@/theme';

import { clampReps, clampWeight, formatWeight, parseReps, parseWeight, WEIGHT_STEP_KG } from './calc';

export type SetEditorResult = { weightKg: number; reps: number; isWarmup: boolean };

/**
 * Großflächiger Editor für einen Satz: Gewicht in 2,5-kg-Schritten, Wiederholungen
 * in 1er-Schritten oder per Tastatur. Gedacht für schnelle Bedienung im Studio.
 */
export function SetEditor({
  set,
  title,
  onSave,
  onDelete,
  onClose,
}: {
  set: WorkoutSet;
  title: string;
  onSave: (values: SetEditorResult, complete: boolean) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [weightText, setWeightText] = useState(set.weightKg > 0 ? formatWeight(set.weightKg) : '');
  const [repsText, setRepsText] = useState(set.reps > 0 ? String(set.reps) : '');
  const [isWarmup, setIsWarmup] = useState(set.isWarmup);

  const weight = parseWeight(weightText) ?? 0;
  const reps = parseReps(repsText) ?? 0;

  const stepWeight = (delta: number) => setWeightText(formatWeight(clampWeight(weight + delta)));
  const stepReps = (delta: number) => setRepsText(String(clampReps(reps + delta)));

  const save = (complete: boolean) => onSave({ weightKg: weight, reps, isWarmup }, complete);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={() => save(false)}>
      <Pressable style={styles.backdrop} onPress={() => save(false)} accessibilityLabel="Schließen" />
      <KeyboardAvoidingView behavior="padding" style={styles.sheetWrapper}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
          <View style={styles.handle} />
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>

          <Text style={styles.label}>Gewicht (kg)</Text>
          <View style={styles.valueRow}>
            <StepButton label={`−${formatWeight(WEIGHT_STEP_KG)}`} onPress={() => stepWeight(-WEIGHT_STEP_KG)} />
            <TextInput
              value={weightText}
              onChangeText={setWeightText}
              keyboardType="decimal-pad"
              selectTextOnFocus
              placeholder="0"
              placeholderTextColor={colors.textFaint}
              style={styles.valueInput}
              accessibilityLabel="Gewicht in Kilogramm"
            />
            <StepButton label={`+${formatWeight(WEIGHT_STEP_KG)}`} onPress={() => stepWeight(WEIGHT_STEP_KG)} />
          </View>

          <Text style={styles.label}>Wiederholungen</Text>
          <View style={styles.valueRow}>
            <StepButton label="−1" onPress={() => stepReps(-1)} />
            <TextInput
              value={repsText}
              onChangeText={setRepsText}
              keyboardType="number-pad"
              selectTextOnFocus
              placeholder="0"
              placeholderTextColor={colors.textFaint}
              style={styles.valueInput}
              accessibilityLabel="Wiederholungen"
            />
            <StepButton label="+1" onPress={() => stepReps(1)} />
          </View>

          <View style={styles.warmupRow}>
            <View style={styles.warmupText}>
              <Text style={styles.warmupTitle}>Aufwärmsatz</Text>
              <Text style={styles.warmupHint}>Zählt nicht für Volumen, Statistik und Rekorde.</Text>
            </View>
            <Switch
              value={isWarmup}
              onValueChange={setIsWarmup}
              trackColor={{ true: colors.accent, false: colors.surfaceRaised }}
            />
          </View>

          <View style={styles.actions}>
            <Button
              label={set.completedAt != null ? 'Speichern' : 'Speichern und abhaken'}
              variant="primary"
              onPress={() => save(set.completedAt == null)}
            />
            <View style={styles.secondaryActions}>
              <View style={styles.flex}>
                <Button label="Satz löschen" variant="danger" onPress={onDelete} />
              </View>
              <View style={styles.flex}>
                <Button label="Abbrechen" onPress={onClose} />
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function StepButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}>
      <Text style={styles.stepLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheetWrapper: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  title: { ...font.heading, color: colors.text, textAlign: 'center' },
  label: { ...font.small, color: colors.textMuted, marginTop: spacing.sm },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  valueInput: {
    flex: 1,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  stepButton: {
    width: 72,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: { ...font.body, fontWeight: '600', color: colors.accent },
  pressed: { opacity: 0.6 },
  warmupRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  warmupText: { flex: 1, gap: 2 },
  warmupTitle: { ...font.body, color: colors.text },
  warmupHint: { ...font.caption, color: colors.textMuted },
  actions: { gap: spacing.md, marginTop: spacing.md },
  secondaryActions: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
