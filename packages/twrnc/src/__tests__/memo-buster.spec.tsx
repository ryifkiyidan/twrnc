import TestRenderer from 'react-test-renderer';
import { describe, it, expect, beforeEach } from '@jest/globals';
import React from 'react';
import { __useJsEngineForTests } from 'twrnc-native';
import { create, useAppColorScheme } from '../';

describe(`context updates (v5 — no memoBuster)`, () => {
  let tw = create();
  beforeEach(() => {
    __useJsEngineForTests();
    tw = create();
    tw.setColorScheme(`light`);
  });

  const MemoComponent: React.FC = React.memo(() => (
    <>{tw.prefixMatch(`dark`) ? `memo:match:dark` : `memo:no-match:dark`}</>
  ));

  const Toggler: React.FC<{ onPress: () => unknown }> = () => null;

  const Component: React.FC = () => {
    const [, toggleColorScheme] = useAppColorScheme(tw);
    return (
      <>
        <Toggler onPress={() => toggleColorScheme()} />
        {tw.prefixMatch(`dark`) ? `match:dark` : `no-match:dark`}
        <MemoComponent key="stable" />
      </>
    );
  };

  it(`prefixMatch reflects color scheme after toggle`, () => {
    const renderer = TestRenderer.create(<Component />);
    expect(assertArray(renderer.toJSON())).toEqual([
      `no-match:dark`,
      `memo:no-match:dark`,
    ]);
    TestRenderer.act(() => {
      renderer.root.findByType(Toggler).props.onPress();
    });
    expect(assertArray(renderer.toJSON())).toEqual([`match:dark`, `memo:no-match:dark`]);
  });
});

function assertArray(
  json: TestRenderer.ReactTestRendererJSON | TestRenderer.ReactTestRendererJSON[] | null,
): string[] {
  if (Array.isArray(json)) {
    return json.flatMap((node) => collectStrings(node));
  }
  if (!json) {
    throw new Error(`expected render output`);
  }
  return collectStrings(json);
}

function collectStrings(node: TestRenderer.ReactTestRendererJSON): string[] {
  if (typeof node === `string`) {
    return [node];
  }
  if (!node.children) {
    return [];
  }
  const children = Array.isArray(node.children) ? node.children : [node.children];
  return children.flatMap((child) =>
    typeof child === `string` ? [child] : collectStrings(child),
  );
}
