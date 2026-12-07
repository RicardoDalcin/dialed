import { useNavigation } from 'expo-router';
import { useEffect, useRef } from 'react';

type ScrollTo = (to: { x: number; y: number; animated: boolean }) => void;
type Scrollable = { scrollTo?: ScrollTo; getScrollResponder?: () => { scrollTo?: ScrollTo } | null | undefined };

/**
 * Pressing the tab that's already open scrolls its page back to the top, the
 * way iOS tab bars do. Pass the returned ref to the page's scroll view or list.
 */
export function useTabScrollToTop() {
  const navigation = useNavigation();
  const view = useRef<Scrollable | null>(null);

  useEffect(() => {
    // `tabPress` reaches this screen's own navigation; only act when it's already the open tab.
    return navigation.addListener('tabPress' as never, (e: { defaultPrevented?: boolean }) => {
      if (!navigation.isFocused() || e.defaultPrevented) return;
      const to = { x: 0, y: 0, animated: true };
      // Lists only scroll through their responder; on web the ref is a DOM node whose own scrollTo differs.
      const v = view.current;
      const responder = v?.getScrollResponder?.();
      if (responder?.scrollTo) responder.scrollTo(to);
      else v?.scrollTo?.(to);
    });
  }, [navigation]);

  // A callback ref, so it fits a ScrollView and a list alike.
  return (node: unknown) => {
    view.current = node as Scrollable | null;
  };
}
