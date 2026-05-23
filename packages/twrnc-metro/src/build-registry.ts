import type { Style } from 'twrnc';
import { createLegacy } from 'twrnc';

export type UtilityRegistry = Record<string, Style>;

export interface RegistryBuildOptions {
  scannedClassStrings: string[];
  /** Additional full class strings (space-separated utilities) */
  classSets?: string[];
}

/**
 * Builds a utility → RN style map using the TS oracle (create/style).
 * Metro embeds this JSON for the C++ engine at runtime.
 */
export function buildUtilityRegistry(options: RegistryBuildOptions): UtilityRegistry {
  const tw = createLegacy();
  const registry: UtilityRegistry = {};
  const utilities = new Set<string>();

  for (const set of options.classSets ?? []) {
    for (const u of set.split(/\s+/)) {
      if (u) utilities.add(u);
    }
  }

  for (const set of options.scannedClassStrings) {
    for (const u of set.split(/\s+/)) {
      if (u) utilities.add(u);
    }
  }

  for (const utility of utilities) {
    if (registry[utility]) continue;
    const style = tw.style(utility);
    if (Object.keys(style).length > 0) {
      registry[utility] = style;
    }
  }

  return registry;
}

export interface SerializedRegistry {
  version: number;
  utilities: UtilityRegistry;
}

export function serializeRegistry(registry: UtilityRegistry): string {
  return JSON.stringify({ version: 1, utilities: registry } satisfies SerializedRegistry);
}
