/**
 * Pure-JS engine used in Jest and when Nitro native module is unavailable.
 * Mirrors the C++ resolver contract for golden-file parity tests.
 */
import type {
  ResolvedStyle,
  RuntimeContext,
  StyleHandle,
  TwrncEngine,
} from './types';
import { DEFAULT_RUNTIME_CONTEXT } from './types';

let nextHandleId = 1;
const handleCache = new Map<string, StyleHandle>();
const styleCache = new Map<string, ResolvedStyle>();
let registry: Record<string, ResolvedStyle> = {};
let runtimeContext: RuntimeContext = { ...DEFAULT_RUNTIME_CONTEXT };
const mountedNodes = new Map<number, number>();
let themeTransition = { durationMs: 0, easing: 'ease' };

function cacheKey(classString: string, ctx: RuntimeContext): string {
  return [
    classString,
    ctx.colorScheme,
    ctx.windowWidth,
    ctx.windowHeight,
    ctx.fontScale,
    ctx.pixelDensity,
    ctx.platform,
    ctx.safeAreaTop,
    ctx.safeAreaBottom,
    ctx.safeAreaLeft,
    ctx.safeAreaRight,
  ].join('|');
}

function resolveSafeToken(value: string | number, ctx: RuntimeContext): number {
  if (typeof value === 'number') return value;
  const str = String(value);
  if (str === 'var(--twrnc-safe-top)') return ctx.safeAreaTop;
  if (str === 'var(--twrnc-safe-bottom)') return ctx.safeAreaBottom;
  if (str === 'var(--twrnc-safe-left)') return ctx.safeAreaLeft;
  if (str === 'var(--twrnc-safe-right)') return ctx.safeAreaRight;
  const safeOr = str.match(/^calc\(var\(--twrnc-safe-(\w+)\) \+ (\d+)px\)$/);
  if (safeOr) {
    const side = safeOr[1] as 'top' | 'bottom' | 'left' | 'right';
    const extra = Number(safeOr[2]);
    const base =
      side === 'top'
        ? ctx.safeAreaTop
        : side === 'bottom'
          ? ctx.safeAreaBottom
          : side === 'left'
            ? ctx.safeAreaLeft
            : ctx.safeAreaRight;
    return base + extra;
  }
  const n = Number(str);
  return Number.isFinite(n) ? n : 0;
}

function applySafeArea(style: ResolvedStyle, ctx: RuntimeContext): ResolvedStyle {
  const out: ResolvedStyle = { ...style };
  for (const key of Object.keys(out)) {
    const v = out[key];
    if (typeof v === 'string' && v.includes('--twrnc-safe')) {
      out[key] = resolveSafeToken(v, ctx);
    }
  }
  return out;
}

function mergeStyles(classes: string[], ctx: RuntimeContext): ResolvedStyle {
  let merged: ResolvedStyle = {};
  for (const cls of classes) {
    const parts = cls.split(':');
    const utility = parts.pop() ?? cls;
    const prefixes = parts;
    if (!prefixes.every((p) => matchesPrefix(p, ctx))) continue;
    const base = registry[utility];
    if (base) {
      merged = { ...merged, ...applySafeArea(base, ctx) };
    }
  }
  return merged;
}

function matchesPrefix(prefix: string, ctx: RuntimeContext): boolean {
  if (prefix === 'dark') return ctx.colorScheme === 'dark';
  if (prefix === 'light') return ctx.colorScheme === 'light';
  if (prefix === 'ios') return ctx.platform === 'ios';
  if (prefix === 'android') return ctx.platform === 'android';
  if (prefix === 'retina') return ctx.pixelDensity === 2;
  if (prefix === 'portrait') return ctx.windowHeight >= ctx.windowWidth;
  if (prefix === 'landscape') return ctx.windowWidth > ctx.windowHeight;
  const minW = prefix.match(/^min-w-\[(\d+)px\]$/);
  if (minW) return ctx.windowWidth >= Number(minW[1]);
  const maxW = prefix.match(/^max-w-\[(\d+)px\]$/);
  if (maxW) return ctx.windowWidth <= Number(maxW[1]);
  const screen = { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 }[prefix];
  if (screen) return ctx.windowWidth >= screen;
  return true;
}

function resolveClasses(classString: string, ctx: RuntimeContext): ResolvedStyle {
  const key = cacheKey(classString, ctx);
  const hit = styleCache.get(key);
  if (hit) return hit;
  const classes = classString.trim().split(/\s+/).filter(Boolean);
  const resolved = mergeStyles(classes, ctx);
  styleCache.set(key, resolved);
  return resolved;
}

function refreshMountedNodes(): void {
  for (const [tag, handleId] of mountedNodes) {
    void tag;
    void handleId;
    // Native ShadowTree refresh is a no-op in JS engine
  }
}

export const jsEngine: TwrncEngine = {
  resolve(classString: string, context: RuntimeContext): StyleHandle {
    const key = classString.trim();
    let handle = handleCache.get(key);
    if (!handle) {
      handle = { id: nextHandleId++, classString: key };
      handleCache.set(key, handle);
    }
    runtimeContext = context;
    resolveClasses(key, context);
    return handle;
  },

  updateContext(context: RuntimeContext): void {
    const prev = runtimeContext;
    runtimeContext = context;
    styleCache.clear();
    if (prev.colorScheme !== context.colorScheme && themeTransition.durationMs > 0) {
      // Theme transition timing is applied natively; JS engine clears cache only
    }
    refreshMountedNodes();
  },

  getStyleHandleId(handle: StyleHandle): number {
    return handle.id;
  },

  resolveStyleObject(handle: StyleHandle, context: RuntimeContext): ResolvedStyle {
    return resolveClasses(handle.classString, context);
  },

  registerMountedNode(shadowNodeTag: number, handleId: number): void {
    mountedNodes.set(shadowNodeTag, handleId);
  },

  unregisterMountedNode(shadowNodeTag: number): void {
    mountedNodes.delete(shadowNodeTag);
  },

  loadRegistry(registryJson: string): void {
    const parsed = JSON.parse(registryJson) as {
      utilities?: Record<string, ResolvedStyle>;
      [key: string]: unknown;
    };
    if (parsed.utilities) {
      registry = parsed.utilities;
    } else {
      const { version: _v, ...rest } = parsed;
      registry = rest as Record<string, ResolvedStyle>;
    }
    styleCache.clear();
  },

  setThemeTransition(durationMs: number, easing: string): void {
    themeTransition = { durationMs, easing };
  },
};
