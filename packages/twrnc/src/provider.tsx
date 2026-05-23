import React, { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setSafeAreaInsets } from './runtime-context';
import type { TailwindFn } from './types';

export interface TwrncProviderProps {
  tw: TailwindFn;
  children: React.ReactNode;
}

/**
 * Initializes safe-area runtime context for native engine (pt-safe, pb-safe, etc.).
 * Pair with useDeviceContext(tw) at the app root.
 */
export function TwrncProvider({ tw, children }: TwrncProviderProps): React.ReactElement {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    setSafeAreaInsets({
      top: insets.top,
      bottom: insets.bottom,
      left: insets.left,
      right: insets.right,
    });
    tw.setColorScheme(tw.getColorScheme());
  }, [insets.top, insets.bottom, insets.left, insets.right, tw]);

  return <>{children}</>;
}
