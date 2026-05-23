export type ColorScheme = 'light' | 'dark';
export type Platform = 'ios' | 'android' | 'windows' | 'macos' | 'web';
export interface RuntimeContext {
    colorScheme: ColorScheme;
    windowWidth: number;
    windowHeight: number;
    fontScale: number;
    pixelDensity: 1 | 2;
    platform: Platform;
    safeAreaTop: number;
    safeAreaBottom: number;
    safeAreaLeft: number;
    safeAreaRight: number;
}
export interface StyleHandle {
    readonly id: number;
    readonly classString: string;
}
export interface ResolvedStyle {
    [key: string]: string | number | boolean | ReadonlyArray<Record<string, unknown>>;
}
export interface TwrncEngine {
    resolve(classString: string, context: RuntimeContext): StyleHandle;
    updateContext(context: RuntimeContext): void;
    getStyleHandleId(handle: StyleHandle): number;
    resolveStyleObject(handle: StyleHandle, context: RuntimeContext): ResolvedStyle;
    registerMountedNode(shadowNodeTag: number, handleId: number): void;
    unregisterMountedNode(shadowNodeTag: number): void;
    loadRegistry(registryJson: string): void;
    setThemeTransition(durationMs: number, easing: string): void;
}
export declare const DEFAULT_RUNTIME_CONTEXT: RuntimeContext;
