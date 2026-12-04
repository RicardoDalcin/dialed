// PROTO:unfinished — three places on Home for brews that still need a bag or a rating. Delete with src/proto.
// Axis: how much room they take. Queue (one card, answered in place) · List (a section of every one) · Nudge (one line, answered in a sheet).
import { Button, Card, Icon, PressableScale, Tag, Text, color, layout, radii, space } from '@dialed/native-ui';
import { useState } from 'react';
import { View } from 'react-native';

import type { Entry } from '@/data/journal';

import { Answer, DoneRow, Floating, MethodDisc, Question, type Done } from './parts';
import { missingOf, missingWords, useDrafts, when } from './store';

// --- 1. Queue ---------------------------------------------------------------

/** One card for the newest draft, answered in place; the next one follows. Replaces "Which bag was that?". */
export function Queue() {
  const list = useDrafts();
  const [skipped, setSkipped] = useState<string[]>([]);
  const [done, setDone] = useState<Done | null>(null);
  const open = list.filter((e) => !skipped.includes(e.id));
  const entry = open[0];

  if (!entry && !done) return null;
  return (
    <Card style={{ marginTop: layout.section, gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="label" color="accent">
          {done ? 'Done' : open.length === 1 ? 'One brew to finish' : `${open.length} brews to finish`}
        </Text>
        {!done && open.length > 1 ? (
          <Button variant="plain" size="sm" onPress={() => setSkipped((s) => [...s, entry!.id])}>
            Skip
          </Button>
        ) : null}
      </View>
      {done ? (
        <DoneRow done={done} onUndo={() => setDone(null)} next={open.length ? () => setDone(null) : undefined} />
      ) : (
        <>
          <Question entry={entry!} />
          <Answer key={`${entry!.id}-${missingOf(entry!)}`} entry={entry!} onDone={setDone} />
        </>
      )}
    </Card>
  );
}

// --- 2. List ----------------------------------------------------------------

/** A section of every unfinished brew from the last week; a row opens what it's missing. */
export function List() {
  const list = useDrafts();
  const [open, setOpen] = useState<Entry | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  if (!list.length && !done) return null;

  return (
    <View style={{ marginTop: layout.section, gap: 12 }}>
      <Text variant="label" role="heading">
        Unfinished brews
      </Text>
      <Card style={{ paddingVertical: space[1] }}>
        {list.map((e, i) => (
          <View key={e.id}>
            {i ? <View style={{ height: 1, marginLeft: 36 + space[3], backgroundColor: color.divider }} /> : null}
            <PressableScale
              role="button"
              aria-label={`${e.method.name}, ${when(e.at)}. ${missingWords[missingOf(e)!]}. Finish it`}
              onPress={() => {
                setDone(null);
                setOpen(e);
              }}
              style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              <MethodDisc entry={e} />
              <View style={{ flex: 1, gap: space[0.5] }}>
                <Text variant="body" color="strong" numberOfLines={1}>
                  {e.bag ? `${e.method.name} · ${e.bag.short}` : e.method.name}
                </Text>
                <Text variant="caption" tabular numberOfLines={1}>
                  {when(e.at)}
                </Text>
              </View>
              <Tag tone="attention">{missingWords[missingOf(e)!]}</Tag>
              <Icon name="chevron" size={20} />
            </PressableScale>
          </View>
        ))}
        {done && !open ? (
          <View style={{ paddingVertical: space[2] }}>
            <DoneRow done={done} onUndo={() => setDone(null)} />
          </View>
        ) : null}
      </Card>
      {open ? (
        <Floating label="Finish this brew" onClose={() => setOpen(null)}>
          <Question entry={open} />
          <Answer
            key={`${open.id}-${missingOf(open)}`}
            entry={open}
            onDone={(d) => {
              setDone(d);
              setOpen(null);
            }}
          />
        </Floating>
      ) : null}
    </View>
  );
}

// --- 3. Nudge ---------------------------------------------------------------

/** One quiet line under the lead; tapping it walks through every draft in a sheet, one at a time. */
export function Nudge() {
  const list = useDrafts();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const queue = list.filter((e) => !skipped.includes(e.id));
  const entry = queue[0];

  if (!list.length && !open) return null;
  const words = list.length === 1 ? 'One brew needs finishing' : `${list.length} brews need finishing`;
  const missingBags = list.filter((e) => !e.bag).length;

  return (
    <>
      <PressableScale
        role="button"
        aria-label={`${words}. Finish them`}
        onPress={() => {
          setSkipped([]);
          setDone(null);
          setOpen(true);
        }}
        style={{ marginTop: layout.section, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <View style={{ width: space[2], height: space[2], borderRadius: radii.full, backgroundColor: color.accent }} />
        <Text variant="label" style={{ flex: 1 }} numberOfLines={1}>
          {words}
        </Text>
        <Text variant="meta" numberOfLines={1}>
          {missingBags ? `${missingBags} without a bag` : 'Ratings'}
        </Text>
        <Icon name="chevron" size={20} />
      </PressableScale>
      {open ? (
        <Floating label="Finish your brews" onClose={() => setOpen(false)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="label" role="heading">
              {queue.length ? `Finish up · ${queue.length} left` : 'All caught up'}
            </Text>
            {entry && !done && queue.length > 1 ? (
              <Button variant="plain" size="sm" onPress={() => setSkipped((s) => [...s, entry.id])}>
                Skip
              </Button>
            ) : null}
          </View>
          {done ? (
            <DoneRow done={done} onUndo={() => setDone(null)} next={queue.length ? () => setDone(null) : undefined} />
          ) : entry ? (
            <>
              <Question entry={entry} />
              <Answer key={`${entry.id}-${missingOf(entry)}`} entry={entry} onDone={setDone} />
            </>
          ) : (
            <Text variant="bodyLarge">Every brew from this week has a bag and a rating.</Text>
          )}
          {done && !queue.length ? (
            <Button variant="primary" onPress={() => setOpen(false)} style={{ alignSelf: 'stretch' }}>
              Done
            </Button>
          ) : null}
        </Floating>
      ) : null}
    </>
  );
}
