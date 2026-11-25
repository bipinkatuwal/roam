const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);
const baseResolveRequest = config.resolver.resolveRequest;

const nativewindConfig = withNativewind(config);
const nativewindResolveRequest = nativewindConfig.resolver.resolveRequest;

nativewindConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  const origin = context.originModulePath.replace(/\\/g, "/");

  // Let expo-asset access React Native's real AssetRegistry.
  if (
    moduleName === "react-native" &&
    origin.includes("/node_modules/expo-asset/")
  ) {
    return baseResolveRequest
      ? baseResolveRequest(context, moduleName, platform)
      : context.resolveRequest(context, moduleName, platform);
  }

  return nativewindResolveRequest(context, moduleName, platform);
};

module.exports = nativewindConfig;
