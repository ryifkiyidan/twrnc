import type { Style } from './types';
import { isTwrncStyle } from './style-handle';
import { getTwrncEngine } from 'twrnc-native';
import { deviceToRuntimeContext } from './runtime-context';
import type { DeviceContext, Platform } from './types';

/**
 * Resolves a twrnc style handle to a plain object for Reanimated 4 animated components.
 */
export function resolveToAnimatedStyle(
  style: Style,
  device: DeviceContext,
  platform: Platform,
): Style {
  if (!isTwrncStyle(style)) {
    return style;
  }
  const engine = getTwrncEngine();
  const ctx = deviceToRuntimeContext(device, platform);
  return engine.resolveStyleObject(
    { id: style.__twrncHandleId, classString: style.__twrncClassString },
    ctx,
  ) as Style;
}

/** Reads runtime context snapshot from worklets (Nitro JSI). */
export function getRuntimeContextSnapshot(
  device: DeviceContext,
  platform: Platform,
): ReturnType<typeof deviceToRuntimeContext> {
  'worklet';
  return deviceToRuntimeContext(device, platform);
}
