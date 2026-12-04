// PROTO:brew-loop — src/screens/timer.tsx with slots for the bag and recipe. Delete with src/proto.
// Only the header pill and the ready-state sheet differ from the real timer.
import {
  Button,
  CheckerField,
  Icon,
  IconButton,
  PressableScale,
  Surface,
  Text,
  TimerDial,
  formatClock,
  layout,
  radii,
  tones,
} from '@dialed/native-ui';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { brewLength, type Method } from '@/data/sample';
import { useBrewTimer } from '@/hooks/use-brew-timer';

export function ProtoTimer({
  method,
  pill,
  onPill,
  pillLabel,
  ready,
  overlay,
  onClose,
  onFinish,
}: {
  method: Method;
  /** The words in the header pill: "V60 · Pink Bourbon". */
  pill: string;
  /** Makes the pill a button. */
  onPill?: () => void;
  pillLabel?: string;
  /** Replaces the "Up next" line while the timer is ready. */
  ready?: ReactNode;
  /** Floats over the whole screen: a choice sheet. */
  overlay?: ReactNode;
  onClose: () => void;
  onFinish: (elapsed: number) => void;
}) {
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const timer = useBrewTimer();
  const { elapsed, phase } = timer;

  const total = brewLength(method);
  const done = elapsed >= total;
  const index = done ? method.steps.length : Math.max(0, method.steps.findIndex((s) => elapsed < s.end));
  const step = method.steps[index];
  const next = method.steps[index + 1];
  const dial = Math.round(Math.max(200, Math.min(280, width - 2 * layout.gutter, height * 0.34)));

  const label =
    phase === 'ready'
      ? `First: ${step!.kind}`
      : step
        ? `${step.kind}, ${formatClock(Math.ceil(step.end - elapsed))} left`
        : 'Done';

  const pillBody = (
    <>
      <Icon name={method.kind} size={20} />
      <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
        {pill}
      </Text>
      {onPill ? (
        <View style={{ transform: [{ rotate: '90deg' }] }}>
          <Icon name="chevron" size={20} />
        </View>
      ) : null}
    </>
  );
  const pillStyle = {
    flexShrink: 1,
    marginHorizontal: 8,
    height: onPill ? 44 : 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 10,
    paddingRight: onPill ? 10 : 14,
    borderRadius: radii.full,
    backgroundColor: tones.green.overlay,
  } as const;

  return (
    <Surface tone="green" style={{ flex: 1 }}>
      <StatusBar style="light" />
      <CheckerField id="m-timer-bg" running={phase === 'running'} />

      <View style={{ flex: 1, paddingTop: insets.top, paddingHorizontal: layout.gutter }}>
        <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton icon="close" label="Close timer" onPress={onClose} />
          {onPill ? (
            <PressableScale role="button" aria-label={pillLabel} onPress={onPill} style={pillStyle}>
              {pillBody}
            </PressableScale>
          ) : (
            <View style={pillStyle}>{pillBody}</View>
          )}
          <View style={{ width: 44 }} />
        </View>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingBottom: 16 }}>
          <TimerDial elapsed={elapsed} total={total} size={dial} />
          <Text variant="label" color="accent" tabular style={{ marginTop: 22, textAlign: 'center' }}>
            {label}
          </Text>
          <Text variant="display" role="heading" aria-live="polite" style={{ textAlign: 'center' }}>
            {step ? step.action : 'Time to serve'}
          </Text>
          <Text variant="body" color="muted" style={{ textAlign: 'center', maxWidth: 300 }}>
            {step ? step.hint : 'Finish the brew to log how it went.'}
          </Text>
        </View>
      </View>

      <Surface
        tone="cream"
        style={{
          marginHorizontal: 8,
          marginBottom: Math.max(insets.bottom, 8),
          padding: layout.cardPadding,
          gap: 14,
          borderRadius: radii.sheet,
        }}>
        {phase === 'ready' && ready ? (
          ready
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, paddingHorizontal: 4 }}>
            <Text variant="meta" tabular>
              {next ? `Up next at ${formatClock(next.start)}` : done ? 'Up next' : `Up next at ${formatClock(total)}`}
            </Text>
            <Text variant="bodyLarge" color="strong" numberOfLines={1} style={{ flexShrink: 1 }}>
              {next ? next.action : done ? 'Taste it' : 'Serve'}
            </Text>
          </View>
        )}
        {phase === 'ready' ? (
          <Button variant="primary" size="lg" icon="play" onPress={timer.start} style={{ alignSelf: 'stretch' }}>
            Start timer
          </Button>
        ) : (
          <View style={{ flexDirection: 'row', gap: layout.gap }}>
            <IconButton
              icon={phase === 'running' ? 'pause' : 'play'}
              label={phase === 'running' ? 'Pause timer' : 'Resume timer'}
              size="lg"
              onPress={phase === 'running' ? timer.pause : timer.resume}
            />
            <Button variant="primary" size="lg" icon="check" onPress={() => onFinish(elapsed)} style={{ flex: 1 }}>
              Finish brew
            </Button>
          </View>
        )}
      </Surface>
      {overlay}
    </Surface>
  );
}
