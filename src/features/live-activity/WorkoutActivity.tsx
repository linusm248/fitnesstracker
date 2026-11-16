import { HStack, Image, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  font,
  foregroundStyle,
  frame,
  monospacedDigit,
  multilineTextAlignment,
  padding,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets';

/**
 * Inhalt der Live-Aktivität. Zeiten sind Millisekunden seit 1970, weil die Props
 * als JSON an die Widget-Erweiterung gehen und dort erst wieder zu Daten werden.
 */
export type WorkoutActivityProps = {
  title: string;
  /** Zeile unter dem Titel, z. B. „Bankdrücken · Satz 2/4". */
  subtitle: string;
  startedAt: number;
  restStartedAt: number | null;
  restEndsAt: number | null;
};

/**
 * Läuft NICHT in der App, sondern als Text in der Widget-Erweiterung. Deshalb gilt
 * innerhalb der Funktion: keine Hooks, kein Zugriff auf Werte von außerhalb.
 * Komponenten und Modifier stehen dort als globale Namen bereit.
 *
 * Die Timer zählt iOS selbst (dateStyle="timer" bzw. timerInterval); die App muss
 * dafür nicht laufen.
 */
const WorkoutActivity = (props: WorkoutActivityProps, _environment: LiveActivityEnvironment) => {
  'widget';

  const accent = '#C6F432';
  const muted = '#9AA1AD';
  const started = new Date(props.startedAt);
  const rest =
    props.restStartedAt != null && props.restEndsAt != null
      ? { lower: new Date(props.restStartedAt), upper: new Date(props.restEndsAt) }
      : null;

  return {
    banner: (
      <VStack alignment="leading" spacing={8} modifiers={[padding({ all: 16 })]}>
        <HStack spacing={8}>
          <Image systemName="dumbbell.fill" size={16} color={accent} />
          <Text modifiers={[font({ size: 16, weight: 'semibold' })]}>{props.title}</Text>
          <Spacer />
          <Text
            date={started}
            dateStyle="timer"
            modifiers={[
              font({ size: 16, weight: 'medium' }),
              monospacedDigit(),
              foregroundStyle(muted),
              frame({ maxWidth: 80, alignment: 'trailing' }),
              multilineTextAlignment('trailing'),
            ]}
          />
        </HStack>
        <Text modifiers={[font({ size: 13 }), foregroundStyle(muted)]}>{props.subtitle}</Text>
        {rest ? (
          <HStack spacing={12}>
            <Text modifiers={[font({ size: 13 }), foregroundStyle(muted)]}>Pause</Text>
            <ProgressView timerInterval={rest} countsDown modifiers={[tint(accent)]} />
            <Text
              timerInterval={rest}
              countsDown
              modifiers={[
                font({ size: 28, weight: 'bold', design: 'rounded' }),
                monospacedDigit(),
                foregroundStyle(accent),
                frame({ maxWidth: 90, alignment: 'trailing' }),
                multilineTextAlignment('trailing'),
              ]}
            />
          </HStack>
        ) : null}
      </VStack>
    ),

    compactLeading: (
      <Text
        date={started}
        dateStyle="timer"
        modifiers={[
          font({ size: 14, weight: 'medium' }),
          monospacedDigit(),
          frame({ maxWidth: 52, alignment: 'leading' }),
        ]}
      />
    ),

    compactTrailing: rest ? (
      <Text
        timerInterval={rest}
        countsDown
        modifiers={[
          font({ size: 14, weight: 'bold' }),
          monospacedDigit(),
          foregroundStyle(accent),
          frame({ maxWidth: 44, alignment: 'trailing' }),
          multilineTextAlignment('trailing'),
        ]}
      />
    ) : (
      <Image systemName="dumbbell.fill" size={14} color={accent} />
    ),

    minimal: rest ? (
      <Text
        timerInterval={rest}
        countsDown
        modifiers={[
          font({ size: 12, weight: 'bold' }),
          monospacedDigit(),
          foregroundStyle(accent),
          frame({ maxWidth: 36 }),
          multilineTextAlignment('center'),
        ]}
      />
    ) : (
      <Image systemName="dumbbell.fill" size={12} color={accent} />
    ),

    expandedLeading: (
      <VStack alignment="leading" spacing={2} modifiers={[padding({ leading: 4 })]}>
        <Text modifiers={[font({ size: 12 }), foregroundStyle(muted)]}>Training</Text>
        <Text
          date={started}
          dateStyle="timer"
          modifiers={[
            font({ size: 22, weight: 'semibold', design: 'rounded' }),
            monospacedDigit(),
            frame({ maxWidth: 110, alignment: 'leading' }),
          ]}
        />
      </VStack>
    ),

    expandedTrailing: rest ? (
      <VStack alignment="trailing" spacing={2} modifiers={[padding({ trailing: 4 })]}>
        <Text modifiers={[font({ size: 12 }), foregroundStyle(muted)]}>Pause</Text>
        <Text
          timerInterval={rest}
          countsDown
          modifiers={[
            font({ size: 22, weight: 'bold', design: 'rounded' }),
            monospacedDigit(),
            foregroundStyle(accent),
            frame({ maxWidth: 90, alignment: 'trailing' }),
            multilineTextAlignment('trailing'),
          ]}
        />
      </VStack>
    ) : null,

    expandedBottom: (
      <VStack alignment="leading" spacing={6} modifiers={[padding({ horizontal: 4, bottom: 4 })]}>
        <Text modifiers={[font({ size: 14, weight: 'medium' })]}>{props.title}</Text>
        <Text modifiers={[font({ size: 12 }), foregroundStyle(muted)]}>{props.subtitle}</Text>
        {rest ? <ProgressView timerInterval={rest} countsDown modifiers={[tint(accent)]} /> : null}
      </VStack>
    ),
  };
};

export default createLiveActivity<WorkoutActivityProps>('WorkoutActivity', WorkoutActivity);
