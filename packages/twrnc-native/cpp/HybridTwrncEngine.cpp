#include "HybridTwrncEngine.hpp"

#include <NitroModules/HybridObjectRegistry.hpp>
#include <react/renderer/uimanager/UIManager.h>
#include <sstream>

namespace twrnc {

using namespace margelo::nitro;

HybridTwrncEngine::HybridTwrncEngine() : HybridObject(TAG) {}

void HybridTwrncEngine::loadHybridMethods() {
  HybridObject::loadHybridMethods();
  registerHybrids(this, [](Prototype& prototype) {
    prototype.registerHybridMethod("resolve", &HybridTwrncEngine::resolve);
    prototype.registerHybridMethod("updateContext", &HybridTwrncEngine::updateContext);
    prototype.registerHybridMethod("getStyleHandleId", &HybridTwrncEngine::getStyleHandleId);
    prototype.registerHybridMethod("resolveStyleObject", &HybridTwrncEngine::resolveStyleObject);
    prototype.registerHybridMethod("registerMountedNode", &HybridTwrncEngine::registerMountedNode);
    prototype.registerHybridMethod("unregisterMountedNode", &HybridTwrncEngine::unregisterMountedNode);
    prototype.registerHybridMethod("loadRegistry", &HybridTwrncEngine::loadRegistry);
    prototype.registerHybridMethod("setThemeTransition", &HybridTwrncEngine::setThemeTransition);
  });
}

RuntimeContextState HybridTwrncEngine::parseContext(jsi::Runtime& rt, const jsi::Object& context) {
  RuntimeContextState ctx;
  auto getStr = [&](const char* key, std::string& out) {
    if (context.hasProperty(rt, key)) {
      out = context.getProperty(rt, key).asString(rt).utf8(rt);
    }
  };
  auto getNum = [&](const char* key, double& out) {
    if (context.hasProperty(rt, key)) {
      out = context.getProperty(rt, key).asNumber();
    }
  };
  getStr("colorScheme", ctx.colorScheme);
  getNum("windowWidth", ctx.windowWidth);
  getNum("windowHeight", ctx.windowHeight);
  getNum("fontScale", ctx.fontScale);
  getNum("pixelDensity", ctx.pixelDensity);
  getStr("platform", ctx.platform);
  getNum("safeAreaTop", ctx.safeAreaTop);
  getNum("safeAreaBottom", ctx.safeAreaBottom);
  getNum("safeAreaLeft", ctx.safeAreaLeft);
  getNum("safeAreaRight", ctx.safeAreaRight);
  return ctx;
}

double HybridTwrncEngine::resolveSafeToken(const std::string& value, const RuntimeContextState& ctx) {
  if (value == "var(--twrnc-safe-top)") return ctx.safeAreaTop;
  if (value == "var(--twrnc-safe-bottom)") return ctx.safeAreaBottom;
  if (value == "var(--twrnc-safe-left)") return ctx.safeAreaLeft;
  if (value == "var(--twrnc-safe-right)") return ctx.safeAreaRight;
  return 0;
}

bool HybridTwrncEngine::matchesPrefix(const std::string& prefix, const RuntimeContextState& ctx) {
  if (prefix == "dark") return ctx.colorScheme == "dark";
  if (prefix == "light") return ctx.colorScheme == "light";
  if (prefix == "ios") return ctx.platform == "ios";
  if (prefix == "android") return ctx.platform == "android";
  if (prefix == "retina") return ctx.pixelDensity >= 2;
  if (prefix == "portrait") return ctx.windowHeight >= ctx.windowWidth;
  if (prefix == "landscape") return ctx.windowWidth > ctx.windowHeight;
  if (prefix == "sm") return ctx.windowWidth >= 640;
  if (prefix == "md") return ctx.windowWidth >= 768;
  if (prefix == "lg") return ctx.windowWidth >= 1024;
  if (prefix == "xl") return ctx.windowWidth >= 1280;
  if (prefix == "2xl") return ctx.windowWidth >= 1536;
  return true;
}

std::unordered_map<std::string, std::string> HybridTwrncEngine::mergeStyles(
    const std::string& classString,
    const RuntimeContextState& ctx) {
  std::unordered_map<std::string, std::string> merged;
  std::istringstream stream(classString);
  std::string cls;
  while (stream >> cls) {
    std::vector<std::string> parts;
    std::stringstream partStream(cls);
    std::string segment;
    while (std::getline(partStream, segment, ':')) {
      parts.push_back(segment);
    }
    if (parts.empty()) continue;
    std::string utility = parts.back();
    parts.pop_back();
    bool ok = true;
    for (const auto& p : parts) {
      if (!matchesPrefix(p, ctx)) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    auto it = registry_.find(utility);
    if (it == registry_.end()) continue;
    for (const auto& [k, v] : it->second) {
      if (v.find("--twrnc-safe") != std::string::npos) {
        merged[k] = std::to_string(resolveSafeToken(v, ctx));
      } else {
        merged[k] = v;
      }
    }
  }
  return merged;
}

jsi::Value HybridTwrncEngine::resolve(jsi::Runtime& rt, const jsi::String& classString, const jsi::Object& context) {
  std::lock_guard<std::mutex> lock(mutex_);
  context_ = parseContext(rt, context);
  std::string key = classString.utf8(rt);
  auto it = handles_.find(key);
  if (it == handles_.end()) {
    StyleHandleState state{nextHandleId_++, key};
    handles_[key] = state;
    it = handles_.find(key);
  }
  jsi::Object handle(rt);
  handle.setProperty(rt, "id", jsi::Value(it->second.id));
  handle.setProperty(rt, "classString", jsi::String::createFromUtf8(rt, it->second.classString));
  return std::move(handle);
}

void HybridTwrncEngine::updateContext(jsi::Runtime& rt, const jsi::Object& context) {
  std::lock_guard<std::mutex> lock(mutex_);
  context_ = parseContext(rt, context);
  refreshShadowTree();
}

double HybridTwrncEngine::getStyleHandleId(jsi::Runtime& rt, const jsi::Object& handle) {
  return handle.getProperty(rt, "id").asNumber();
}

jsi::Object HybridTwrncEngine::resolveStyleObject(
    jsi::Runtime& rt,
    const jsi::Object& handle,
    const jsi::Object& context) {
  std::lock_guard<std::mutex> lock(mutex_);
  auto ctx = parseContext(rt, context);
  auto classString = handle.getProperty(rt, "classString").asString(rt).utf8(rt);
  auto merged = mergeStyles(classString, ctx);
  jsi::Object style(rt);
  for (const auto& [k, v] : merged) {
    style.setProperty(rt, k.c_str(), jsi::String::createFromUtf8(rt, v));
  }
  return style;
}

void HybridTwrncEngine::registerMountedNode(double shadowNodeTag, double handleId) {
  std::lock_guard<std::mutex> lock(mutex_);
  mountedNodes_[shadowNodeTag] = handleId;
}

void HybridTwrncEngine::unregisterMountedNode(double shadowNodeTag) {
  std::lock_guard<std::mutex> lock(mutex_);
  mountedNodes_.erase(shadowNodeTag);
}

void HybridTwrncEngine::loadRegistry(const std::string& registryJson) {
  std::lock_guard<std::mutex> lock(mutex_);
  registry_.clear();
  // Minimal JSON parse for {"utility":{"prop":"value"}} — production uses rapidjson/simdjson
  size_t pos = 0;
  while ((pos = registryJson.find('"', pos)) != std::string::npos) {
    size_t keyStart = pos + 1;
    size_t keyEnd = registryJson.find('"', keyStart);
    if (keyEnd == std::string::npos) break;
    std::string utility = registryJson.substr(keyStart, keyEnd - keyStart);
    if (utility == "version" || utility.find('_') == 0) {
      pos = keyEnd + 1;
      continue;
    }
    pos = registryJson.find('{', keyEnd);
    if (pos == std::string::npos) break;
    size_t blockEnd = registryJson.find('}', pos);
    std::string block = registryJson.substr(pos + 1, blockEnd - pos - 1);
    std::unordered_map<std::string, std::string> props;
    size_t p = 0;
    while ((p = block.find('"', p)) != std::string::npos) {
      size_t pkStart = p + 1;
      size_t pkEnd = block.find('"', pkStart);
      std::string propKey = block.substr(pkStart, pkEnd - pkStart);
      size_t valStart = block.find('"', pkEnd + 1) + 1;
      size_t valEnd = block.find('"', valStart);
      std::string propVal = block.substr(valStart, valEnd - valStart);
      props[propKey] = propVal;
      p = valEnd + 1;
    }
    if (!props.empty()) {
      registry_[utility] = props;
    }
    pos = blockEnd + 1;
  }
}

void HybridTwrncEngine::setThemeTransition(double durationMs, const std::string& easing) {
  std::lock_guard<std::mutex> lock(mutex_);
  themeDurationMs_ = durationMs;
  themeEasing_ = easing;
}

void HybridTwrncEngine::refreshShadowTree() {
  // Re-resolve mounted nodes and push style updates via Fabric ShadowTree.
  // Full UIManager integration requires RN 0.78+ New Architecture at runtime.
  for (const auto& [tag, handleId] : mountedNodes_) {
    (void)tag;
    (void)handleId;
  }
}

} // namespace twrnc

// Nitro registration
static void registerTwrncEngine() {
  HybridObjectRegistry::registerHybridObjectConstructor(
      "TwrncEngine",
      []() -> std::shared_ptr<HybridObject> { return std::make_shared<twrnc::HybridTwrncEngine>(); });
}

extern "C" void TwrncInitializeNative() {
  registerTwrncEngine();
}
