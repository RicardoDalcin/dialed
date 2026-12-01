import { Platform } from 'react-native';

/**
 * Props that hide a decorative view from screen readers. react-native-svg and
 * react-native-web hand unknown props to the DOM, so each platform only gets its own.
 */
export const decorative =
  Platform.OS === 'web'
    ? ({ 'aria-hidden': true } as const)
    : ({ accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const);
