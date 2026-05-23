import { describe, it, expect, beforeEach } from '@jest/globals';
import { __useJsEngineForTests } from 'twrnc-native';
import { create, loadRegistryFromJson } from '../';
import { setSafeAreaInsets } from '../runtime-context';

describe(`safe area utilities`, () => {
  beforeEach(() => {
    __useJsEngineForTests();
    loadRegistryFromJson(
      JSON.stringify({
        utilities: {
          'pt-safe': { paddingTop: 'var(--twrnc-safe-top)' },
          'pb-safe': { paddingBottom: 'var(--twrnc-safe-bottom)' },
          'mt-safe': { marginTop: 'var(--twrnc-safe-top)' },
        },
      }),
    );
    setSafeAreaInsets({ top: 47, bottom: 34, left: 0, right: 0 });
  });

  it(`resolves pt-safe from runtime insets`, () => {
    const tw = create();
    tw.setColorScheme('light');
    const style = tw.style('pt-safe');
    expect(style.paddingTop).toBe(47);
  });

  it(`resolves pb-safe from runtime insets`, () => {
    const tw = create();
    const style = tw.style('pb-safe');
    expect(style.paddingBottom).toBe(34);
  });
});
