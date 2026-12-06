// The "…" menu on iOS 26: the system's own menu, in Liquid Glass, with Remove drawn as destructive. Its button is
// the same glass circle as IconButton's `glass`: 44 pt, tinted with the quiet fill, the glyph in green. Older iOS
// and Reduce Transparency get the dropdown, like Android.
import { color, palette, useGlass, type IconName } from '@dialed/native-ui';
import { Button, Host, Image, Menu, Section } from '@expo/ui/swift-ui';
import { accessibilityLabel, buttonStyle, disabled, frame, glassEffect, menuIndicator, menuStyle } from '@expo/ui/swift-ui/modifiers';
import type { ComponentProps } from 'react';

import { ActionMenu as Dropdown, type MenuAction } from './action-menu-dropdown';

export type { MenuAction } from './action-menu-dropdown';

type SFSymbol = NonNullable<ComponentProps<typeof Button>['systemImage']>;

/** The app's icons, as the SF Symbols the system menu draws. */
const symbol: Partial<Record<IconName, SFSymbol>> = { edit: 'pencil', trash: 'trash', share: 'square.and.arrow.up', plus: 'plus' };

export function ActionMenu({ label, actions }: { label: string; actions: MenuAction[] }) {
  const glass = useGlass();
  if (!glass) return <Dropdown label={label} actions={actions} />;
  return (
    <Host matchContents alignment="trailing">
      {/* The menu's own label is the whole trigger. */}
      <Menu
        label={
          <Image
            systemName="ellipsis"
            size={20}
            color={palette.green}
            modifiers={[
              frame({ width: 44, height: 44 }),
              glassEffect({ glass: { variant: 'regular', interactive: true, tint: color.surface }, shape: 'circle' }),
              accessibilityLabel(label),
            ]}
          />
        }
        modifiers={[menuStyle('button'), buttonStyle('plain'), menuIndicator('hidden')]}>
        {actions.map((a) => {
          const item = (
            <Button
              key={a.label}
              label={a.label}
              systemImage={symbol[a.icon]}
              role={a.destructive ? 'destructive' : 'default'}
              onPress={a.onPress}
              modifiers={a.disabled ? [disabled(true)] : undefined}
            />
          );
          // Why it's disabled reads as the section's title, right above it.
          return a.detail ? (
            <Section key={a.label} title={a.detail}>
              {item}
            </Section>
          ) : (
            item
          );
        })}
      </Menu>
    </Host>
  );
}
