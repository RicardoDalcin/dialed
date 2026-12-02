import type { Href } from 'expo-router';

/**
 * Home. Typed routes can't express it consistently: `expo start` generates `/`
 * and `/(tabs)` but not `/(tabs)/index`, while `expo export` generates `/index`
 * and `/(tabs)/index` but not `/`. Both resolve `/` at runtime, so it's cast once here.
 */
export const home = '/' as Href;
