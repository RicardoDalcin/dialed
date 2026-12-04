import { color } from '@dialed/native-ui';
import { Figtree_400Regular, Figtree_600SemiBold } from '@expo-google-fonts/figtree';
import { Literata_300Light, Literata_400Regular } from '@expo-google-fonts/literata';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { PortalHost } from '@/proto/portal';

SplashScreen.preventAutoHideAsync();

// Light only until dark mode is designed (packages/native-ui/DESIGN.md, rule 5).
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: color.bg } };

export default function RootLayout() {
  // The family names must match `fonts` in @dialed/native-ui.
  const [fontsLoaded, fontError] = useFonts({
    Literata_300Light,
    Literata_400Regular,
    Figtree_400Regular,
    Figtree_600SemiBold,
  });

  // Keep the native splash up until the type is ready, so nothing reflows.
  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={theme}>
      <StatusBar style="dark" />
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
        <Stack.Screen name="(tabs)" />
        {/* The timer covers everything, and a stray swipe can't throw a running brew away. */}
        <Stack.Screen name="brew/[method]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        {/* Straight after Finish brew; closing it goes back to Home. */}
        <Stack.Screen name="taste/[method]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="bag/[id]" />
        {/* Adding a bag is a sheet over whatever opened it. */}
        <Stack.Screen name="bag/new" options={{ presentation: 'modal' }} />
        {/* PROTO:edit-bag — editing is a sheet like adding. */}
        <Stack.Screen name="bag/edit/[id]" options={{ presentation: 'modal' }} />
        {/* PROTO:finished-bag */}
        <Stack.Screen name="bag/past/[id]" />
        <Stack.Screen name="entry/[id]" />
        <Stack.Screen name="grinder/[id]" />
        {/* Editing a recipe and adding gear are sheets over Gear. */}
        <Stack.Screen name="recipe/[method]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="add-gear" options={{ presentation: 'modal' }} />
        {/* PROTO:log-brew — logging after the fact is a sheet over the Journal. */}
        <Stack.Screen name="log" options={{ presentation: 'modal' }} />
      </Stack>
      {/* PROTO — sheets that prototypes float over the whole app. */}
      <PortalHost />
    </ThemeProvider>
  );
}
