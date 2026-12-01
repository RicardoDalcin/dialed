import { GlassContainer, GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export { GlassContainer, GlassView };
export type { GlassContainerProps, GlassViewProps } from 'expo-glass-effect';

const available = isLiquidGlassAvailable();

/**
 * Whether to draw Liquid Glass: iOS 26+, and Reduce Transparency is off (with
 * it on, glass turns into flat fills that lose their edges, so the solid
 * design reads better).
 */
export function useGlass(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    if (!available) return;
    let live = true;
    AccessibilityInfo.isReduceTransparencyEnabled().then((v) => live && setReduce(v));
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduce);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return available && !reduce;
}
