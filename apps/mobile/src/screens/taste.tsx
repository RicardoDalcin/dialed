import {
  Button,
  ChoiceGroup,
  Composer,
  Icon,
  IconButton,
  StarRating,
  Surface,
  Text,
  Texture,
  formatClock,
  layout,
  radii,
  ratingWords,
  tones,
} from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { home } from '@/navigation';

import { advice, type Acidity, type Body } from '@/data/advice';
import { methodById, methods, type Method } from '@/data/sample';

const acidityOptions = [
  { value: 'sour', label: 'Sour' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'bitter', label: 'Bitter' },
] as const;

const bodyOptions = [
  { value: 'weak', label: 'Weak' },
  { value: 'right', label: 'Right' },
  { value: 'strong', label: 'Strong' },
] as const;

export default function TasteScreen() {
  const { method: id, time } = useLocalSearchParams<{ method: string; time?: string }>();
  const method = methodById(id ?? '') ?? methods[0]!;
  const seconds = Number(time);
  return <Taste method={method} seconds={Number.isFinite(seconds) ? seconds : undefined} />;
}

function Taste({ method, seconds }: { method: Method; seconds?: number }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [rating, setRating] = useState<number | null>(null);
  const [acidity, setAcidity] = useState<Acidity | null>(null);
  const [body, setBody] = useState<Body | null>(null);
  const [note, setNote] = useState('');
  const close = () => (router.canDismiss() ? router.dismissAll() : router.replace(home));

  const reply =
    acidity && body
      ? advice(method, acidity, body)
      : 'Tell me how it tasted and I’ll say what to change next time.';

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: 24 }}>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 420 }}>
            <Texture id="c-taste-bg" fade />
          </View>

          <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <IconButton icon="close" label="Close without saving" onPress={close} />
            <View style={{ flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name={method.kind} size={20} />
              <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
                {method.name}
              </Text>
              {/* The time never truncates; a long brewer name does. */}
              {seconds !== undefined ? (
                <Text variant="label" tabular>
                  · {formatClock(seconds)}
                </Text>
              ) : null}
            </View>
            <Button size="sm" onPress={close}>
              Later
            </Button>
          </View>

          <Text variant="display" role="heading" style={{ marginTop: 18, marginBottom: 16 }}>
            How did that one taste?
          </Text>
          <StarRating value={rating} onChange={setRating} label="How it tasted" />
          <Text variant="label" color="muted" style={{ marginTop: 8 }}>
            {rating ? ratingWords[rating - 1] : 'Tap a star'}
          </Text>

          <Text variant="bodyLarge" style={{ marginTop: 24, marginBottom: 10 }}>
            Was it more…
          </Text>
          <ChoiceGroup options={acidityOptions} value={acidity} onChange={setAcidity} label="Acidity" />
          <Text variant="bodyLarge" style={{ marginTop: 24, marginBottom: 10 }}>
            And the body?
          </Text>
          <ChoiceGroup options={bodyOptions} value={body} onChange={setBody} label="Body" />

          <View style={{ flexDirection: 'row', gap: 12, marginTop: 28, alignItems: 'flex-start' }}>
            {/* The method's own color stands in for "me": the app replying. */}
            <Surface
              tone={method.tone}
              style={{ width: 32, height: 32, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
              <Icon name={method.kind} size={20} color={tones[method.tone].text} />
            </Surface>
            <Text variant="bodyLarge" aria-live="polite" style={{ flex: 1 }}>
              {reply}
            </Text>
          </View>
        </ScrollView>

        <Composer
          value={note}
          onChangeText={setNote}
          placeholder="Add a note…"
          onSend={close}
          sendLabel="Save brew"
          style={{ marginHorizontal: 12, marginBottom: Math.max(insets.bottom, 12) }}
        />
      </KeyboardAvoidingView>
    </Surface>
  );
}
