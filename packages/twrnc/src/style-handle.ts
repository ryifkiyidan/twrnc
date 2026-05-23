import type { StyleHandle } from 'twrnc-native';
import type { Style } from './types';

export const TWRNC_STYLE_MARKER = '__twrncStyle';

export type TwrncStyle = Style & {
  [TWRNC_STYLE_MARKER]: true;
  __twrncHandleId: number;
  __twrncClassString: string;
};

export function toTwrncStyle(
  resolved: Style,
  handle: StyleHandle,
  classString: string,
): TwrncStyle {
  const style = resolved as TwrncStyle;
  Object.defineProperties(style, {
    [TWRNC_STYLE_MARKER]: { value: true, enumerable: false },
    __twrncHandleId: { value: handle.id, enumerable: false },
    __twrncClassString: { value: classString, enumerable: false },
  });
  return style;
}

export function isTwrncStyle(style: unknown): style is TwrncStyle {
  return (
    typeof style === 'object' &&
    style !== null &&
    (style as TwrncStyle)[TWRNC_STYLE_MARKER] === true
  );
}
