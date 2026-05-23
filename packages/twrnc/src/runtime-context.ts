import { Platform } from 'react-native';
import type { RuntimeContext } from 'twrnc-native';
import type { DeviceContext, Platform as TwPlatform, RnColorScheme } from './types';

let safeAreaInsets = { top: 0, bottom: 0, left: 0, right: 0 };

export function setSafeAreaInsets(insets: typeof safeAreaInsets): void {
  safeAreaInsets = insets;
}

export function deviceToRuntimeContext(
  device: DeviceContext,
  platform: TwPlatform,
): RuntimeContext {
  const scheme = device.colorScheme === 'dark' ? 'dark' : 'light';
  return {
    colorScheme: scheme,
    windowWidth: device.windowDimensions?.width ?? 390,
    windowHeight: device.windowDimensions?.height ?? 844,
    fontScale: device.fontScale ?? 1,
    pixelDensity: device.pixelDensity === 2 ? 2 : 1,
    platform,
    safeAreaTop: safeAreaInsets.top,
    safeAreaBottom: safeAreaInsets.bottom,
    safeAreaLeft: safeAreaInsets.left,
    safeAreaRight: safeAreaInsets.right,
  };
}

export function colorSchemeToRuntime(scheme: RnColorScheme): 'light' | 'dark' {
  return scheme === 'dark' ? 'dark' : 'light';
}

export function getDefaultPlatform(): TwPlatform {
  return Platform.OS as TwPlatform;
}
