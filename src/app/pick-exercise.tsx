import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { ExerciseSectionList } from '@/features/exercises/ExerciseSectionList';
import { MUSCLE_GROUP_LABELS } from '@/features/exercises/muscleGroups';
import { addExerciseToTemplate } from '@/features/templates/repository';
import { addExerciseToWorkout } from '@/features/workout/repository';
import { colors, font } from '@/theme';

/**
 * Übungsauswahl als Modal. Ziel über Parameter:
 * `/pick-exercise?target=template&id=3` oder `?target=workout&id=12`.
 */
export default function PickExerciseScreen() {
  const { target, id } = useLocalSearchParams<{ target: 'template' | 'workout'; id: string }>();
  const targetId = Number(id);

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Übung hinzufügen',
          headerLeft: () => (
            <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
              <Text style={{ ...font.body, color: colors.accent }}>Abbrechen</Text>
            </Pressable>
          ),
        }}
      />
      <ExerciseSectionList
        includeArchived={false}
        subtitle={(item) => MUSCLE_GROUP_LABELS[item.muscleGroup]}
        emptyHint="Neue Übungen legst du unter Mehr → Übungen an."
        onPress={(exercise) => {
          if (target === 'template') addExerciseToTemplate(targetId, exercise.id);
          else addExerciseToWorkout(targetId, exercise.id);
          void Haptics.selectionAsync();
          router.back();
        }}
      />
    </>
  );
}
