import { NitroModules } from 'react-native-nitro-modules';
import { jsEngine } from './js-engine';
export { DEFAULT_RUNTIME_CONTEXT } from './types';
const HYBRID_NAME = 'TwrncEngine';
let engineInstance = null;
function getNativeEngine() {
    try {
        return NitroModules.createHybridObject(HYBRID_NAME);
    }
    catch {
        return null;
    }
}
/** Returns the Nitro C++ engine when linked, otherwise the JS reference engine (tests). */
export function getTwrncEngine() {
    var _a;
    if (!engineInstance) {
        engineInstance = (_a = getNativeEngine()) !== null && _a !== void 0 ? _a : jsEngine;
    }
    return engineInstance;
}
export function resetTwrncEngineForTests() {
    engineInstance = null;
}
export function __useJsEngineForTests() {
    engineInstance = jsEngine;
}
