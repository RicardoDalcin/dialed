// PROTO:first-launch — pieces the three first-launch versions share. Delete with src/proto.
import { Icon, PressableScale, Surface, Text, color, radii, tones, type BoldTone, type IconName } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { home } from '@/navigation';

/** Where first launch hands over. Each replaces it, so Back never returns to it. */
export function useLeave() {
  const router = useRouter();
  return {
    home: () => router.replace(home),
    scan: () => {
      router.replace(home);
      router.push({ pathname: '/bag/new', params: { scan: '1' } });
    },
    brew: (method: string) => {
      router.replace(home);
      router.push({ pathname: '/brew/[method]', params: { method } });
    },
  };
}

/** An icon in a disc of its own tone, or a soft disc for gear. */
export function Disc({ icon, tone }: { icon: IconName; tone?: BoldTone }) {
  return (
    <Surface
      tone={tone ?? 'soft'}
      style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={20} color={tone ? tones[tone].text : undefined} />
    </Surface>
  );
}

/** A row you tick: a disc, a name, a detail line, and a check when it's picked. */
export function PickRow({
  icon,
  tone,
  title,
  detail,
  selected,
  radio,
  onPress,
}: {
  icon: IconName;
  tone?: BoldTone;
  title: string;
  detail: string;
  selected: boolean;
  radio?: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      role={radio ? 'radio' : 'checkbox'}
      aria-checked={selected}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      <Disc icon={icon} tone={tone} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="body" color="strong" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="caption" tabular numberOfLines={1}>
          {detail}
        </Text>
      </View>
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: radii.full,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: selected ? color.primary : color.surfaceStrong,
        }}>
        {selected ? <Icon name="check" size={20} color={color.onPrimary} /> : null}
      </View>
    </PressableScale>
  );
}

export function Divider() {
  return <View style={{ height: 1, marginLeft: 48, backgroundColor: color.divider }} />;
}
