const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

try {
  // Only available on newer expo-router versions
  const { withExpoRouter } = require('expo-router/metro');
  module.exports = withExpoRouter(config);
} catch (e) {
  // Fallback to default Metro if expo-router/metro doesn't exist
  module.exports = config;
}
