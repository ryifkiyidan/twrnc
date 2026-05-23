import type { TwrncEngine } from './types';
export type { ColorScheme, Platform, RuntimeContext, ResolvedStyle, StyleHandle, TwrncEngine, } from './types';
export { DEFAULT_RUNTIME_CONTEXT } from './types';
/** Returns the Nitro C++ engine when linked, otherwise the JS reference engine (tests). */
export declare function getTwrncEngine(): TwrncEngine;
export declare function resetTwrncEngineForTests(): void;
export declare function __useJsEngineForTests(): void;
