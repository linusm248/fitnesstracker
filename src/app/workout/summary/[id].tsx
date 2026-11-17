import { router, Stack, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Card } from '@/components/ui';
import { formatDuration, formatVolume, formatWeight, type PersonalRecord } from '@/features/workout/calc';
import { getWorkoutSummary, updateTemplateFromWorkout } from '@/features/workout/repository';
import { colors, font, radius, spacing } from '@/theme';

function describeRecord(record: PersonalRecord): string {
  switch (record.kind) {
    case 'weight':
      return `Höchstes Gewicht: ${formatWeight(record.value)} kg (vorher ${formatWeight(record.previous)} kg)`;
    case 'oneRepMax':
      return `Geschätztes 1RM: ${formatWeight(Math.round(record.value * 10) / 10)} kg (vorher ${formatWeight(Math.round(record.previous * 10) / 10)} kg)`;
    case 'reps':
      return `${record.value} Wdh. mit ${formatWeight(record.atWeightKg ?? 0)} kg (vorher max. ${record.previous})`;
  }
}

export default function WorkoutSummaryScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const workoutId = Number(params.id);
  // Einmal beim Öffnen auswerten; spätere Änderungen an der Vorlage sollen die Anzeige nicht verändern.
  const [summary] = useState(() => getWorkoutSummary(workoutId));
  const [templateUpdated, setTemplateUpdated] = useState(false);

  const close = () => router.dismissTo('/');

  if (!summary) {
    return (
      <View style={styles.screen}>
        <Button label="Fertig" variant="primary" onPress={close} />
      </View>
    );
  }

  const started = new Date(summary.startedAt);
  const ended = new Date(summary.endedAt);
  const time = (d: Date) => d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const date = started.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <Stack.Screen options={{ title: 'Geschafft', headerBackVisible: false, gestureEnabled: false }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <SymbolView name="checkmark.seal.fill" size={56} tintColor={colors.accent} />
          <Text style={styles.title}>{summary.name}</Text>
          <Text style={styles.subtitle}>
            {date} · {time(started)}–{time(ended)} Uhr
          </Text>
        </View>

        <View style={styles.stats}>
          <Stat label="Dauer" value={formatDuration(summary.endedAt - summary.startedAt)} />
          <Stat label="Übungen" value={String(summary.exerciseCount)} />
          <Stat label="Sätze" value={String(summary.workingSets)} />
          <Stat label="Volumen" value={formatVolume(summary.volumeKg)} />
        </View>
        {summary.warmupSets > 0 ? (
          <Text style={styles.note}>
            Dazu {summary.warmupSets} {summary.warmupSets === 1 ? 'Aufwärmsatz' : 'Aufwärmsätze'}, nicht im Volumen enthalten.
          </Text>
        ) : null}

        {summary.records.length > 0 ? (
          <Card>
            <View style={styles.recordsHeader}>
              <SymbolView name="trophy.fill" size={20} tintColor={colors.accent} />
              <Text style={styles.cardTitle}>
                {summary.records.length === 1 ? 'Neuer Rekord' : `${summary.records.length} neue Rekorde`}
              </Text>
            </View>
            {summary.records.map((record, index) => (
              <View key={index} style={styles.record}>
                <Text style={styles.recordExercise}>{record.exerciseName}</Text>
                <Text style={styles.recordText}>{describeRecord(record)}</Text>
              </View>
            ))}
          </Card>
        ) : null}

        {summary.templateUpdate ? (
          <Card>
            <Text style={styles.cardTitle}>Vorlage anpassen?</Text>
            <Text style={styles.note}>
              {templateUpdated
                ? `„${summary.templateUpdate.templateName}" ist jetzt auf dem Stand dieses Trainings.`
                : `Du hast Übungen oder Satzzahlen gegenüber „${summary.templateUpdate.templateName}" verändert. Soll die Vorlage so übernommen werden?`}
            </Text>
            {!templateUpdated ? (
              <Button
                label="Vorlage übernehmen"
                onPress={() => {
                  updateTemplateFromWorkout(workoutId);
                  setTemplateUpdated(true);
                }}
              />
            ) : null}
          </Card>
        ) : null}

        <Button label="Fertig" variant="primary" onPress={close} />
      </ScrollView>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  title: { ...font.title, color: colors.text, textAlign: 'center' },
  subtitle: { ...font.small, color: colors.textMuted, textAlign: 'center' },
  stats: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2, paddingHorizontal: 2 },
  statValue: { fontSize: 18, fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
  statLabel: { ...font.caption, color: colors.textMuted },
  note: { ...font.small, color: colors.textMuted, lineHeight: 20 },
  cardTitle: { ...font.heading, color: colors.text },
  recordsHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  record: { gap: 2, paddingTop: spacing.sm },
  recordExercise: { ...font.body, fontWeight: '600', color: colors.accent },
  recordText: { ...font.small, color: colors.text },
});
