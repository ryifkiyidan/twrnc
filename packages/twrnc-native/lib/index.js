"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.__useJsEngineForTests = exports.resetTwrncEngineForTests = exports.getTwrncEngine = exports.DEFAULT_RUNTIME_CONTEXT = void 0;
const react_native_nitro_modules_1 = require("react-native-nitro-modules");
const js_engine_1 = require("./js-engine");
var types_1 = require("./types");
Object.defineProperty(exports, "DEFAULT_RUNTIME_CONTEXT", { enumerable: true, get: function () { return types_1.DEFAULT_RUNTIME_CONTEXT; } });
const HYBRID_NAME = 'TwrncEngine';
let engineInstance = null;
function getNativeEngine() {
    try {
        return react_native_nitro_modules_1.NitroModules.createHybridObject(HYBRID_NAME);
    }
    catch {
        return null;
    }
}
/** Returns the Nitro C++ engine when linked, otherwise the JS reference engine (tests). */
function getTwrncEngine() {
    var _a;
    if (!engineInstance) {
        engineInstance = (_a = getNativeEngine()) !== null && _a !== void 0 ? _a : js_engine_1.jsEngine;
    }
    return engineInstance;
}
exports.getTwrncEngine = getTwrncEngine;
function resetTwrncEngineForTests() {
    engineInstance = null;
}
exports.resetTwrncEngineForTests = resetTwrncEngineForTests;
function __useJsEngineForTests() {
    engineInstance = js_engine_1.jsEngine;
}
exports.__useJsEngineForTests = __useJsEngineForTests;
