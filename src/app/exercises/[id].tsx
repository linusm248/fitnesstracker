import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Chip, Stepper } from '@/components/ui';
import type { Exercise } from '@/db/schema';
import { MUSCLE_GROUP_LABELS, MUSCLE_GROUPS, type MuscleGroup } from '@/features/exercises/muscleGroups';
import { buildDeletePrompt } from '@/features/exercises/deletePrompt';
import {
  createExercise,
  deleteExercise,
  getExerciseUsage,
  setExerciseArchived,
  updateExercise,
  useExercise,
} from '@/features/exercises/repository';
import { clampRestSec, DEFAULT_REST_SEC, NAME_MAX_LENGTH, REST_STEP_SEC } from '@/features/exercises/validation';
import { formatSeconds } from '@/lib/format';
import { colors, font, radius, spacing } from '@/theme';

/** Anlegen (`/exercises/new`) und Bearbeiten (`/exercises/<id>`) einer Übung. */
export default function ExerciseEditScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const isNew = params.id === 'new';
  const id = isNew ? null : Number(params.id);
  const existing = useExercise(id);

  if (!isNew && !existing) {
    // Live-Abfrage lädt noch (oder die Übung gibt es nicht mehr).
    return <View style={styles.screen} />;
  }
  return <ExerciseForm key={existing?.id ?? 'new'} exercise={existing} />;
}

function ExerciseForm({ exercise }: { exercise: Exercise | undefined }) {
  const [name, setName] = useState(exercise?.name ?? '');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | null>(exercise?.muscleGroup ?? null);
  const [restSec, setRestSec] = useState(exercise?.defaultRestSec ?? DEFAULT_REST_SEC);
  const [error, setError] = useState<string | null>(null);
  const archived = exercise?.archivedAt != null;

  const save = () => {
    const input = { name, muscleGroup: muscleGroup ?? '', defaultRestSec: restSec };
    const result = exercise ? updateExercise(exercise.id, input) : createExercise(input);
    if (result.ok) {
      router.back();
    } else {
      setError(result.error);
    }
  };

  const toggleArchive = () => {
    if (!exercise) return;
    if (archived) {
      setExerciseArchived(exercise.id, false);
      router.back();
      return;
    }
    Alert.alert(
      'Übung archivieren?',
      'Sie verschwindet aus der Auswahl. Vergangene Trainings und Statistiken behalten sie. Du kannst sie jederzeit wiederherstellen.',
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Archivieren',
          style: 'destructive',
          onPress: () => {
            setExerciseArchived(exercise.id, true);
            router.back();
          },
        },
      ],
    );
  };

  const confirmDelete = () => {
    if (!exercise) return;
    const prompt = buildDeletePrompt(exercise.name, getExerciseUsage(exercise.id), archived);
    Alert.alert(prompt.title, prompt.message, [
      { text: 'Abbrechen', style: 'cancel' },
      ...(prompt.offerArchive
        ? [
            {
              text: 'Stattdessen archivieren',
              onPress: () => {
                setExerciseArchived(exercise.id, true);
                router.back();
              },
            },
          ]
        : []),
      {
        text: prompt.destructiveLabel,
        style: 'destructive' as const,
        onPress: () => {
          deleteExercise(exercise.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <Stack.Screen
        options={{
          title: exercise ? 'Übung bearbeiten' : 'Neue Übung',
          headerLeft: () => (
            <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
              <Text style={styles.headerAction}>Abbrechen</Text>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable onPress={save} hitSlop={12} accessibilityRole="button">
              <Text style={[styles.headerAction, styles.headerActionStrong]}>Sichern</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Name</Text>
        <TextInput
          value={name}
          onChangeText={(text) => {
            setName(text);
            setError(null);
          }}
          placeholder="z. B. Bankdrücken (Langhantel)"
          placeholderTextColor={colors.textFaint}
          style={styles.input}
          maxLength={NAME_MAX_LENGTH}
          autoFocus={!exercise}
          autoCapitalize="sentences"
          returnKeyType="done"
        />

        <Text style={styles.label}>Muskelgruppe</Text>
        <View style={styles.chips}>
          {MUSCLE_GROUPS.map((group) => (
            <Chip
              key={group}
              label={MUSCLE_GROUP_LABELS[group]}
              selected={muscleGroup === group}
              onPress={() => {
                setMuscleGroup(group);
                setError(null);
              }}
            />
          ))}
        </View>

        <Text style={styles.label}>Standardpause</Text>
        <View style={styles.restCard}>
          <Stepper
            value={formatSeconds(restSec)}
            decrementLabel={`−${REST_STEP_SEC}s`}
            incrementLabel={`+${REST_STEP_SEC}s`}
            onDecrement={() => setRestSec((s) => clampRestSec(s - REST_STEP_SEC))}
            onIncrement={() => setRestSec((s) => clampRestSec(s + REST_STEP_SEC))}
          />
          <Text style={styles.hint}>Gilt, wenn du die Pause nach einem Satz startest.</Text>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.actions}>
          <Button label="Sichern" variant="primary" onPress={save} />
          {exercise ? (
            <>
              <Button label={archived ? 'Wiederherstellen' : 'Archivieren'} onPress={toggleArchive} />
              <Button label="Löschen" variant="danger" onPress={confirmDelete} />
            </>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxl },
  headerAction: { ...font.body, color: colors.accent },
  headerActionStrong: { fontWeight: '600' },
  label: { ...font.small, color: colors.textMuted, marginTop: spacing.md },
  input: {
    ...font.body,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  restCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  hint: { ...font.caption, color: colors.textMuted, textAlign: 'center' },
  error: { ...font.small, color: colors.danger, marginTop: spacing.md },
  actions: { gap: spacing.md, marginTop: spacing.xl },
});
