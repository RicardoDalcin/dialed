// PROTO:log-brew — logging a brew after the fact (the PRD's manual log: a bag is required, the recipe starts
// from the standard one). Delete with src/proto.
// Axis: how much is asked at once. Form (everything on one page) · Repeat (start from a past brew) · Ask (one question per page).
import { Button, Card, Chip, ChoiceGroup, Icon, MethodTile, PressableScale, Surface, Text, TextField, color, formatClock, layout, radii, space, tones } from '@dialed/native-ui';
import { useState } from 'react';
import { View } from 'react-native';

import { daysOffRoast, grams, recipe as recipeWords, sortBags } from '@/data/format';
import { dayLabel, entries, score, type Entry } from '@/data/journal';
import { bagById, brewLength, methods, openBags, useOpenBags } from '@/data/sample';

import { useVariant } from '../picker';
import { usualOf } from '../brew-loop/store';
import { Field, RecipeSteppers, Sheet, Taste, summary, useDraft, useLog, whenOptions, type Draft } from './shared';

export default function LogBrewProto() {
  const v = useVariant('log-brew');
  useOpenBags();
  return v === 0 ? <Form key="f" /> : v === 1 ? <Repeat key="r" /> : <Ask key="a" />;
}

const missing = (d: Draft) => (!d.method ? 'Pick the method you brewed with.' : !d.bagId ? 'Pick the bag. A logged brew needs one.' : undefined);

// --- 1. Form ----------------------------------------------------------------

/** One page with every field, prefilled from the method's standard recipe. */
function Form() {
  const [d, set] = useDraft();
  const [tried, setTried] = useState(false);
  const log = useLog();
  const bags = sortBags(openBags);

  return (
    <Sheet
      title="Log a brew"
      footer={
        <Button variant="primary" size="lg" icon="check" onPress={() => (setTried(true), missing(d) ? null : log(d))} style={{ alignSelf: 'stretch' }}>
          Log brew
        </Button>
      }>
      <Field label="Method" error={tried && !d.method ? 'Pick the method you brewed with.' : undefined}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          {methods.map((m) => (
            <Chip key={m.id} selected={d.method?.id === m.id} onPress={() => set({ method: m })}>
              {m.name}
            </Chip>
          ))}
        </View>
      </Field>
      <Field label="Bag" error={tried && !d.bagId ? 'Pick the bag. A logged brew needs one.' : undefined}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          {bags.map((b) => (
            <Chip key={b.id} selected={d.bagId === b.id} onPress={() => set({ bagId: b.id })}>
              {b.short}
            </Chip>
          ))}
        </View>
      </Field>
      <Field label="When">
        <ChoiceGroup options={whenOptions} value={d.when} onChange={(when) => set({ when })} label="When" />
      </Field>
      {d.method && d.recipe ? (
        <Field label="Recipe">
          <Card style={{ paddingVertical: space[1] }}>
            <RecipeSteppers method={d.method} recipe={d.recipe} onChange={(recipe) => set({ recipe })} />
          </Card>
        </Field>
      ) : null}
      <Field label="How was it">
        <Taste d={d} set={set} />
      </Field>
      <TextField label="Note (optional)" value={d.note} onChangeText={(note) => set({ note })} placeholder="e.g. New filter papers" returnKeyType="done" />
    </Sheet>
  );
}

// --- 2. Repeat --------------------------------------------------------------

/** Most manual logs repeat a recent brew: pick one, change what was different, rate it. */
function Repeat() {
  const [d, set] = useDraft();
  const [tried, setTried] = useState(false);
  const [adjust, setAdjust] = useState(false);
  const [fresh, setFresh] = useState(false);
  const log = useLog();

  // The latest brew of each method and bag pair, newest first.
  const seen = new Set<string>();
  const recent: Entry[] = [];
  for (const e of entries) {
    if (!e.bag || !bagById(e.bag.id)) continue;
    const k = `${e.method.id}|${e.bag.id}`;
    if (seen.has(k)) continue;
    seen.add(k);
    recent.push(e);
    if (recent.length === 5) break;
  }
  const picked = (e: Entry) => d.method?.id === e.method.id && d.bagId === e.bag?.id;

  return (
    <Sheet
      title="Log a brew"
      footer={
        <Button variant="primary" size="lg" icon="check" onPress={() => (setTried(true), missing(d) ? null : log(d))} style={{ alignSelf: 'stretch' }}>
          Log brew
        </Button>
      }>
      <Field label="Same as one of these?" error={tried ? missing(d) : undefined}>
        <Card style={{ paddingVertical: space[1] }}>
          {recent.map((e, i) => (
            <View key={e.id}>
              {i ? <View style={{ height: 1, marginLeft: 36 + space[3], backgroundColor: color.divider }} /> : null}
              <PressableScale
                role="button"
                aria-selected={picked(e)}
                onPress={() => {
                  setFresh(false);
                  set({ method: e.method, bagId: e.bag!.id, recipe: { ...usualOf(e.method), grind: e.grind } });
                }}
                style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                <Surface tone={e.method.tone} style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={e.method.kind} size={20} color={tones[e.method.tone].text} />
                </Surface>
                <View style={{ flex: 1, gap: space[0.5] }}>
                  <Text variant="body" color="strong" numberOfLines={1}>
                    {e.method.name} · {e.bag!.short}
                  </Text>
                  <Text variant="caption" tabular numberOfLines={1}>
                    grind {e.grind} · {e.rating ? `★ ${score(e.rating)}` : 'not rated'} · {/^(Today|Yesterday)$/.test(dayLabel(e.at)) ? dayLabel(e.at).toLowerCase() : dayLabel(e.at)}
                  </Text>
                </View>
                {picked(e) ? <Icon name="check" size={24} /> : null}
              </PressableScale>
            </View>
          ))}
        </Card>
        {fresh ? null : (
          <Button variant="plain" size="sm" onPress={() => (setFresh(true), set({ method: undefined, bagId: undefined }))} style={{ alignSelf: 'flex-start' }}>
            Something else
          </Button>
        )}
      </Field>

      {fresh ? (
        <>
          <Field label="Method">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
              {methods.map((m) => (
                <Chip key={m.id} selected={d.method?.id === m.id} onPress={() => set({ method: m })}>
                  {m.name}
                </Chip>
              ))}
            </View>
          </Field>
          <Field label="Bag">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
              {sortBags(openBags).map((b) => (
                <Chip key={b.id} selected={d.bagId === b.id} onPress={() => set({ bagId: b.id })}>
                  {b.short}
                </Chip>
              ))}
            </View>
          </Field>
        </>
      ) : null}

      {d.method && d.recipe ? (
        <Field label="This time">
          <Card style={{ gap: space[2] }}>
            <Text variant="bodyLarge" tabular>
              {summary(d)}
            </Text>
            <ChoiceGroup options={whenOptions} value={d.when} onChange={(when) => set({ when })} label="When" />
            {adjust ? (
              <RecipeSteppers method={d.method} recipe={d.recipe} onChange={(recipe) => set({ recipe })} />
            ) : (
              <Button variant="plain" size="sm" onPress={() => setAdjust(true)} style={{ alignSelf: 'flex-start' }}>
                Something was different
              </Button>
            )}
          </Card>
        </Field>
      ) : null}
      {d.method ? (
        <Field label="How was it">
          <Taste d={d} set={set} />
        </Field>
      ) : null}
    </Sheet>
  );
}

// --- 3. Ask -----------------------------------------------------------------

/** One question a page, like a conversation: what, which bag, the usual?, how was it. */
function Ask() {
  const [d, set] = useDraft();
  const [step, setStep] = useState(0);
  const [adjust, setAdjust] = useState(false);
  const log = useLog();
  const steps = ['What did you brew?', 'With which bag?', 'The usual recipe?', 'How was it?'] as const;
  const next = () => setStep((s) => Math.min(steps.length - 1, s + 1));

  const footer =
    step === 3 ? (
      <Button variant="primary" size="lg" icon="check" onPress={() => log(d)} style={{ alignSelf: 'stretch' }}>
        Log brew
      </Button>
    ) : step === 2 ? (
      <Button variant="primary" size="lg" icon="arrow" onPress={next} style={{ alignSelf: 'stretch' }}>
        {adjust ? 'That’s it' : 'Yes, the usual'}
      </Button>
    ) : (
      <Text variant="meta" style={{ textAlign: 'center', paddingVertical: space[3] }}>
        {step === 0 ? 'Tap the method you used.' : 'Tap the bag. A logged brew needs one.'}
      </Text>
    );

  return (
    <Sheet title="Log a brew" footer={footer}>
      <View style={{ gap: space[2], marginTop: space[6] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: 44 }}>
          <Text variant="meta" tabular numberOfLines={1} style={{ flex: 1 }}>
            {step + 1} of {steps.length}
            {d.method ? ` · ${summary(d)}` : ''}
          </Text>
          {step > 0 ? (
            <Button variant="plain" size="sm" onPress={() => setStep((x) => x - 1)}>
              Back
            </Button>
          ) : null}
        </View>
        <Text variant="title" role="heading">
          {steps[step]}
        </Text>
      </View>

      {step === 0 ? (
        <View style={{ gap: layout.gap }}>
          {[methods.slice(0, 2), methods.slice(2, 4)].map((row, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: layout.gap }}>
              {row.map((m) => (
                <MethodTile
                  key={m.id}
                  tone={m.tone}
                  texture={m.texture}
                  icon={m.kind}
                  name={m.name}
                  detail={`${recipeWords(m)} · ${formatClock(brewLength(m))}`}
                  onPress={() => {
                    set({ method: m });
                    next();
                  }}
                  style={{ flex: 1 }}
                />
              ))}
            </View>
          ))}
        </View>
      ) : step === 1 ? (
        <Card style={{ paddingVertical: space[1] }}>
          {sortBags(openBags).map((b, i) => (
            <View key={b.id}>
              {i ? <View style={{ height: 1, marginLeft: 28 + space[3], backgroundColor: color.divider }} /> : null}
              <PressableScale
                role="button"
                onPress={() => {
                  set({ bagId: b.id });
                  next();
                }}
                style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                <Surface tone={b.tone} style={{ width: 28, height: 28, borderRadius: radii.full }} />
                <View style={{ flex: 1, gap: space[0.5] }}>
                  <Text variant="body" color="strong" numberOfLines={2}>
                    {b.name}
                  </Text>
                  <Text variant="caption" tabular numberOfLines={1}>
                    {b.roaster} · {grams(b.left)} left · {daysOffRoast(b)} days
                  </Text>
                </View>
                {d.bagId === b.id ? <Icon name="check" size={24} /> : <Icon name="chevron" size={20} />}
              </PressableScale>
            </View>
          ))}
        </Card>
      ) : step === 2 && d.method && d.recipe ? (
        <View style={{ gap: space[3] }}>
          <Card style={{ gap: space[1] }}>
            <Text variant="label" color="accent">
              {d.method.name}’s standard recipe
            </Text>
            {adjust ? (
              <RecipeSteppers method={d.method} recipe={d.recipe} onChange={(recipe) => set({ recipe })} />
            ) : (
              <Text variant="bodyLarge" tabular>
                {grams(d.recipe.dose)} · {grams(d.recipe.water)} · grind {d.recipe.grind}
              </Text>
            )}
          </Card>
          {adjust ? null : (
            <Button onPress={() => setAdjust(true)} style={{ alignSelf: 'flex-start' }}>
              Something was different
            </Button>
          )}
          <ChoiceGroup options={whenOptions} value={d.when} onChange={(when) => set({ when })} label="When" />
        </View>
      ) : (
        <Taste d={d} set={set} />
      )}
    </Sheet>
  );
}
