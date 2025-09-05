module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      'babel-preset-expo',
      // Helps StackBlitz parse JSX that sometimes appears in node_modules
      '@babel/preset-react',
    ],
    plugins: [
      'expo-router/babel',
      // If you installed Reanimated, uncomment and keep LAST:
      // 'react-native-reanimated/plugin',
    ],
  };
};
