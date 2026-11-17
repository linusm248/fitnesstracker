import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, EmptyState, SectionHeader } from '@/components/ui';
import type { Workout } from '@/db/schema';
import { createTemplate, useTemplates, type TemplateSummary } from '@/features/templates/repository';
import { formatElapsed } from '@/features/workout/calc';
import { startWorkout, useActiveWorkout, useWorkoutDetail } from '@/features/workout/repository';
import { useNow } from '@/lib/useNow';
import { colors, font, radius, spacing } from '@/theme';

export default function TrainingScreen() {
  const active = useActiveWorkout();
  const templates = useTemplates();

  const start = (templateId: number | null) => {
    if (active) {
      Alert.alert('Es läuft schon ein Training', `„${active.name}" ist noch nicht beendet.`, [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Fortsetzen', onPress: () => router.push('/workout/active') },
      ]);
      return;
    }
    startWorkout(templateId);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.push('/workout/active');
  };

  const newTemplate = () => {
    Alert.prompt(
      'Neue Vorlage',
      'Wie soll sie heißen? (z. B. Push, Pull, Beine)',
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Anlegen',
          onPress: (name?: string) => {
            const id = createTemplate(name ?? '');
            router.push({ pathname: '/template/[id]', params: { id: String(id) } });
          },
        },
      ],
      'plain-text',
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {active ? <ActiveWorkoutCard workout={active} /> : null}

      {!active ? <Button label="Leeres Training starten" variant="primary" onPress={() => start(null)} /> : null}

      <View style={styles.sectionHead}>
        <SectionHeader title="Vorlagen" />
        <Pressable onPress={newTemplate} hitSlop={12} accessibilityRole="button" style={styles.addTemplate}>
          <SymbolView name="plus" size={16} tintColor={colors.accent} />
          <Text style={styles.addTemplateLabel}>Neu</Text>
        </Pressable>
      </View>

      {templates.length === 0 ? (
        <EmptyState
          icon="list.bullet.rectangle"
          title="Noch keine Vorlage"
          text={'Lege Vorlagen wie „Push" oder „Beine" an, um ein Training mit festen Übungen und Satzzahlen zu starten.'}
        />
      ) : (
        <View style={styles.templates}>
          {templates.map((template) => (
            <TemplateCard key={template.id} template={template} onStart={() => start(template.id)} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function ActiveWorkoutCard({ workout }: { workout: Workout }) {
  const now = useNow();
  const detail = useWorkoutDetail(workout.id);
  const allSets = detail?.exercises.flatMap((e) => e.sets) ?? [];
  const done = allSets.filter((s) => s.completedAt != null).length;

  return (
    <Pressable
      onPress={() => router.push('/workout/active')}
      accessibilityRole="button"
      style={({ pressed }) => [styles.activeCard, pressed && styles.pressed]}>
      <View style={styles.activeHeader}>
        <View style={styles.liveDot} />
        <Text style={styles.activeLabel}>TRAINING LÄUFT</Text>
      </View>
      <Text style={styles.activeName} numberOfLines={1}>
        {workout.name}
      </Text>
      <View style={styles.activeStats}>
        <Text style={styles.activeTime}>{formatElapsed(now - workout.startedAt)}</Text>
        <Text style={styles.activeSets}>
          {done}/{allSets.length} Sätze
        </Text>
      </View>
      <Text style={styles.activeAction}>Fortsetzen ›</Text>
    </Pressable>
  );
}

function TemplateCard({ template, onStart }: { template: TemplateSummary; onStart: () => void }) {
  const preview = template.exerciseNames.length
    ? template.exerciseNames.join(' · ')
    : 'Noch keine Übungen – tippen zum Bearbeiten';

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/template/[id]', params: { id: String(template.id) } })}
      accessibilityRole="button"
      style={({ pressed }) => [styles.templateCard, pressed && styles.pressed]}>
      <View style={styles.templateText}>
        <Text style={styles.templateName} numberOfLines={1}>
          {template.name}
        </Text>
        <Text style={styles.templatePreview} numberOfLines={2}>
          {preview}
        </Text>
      </View>
      <Pressable
        onPress={onStart}
        accessibilityRole="button"
        accessibilityLabel={`${template.name} starten`}
        hitSlop={8}
        style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}>
        <SymbolView name="play.fill" size={18} tintColor={colors.onAccent} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  pressed: { opacity: 0.7 },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  addTemplate: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: spacing.sm },
  addTemplateLabel: { ...font.body, color: colors.accent },
  templates: { gap: spacing.md },
  templateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  templateText: { flex: 1, gap: 4 },
  templateName: { ...font.heading, color: colors.text },
  templatePreview: { ...font.small, color: colors.textMuted, lineHeight: 19 },
  startButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeCard: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  activeHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  activeLabel: { ...font.caption, color: colors.accent, fontWeight: '700', letterSpacing: 0.8 },
  activeName: { ...font.title, color: colors.text },
  activeStats: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.lg },
  activeTime: { fontSize: 22, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
  activeSets: { ...font.body, color: colors.textMuted },
  activeAction: { ...font.body, color: colors.accent, fontWeight: '600', marginTop: spacing.sm },
});
