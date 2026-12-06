// The header's round buttons on iOS, in Liquid Glass: 44 pt, tinted with the app's quiet fill, the glyph in green.
// Back and the "…" menu share it, so the two match. Elsewhere, glass-button.tsx falls back to IconButton.
import { color, palette } from '@dialed/native-ui';
import { Button, Host, Image } from '@expo/ui/swift-ui';
import { accessibilityLabel, buttonStyle, frame, glassEffect } from '@expo/ui/swift-ui/modifiers';
import type { ComponentProps } from 'react';

export type SFSymbol = NonNullable<ComponentProps<typeof Image>['systemName']>;

/** The same size as IconButton's md: a 44 pt circle with a 20 pt glyph. */
export const GLASS = 44;

/** The round glass face: used as a Button's content, or as a Menu's label. */
export function GlassFace({ symbol, label }: { symbol: SFSymbol; label: string }) {
  return (
    <Image
      systemName={symbol}
      size={20}
      color={palette.green}
      modifiers={[
        frame({ width: GLASS, height: GLASS }),
        glassEffect({ glass: { variant: 'regular', interactive: true, tint: color.surface }, shape: 'circle' }),
        accessibilityLabel(label),
      ]}
    />
  );
}

export function GlassIconButton({ symbol, label, onPress }: { symbol: SFSymbol; label: string; onPress: () => void }) {
  return (
    <Host matchContents>
      <Button onPress={onPress} modifiers={[buttonStyle('plain')]}>
        <GlassFace symbol={symbol} label={label} />
      </Button>
    </Host>
  );
}
