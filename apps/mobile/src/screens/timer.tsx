import {
  Button,
  CheckerField,
  Icon,
  IconButton,
  Surface,
  Text,
  TimerDial,
  formatClock,
  layout,
  radii,
  tones,
} from '@dialed/native-ui';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { home } from '@/navigation';

import { brewLength, methodById, type Method } from '@/data/sample';
import { useBrewTimer } from '@/hooks/use-brew-timer';

export default function TimerScreen() {
  const { method: id } = useLocalSearchParams<{ method: string }>();
  const method = methodById(id ?? '');
  const router = useRouter();
  const close = () => (router.canDismiss() ? router.dismissAll() : router.replace(home));

  if (!method) return <UnknownMethod onClose={close} />;
  return (
    <Timer
      method={method}
      onClose={close}
      onFinish={(elapsed) =>
        router.replace({ pathname: '/taste/[method]', params: { method: method.id, time: String(Math.round(elapsed)) } })
      }
    />
  );
}

function Timer({ method, onClose, onFinish: finish }: { method: Method; onClose: () => void; onFinish: (elapsed: number) => void }) {
  // The screen stays on for the whole brew. Deactivating can race activation (web, Android): don't throw.
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const timer = useBrewTimer();
  const { elapsed, phase } = timer;

  const onFinish = () => finish(elapsed);
  const total = brewLength(method);
  const done = elapsed >= total;
  const index = done ? method.steps.length : Math.max(0, method.steps.findIndex((s) => elapsed < s.end));
  const step = method.steps[index];
  const next = method.steps[index + 1];

  // 280 on most phones; smaller on narrow or short screens so the sheet never covers the step.
  const dial = Math.round(Math.max(200, Math.min(280, width - 2 * layout.gutter, height * 0.34)));

  const label =
    phase === 'ready'
      ? `First: ${step!.kind}`
      : step
        ? `${step.kind}, ${formatClock(Math.ceil(step.end - elapsed))} left`
        : 'Done';

  return (
    <Surface tone="green" style={{ flex: 1 }}>
      <StatusBar style="light" />
      <CheckerField id="m-timer-bg" running={phase === 'running'} />

      <View style={{ flex: 1, paddingTop: insets.top, paddingHorizontal: layout.gutter }}>
        <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton icon="close" label="Close timer" onPress={onClose} />
          <View
            style={{
              flexShrink: 1,
              marginHorizontal: 8,
              height: 34,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingLeft: 10,
              paddingRight: 14,
              borderRadius: radii.full,
              backgroundColor: tones.green.overlay,
            }}>
            <Icon name={method.kind} size={20} />
            <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
              {method.name} · your usual
            </Text>
          </View>
          {/* Balances the close button so the pill stays centred. */}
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
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, paddingHorizontal: 4 }}>
          <Text variant="meta" tabular>
            {next ? `Up next at ${formatClock(next.start)}` : done ? 'Up next' : `Up next at ${formatClock(total)}`}
          </Text>
          <Text variant="bodyLarge" color="strong" numberOfLines={1} style={{ flexShrink: 1 }}>
            {next ? next.action : done ? 'Taste it' : 'Serve'}
          </Text>
        </View>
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
            <Button variant="primary" size="lg" icon="check" onPress={onFinish} style={{ flex: 1 }}>
              Finish brew
            </Button>
          </View>
        )}
      </Surface>
    </Surface>
  );
}

function UnknownMethod({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Surface tone="cream" style={{ flex: 1, paddingTop: insets.top + 56, paddingHorizontal: layout.gutter, gap: 16 }}>
      <Text variant="title" role="heading">
        That brew method isn’t set up.
      </Text>
      <Button onPress={onClose} style={{ alignSelf: 'flex-start' }}>
        Back to Home
      </Button>
    </Surface>
  );
}
