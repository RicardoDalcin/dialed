// The chip questions on the New bag screen: when it was roasted, how big the
// bag is, and what it usually goes through.
import { Button, Card, Chip, Text, TextField, color, layout, space } from '@dialed/native-ui';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useRef, useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { grams } from '@/data/format';
import { methods } from '@/data/sample';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
/** Whole calendar days from that date to today; never negative. */
const daysSince = (d: Date) => Math.max(0, Math.round((startOfDay(new Date()) - startOfDay(d)) / DAY));
const dateOf = (daysAgo: number) => new Date(Date.now() - daysAgo * DAY);

/** "Today", "Yesterday", "Sun 29 Nov", with the year once it isn't this one. */
function roastLabel(daysAgo: number) {
  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  const d = dateOf(daysAgo);
  const year = d.getFullYear() === new Date().getFullYear() ? '' : ` ${d.getFullYear()}`;
  return `${weekdays[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}${year}`;
}

function restLine(days: number) {
  if (days === 0) return 'Roasted today. It wants a week to rest.';
  const off = `${days} day${days === 1 ? '' : 's'} off roast`;
  if (days < 7) return `${off}, still resting.`;
  if (days > 42) return `${off}, past its best.`;
  return `${off}.`;
}

/** How many days back the chips go. Anything older is picked from the calendar. */
const CHIP_DAYS = 22;

/**
 * The last three weeks as a scrolling row of day chips, newest first, and
 * "Pick a date" for any other day: a calendar floating over the sheet on iOS, the
 * system dialog on Android, a typed date on web. None of them moves the form.
 */
export function RoastedChoice({ value, onChange }: { value: number; onChange: (days: number) => void }) {
  const [calendar, setCalendar] = useState(false);
  // The calendar works on its own copy, so nothing behind the scrim moves while you pick.
  const [draft, setDraft] = useState(value);
  // Set by Done, applied once the calendar has finished closing.
  const chosen = useRef<number | undefined>(undefined);
  const row = useRef<ScrollViewInstance>(null);
  const xs = useRef<number[]>([]);
  // A date older than the chips gets a chip of its own at the front.
  const custom = value >= CHIP_DAYS;

  const pick = (date: Date) => {
    const n = daysSince(date);
    onChange(n);
    setCalendar(false);
    // The picked chip may be off the edge of the row: bring it into view.
    requestAnimationFrame(() => row.current?.scrollTo({ x: n >= CHIP_DAYS ? 0 : Math.max(0, (xs.current[n] ?? 0) - layout.gutter) }));
  };
  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: dateOf(value),
        mode: 'date',
        maximumDate: new Date(),
        onValueChange: (_, date) => pick(date),
      });
    } else {
      setDraft(value);
      setCalendar(true);
    }
  };
  const done = () => {
    chosen.current = draft;
    setCalendar(false);
    // In case the close event never comes: the fade is 300 ms.
    setTimeout(closed, 450);
  };
  const closed = () => {
    if (chosen.current !== undefined) pick(dateOf(chosen.current));
    chosen.current = undefined;
  };

  return (
    <View role="radiogroup" aria-label="Roast date" style={{ gap: space[2] }}>
      <ScrollView
        ref={row}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -layout.gutter }}
        contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: space[2] }}>
        {custom ? (
          <Chip selected onPress={open}>
            {roastLabel(value)}
          </Chip>
        ) : null}
        {Array.from({ length: CHIP_DAYS }, (_, d) => (
          <View key={d} onLayout={(e) => (xs.current[d] = e.nativeEvent.layout.x)}>
            <Chip selected={value === d} onPress={() => onChange(d)}>
              {roastLabel(d)}
            </Chip>
          </View>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <Text variant="meta" tabular style={{ flex: 1 }}>
          {restLine(value)}
        </Text>
        <Button variant="plain" size="sm" onPress={open}>
          Pick a date
        </Button>
      </View>
      {Platform.OS === 'android' ? null : (
        <Floating visible={calendar} onClose={() => setCalendar(false)} onClosed={closed}>
          {Platform.OS === 'ios' ? (
            <>
              {/* Done applies it; tapping outside leaves the date as it was. */}
              <DateTimePicker
                value={dateOf(draft)}
                mode="date"
                display="inline"
                maximumDate={new Date()}
                accentColor={color.primary}
                themeVariant="light"
                onValueChange={(_, date) => setDraft(daysSince(date))}
              />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[2] }}>
                <Text variant="meta" tabular style={{ flex: 1 }}>
                  {restLine(draft)}
                </Text>
                <Button variant="primary" size="sm" onPress={done}>
                  Done
                </Button>
              </View>
            </>
          ) : (
            <TypedDate onPick={pick} />
          )}
        </Floating>
      )}
    </View>
  );
}

/**
 * A card floating over a scrim, so opening it moves nothing on the page. Tap outside to
 * close. `onClosed` runs once it has faded out (at once on web, which has no fade event).
 */
function Floating({
  visible,
  onClose,
  onClosed,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  onClosed?: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const [was, setWas] = useState(visible);
  if (was !== visible) {
    setWas(visible);
    if (!visible && Platform.OS !== 'ios') onClosed?.();
  }
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      onDismiss={Platform.OS === 'ios' ? onClosed : undefined}
      statusBarTranslucent>
      <View style={[styles.center, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Pressable role="button" aria-label="Close the calendar" onPress={onClose} style={[StyleSheet.absoluteFill, styles.scrim]} />
        <Card tone="cream" style={{ alignSelf: 'stretch', marginHorizontal: layout.gutter, padding: space[2], paddingBottom: space[3], gap: space[2] }}>
          {children}
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center' },
  scrim: { backgroundColor: color.scrim },
});

/** Web has no native date picker: type the date printed on the bag. */
function TypedDate({ onPick }: { onPick: (d: Date) => void }) {
  const [error, setError] = useState<string>();
  const read = (t: string) => {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t.trim());
    const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : undefined;
    if (!d || isNaN(d.getTime())) return setError('Type it as year-month-day, like 2026-11-24.');
    if (d.getTime() > Date.now()) return setError('That’s in the future.');
    setError(undefined);
    onPick(d);
  };
  return (
    <TextField
      style={{ padding: space[2] }}
      label="Date on the bag"
      placeholder="2026-11-24"
      autoFocus
      returnKeyType="done"
      onSubmitEditing={(e) => read(e.nativeEvent.text)}
      error={error}
      hint="Press Return to use it."
    />
  );
}

const sizes = [200, 250, 340, 500, 1000];

/** The common bag sizes, and Other for typing the grams. */
export function SizeChoice({ value, onChange }: { value: number; onChange: (g: number) => void }) {
  const [other, setOther] = useState(!sizes.includes(value));
  return (
    <View style={{ gap: space[2.5] }}>
      <View role="radiogroup" aria-label="Bag size" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {sizes.map((g) => (
          <Chip
            key={g}
            selected={!other && value === g}
            onPress={() => {
              setOther(false);
              onChange(g);
            }}>
            {g === 1000 ? '1 kg' : grams(g)}
          </Chip>
        ))}
        <Chip selected={other} onPress={() => setOther(true)}>
          Other
        </Chip>
      </View>
      {other ? (
        <TextField
          label="Grams in the bag"
          keyboardType="number-pad"
          defaultValue={sizes.includes(value) ? '' : String(value)}
          placeholder="e.g. 454"
          onChangeText={(t) => {
            const n = parseInt(t, 10);
            if (n > 0) onChange(n);
          }}
        />
      ) : null}
    </View>
  );
}

/** Your brew methods, to say which one this bag usually goes through. */
export function MethodChoice({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <View role="radiogroup" aria-label="Usual brew" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
      {methods.map((m) => (
        <Chip key={m.id} icon={m.kind} selected={value === m.id} onPress={() => onChange(m.id)}>
          {m.name}
        </Chip>
      ))}
    </View>
  );
}
