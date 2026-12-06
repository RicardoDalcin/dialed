// The camera inside the New bag sheet: a few photos of the bag's labels, then
// Done hands them to the screen to read.
import { Button, Icon, IconButton, PressableScale, Surface, Text, alpha, layout, radii, space, tones } from '@dialed/native-ui';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Front, back and a side or two is all a bag has. */
export const MAX_PHOTOS = 4;

// On web, reanimated's `entering` leaves the element hidden; skip it there.
const native = Platform.OS !== 'web';
const enter = native ? FadeIn.duration(200).reduceMotion(ReduceMotion.System) : undefined;
const exit = native ? FadeOut.duration(150).reduceMotion(ReduceMotion.System) : undefined;
const settle = native ? LinearTransition.duration(200).reduceMotion(ReduceMotion.System) : undefined;

const ink = tones.ink;

const styles = StyleSheet.create({
  // A created style, so react-native-web honours pointerEvents: the frame never takes a tap.
  frame: { alignItems: 'center', justifyContent: 'center', padding: 28, pointerEvents: 'none' },
  center: { alignItems: 'center', justifyContent: 'center', gap: space[3] },
});

export type LabelScannerProps = {
  /** Photos already taken, when reopened to add or remove some. */
  photos: string[];
  /** Done: read these photos. The scanner shows "Reading…" until it settles. */
  onDone: (photos: string[]) => Promise<void>;
  onClose: () => void;
};

/** Covers the sheet it's in. Render it last, over the form. */
export function LabelScanner({ photos, onDone, onClose }: LabelScannerProps) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();

  return (
    <Animated.View entering={enter} exiting={exit} style={StyleSheet.absoluteFill}>
      <Surface tone="ink" style={{ flex: 1, paddingBottom: Math.max(insets.bottom, space[3]) }}>
        <View
          style={{
            height: 56,
            marginTop: Platform.OS === 'ios' ? space[2] : insets.top,
            paddingHorizontal: layout.gutter,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <IconButton icon="close" label="Close the camera" onPress={onClose} glass />
          <Text variant="label">Scan the bag</Text>
          <View style={{ width: layout.hit }} />
        </View>
        {!permission ? null : permission.granted ? (
          <Camera initial={photos} onDone={onDone} />
        ) : (
          <Ask canAsk={permission.canAskAgain} onAsk={requestPermission} onClose={onClose} />
        )}
      </Surface>
    </Animated.View>
  );
}

/** Before the camera opens: say what it's for, or how to turn it back on. */
function Ask({ canAsk, onAsk, onClose }: { canAsk: boolean; onAsk: () => void; onClose: () => void }) {
  const settings = Platform.OS !== 'web';
  return (
    <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: layout.gutter, gap: space[3] }}>
      <Text variant="title" role="heading">
        {canAsk ? 'Point the camera at the bag' : 'The camera is off for Dialed'}
      </Text>
      <Text variant="bodyLarge">
        {canAsk
          ? 'A photo of the front and one of the back fill in the roaster, the coffee and the roast date.'
          : settings
            ? 'Turn it on in Settings, then come back to this sheet.'
            : 'Allow it in your browser’s site settings, then try again.'}
      </Text>
      <View style={{ gap: space[2], marginTop: space[3] }}>
        {canAsk ? (
          <Button variant="primary" size="lg" onPress={onAsk} style={{ alignSelf: 'stretch' }}>
            Allow the camera
          </Button>
        ) : settings ? (
          <Button variant="primary" size="lg" onPress={() => Linking.openSettings()} style={{ alignSelf: 'stretch' }}>
            Open Settings
          </Button>
        ) : null}
        <Button variant="plain" onPress={onClose} style={{ alignSelf: 'center' }}>
          Fill it in by hand
        </Button>
      </View>
    </View>
  );
}

function hintFor(count: number) {
  if (count === 0) return 'Start with the front label, inside the frame.';
  if (count === 1) return 'Now the back: that’s usually where the roast date is.';
  if (count < MAX_PHOTOS) return 'Another side if it has more on it, or Done.';
  return 'That’s all four. Tap Done.';
}

function Camera({ initial, onDone }: { initial: string[]; onDone: (photos: string[]) => Promise<void> }) {
  const cam = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [shots, setShots] = useState(initial);
  const [taking, setTaking] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string>();
  const full = shots.length >= MAX_PHOTOS;
  const canShoot = ready && !taking && !reading && !full;

  const take = async () => {
    if (!cam.current || !canShoot) return;
    setError(undefined);
    setTaking(true);
    try {
      const p = await cam.current.takePictureAsync({ quality: 0.6 });
      setShots((s) => [...s, p.uri].slice(0, MAX_PHOTOS));
    } catch {
      setError('That photo didn’t take. Try again.');
    } finally {
      setTaking(false);
    }
  };

  const done = async () => {
    setReading(true);
    try {
      await onDone(shots);
    } catch {
      setReading(false);
      setError('Couldn’t read those. Try again, or close and fill it in by hand.');
    }
  };

  return (
    <View style={{ flex: 1, paddingHorizontal: layout.gutter, gap: space[4] }}>
      <View style={{ flex: 1, borderRadius: radii.lg, overflow: 'hidden', backgroundColor: alpha(ink.text, 0.06) }}>
        <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="back" active={!reading} onCameraReady={() => setReady(true)} />

        {/* The frame to fit a label in. Decorative: the hint says it in words. */}
        <View aria-hidden style={[StyleSheet.absoluteFill, styles.frame]}>
          <View
            style={{
              width: '100%',
              maxHeight: '100%',
              aspectRatio: 3 / 4,
              borderRadius: radii.md,
              borderWidth: 2,
              borderColor: alpha(ink.text, reading ? 0 : 0.85),
              boxShadow: `0 0 0 999px ${alpha(ink.bg, reading ? 0.7 : 0.35)}`,
            }}
          />
        </View>

        {reading ? (
          <View style={[StyleSheet.absoluteFill, styles.center]} aria-live="polite">
            <ActivityIndicator color={ink.text} />
            <Text variant="label">
              Reading {shots.length === 1 ? 'the label' : `${shots.length} photos`}…
            </Text>
          </View>
        ) : null}
      </View>

      <Text variant="meta" style={{ textAlign: 'center' }} aria-live="polite">
        {error ?? (reading ? ' ' : ready ? hintFor(shots.length) : 'Starting the camera…')}
      </Text>

      {/* What's been taken so far. Tapping one removes it. The padding is room for each
          remove badge, which sits over the corner: a scroll view clips what's outside it. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, minHeight: 64 + space[1.5] }}
        contentContainerStyle={{
          gap: space[3],
          flexGrow: 1,
          justifyContent: 'center',
          paddingTop: space[1.5],
          paddingHorizontal: space[1.5],
        }}>
        {shots.map((uri, i) => (
          <Animated.View key={uri} entering={enter} exiting={exit} layout={settle}>
            <PressableScale
              role="button"
              aria-label={`Remove photo ${i + 1}`}
              disabled={reading}
              onPress={() => setShots((s) => s.filter((x) => x !== uri))}
              style={{ width: 48, height: 64 }}>
              <Image
                source={{ uri }}
                resizeMode="cover"
                style={{ flex: 1, borderRadius: radii.sm, borderWidth: 1, borderColor: alpha(ink.text, 0.1) }}
              />
              <View
                aria-hidden
                style={{
                  position: 'absolute',
                  top: -space[1.5],
                  right: -space[1.5],
                  width: 20,
                  height: 20,
                  borderRadius: radii.full,
                  backgroundColor: ink.text,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Icon name="close" size={14} color={ink.bg} />
              </View>
            </PressableScale>
          </Animated.View>
        ))}
      </ScrollView>

      {/* Shutter in the middle, Done to its right once there's a photo. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingBottom: space[2] }}>
        <View style={{ flex: 1 }} />
        <PressableScale
          role="button"
          aria-label={`Take photo ${shots.length + 1}`}
          disabled={!canShoot}
          onPress={take}
          style={{
            width: 76,
            height: 76,
            borderRadius: radii.full,
            padding: 5,
            borderWidth: 3,
            borderColor: ink.text,
            opacity: canShoot ? 1 : 0.4,
          }}>
          <View style={{ flex: 1, borderRadius: radii.full, backgroundColor: ink.text }} />
        </PressableScale>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          {shots.length > 0 && !reading ? (
            <Animated.View entering={enter} exiting={exit}>
              <Button variant="primary" icon="check" onPress={done}>
                Done
              </Button>
            </Animated.View>
          ) : null}
        </View>
      </View>
    </View>
  );
}
