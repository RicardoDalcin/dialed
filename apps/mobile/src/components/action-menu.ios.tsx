// The "…" menu on iOS: the system's own menu, in Liquid Glass on iOS 26, with Remove drawn as destructive.
// Same props as the cross-platform one in action-menu.tsx.
import { Button, Host, Menu, Section } from '@expo/ui/swift-ui';
import { buttonBorderShape, buttonStyle, controlSize, disabled, labelStyle } from '@expo/ui/swift-ui/modifiers';
import type { IconName } from '@dialed/native-ui';
import type { ComponentProps } from 'react';

import type { MenuAction } from './action-menu';

export type { MenuAction } from './action-menu';

type SFSymbol = NonNullable<ComponentProps<typeof Button>['systemImage']>;

/** The app's icons, as the SF Symbols the system menu draws. */
const symbol: Partial<Record<IconName, SFSymbol>> = { edit: 'pencil', trash: 'trash', share: 'square.and.arrow.up', plus: 'plus' };

export function ActionMenu({ label, actions }: { label: string; actions: MenuAction[] }) {
  return (
    <Host matchContents alignment="trailing">
      <Menu
        label={label}
        systemImage="ellipsis"
        modifiers={[labelStyle('iconOnly'), buttonStyle('glass'), buttonBorderShape('circle'), controlSize('large')]}>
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
