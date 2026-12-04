// PROTO:insights — "Ask": no report up front. Questions as chips; each one you tap is answered
// from your log in a sentence and a small chart, and stacks up like a conversation.
import { Button, Card, Chip, Surface, Text, layout, space } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform, ScrollView, View, type ScrollViewInstance } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { findings, ratedCount, type Finding } from './findings';
import { Bars, TopBar } from './parts';

// On web, reanimated's `entering` leaves the element hidden; skip it there.
const enter = Platform.OS !== 'web' ? FadeInDown.duration(250).reduceMotion(ReduceMotion.System) : undefined;

export function AskVersion({ bottom }: { bottom: number }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scroll = useRef<ScrollViewInstance>(null);
  const [asked, setAsked] = useState<Finding['key'][]>([]);
  const left = findings.filter((f) => !asked.includes(f.key));

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView
        ref={scroll}
        onContentSizeChange={() => asked.length && scroll.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: bottom, gap: layout.section }}>
        <TopBar />
        <View style={{ gap: space[2] }}>
          <Text variant="title" role="heading">
            Ask your log
          </Text>
          <Text variant="body" color="muted">
            Answers come from your {ratedCount} rated brews, nowhere else.
          </Text>
        </View>

        {asked.map((k) => {
          const f = findings.find((x) => x.key === k)!;
          const best = f.groups.find((g) => g.brews.length)?.brews[0];
          return (
            <Animated.View key={k} entering={enter} style={{ gap: 8 }}>
              <Text variant="label" color="accent" style={{ alignSelf: 'flex-end', textAlign: 'right' }}>
                {f.question}
              </Text>
              <Card style={{ gap: 14 }}>
                <Text variant="bodyLarge" aria-live="polite">
                  {f.sentence}
                </Text>
                <Bars groups={f.groups} limit={3} />
                {best ? (
                  <Button
                    variant="plain"
                    onPress={() => router.push({ pathname: '/entry/[id]', params: { id: best.id } })}
                    style={{ alignSelf: 'flex-start' }}>
                    Open the best one
                  </Button>
                ) : null}
              </Card>
            </Animated.View>
          );
        })}

        {left.length ? (
          <View style={{ gap: 12 }}>
            {asked.length ? (
              <Text variant="label" role="heading">
                Ask another
              </Text>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {left.map((f) => (
                <Chip key={f.key} onPress={() => setAsked([...asked, f.key])}>
                  {f.question}
                </Chip>
              ))}
            </View>
          </View>
        ) : (
          <Button onPress={() => setAsked([])} style={{ alignSelf: 'flex-start' }}>
            Start over
          </Button>
        )}
      </ScrollView>
    </Surface>
  );
}
