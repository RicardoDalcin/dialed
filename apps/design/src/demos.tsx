import {
  BagCard,
  Button,
  Card,
  CheckerField,
  ChoiceGroup,
  Composer,
  TextField,
  Chip,
  Dock,
  HeroButton,
  Icon,
  IconButton,
  MethodTile,
  StarRating,
  Surface,
  Tag,
  Text,
  Texture,
  TimerDial,
  color,
  elevation,
  layout,
  methodIcons,
  radii,
  ratingWords,
  space,
  tones,
  typeScale,
  uiIcons,
  type IconName,
  type TextVariant,
  type Tone,
} from '@dialed/native-ui';
import { useState, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';

const row: ViewStyle = { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' };

function Frame({ children, caption, tone = 'cream', wide }: { children: ReactNode; caption?: string; tone?: Tone; wide?: boolean }) {
  return (
    <figure className={wide ? 'demo demo-wide' : 'demo'}>
      <Surface tone={tone} style={{ padding: layout.gutter, gap: 16 }}>
        {children}
      </Surface>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

// ---------------------------------------------------------------- overview

function Character() {
  const [bag, setBag] = useState<string | null>(null);
  return (
    <figure className="demo demo-phone">
      <Surface tone="cream" style={{ paddingHorizontal: layout.gutter, paddingTop: 28, paddingBottom: 20 }}>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 420 }}>
          <Texture id="c-home-bg" fade />
        </View>
        <Text variant="meta">Good morning</Text>
        <Text variant="title" role="heading" style={{ marginTop: 6 }}>
          Your Pink Bourbon is 18 days off roast, right in its window. Brew the usual?
        </Text>
        <HeroButton title="Start V60" detail={'15\u00a0g · 250\u00a0g · grind 22'} icon="pourover" style={{ marginTop: 22 }} />
        <Text variant="label" role="heading" style={{ marginTop: layout.section, marginBottom: 12 }}>
          Or pick a method
        </Text>
        <View style={{ flexDirection: 'row', gap: layout.gap }}>
          <MethodTile tone="green" texture="p-v60" icon="pourover" name="V60" detail={'15\u00a0g · 250\u00a0g · 3:00'} style={{ flex: 1 }} />
          <MethodTile tone="orange" texture="p-moka" icon="moka" name="Bialetti Moka Express" detail={'16\u00a0g · 150\u00a0g · 5:00'} style={{ flex: 1 }} />
        </View>
        <Card style={{ marginTop: layout.section, gap: 14 }}>
          <Text variant="bodyLarge">
            {bag ? `Logged it under ${bag}.` : 'You brewed a V60 at 7:42 but didn’t pick a bag. Was it one of these?'}
          </Text>
          <View style={row}>
            {bag ? (
              <Button variant="plain" onPress={() => setBag(null)}>
                Undo
              </Button>
            ) : (
              ['Pink Bourbon', 'Kiamaina AA', 'Not sure'].map((b) => (
                <Chip key={b} onPress={() => setBag(b === 'Not sure' ? 'no bag' : b)}>
                  {b}
                </Chip>
              ))
            )}
          </View>
        </Card>
      </Surface>
    </figure>
  );
}

// ---------------------------------------------------------------- color

const allTones: Tone[] = ['cream', 'soft', 'green', 'blue', 'orange', 'ink'];

function Tones() {
  return (
    <div className="demo demo-wide tone-grid">
      {allTones.map((t) => (
        <Surface key={t} tone={t} style={{ padding: 16, borderRadius: radii.lg, gap: 4, minHeight: 168, boxShadow: t === 'cream' ? elevation.ring : undefined }}>
          <Text variant="label">{t}</Text>
          <Text variant="caption" tabular style={{ marginBottom: 8 }}>
            {tones[t].bg}
          </Text>
          <Text variant="body">default</Text>
          <Text variant="body" color="strong">
            strong
          </Text>
          <Text variant="body" color="muted">
            muted
          </Text>
          <Text variant="body" color="accent">
            accent
          </Text>
        </Surface>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- type

const variants = Object.keys(typeScale) as TextVariant[];
const samples: Record<TextVariant, string> = {
  clock: '2:47',
  figure: '18',
  display: 'Pour to 150 g',
  title: 'How did that one taste?',
  bodyLarge: 'Bright and juicy, a little thin at the end.',
  body: 'Slow spirals from the centre out.',
  button: 'Finish brew',
  label: 'Open bags',
  labelSmall: 'Running low',
  meta: 'Up next · 0:45',
  caption: '15 g · 250 g · 3:00',
  micro: 'Journal',
};

function TypeScale() {
  return (
    <Frame wide>
      {variants.map((v) => {
        const s = typeScale[v];
        return (
          <View key={v} style={{ gap: 4, paddingBottom: 14, borderBottomWidth: 1, borderColor: color.divider }}>
            <Text variant="caption" tabular>
              {v} · {s.fontSize}/{s.lineHeight} · {s.fontFamily.replace('_', ' ')}
            </Text>
            <Text variant={v}>{samples[v]}</Text>
          </View>
        );
      })}
    </Frame>
  );
}

// ---------------------------------------------------------------- layout

function Spacing() {
  return (
    <Frame>
      {Object.entries(space)
        .filter(([, v]) => v > 0)
        .map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text variant="caption" tabular style={{ width: 72 }}>
              {k} · {v}
            </Text>
            <View style={{ width: v * 3, height: 12, borderRadius: 3, backgroundColor: color.accent }} />
          </View>
        ))}
    </Frame>
  );
}

function Radii() {
  return (
    <Frame>
      <View style={row}>
        {(['sm', 'md', 'lg', 'xl', 'sheet', 'full'] as const).map((r) => (
          <View key={r} style={{ alignItems: 'center', gap: 6 }}>
            <View style={{ width: 84, height: 84, borderRadius: radii[r], backgroundColor: color.primary }} />
            <Text variant="caption" tabular>
              {r} · {radii[r]}
            </Text>
          </View>
        ))}
      </View>
    </Frame>
  );
}

function Elevation() {
  return (
    <Frame>
      <View style={[row, { gap: 20 }]}>
        <View
          style={{
            flexDirection: 'row',
            gap: 6,
            padding: 5,
            borderRadius: radii.full,
            backgroundColor: color.surfaceRaised,
            boxShadow: elevation.floating,
          }}>
          {(['home', 'journal', 'beans', 'gear'] as const).map((i, n) => (
            <View
              key={i}
              style={{
                width: 60,
                height: 52,
                borderRadius: radii.full,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: n === 0 ? color.surfaceStrong : 'transparent',
              }}>
              <Icon name={i} />
            </View>
          ))}
        </View>
        <IconButton icon="brew" label="Start a brew" variant="accent" size="lg" floating />
      </View>
      <Text variant="caption">floating: the tab dock and the Brew button</Text>
      <Card style={{ flexDirection: 'row', gap: 8 }}>
        <Chip>With a ring</Chip>
        <Chip selected>Selected</Chip>
      </Card>
      <Text variant="caption">ring: chips on a soft card</Text>
    </Frame>
  );
}

// ---------------------------------------------------------------- surfaces

function Cards() {
  return (
    <div className="demo demo-wide card-grid">
      <Card style={{ gap: 10 }}>
        <Text variant="label" color="accent">
          Best brew
        </Text>
        <Text variant="bodyLarge">V60, 15 g to 250 g, 3:00. Bright and juicy.</Text>
        <Button variant="primary" icon="play" style={{ alignSelf: 'flex-start' }}>
          Brew it again
        </Button>
      </Card>
      <Card tone="green" style={{ gap: 10 }}>
        <Text variant="label" color="accent">
          On a bold tone
        </Text>
        <Text variant="bodyLarge">Text, buttons and tags flip on their own.</Text>
        <View style={row}>
          <Button variant="primary">Primary</Button>
          <Tag tone="positive">Peak</Tag>
        </View>
      </Card>
      <Card tone="orange" style={{ gap: 10 }}>
        <Text variant="label" color="accent">
          On orange
        </Text>
        <Text variant="bodyLarge">Ink text, because cream on orange fails.</Text>
        <View style={row}>
          <Button>Secondary</Button>
          <Tag>Neutral</Tag>
        </View>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- buttons

function ButtonsOn({ tone }: { tone: Tone }) {
  return (
    <Surface tone={tone} style={{ padding: layout.gutter, gap: 14, borderRadius: radii.lg }}>
      <View style={row}>
        <Button variant="primary">Primary</Button>
        <Button>Secondary</Button>
        <Button variant="plain">Plain</Button>
      </View>
      <View style={row}>
        <Button size="sm">Small</Button>
        <Button icon="plus">Medium</Button>
      </View>
      <Button variant="primary" size="lg" icon="check" style={{ alignSelf: 'stretch' }}>
        Finish brew
      </Button>
    </Surface>
  );
}

function Buttons() {
  return (
    <div className="demo demo-wide card-grid">
      <ButtonsOn tone="cream" />
      <ButtonsOn tone="soft" />
      <ButtonsOn tone="green" />
    </div>
  );
}

function IconButtons() {
  return (
    <div className="demo demo-wide card-grid">
      {(['cream', 'green'] as const).map((t) => (
        <Surface key={t} tone={t} style={{ padding: layout.gutter, gap: 14, borderRadius: radii.lg }}>
          <View style={row}>
            <IconButton icon="back" label="Back" />
            <IconButton icon="arrow" label="Send" variant="primary" />
            <IconButton icon="share" label="Share" variant="plain" />
            <IconButton icon="pause" label="Pause" size="lg" />
            <IconButton icon="brew" label="Start a brew" variant="accent" size="lg" floating />
          </View>
        </Surface>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- choices

type Acidity = 'sour' | 'balanced' | 'bitter';
type Strength = 'weak' | 'right' | 'strong';

function Choices() {
  const [acidity, setAcidity] = useState<Acidity | null>(null);
  const [strength, setStrength] = useState<Strength | null>('right');
  return (
    <Frame>
      <Text variant="bodyLarge">How was the acidity?</Text>
      <ChoiceGroup
        label="Acidity"
        value={acidity}
        onChange={setAcidity}
        options={[
          { value: 'sour', label: 'Sour' },
          { value: 'balanced', label: 'Balanced' },
          { value: 'bitter', label: 'Bitter' },
        ]}
      />
      <Text variant="bodyLarge">And the strength?</Text>
      <ChoiceGroup
        label="Strength"
        value={strength}
        onChange={setStrength}
        options={[
          { value: 'weak', label: 'Weak' },
          { value: 'right', label: 'Right' },
          { value: 'strong', label: 'Strong' },
        ]}
      />
    </Frame>
  );
}

function Chips() {
  const [on, setOn] = useState<Record<string, boolean>>({ Washed: true });
  const filters = ['Washed', 'Natural', 'Light roast', 'Decaf'];
  return (
    <div className="demo demo-wide card-grid">
      <Surface tone="cream" style={{ padding: layout.gutter, gap: 10, borderRadius: radii.lg }}>
        <Text variant="caption">Filters: toggles with a selected state</Text>
        <View style={[row, { gap: 8 }]}>
          {filters.map((f) => (
            <Chip key={f} selected={!!on[f]} onPress={() => setOn((s) => ({ ...s, [f]: !s[f] }))}>
              {f}
            </Chip>
          ))}
        </View>
      </Surface>
      <Card style={{ gap: 10 }}>
        <Text variant="caption">Quick replies on a soft card: ring, no state</Text>
        <View style={[row, { gap: 8 }]}>
          <Chip>Kenya Kiambu</Chip>
          <Chip icon="plus">Another bag</Chip>
        </View>
      </Card>
    </div>
  );
}

function Tags() {
  return (
    <div className="demo demo-wide card-grid">
      {(['cream', 'soft', 'green'] as const).map((t) => (
        <Surface key={t} tone={t} style={{ padding: layout.gutter, gap: 8, borderRadius: radii.lg }}>
          <Text variant="caption">on {t}</Text>
          <View style={[row, { gap: 6 }]}>
            <Tag>Light roast</Tag>
            <Tag tone="positive">Peak</Tag>
            <Tag tone="attention">Running low</Tag>
          </View>
        </Surface>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- icons

function IconGrid({ names, size }: { names: IconName[]; size: number }) {
  return (
    <div className="demo demo-wide icon-grid">
      {names.map((n) => (
        <Surface key={n} tone="soft" style={{ alignItems: 'center', gap: 8, paddingVertical: 16, borderRadius: radii.lg }}>
          <Icon name={n} size={size} />
          <Text variant="caption">{n}</Text>
        </Surface>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- texture

function TextureDemo() {
  return (
    <div className="demo demo-wide texture-grid">
      <Surface tone="cream" style={{ borderRadius: radii.lg, overflow: 'hidden', minHeight: 220, padding: 16, justifyContent: 'flex-end', boxShadow: elevation.ring }}>
        <Texture id="c-home-bg" fade />
        <Text variant="label">Tonal on cream</Text>
        <Text variant="caption">c-home-bg, with fade</Text>
      </Surface>
      <BagCard tone="green" texture="m-bag-0" days={18} state="m-bag-0" name="Tonal on a bold card" detail="Text sits on it" style={{ width: 'auto' }} />
      <MethodTile tone="green" texture="p-v60" icon="pourover" name="Full contrast" detail="p-v60, text in a solid band" />
      <Surface tone="orange" style={{ borderRadius: radii.lg, overflow: 'hidden', minHeight: 220 }}>
        <Texture id="p-bag-hero" />
      </Surface>
    </div>
  );
}

// ---------------------------------------------------------------- tiles and hero

function HeroButtons() {
  return (
    <div className="demo demo-wide card-grid">
      <Surface tone="cream" style={{ padding: layout.gutter, borderRadius: radii.lg, boxShadow: elevation.ring }}>
        <HeroButton title="Start V60" detail={'15\u00a0g · 250\u00a0g · grind 22'} icon="pourover" />
      </Surface>
      <Surface tone="soft" style={{ padding: layout.gutter, borderRadius: radii.lg }}>
        <HeroButton title="Brew this again" detail="Brew No. 7 · balanced and sweet" icon="play" />
      </Surface>
    </div>
  );
}

const tileMethods = [
  { tone: 'green', texture: 'p-v60', icon: 'pourover', name: 'V60', detail: '15\u00a0g · 250\u00a0g · 3:00' },
  { tone: 'blue', texture: 'p-aero', icon: 'other', name: 'AeroPress', detail: '17\u00a0g · 220\u00a0g · 2:30' },
  { tone: 'orange', texture: 'p-moka', icon: 'moka', name: 'Bialetti Moka Express', detail: '16\u00a0g · 150\u00a0g · 5:00' },
  { tone: 'ink', texture: 'p-espresso', icon: 'espresso', name: 'Espresso', detail: '18\u00a0g → 36\u00a0g · 0:28' },
] as const;

function MethodTiles() {
  return (
    <figure className="demo demo-phone">
      <Surface tone="cream" style={{ padding: layout.gutter, gap: layout.gap }}>
        {[tileMethods.slice(0, 2), tileMethods.slice(2)].map((pair, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: layout.gap }}>
            {pair.map((m) => (
              <MethodTile key={m.name} {...m} style={{ flex: 1 }} />
            ))}
          </View>
        ))}
      </Surface>
      <figcaption>A row stretches both tiles to the taller one, so a two-line name never breaks the grid.</figcaption>
    </figure>
  );
}

function BagCards() {
  return (
    <div className="demo demo-wide">
      <Surface tone="cream" style={{ padding: layout.gutter }}>
        <View style={{ flexDirection: 'row', gap: layout.gap, flexWrap: 'wrap' }}>
          <BagCard tone="green" texture="m-bag-0" days={18} state="In its window" stateTone="positive" name="Pink Bourbon, Thermal Shock Natural" detail={'Friedhats · 142\u00a0g left'} />
          <BagCard tone="blue" texture="m-bag-1" days={9} state="Still resting" name="Kiamaina AA" detail={'Tim Wendelboe · 198\u00a0g left'} />
          <BagCard tone="orange" texture="m-bag-2" days={31} state="Almost out" name="Gatomboya Washed SL28/SL34" detail={'Sey Coffee · 14\u00a0g left'} />
        </View>
      </Surface>
    </div>
  );
}

// ---------------------------------------------------------------- navigation

const dockTabs = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'journal', label: 'Journal', icon: 'journal' },
  { key: 'beans', label: 'Beans', icon: 'beans' },
  { key: 'gear', label: 'Gear', icon: 'gear' },
] as const;

const dockMethods = [
  { key: 'v60', label: 'V60', icon: 'pourover', tone: 'green' },
  { key: 'aero', label: 'AeroPress', icon: 'other', tone: 'blue' },
  { key: 'moka', label: 'Bialetti Moka Express', icon: 'moka', tone: 'orange' },
  { key: 'espresso', label: 'Espresso', icon: 'espresso', tone: 'ink' },
] as const;

function DockDemo() {
  const [active, setActive] = useState<(typeof dockTabs)[number]['key']>('home');
  const [last, setLast] = useState('Tap the Brew button, or hold it.');
  return (
    <figure className="demo demo-phone">
      <Surface tone="cream" style={{ height: 460, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 200 }}>
          <Texture id="c-home-bg" fade />
        </View>
        <Text variant="title" style={{ padding: layout.gutter, paddingTop: 28 }}>
          {last}
        </Text>
        <Dock
          tabs={dockTabs}
          active={active}
          onTabPress={setActive}
          action={{
            icon: 'brew',
            label: 'Start V60',
            onPress: () => setLast('Starting V60, the usual.'),
            menu: { options: dockMethods, onPick: (k) => setLast(`Starting ${dockMethods.find((m) => m.key === k)?.label}.`) },
          }}
        />
      </Surface>
      <figcaption>Hold the orange button, then slide to a method and let go. Or let go first and click one.</figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------- timer

function TimerDemo() {
  const [paused, setPaused] = useState(false);
  return (
    <figure className="demo demo-phone">
      <Surface tone="green" style={{ paddingTop: 28, overflow: 'hidden' }}>
        <CheckerField id="m-timer-bg" running={!paused} />
        <View style={{ alignItems: 'center', gap: 4, paddingHorizontal: layout.gutter, paddingBottom: 24 }}>
          <TimerDial elapsed={52} total={180} />
          <Text variant="label" color="accent" tabular style={{ marginTop: 22 }}>
            First pour, 0:23 left
          </Text>
          <Text variant="display" role="heading" style={{ textAlign: 'center' }}>
            {'Pour to 150 g'}
          </Text>
          <Text variant="body" color="muted" style={{ textAlign: 'center' }}>
            Slow spirals from the centre out.
          </Text>
        </View>
        <Surface tone="cream" style={{ margin: 8, padding: layout.cardPadding, gap: 14, borderRadius: radii.sheet }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 4 }}>
            <Text variant="meta" tabular>
              Up next at 1:15
            </Text>
            <Text variant="bodyLarge" color="strong">
              {'Pour to 250 g'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: layout.gap }}>
            <IconButton icon={paused ? 'play' : 'pause'} label={paused ? 'Resume timer' : 'Pause timer'} size="lg" onPress={() => setPaused(!paused)} />
            <Button variant="primary" size="lg" icon="check" style={{ flex: 1 }}>
              Finish brew
            </Button>
          </View>
        </Surface>
      </Surface>
      <figcaption>On web the field is a still frame; on a phone it drifts on the GPU while the brew runs.</figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------- rating and notes

function RatingDemo() {
  const [rating, setRating] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <figure className="demo demo-phone">
      <Surface tone="cream" style={{ padding: layout.gutter, gap: 8 }}>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 260 }}>
          <Texture id="c-taste-bg" fade />
        </View>
        <Text variant="display" style={{ marginBottom: 8 }}>
          How did that one taste?
        </Text>
        <StarRating value={rating} onChange={setRating} label="How it tasted" />
        <Text variant="label" color="muted">
          {rating ? ratingWords[rating - 1] : 'Tap a star'}
        </Text>
        <Text variant="body" color="muted" style={{ marginTop: 16, minHeight: 25 }}>
          {saved ?? ' '}
        </Text>
        <Composer
          value={note}
          onChangeText={setNote}
          placeholder="Add a note…"
          sendLabel="Save brew"
          onSend={() => setSaved(`Saved${rating ? ` with ${rating} star${rating > 1 ? 's' : ''}` : ''}${note ? `: “${note}”` : '.'}`)}
        />
      </Surface>
    </figure>
  );
}

// ---------------------------------------------------------------- forms

function TextFieldDemo() {
  const [roaster, setRoaster] = useState('');
  const [origin, setOrigin] = useState('');
  const [tried, setTried] = useState(false);
  return (
    <figure className="demo demo-phone">
      <Surface tone="cream" style={{ padding: layout.gutter, gap: layout.section }}>
        <TextField
          label="Roaster"
          value={roaster}
          onChangeText={setRoaster}
          placeholder="Who roasted it"
          autoCapitalize="words"
          error={tried && !roaster.trim() ? 'Add who roasted it.' : undefined}
        />
        <TextField label="Origin (optional)" value={origin} onChangeText={setOrigin} placeholder="e.g. Huila, Colombia" hint="Region, then country." />
        <Button variant="primary" onPress={() => setTried(true)} style={{ alignSelf: 'stretch' }}>
          Add to shelf
        </Button>
      </Surface>
      <figcaption>Tap Add with the roaster empty: the error shows, then clears as you type.</figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------- registry

const demos: Record<string, () => ReactNode> = {
  character: Character,
  tones: Tones,
  'type-scale': TypeScale,
  spacing: Spacing,
  radii: Radii,
  elevation: Elevation,
  cards: Cards,
  buttons: Buttons,
  'icon-buttons': IconButtons,
  choices: Choices,
  chips: Chips,
  tags: Tags,
  'ui-icons': () => <IconGrid names={Object.keys(uiIcons) as IconName[]} size={24} />,
  'method-icons': () => <IconGrid names={Object.keys(methodIcons) as IconName[]} size={28} />,
  texture: TextureDemo,
  'hero-button': HeroButtons,
  'method-tiles': MethodTiles,
  'bag-cards': BagCards,
  dock: DockDemo,
  timer: TimerDemo,
  rating: RatingDemo,
  'text-field': TextFieldDemo,
};

export function Demo({ name }: { name: string }) {
  const Component = demos[name];
  if (!Component) return <p className="missing">Missing demo: {name}</p>;
  return <Component />;
}
