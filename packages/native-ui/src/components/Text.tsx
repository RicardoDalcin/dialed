import { Text as RNText, useColorScheme, type TextProps as RNTextProps } from 'react-native';

import { colors, type ColorToken } from '../tokens';

export type TextProps = RNTextProps & {
  color?: ColorToken;
};

export function Text({ color = 'text', style, ...rest }: TextProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return <RNText style={[{ color: colors[scheme][color] }, style]} {...rest} />;
}
