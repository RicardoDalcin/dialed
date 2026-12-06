// The header's round buttons. On iOS they're Liquid Glass (glass-button.ios.tsx); here, the app's IconButton.
import { IconButton, type IconName } from '@dialed/native-ui';

/** SF Symbol names on iOS, mapped to the app's icons here. */
export type SFSymbol = 'chevron.left' | 'ellipsis' | (string & {});

const icon: Record<string, IconName> = { 'chevron.left': 'back', ellipsis: 'more' };

export function GlassIconButton({ symbol, label, onPress }: { symbol: SFSymbol; label: string; onPress: () => void }) {
  return <IconButton icon={icon[symbol] ?? 'more'} label={label} onPress={onPress} />;
}
