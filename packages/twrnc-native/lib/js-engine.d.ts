/**
 * Pure-JS engine used in Jest and when Nitro native module is unavailable.
 * Mirrors the C++ resolver contract for golden-file parity tests.
 */
import type { TwrncEngine } from './types';
export declare const jsEngine: TwrncEngine;
