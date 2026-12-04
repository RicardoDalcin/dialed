// PROTO:first-launch — "One page": every question on a single screen as chips, answered in
// any order, with one button at the end. Nothing to page through; nothing is required.
import { Button, Card, Chip, EdgeFade, Surface, Text, TextField, Texture, layout, space } from '@dialed/native-ui';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { brewers, brewerById, grinderCatalog, listWords, toggleBrewer, updateSetup, useSetup } from './catalog';
import { useLeave } from './shared';

export function OnePageVersion({ bottom }: { bottom: number }) {
  const insets = useSafeAreaInsets();
  const leave = useLeave();
  const setup = useSetup();
  const [other, setOther] = useState(setup.customGrinder !== '');
  const [scanNow, setScanNow] = useState<boolean | null>(null);
  const [footerH, setFooterH] = useState(0);

  const names = setup.brewers.map((id) => brewerById(id)!.name);
  const grinder = other ? setup.customGrinder.trim() : grinderCatalog.find((g) => g.id === setup.grinder)?.name;
  // The summary reads back what you picked, so the button says exactly what happens.
  const summary = [
    names.length ? `${listWords(names)}${names.length === 1 ? ' gets' : ' each get'} a starter recipe` : null,
    grinder ? `grind settings are on the ${grinder}` : null,
  ]
    .filter(Boolean)
    .join(', and ');

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flex: 1 }}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingTop: insets.top + 56,
              paddingHorizontal: layout.gutter,
              paddingBottom: footerH + layout.section,
              gap: layout.section,
            }}>
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 480 }}>
              <Texture id="c-home-bg" fade />
            </View>
            <View style={{ gap: space[2] }}>
              <Text variant="meta">Welcome to Dialed</Text>
              <Text variant="title" role="heading">
                Tell me what’s on your counter, and we’ll get to the coffee.
              </Text>
            </View>

            <Question title="I brew with" hint="Pick all you own.">
              {brewers.map((b) => (
                <Chip key={b.id} icon={b.icon} selected={setup.brewers.includes(b.id)} onPress={() => toggleBrewer(b.id)}>
                  {b.name}
                </Chip>
              ))}
            </Question>

            <Question title="I grind on a" hint="Optional. It gives grind numbers a scale.">
              {grinderCatalog.map((g) => (
                <Chip
                  key={g.id}
                  selected={!other && setup.grinder === g.id}
                  onPress={() => {
                    setOther(false);
                    updateSetup({ grinder: setup.grinder === g.id ? null : g.id, customGrinder: '' });
                  }}>
                  {g.name}
                </Chip>
              ))}
              <Chip
                icon="plus"
                selected={other}
                onPress={() => {
                  setOther(!other);
                  updateSetup({ grinder: null });
                }}>
                Another
              </Chip>
            </Question>
            {other ? (
              <TextField
                label="Grinder"
                value={setup.customGrinder}
                onChangeText={(t) => updateSetup({ customGrinder: t })}
                placeholder="e.g. Kingrinder K6"
                autoCapitalize="words"
                returnKeyType="done"
                autoFocus
              />
            ) : null}

            <Card style={{ gap: 12 }}>
              <Text variant="bodyLarge">Got a bag open? I can read the label and track how fresh it is.</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Chip icon="scan" selected={scanNow === true} onPress={() => setScanNow(scanNow === true ? null : true)}>
                  Scan it next
                </Chip>
                <Chip selected={scanNow === false} onPress={() => setScanNow(scanNow === false ? null : false)}>
                  Later
                </Chip>
              </View>
            </Card>
          </ScrollView>

          {/* Before the footer is measured, solid is 0 and EdgeFade repeats a stop key. */}
          {footerH > 0 ? <EdgeFade edge="bottom" solid={footerH} /> : null}
          <View
            onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}
            style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: layout.gutter, paddingBottom: bottom, gap: space[2] }}>
            {summary ? (
              <Text variant="meta" style={{ textAlign: 'center' }} aria-live="polite">
                {summary[0]!.toUpperCase() + summary.slice(1)}.
              </Text>
            ) : null}
            <Button
              variant="primary"
              size="lg"
              icon={scanNow ? 'scan' : 'arrow'}
              onPress={scanNow ? leave.scan : leave.home}
              style={{ alignSelf: 'stretch' }}>
              {scanNow ? 'Scan my bag' : names.length || grinder ? 'Start brewing' : 'Skip for now'}
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Surface>
  );
}

function Question({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 2 }}>
        <Text variant="label" role="heading">
          {title}
        </Text>
        <Text variant="meta">{hint}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  );
}
