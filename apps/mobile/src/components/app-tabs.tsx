import { Dock, color, layout, type DockTab } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/tabs';
import { View } from 'react-native';

type TabKey = 'index' | 'journal' | 'beans' | 'gear';

const tabs: readonly DockTab<TabKey>[] = [
  { key: 'index', label: 'Home', icon: 'home' },
  { key: 'journal', label: 'Journal', icon: 'journal' },
  { key: 'beans', label: 'Beans', icon: 'beans' },
  { key: 'gear', label: 'Gear', icon: 'gear' },
];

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

/** Floats the dock over the screens instead of reserving a bar at the bottom. */
function DockBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const router = useRouter();
  const current = state.routes[state.index]?.name;
  const active = tabs.find((t) => t.key === current)?.key ?? ('' as TabKey);

  const onTabPress = (key: TabKey) => {
    const route = state.routes.find((r) => r.name === key);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (route.name !== current && !event.defaultPrevented) navigateToTab(route.key);
  };

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: layout.gutter,
        // Sits just above the home indicator, not on top of it.
        paddingBottom: Math.max(insets.bottom - 12, 12),
        pointerEvents: 'box-none',
      }}>
      <Dock tabs={tabs} active={active} onTabPress={onTabPress} action={{ icon: 'brew', label: 'Start a brew', onPress: () => router.push('/brew') }} />
    </View>
  );
}
