const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withTwrncConfig } = require('twrnc-metro/metro');

const config = mergeConfig(getDefaultConfig(__dirname), {});

module.exports = withTwrncConfig(config, {
  cssEntryFile: './global.css',
  dtsFile: './twrnc-types.d.ts',
  sourceRoots: ['src'],
});
