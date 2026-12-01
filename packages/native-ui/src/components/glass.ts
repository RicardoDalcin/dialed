// Liquid Glass is iOS 26+ only. Everywhere else (Android, web, older iOS) these
// are plain Views and `useGlass()` is false, so callers draw solid fills.
// iOS builds resolve glass.ios.ts instead.
import type { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';

export type GlassViewProps = ViewProps & {
  glassEffectStyle?:
    | 'clear'
    | 'regular'
    | 'none'
    | { style: 'clear' | 'regular' | 'none'; animate?: boolean; animationDuration?: number };
  tintColor?: string;
  isInteractive?: boolean;
};

export type GlassContainerProps = ViewProps & { spacing?: number };

export const GlassView = View as unknown as (props: GlassViewProps) => ReactNode;

export const GlassContainer = View as unknown as (props: GlassContainerProps) => ReactNode;

/** Whether to draw Liquid Glass. Never on this platform. */
export function useGlass(): boolean {
  return false;
}
