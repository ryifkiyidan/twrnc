import { Platform } from 'react-native';
import type { TailwindFn, RnColorScheme, ClassInput, Style } from './types';
import type { TwConfig } from './tw-config';
import plugin from './plugin';
import rawCreate from './create';
import { getDefaultPlatform } from './runtime-context';

const create = (twConfig: TwConfig = {}): TailwindFn => {
  return rawCreate(
    twConfig,
    getDefaultPlatform(),
    Platform.constants?.reactNativeVersion,
  );
};

export type { TailwindFn, TwConfig, RnColorScheme, ClassInput, Style };
export { useDeviceContext, useAppColorScheme } from './hooks';
export { bindTwrncStyleToShadowNode, unbindTwrncShadowNode } from './shadow-tree';
export { resolveToAnimatedStyle, getRuntimeContextSnapshot } from './reanimated';
export { loadRegistryFromJson } from './registry';
export { createLegacy } from './create-legacy';

const tailwind = create();
const style = tailwind.style;

export default tailwind;

export { create, plugin, style };

/** @internal Used by twrnc-babel transformed JSX */
export const __twrnc = {
  resolveStyleProp(styleExpr: Style | (() => Style), classString: string): Style {
    if (typeof styleExpr === `function`) {
      return styleExpr();
    }
    if (classString && typeof styleExpr === `object` && styleExpr !== null) {
      return styleExpr;
    }
    return styleExpr;
  },
};
