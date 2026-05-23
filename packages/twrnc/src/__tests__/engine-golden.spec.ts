import { describe, it, expect, beforeEach } from '@jest/globals';
import { __useJsEngineForTests, getTwrncEngine } from 'twrnc-native';
import { createLegacy, create, loadRegistryFromJson } from '../';
import {
  buildUtilityRegistry,
  serializeRegistry,
} from '../../../twrnc-metro/src/build-registry';

const FIXTURES = [`p-4`, `bg-blue-500`, `flex-row`, `dark:bg-black`, `pt-safe`];

describe(`native engine golden files vs TS oracle`, () => {
  beforeEach(() => {
    __useJsEngineForTests();
    const legacy = createLegacy();
    const registry = buildUtilityRegistry({
      scannedClassStrings: [],
      classSets: FIXTURES,
    });
    for (const f of FIXTURES) {
      const style = legacy.style(f);
      if (Object.keys(style).length) registry[f] = style;
    }
    registry[`pt-safe`] = { paddingTop: `var(--twrnc-safe-top)` as unknown as number };
    loadRegistryFromJson(serializeRegistry(registry));
  });

  it(`matches legacy oracle for static utilities`, () => {
    const legacy = createLegacy();
    const tw = create();
    const ctx = {
      colorScheme: 'light' as const,
      windowWidth: 390,
      windowHeight: 844,
      fontScale: 1,
      pixelDensity: 2 as const,
      platform: 'ios' as const,
      safeAreaTop: 44,
      safeAreaBottom: 34,
      safeAreaLeft: 0,
      safeAreaRight: 0,
    };

    for (const fixture of FIXTURES) {
      if (fixture === `pt-safe`) {
        const engine = getTwrncEngine();
        const handle = engine.resolve(fixture, ctx);
        const native = engine.resolveStyleObject(handle, ctx);
        expect(native.paddingTop).toBe(44);
        continue;
      }
      const legacyStyle = stripMeta(legacy.style(fixture));
      const nativeStyle = stripMeta(tw.style(fixture));
      expect(nativeStyle).toEqual(legacyStyle);
    }
  });
});

function stripMeta(style: Record<string, unknown>): Record<string, unknown> {
  const { __twrncStyle, __twrncHandleId, __twrncClassString, ...rest } = style;
  void __twrncStyle;
  void __twrncHandleId;
  void __twrncClassString;
  return rest;
}
