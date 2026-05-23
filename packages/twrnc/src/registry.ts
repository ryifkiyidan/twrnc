import { getTwrncEngine } from 'twrnc-native';

let registryLoaded = false;

export function ensureRegistryLoaded(): void {
  if (registryLoaded) return;
  try {
    // Metro emits .twrnc/registry.json at bundle time
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const registry = require('../../.twrnc/registry.json') as { utilities?: Record<string, unknown> };
    const payload = JSON.stringify(registry.utilities ?? registry);
    getTwrncEngine().loadRegistry(payload);
    registryLoaded = true;
  } catch {
    // Dev without metro build — engine resolves via runtime JIT from legacy oracle on demand
  }
}

export function loadRegistryFromJson(json: string): void {
  getTwrncEngine().loadRegistry(json);
  registryLoaded = true;
}
