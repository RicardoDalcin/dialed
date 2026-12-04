import { useEffect, useRef, useState } from 'react';
import { Keyboard, LayoutAnimation, Platform, type KeyboardEvent, type ViewInstance } from 'react-native';

/**
 * How much of a view the keyboard covers, measured in the window. Pad the view's
 * bottom by it, so whatever sits at its bottom rides on the keyboard.
 *
 * KeyboardAvoidingView measures itself against its parent instead, so inside a
 * sheet that starts lower than the top of the screen it lifts short by that offset.
 */
export function useKeyboardLift() {
  const ref = useRef<ViewInstance>(null);
  const [lift, setLift] = useState(0);

  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const move = (next: number, e?: KeyboardEvent) => {
      if (e?.duration) {
        LayoutAnimation.configureNext({
          duration: Math.max(e.duration, 10),
          update: { duration: Math.max(e.duration, 10), type: LayoutAnimation.Types[e.easing] ?? 'keyboard' },
        });
      }
      setLift(next);
    };
    const shown = Keyboard.addListener(ios ? 'keyboardWillChangeFrame' : 'keyboardDidShow', (e) => {
      ref.current?.measureInWindow((_x, y, _w, h) => move(Math.max(0, y + h - e.endCoordinates.screenY), e));
    });
    const hidden = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', (e) => move(0, e));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return [ref, lift] as const;
}
