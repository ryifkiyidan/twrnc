import { describe, it, expect, beforeEach } from '@jest/globals';
import { __useJsEngineForTests, getTwrncEngine } from 'twrnc-native';
import { create } from '../';

describe(`ShadowTree context updates`, () => {
  beforeEach(() => {
    __useJsEngineForTests();
  });

  it(`updates native context without memoBuster`, () => {
    const tw = create();
    expect(`memoBuster` in tw).toBe(false);

    const style = tw.style('p-4');
    tw.registerShadowNode(1, style);
    tw.setColorScheme('dark');

    const engine = getTwrncEngine();
    expect(engine).toBeDefined();
    tw.unregisterShadowNode(1);
  });
});
