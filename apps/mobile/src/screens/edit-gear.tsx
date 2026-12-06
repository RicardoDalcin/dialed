// Editing a grinder, brewer, kettle or scale, opened from the "…" menu on its page. Only what you'd fix later:
// its name, a grinder's range, a brewer's grinder.
'use no memo'; // Reads gear straight from the in-memory store; useGearVersion re-renders it, so no compiler memo.
import { Button, Chip, EdgeFade, SheetHeader, Surface, Text, TextField, layout, space, useSheetHeader } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { grinders, kit, other, updateGrinder, updateKit, updateMethod, updateOther, useGearVersion } from '@/data/gear';
import { methodById } from '@/data/sample';

const num = (s: string) => (s.trim() === '' || Number.isNaN(Number(s)) ? undefined : Number(s));

export default function EditGearScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  useGearVersion();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/gear'));
  const g = grinders.find((x) => x.id === id);
  const m = methodById(id ?? '');
  const o = other.find((x) => x.id === id);

  // One form for all three: the fields depend on what it is.
  const [name, setName] = useState(g?.name ?? (m ? (kit[m.id]?.brewer ?? m.name) : (o?.name ?? '')));
  const [short, setShort] = useState(m?.name ?? '');
  const [kind, setKind] = useState(g?.kind ?? o?.kind ?? '');
  const [min, setMin] = useState(String(g?.min ?? 0));
  const [max, setMax] = useState(String(g?.max ?? 10));
  const [grinder, setGrinder] = useState(m ? kit[m.id]?.grinder : undefined);
  const [tried, setTried] = useState(false);

  const errors = {
    name: !name.trim() ? 'Add a name.' : undefined,
    short: m && !short.trim() ? 'Add a short name, for the timer and Home.' : undefined,
    range: g && !(num(max)! > num(min)!) ? 'The finest setting has to be below the coarsest.' : undefined,
  };
  const show = (k: keyof typeof errors) => (tried ? errors[k] : undefined);

  const save = () => {
    if (Object.values(errors).some(Boolean)) return setTried(true);
    if (g) updateGrinder(g.id, { name: name.trim(), kind: kind.trim() || g.kind, min: num(min)!, max: num(max)! });
    else if (m) {
      updateKit(m.id, { brewer: name.trim(), ...(grinder ? { grinder } : {}) });
      updateMethod(m.id, { name: short.trim() });
    } else if (o) updateOther(o.id, { name: name.trim(), kind: kind.trim() || o.kind });
    close();
  };

  if (!g && !m && !o) {
    return (
      <Surface tone="cream" style={{ flex: 1, padding: layout.gutter, paddingTop: 120, gap: space[4] }}>
        <Text variant="title" role="heading">
          That isn’t in your gear any more.
        </Text>
        <Button onPress={close} style={{ alignSelf: 'flex-start' }}>
          Back to Gear
        </Button>
      </Surface>
    );
  }

  return (
    <Sheet title={g ? 'Edit grinder' : m ? 'Edit brewer' : 'Edit'} close={close} onSave={save}>
      <TextField label="Name" value={name} onChangeText={setName} autoCapitalize="words" autoCorrect={false} error={show('name')} />

      {m ? (
        <TextField
          label="Short name"
          value={short}
          onChangeText={setShort}
          autoCapitalize="words"
          hint="What the timer and Home call it, like V60."
          error={show('short')}
        />
      ) : null}

      {g || o ? (
        <TextField
          label="Kind"
          value={kind}
          onChangeText={setKind}
          autoCapitalize="sentences"
          hint={g ? 'Like “Hand grinder, 48 mm burrs”.' : 'Like “Kettle, set to 94 °C”.'}
        />
      ) : null}

      {g ? (
        <View style={{ gap: space[1.5] }}>
          <View style={{ flexDirection: 'row', gap: space[3] }}>
            <TextField label="Finest" value={min} onChangeText={setMin} keyboardType="number-pad" style={{ flex: 1 }} />
            <TextField label="Coarsest" value={max} onChangeText={setMax} keyboardType="number-pad" style={{ flex: 1 }} />
          </View>
          <Text variant="meta" color={show('range') ? 'accent' : 'muted'}>
            {show('range') ?? `In ${g.unit}. Brews already logged keep their settings.`}
          </Text>
        </View>
      ) : null}

      {m ? (
        <View style={{ gap: space[2.5] }}>
          <Text variant="label">Ground on</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            {grinders.map((x) => (
              <Chip key={x.id} selected={grinder === x.id} onPress={() => setGrinder(x.id)}>
                {x.name}
              </Chip>
            ))}
          </View>
        </View>
      ) : null}
    </Sheet>
  );
}

function Sheet({ title, close, onSave, children }: { title: string; close: () => void; onSave: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { scrollY, top, contentTop, scrollProps } = useSheetHeader();
  const [footerH, setFooterH] = useState(60 + space[2] + Math.max(insets.bottom, space[3]));
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        {...scrollProps}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: contentTop + space[2],
          paddingHorizontal: layout.gutter,
          paddingBottom: footerH + layout.section,
          gap: layout.section,
        }}>
        {children}
      </Animated.ScrollView>
      <SheetHeader title={title} scrollY={scrollY} top={top} close={{ label: 'Close without saving', onPress: close }} />
      <EdgeFade edge="bottom" solid={footerH} />
      <View
        onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: layout.gutter,
          paddingTop: space[2],
          paddingBottom: Math.max(insets.bottom, space[3]),
        }}>
        <Button variant="primary" size="lg" icon="check" onPress={onSave} style={{ alignSelf: 'stretch' }}>
          Save
        </Button>
      </View>
    </Surface>
  );
}
