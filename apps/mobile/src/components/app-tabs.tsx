import { Dock, color, type DockFeedback, type DockMenuOption, type DockTab } from '@dialed/native-ui';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/tabs';

import { methods } from '@/data/sample';
import { usualMethod } from '@/data/usual';

type TabKey = 'index' | 'journal' | 'beans' | 'gear';

const tabs: readonly DockTab<TabKey>[] = [
  { key: 'index', label: 'Home', icon: 'home' },
  { key: 'journal', label: 'Journal', icon: 'journal' },
  { key: 'beans', label: 'Beans', icon: 'beans' },
  { key: 'gear', label: 'Gear', icon: 'gear' },
];

const brewOptions: DockMenuOption<string>[] = methods.map((m) => ({
  key: m.id,
  label: m.name,
  icon: m.kind,
  tone: m.tone,
}));

const feedback = (event: DockFeedback) => {
  // A firmer tick when the menu opens, a light one per option under the finger.
  if (event === 'open') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  else Haptics.selectionAsync().catch(() => {});
};

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }}
      tabBar={(props) => <DockBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="journal" />
      <Tabs.Screen name="beans" />
      <Tabs.Screen name="gear" />
    </Tabs>
  );
}

/** The dock floats over the screens (it fills the navigator and lets touches through) instead of reserving a bar. */
function DockBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const router = useRouter();
  const usual = usualMethod();
  const current = state.routes[state.index]?.name;
  const active = tabs.find((t) => t.key === current)?.key ?? ('' as TabKey);

  const onTabPress = (key: TabKey) => {
    const route = state.routes.find((r) => r.name === key);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (route.name !== current && !event.defaultPrevented) navigateToTab(route.key);
  };

  return (
    <Dock
      tabs={tabs}
      active={active}
      onTabPress={onTabPress}
      bottomInset={insets.bottom}
      onFeedback={feedback}
      action={{
        icon: 'brew',
        label: `Start ${usual.name}`,
        onPress: () => router.push({ pathname: '/brew/[method]', params: { method: usual.id } }),
        menu: { options: brewOptions, onPick: (id) => router.push({ pathname: '/brew/[method]', params: { method: id } }) },
      }}
    />
  );
}
