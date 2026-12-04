// PROTO:brew-loop — the taste screen, saving for real, with dial-in help and three places to land. Delete with src/proto.
// After saving, axis: where you land. Toast (straight back to Home) · Receipt (a page of what changed) · In place (stay, the advice stays in view).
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
  color,
  elevation,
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

import type { Acidity, Body } from '@/data/advice';
import { daysOffRoast, grams, sortBags } from '@/data/format';
import { bagById, methodById, methods, openBags, type Method } from '@/data/sample';
import { home } from '@/navigation';

import { Picker, useVariant } from '../picker';
import { ChoiceSheet } from './choice-sheet';
import { DialIn, dialInNames } from './dial-in';
import { Receipt } from './receipt';
import { chooseBag, getCurrent, recipeLine, saveBrew, useLoop, usualOf, type Saved } from './store';

export const afterNames = ['Toast', 'Receipt', 'In place'] as const;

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

export default function TasteProto() {
  const { method: id, time } = useLocalSearchParams<{ method: string; time?: string }>();
  const method = methodById(id ?? '') ?? methods[0]!;
  const seconds = Number(time);
  return <Taste method={method} seconds={Number.isFinite(seconds) ? seconds : undefined} />;
}

function Taste({ method, seconds }: { method: Method; seconds?: number }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  useLoop();
  const after = useVariant('brew-after');
  const [rating, setRating] = useState<number | null>(null);
  const [acidity, setAcidity] = useState<Acidity | null>(null);
  const [body, setBody] = useState<Body | null>(null);
  const [note, setNote] = useState('');
  const [picking, setPicking] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [receipt, setReceipt] = useState(false);
  const [composerH, setComposerH] = useState(64);
  const close = () => (router.canDismiss() ? router.dismissAll() : router.replace(home));

  const current = getCurrent();
  const brew = current?.methodId === method.id ? current : undefined;
  const recipe = brew?.recipe ?? usualOf(method);
  const bag = brew?.bagId ? bagById(brew.bagId) : undefined;

  const save = (rated: boolean) => {
    const s = saveBrew({
      method,
      bagId: bag?.id,
      recipe,
      seconds,
      rating: rated ? rating : null,
      acidity: rated ? acidity : null,
      body: rated ? body : null,
      note,
    });
    if (after === 0) close();
    else if (after === 1) {
      setSaved(s);
      setReceipt(true);
    } else setSaved(s);
  };
  const undo = () => {
    saved?.undo();
    setSaved(null);
    setReceipt(false);
  };

  if (receipt && saved) {
    return (
      <Receipt
        saved={saved}
        method={method}
        onDone={close}
        onUndo={undo}
        onOpen={() => router.replace({ pathname: '/entry/[id]', params: { id: saved.entry.id } })}
        onRelink={(bagId) => {
          saved.undo();
          setSaved(
            saveBrew({ method, bagId, recipe, seconds, rating, acidity, body, note }),
          );
        }}
      />
    );
  }

  const locked = !!saved;
  const pickerTop = insets.top + 60;

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: 24 + (acidity && body ? 60 : 0) }}>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 420 }}>
            <Texture id="c-taste-bg" fade />
          </View>

          <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <IconButton icon="close" label={saved ? 'Close' : 'Close without saving'} onPress={close} />
            <View style={{ flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name={method.kind} size={20} />
              <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
                {method.name}
              </Text>
              {seconds !== undefined ? (
                <Text variant="label" tabular>
                  · {formatClock(seconds)}
                </Text>
              ) : null}
            </View>
            {saved ? (
              <View style={{ width: 44 }} />
            ) : (
              <Button size="sm" onPress={() => save(false)} accessibilityHint="Saves the brew now and asks how it tasted later">
                Later
              </Button>
            )}
          </View>

          <Text variant="display" role="heading" style={{ marginTop: 18 + 44, marginBottom: 6 }}>
            How did that one taste?
          </Text>
          {/* Which bag and recipe this was: the post-brew screen's step 2 in the PRD. */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, minHeight: 44 }}>
            {bag ? <Surface tone={bag.tone} style={{ width: 16, height: 16, borderRadius: radii.full }} /> : null}
            <Text variant="meta" tabular numberOfLines={1} style={{ flexShrink: 1 }}>
              {bag ? `${bag.short} · ` : 'No bag · '}
              {recipeLine(method, recipe)}
            </Text>
            {locked ? null : (
              <Button variant="plain" size="sm" onPress={() => setPicking(true)}>
                {bag ? 'Change' : 'Pick bag'}
              </Button>
            )}
          </View>

          <View pointerEvents={locked ? 'none' : 'auto'} style={{ opacity: locked ? 0.6 : 1 }}>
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
          </View>

          {acidity && body ? (
            <DialIn method={method} bag={bag} recipe={recipe} rating={rating} acidity={acidity} body={body} />
          ) : (
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 28, alignItems: 'flex-start' }}>
              <Surface
                tone={method.tone}
                style={{ width: 32, height: 32, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
                <Icon name={method.kind} size={20} color={tones[method.tone].text} />
              </Surface>
              <Text variant="bodyLarge" aria-live="polite" style={{ flex: 1 }}>
                Tell me how it tasted and I’ll say what to change next time.
              </Text>
            </View>
          )}
        </ScrollView>

        <View onLayout={(e) => setComposerH(e.nativeEvent.layout.height)}>
          {saved ? (
            <SavedBar saved={saved} onUndo={undo} onDone={close} />
          ) : (
            <Composer
              value={note}
              onChangeText={setNote}
              placeholder="Add a note…"
              onSend={() => save(true)}
              sendLabel="Save brew"
              style={{ marginHorizontal: 12, marginBottom: Math.max(insets.bottom, 12) }}
            />
          )}
        </View>
      </KeyboardAvoidingView>

      <Picker id="brew-after" names={afterNames} top={pickerTop} />
      {acidity && body ? <Picker id="brew-dial-in" names={dialInNames} bottom={composerH + 8} /> : null}

      {picking ? (
        <ChoiceSheet
          title="Which bag was it?"
          options={[
            ...sortBags(openBags).map((b) => ({
              key: b.id,
              title: b.short,
              detail: `${b.roaster} · ${grams(b.left)} left · ${daysOffRoast(b)} days`,
              tone: b.tone,
              selected: b.id === bag?.id,
            })),
            { key: '', title: 'No bag', detail: 'It waits on its page until you pick one', selected: !bag },
          ]}
          onPick={(k) => {
            // The recipe is what was brewed, so it stays.
            chooseBag(k || undefined, true);
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      ) : null}
    </Surface>
  );
}

/** In place: the composer turns into what was saved, with Undo, and Done closes. */
function SavedBar({ saved, onUndo, onDone }: { saved: Saved; onUndo: () => void; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const { bag, leftBefore, leftAfter, entry } = saved;
  return (
    <View
      style={{
        marginHorizontal: 12,
        marginBottom: Math.max(insets.bottom, 12),
        padding: layout.cardPadding,
        paddingTop: 14,
        gap: 12,
        borderRadius: radii.sheet,
        backgroundColor: color.surfaceRaised,
        boxShadow: elevation.floating,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }} aria-live="polite">
          <Text variant="bodyLarge" color="strong">
            {entry.rating ? 'Saved to your Journal' : 'Saved. I’ll ask how it was in 10 minutes'}
          </Text>
          <Text variant="meta" tabular>
            {bag && leftBefore !== undefined && leftAfter !== undefined
              ? `${bag.short}: ${grams(leftBefore)} → ${grams(leftAfter)}`
              : 'No bag yet: pick one from its page in the Journal'}
          </Text>
        </View>
        <Button variant="plain" onPress={onUndo}>
          Undo
        </Button>
      </View>
      <Button variant="primary" size="lg" icon="check" onPress={onDone} style={{ alignSelf: 'stretch' }}>
        Done
      </Button>
    </View>
  );
}

