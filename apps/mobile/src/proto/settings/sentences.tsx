// PROTO:settings — "Sentences": settings read as a few sentences about how you brew. Each
// highlighted value is a chip; tapping it steps to the next choice. No rows, no switches.
import { Button, Card, Chip, Surface, Text, layout, space } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { Fragment, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBar, useAccount, useExport } from './parts';
import {
  rateLaterWords,
  ratioExample,
  restNames,
  restWords,
  setPrefs,
  setRest,
  tempWords,
  usePrefs,
  type RateLater,
  type Ratio,
  type Rest,
  type RestKey,
} from './prefs';

function nextOf<T>(list: readonly T[], v: T) {
  return list[(list.indexOf(v) + 1) % list.length]!;
}

const ratios: Ratio[] = ['15', '16', '17'];
const delays: RateLater[] = ['5', '10', '20', 'off'];
const rests: Rest[] = ['early', 'usual', 'late'];

export function SentencesVersion({ bottom }: { bottom: number }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const p = usePrefs();
  const acct = useAccount();
  const ex = useExport();
  const cues = p.haptics && p.sound ? 'buzz and chime' : p.haptics ? 'buzz' : p.sound ? 'chime' : 'stay quiet';
  const nextCues = () => {
    // buzz and chime → buzz → chime → quiet → buzz and chime
    if (p.haptics && p.sound) setPrefs({ sound: false });
    else if (p.haptics) setPrefs({ haptics: false, sound: true });
    else if (p.sound) setPrefs({ sound: false });
    else setPrefs({ haptics: true, sound: true });
  };

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: bottom, gap: layout.section }}>
        <TopBar />
        <View style={{ gap: space[2] }}>
          <Text variant="title" role="heading">
            How you brew
          </Text>
          <Text variant="meta">Tap a highlighted value to change it.</Text>
        </View>

        <Sentence>
          {['I weigh in ']}
          <Pick label="Units" onPress={() => setPrefs({ units: p.units === 'metric' ? 'imperial' : 'metric' })}>
            {p.units === 'metric' ? 'grams' : 'ounces'}
          </Pick>
          {[' and heat water to about ', tempWords(p), '.']}
        </Sentence>

        <Sentence>
          {['New recipes start at ']}
          <Pick label="Usual ratio" onPress={() => setPrefs({ ratio: nextOf(ratios, p.ratio) })}>
            {`1:${p.ratio}`}
          </Pick>
          {[`, so ${ratioExample(p)}.`]}
        </Sentence>

        <Sentence>
          {['When I tap Later, remind me to rate it ']}
          <Pick label="Rate later" onPress={() => setPrefs({ rateLater: nextOf(delays, p.rateLater) })}>
            {p.rateLater === 'off' ? 'never' : `after ${rateLaterWords[p.rateLater]}`}
          </Pick>
          {['.']}
        </Sentence>

        <Sentence>
          {['At each step the timer should ']}
          <Pick label="Timer cues" onPress={nextCues}>
            {cues}
          </Pick>
          {['.']}
        </Sentence>

        <View style={{ gap: 12 }}>
          <Text variant="label" role="heading">
            Beans are in their window
          </Text>
          {(Object.keys(restNames) as RestKey[]).map((k) => (
            <Sentence key={k} small>
              {[`${restNames[k]}: `]}
              <Pick label={`${restNames[k]} freshness`} onPress={() => setRest(k, nextOf(rests, p.rest[k]))}>
                {restWords(k, p.rest[k])}
              </Pick>
              {[' off roast.']}
            </Sentence>
          ))}
        </View>

        <Card style={{ gap: 12 }}>
          <Text variant="bodyLarge">
            {acct.account
              ? 'Your brews are backed up with your Apple ID and sync to your other devices.'
              : 'Your brews live on this phone. Sign in to back them up; Dialed works the same without it.'}
          </Text>
          {acct.account ? (
            <Button variant="plain" onPress={() => setPrefs({ account: null })} style={{ alignSelf: 'flex-start' }}>
              Sign out
            </Button>
          ) : (
            <Button variant="primary" onPress={acct.signIn} style={{ alignSelf: 'stretch' }}>
              {acct.busy ? 'Signing in…' : 'Sign in with Apple'}
            </Button>
          )}
        </Card>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip onPress={ex.run}>{ex.busy ? 'Exporting…' : 'Export all data'}</Chip>
          <Chip icon="gear" onPress={() => router.navigate('/gear')}>
            Your gear
          </Chip>
          <Chip onPress={() => router.push('/welcome')}>Show first launch</Chip>
        </View>
        {ex.status ? (
          <Text variant="meta" aria-live="polite">
            {ex.status}
          </Text>
        ) : null}
      </ScrollView>
    </Surface>
  );
}

/** "a b c" → ["a ", "b ", "c"], so each word wraps on its own and keeps its space. */
const words = (t: string) => t.split(' ').map((w, i, all) => (i < all.length - 1 ? `${w} ` : w)).filter(Boolean);

/** A sentence whose words wrap around inline chips. Strings in arrays are words; anything else is a chip. */
function Sentence({ children, small }: { children: ReactNode[]; small?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: 4 }}>
      {children.map((c, i) =>
        Array.isArray(c) ? (
          <Fragment key={i}>
            {words(c.join('')).map((w, j) => (
                <Text key={j} variant={small ? 'body' : 'bodyLarge'} tabular>
                  {w}
                </Text>
              ))}
          </Fragment>
        ) : (
          <Fragment key={i}>{c}</Fragment>
        ),
      )}
    </View>
  );
}

/** The changeable value inside a sentence. */
function Pick({ label, children, onPress }: { label: string; children: string; onPress: () => void }) {
  return (
    <View aria-label={`${label}: ${children}. Tap to change.`} style={{ marginHorizontal: 2 }}>
      <Chip selected onPress={onPress}>
        {children}
      </Chip>
    </View>
  );
}
