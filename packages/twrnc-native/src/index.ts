import { NitroModules } from 'react-native-nitro-modules';
import type { TwrncEngine } from './types';
import { jsEngine } from './js-engine';

export type {
  ColorScheme,
  Platform,
  RuntimeContext,
  ResolvedStyle,
  StyleHandle,
  TwrncEngine,
} from './types';
export { DEFAULT_RUNTIME_CONTEXT } from './types';

const HYBRID_NAME = 'TwrncEngine';

let engineInstance: TwrncEngine | null = null;

function getNativeEngine(): TwrncEngine | null {
  try {
    return NitroModules.createHybridObject(HYBRID_NAME) as unknown as TwrncEngine;
  } catch {
    return null;
  }
}

/** Returns the Nitro C++ engine when linked, otherwise the JS reference engine (tests). */
export function getTwrncEngine(): TwrncEngine {
  if (!engineInstance) {
    engineInstance = getNativeEngine() ?? jsEngine;
  }
  return engineInstance;
}

export function resetTwrncEngineForTests(): void {
  engineInstance = null;
}

export function __useJsEngineForTests(): void {
  engineInstance = jsEngine;
}
