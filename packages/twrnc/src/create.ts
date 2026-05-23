import { getTwrncEngine } from 'twrnc-native';
import { parseInputs } from './parse-inputs';
import { createLegacy } from './create-legacy';
import { ensureRegistryLoaded } from './registry';
import { deviceToRuntimeContext } from './runtime-context';
import { toTwrncStyle } from './style-handle';
import type { TwConfig } from './tw-config';
import type {
  ClassInput,
  DeviceContext,
  Platform,
  RnColorScheme,
  Style,
  TailwindFn,
  Version,
} from './types';

const mountedTags = new Map<number, number>();

export function create(
  customConfig: TwConfig = {},
  platform: Platform = `ios`,
  reactNativeVersion?: Version,
): TailwindFn {
  ensureRegistryLoaded();

  const legacy = createLegacy(customConfig, platform, reactNativeVersion);
  const engine = getTwrncEngine();
  const device: DeviceContext = { platform };

  function getContext() {
    return deviceToRuntimeContext(device, platform);
  }

  function resolveClassString(classString: string): Style {
    const ctx = getContext();
    const legacyResolved = legacy.style(classString);
    const handle = engine.resolve(classString, ctx);
    const engineResolved = engine.resolveStyleObject(handle, ctx) as Style;
    // Legacy JIT oracle wins on conflicts; engine adds registry-only utilities.
    const merged = { ...engineResolved, ...legacyResolved };
    return toTwrncStyle(merged, handle, classString);
  }

  const tailwindFn = (strings: TemplateStringsArray, ...values: (string | number)[]) => {
    let str = ``;
    strings.forEach((string, i) => {
      str += string + (values[i] ?? ``);
    });
    return style(str);
  };

  function style(...inputs: ClassInput[]): Style {
    const [utilities, userStyle] = parseInputs(inputs);
    const joined = utilities.join(` `);

    let resolved: Style = {};
    if (joined) {
      resolved = resolveClassString(joined);
    }

    if (userStyle) {
      resolved = { ...resolved, ...userStyle };
    }
    return resolved;
  }

  function pushContext(): void {
    engine.updateContext(getContext());
  }

  tailwindFn.style = style;
  tailwindFn.color = legacy.color.bind(legacy);
  tailwindFn.prefixMatch = legacy.prefixMatch.bind(legacy);

  tailwindFn.setThemeTransition = (options: { duration: number; easing?: string }) => {
    engine.setThemeTransition(options.duration, options.easing ?? `ease`);
  };

  tailwindFn.registerShadowNode = (shadowNodeTag: number, style: Style) => {
    const twStyle = style as Style & { __twrncHandleId?: number };
    if (typeof twStyle.__twrncHandleId === `number`) {
      engine.registerMountedNode(shadowNodeTag, twStyle.__twrncHandleId);
      mountedTags.set(shadowNodeTag, twStyle.__twrncHandleId);
    }
  };

  tailwindFn.unregisterShadowNode = (shadowNodeTag: number) => {
    engine.unregisterMountedNode(shadowNodeTag);
    mountedTags.delete(shadowNodeTag);
  };

  tailwindFn.setWindowDimensions = (newDimensions: { width: number; height: number }) => {
    device.windowDimensions = newDimensions;
    legacy.setWindowDimensions(newDimensions);
    pushContext();
  };

  tailwindFn.setFontScale = (newFontScale: number) => {
    device.fontScale = newFontScale;
    legacy.setFontScale(newFontScale);
    pushContext();
  };

  tailwindFn.setPixelDensity = (newPixelDensity: 1 | 2) => {
    device.pixelDensity = newPixelDensity;
    legacy.setPixelDensity(newPixelDensity);
    pushContext();
  };

  tailwindFn.setColorScheme = (newColorScheme: RnColorScheme) => {
    device.colorScheme = newColorScheme;
    legacy.setColorScheme(newColorScheme);
    pushContext();
  };

  tailwindFn.getColorScheme = () => device.colorScheme;

  tailwindFn.updateDeviceContext = (
    window: { width: number; height: number },
    fontScale: number,
    pixelDensity: 1 | 2,
    colorScheme: RnColorScheme | 'skip',
  ) => {
    device.windowDimensions = window;
    device.fontScale = fontScale;
    device.pixelDensity = pixelDensity;
    if (colorScheme !== `skip`) {
      device.colorScheme = colorScheme;
    }
    legacy.updateDeviceContext(window, fontScale, pixelDensity, colorScheme);
    pushContext();
  };

  return tailwindFn;
}

export default create;
