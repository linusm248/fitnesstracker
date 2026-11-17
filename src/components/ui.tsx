import { SymbolView } from 'expo-symbols';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, font, radius, spacing } from '@/theme';

type SymbolName = ComponentProps<typeof SymbolView>['name'];

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title.toLocaleUpperCase('de-DE')}</Text>;
}

/** Zeile in einer gruppierten Liste, optional mit Symbol, Zusatztext und Pfeil. */
export function ListRow({
  title,
  subtitle,
  value,
  icon,
  onPress,
  showChevron = true,
  dimmed = false,
  first = false,
  last = false,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  icon?: SymbolName;
  onPress?: () => void;
  showChevron?: boolean;
  dimmed?: boolean;
  first?: boolean;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [
        styles.row,
        first && styles.rowFirst,
        last && styles.rowLast,
        pressed && styles.rowPressed,
      ]}>
      {icon ? <SymbolView name={icon} size={20} tintColor={colors.accent} style={styles.rowIcon} /> : null}
      <View style={[styles.rowText, !last && styles.rowDivider]}>
        <View style={styles.rowTitles}>
          <Text style={[styles.rowTitle, dimmed && styles.dimmed]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.rowSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {value ? <Text style={styles.rowValue}>{value}</Text> : null}
        {onPress && showChevron ? (
          <SymbolView name="chevron.right" size={13} tintColor={colors.textFaint} />
        ) : null}
      </View>
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  variant = 'secondary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        (pressed || disabled) && styles.pressed,
      ]}>
      <Text
        style={[
          styles.buttonLabel,
          variant === 'primary' && styles.buttonLabelPrimary,
          variant === 'danger' && styles.buttonLabelDanger,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}>
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

/** Wert mit „−"/„+"-Knöpfen, z. B. für die Pausendauer. */
export function Stepper({
  value,
  onDecrement,
  onIncrement,
  decrementLabel = '−',
  incrementLabel = '+',
}: {
  value: string;
  onDecrement: () => void;
  onIncrement: () => void;
  decrementLabel?: string;
  incrementLabel?: string;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        onPress={onDecrement}
        accessibilityRole="button"
        accessibilityLabel="Verringern"
        style={({ pressed }) => [styles.stepperButton, pressed && styles.pressed]}>
        <Text style={styles.stepperButtonLabel}>{decrementLabel}</Text>
      </Pressable>
      <Text style={styles.stepperValue}>{value}</Text>
      <Pressable
        onPress={onIncrement}
        accessibilityRole="button"
        accessibilityLabel="Erhöhen"
        style={({ pressed }) => [styles.stepperButton, pressed && styles.pressed]}>
        <Text style={styles.stepperButtonLabel}>{incrementLabel}</Text>
      </Pressable>
    </View>
  );
}

export function EmptyState({ icon, title, text }: { icon: SymbolName; title: string; text: string }) {
  return (
    <View style={styles.empty}>
      <SymbolView name={icon} size={44} tintColor={colors.textFaint} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  sectionHeader: {
    ...font.caption,
    color: colors.textMuted,
    letterSpacing: 0.6,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    marginHorizontal: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingLeft: spacing.lg,
    minHeight: 52,
  },
  rowFirst: { borderTopLeftRadius: radius.md, borderTopRightRadius: radius.md },
  rowLast: { borderBottomLeftRadius: radius.md, borderBottomRightRadius: radius.md },
  rowPressed: { backgroundColor: colors.surfaceRaised },
  rowIcon: { width: 24, height: 24, marginRight: spacing.md },
  rowText: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingRight: spacing.lg,
    alignSelf: 'stretch',
  },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowTitles: { flex: 1, gap: 2 },
  rowTitle: { ...font.body, color: colors.text },
  rowSubtitle: { ...font.small, color: colors.textMuted },
  rowValue: { ...font.body, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  dimmed: { color: colors.textFaint },
  button: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonLabel: { ...font.body, fontWeight: '600', color: colors.text },
  buttonLabelPrimary: { color: colors.onAccent },
  buttonLabelDanger: { color: colors.danger },
  pressed: { opacity: 0.6 },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.surfaceRaised,
  },
  chipSelected: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipLabel: { ...font.small, color: colors.text },
  chipLabelSelected: { color: colors.accent, fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stepperButton: {
    minWidth: 56,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  stepperButtonLabel: { ...font.body, fontWeight: '600', color: colors.text },
  stepperValue: {
    minWidth: 72,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
  emptyTitle: { ...font.heading, color: colors.text, textAlign: 'center' },
  emptyText: { ...font.small, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
});
