const { getDefaultConfig } = require("expo/metro-config")
const { withNativeWind } = require("nativewind/metro")

// Expo configures the pnpm monorepo (watch folders, symlinks) by itself.
const config = getDefaultConfig(__dirname)

module.exports = withNativeWind(config, {
  input: "./global.css",
  inlineRem: 16,
})
