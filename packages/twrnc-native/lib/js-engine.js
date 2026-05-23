"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jsEngine = void 0;
const types_1 = require("./types");
let nextHandleId = 1;
const handleCache = new Map();
const styleCache = new Map();
let registry = {};
let runtimeContext = { ...types_1.DEFAULT_RUNTIME_CONTEXT };
const mountedNodes = new Map();
let themeTransition = { durationMs: 0, easing: 'ease' };
function cacheKey(classString, ctx) {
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
function resolveSafeToken(value, ctx) {
    if (typeof value === 'number')
        return value;
    const str = String(value);
    if (str === 'var(--twrnc-safe-top)')
        return ctx.safeAreaTop;
    if (str === 'var(--twrnc-safe-bottom)')
        return ctx.safeAreaBottom;
    if (str === 'var(--twrnc-safe-left)')
        return ctx.safeAreaLeft;
    if (str === 'var(--twrnc-safe-right)')
        return ctx.safeAreaRight;
    const safeOr = str.match(/^calc\(var\(--twrnc-safe-(\w+)\) \+ (\d+)px\)$/);
    if (safeOr) {
        const side = safeOr[1];
        const extra = Number(safeOr[2]);
        const base = side === 'top'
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
function applySafeArea(style, ctx) {
    const out = { ...style };
    for (const key of Object.keys(out)) {
        const v = out[key];
        if (typeof v === 'string' && v.includes('--twrnc-safe')) {
            out[key] = resolveSafeToken(v, ctx);
        }
    }
    return out;
}
function mergeStyles(classes, ctx) {
    var _a;
    let merged = {};
    for (const cls of classes) {
        const parts = cls.split(':');
        const utility = (_a = parts.pop()) !== null && _a !== void 0 ? _a : cls;
        const prefixes = parts;
        if (!prefixes.every((p) => matchesPrefix(p, ctx)))
            continue;
        const base = registry[utility];
        if (base) {
            merged = { ...merged, ...applySafeArea(base, ctx) };
        }
    }
    return merged;
}
function matchesPrefix(prefix, ctx) {
    if (prefix === 'dark')
        return ctx.colorScheme === 'dark';
    if (prefix === 'light')
        return ctx.colorScheme === 'light';
    if (prefix === 'ios')
        return ctx.platform === 'ios';
    if (prefix === 'android')
        return ctx.platform === 'android';
    if (prefix === 'retina')
        return ctx.pixelDensity === 2;
    if (prefix === 'portrait')
        return ctx.windowHeight >= ctx.windowWidth;
    if (prefix === 'landscape')
        return ctx.windowWidth > ctx.windowHeight;
    const minW = prefix.match(/^min-w-\[(\d+)px\]$/);
    if (minW)
        return ctx.windowWidth >= Number(minW[1]);
    const maxW = prefix.match(/^max-w-\[(\d+)px\]$/);
    if (maxW)
        return ctx.windowWidth <= Number(maxW[1]);
    const screen = { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 }[prefix];
    if (screen)
        return ctx.windowWidth >= screen;
    return true;
}
function resolveClasses(classString, ctx) {
    const key = cacheKey(classString, ctx);
    const hit = styleCache.get(key);
    if (hit)
        return hit;
    const classes = classString.trim().split(/\s+/).filter(Boolean);
    const resolved = mergeStyles(classes, ctx);
    styleCache.set(key, resolved);
    return resolved;
}
function refreshMountedNodes() {
    for (const [tag, handleId] of mountedNodes) {
        void tag;
        void handleId;
        // Native ShadowTree refresh is a no-op in JS engine
    }
}
exports.jsEngine = {
    resolve(classString, context) {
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
    updateContext(context) {
        const prev = runtimeContext;
        runtimeContext = context;
        styleCache.clear();
        if (prev.colorScheme !== context.colorScheme && themeTransition.durationMs > 0) {
            // Theme transition timing is applied natively; JS engine clears cache only
        }
        refreshMountedNodes();
    },
    getStyleHandleId(handle) {
        return handle.id;
    },
    resolveStyleObject(handle, context) {
        return resolveClasses(handle.classString, context);
    },
    registerMountedNode(shadowNodeTag, handleId) {
        mountedNodes.set(shadowNodeTag, handleId);
    },
    unregisterMountedNode(shadowNodeTag) {
        mountedNodes.delete(shadowNodeTag);
    },
    loadRegistry(registryJson) {
        const parsed = JSON.parse(registryJson);
        if (parsed.utilities) {
            registry = parsed.utilities;
        }
        else {
            const { version: _v, ...rest } = parsed;
            registry = rest;
        }
        styleCache.clear();
    },
    setThemeTransition(durationMs, easing) {
        themeTransition = { durationMs, easing };
    },
};
