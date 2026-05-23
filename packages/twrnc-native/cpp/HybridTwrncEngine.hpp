#pragma once

#include <NitroModules/HybridObject.hpp>
#include <jsi/jsi.h>
#include <memory>
#include <mutex>
#include <string>
#include <unordered_map>
#include <vector>

namespace twrnc {

using namespace facebook;

struct RuntimeContextState {
  std::string colorScheme = "light";
  double windowWidth = 390;
  double windowHeight = 844;
  double fontScale = 1;
  double pixelDensity = 2;
  std::string platform = "ios";
  double safeAreaTop = 0;
  double safeAreaBottom = 0;
  double safeAreaLeft = 0;
  double safeAreaRight = 0;
};

struct StyleHandleState {
  double id;
  std::string classString;
};

class HybridTwrncEngine : public margelo::nitro::HybridObject {
public:
  explicit HybridTwrncEngine();
  ~HybridTwrncEngine() override = default;

  jsi::Value resolve(jsi::Runtime& rt, const jsi::String& classString, const jsi::Object& context);
  void updateContext(jsi::Runtime& rt, const jsi::Object& context);
  double getStyleHandleId(jsi::Runtime& rt, const jsi::Object& handle);
  jsi::Object resolveStyleObject(jsi::Runtime& rt, const jsi::Object& handle, const jsi::Object& context);
  void registerMountedNode(double shadowNodeTag, double handleId);
  void unregisterMountedNode(double shadowNodeTag);
  void loadRegistry(const std::string& registryJson);
  void setThemeTransition(double durationMs, const std::string& easing);

  void loadHybridMethods() override;

private:
  static constexpr auto TAG = "TwrncEngine";

  mutable std::mutex mutex_;
  RuntimeContextState context_;
  std::unordered_map<std::string, std::unordered_map<std::string, std::string>> registry_;
  std::unordered_map<std::string, StyleHandleState> handles_;
  std::unordered_map<double, double> mountedNodes_;
  double nextHandleId_ = 1;
  double themeDurationMs_ = 0;
  std::string themeEasing_ = "ease";

  RuntimeContextState parseContext(jsi::Runtime& rt, const jsi::Object& context);
  bool matchesPrefix(const std::string& prefix, const RuntimeContextState& ctx);
  std::unordered_map<std::string, std::string> mergeStyles(
      const std::string& classString,
      const RuntimeContextState& ctx);
  void refreshShadowTree();
  double resolveSafeToken(const std::string& value, const RuntimeContextState& ctx);
};

} // namespace twrnc
