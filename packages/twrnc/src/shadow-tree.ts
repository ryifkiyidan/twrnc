import type { Style } from './types';
import { isTwrncStyle } from './style-handle';

let nextShadowTag = 1;

/**
 * Registers a twrnc style with the native ShadowTree updater.
 * Call from view ref callback when Fabric tag is available.
 */
export function bindTwrncStyleToShadowNode(
  tw: {
    registerShadowNode: (tag: number, style: Style) => void;
    unregisterShadowNode: (tag: number) => void;
  },
  style: Style,
  shadowNodeTag?: number,
): number {
  const tag = shadowNodeTag ?? nextShadowTag++;
  if (isTwrncStyle(style)) {
    tw.registerShadowNode(tag, style);
  }
  return tag;
}

export function unbindTwrncShadowNode(
  tw: { unregisterShadowNode: (tag: number) => void },
  shadowNodeTag: number,
): void {
  tw.unregisterShadowNode(shadowNodeTag);
}
