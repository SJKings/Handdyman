// Lets Metro bundle the shared package that lives outside this folder (packages/shared).
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);
config.watchFolders = [...(config.watchFolders || []), path.resolve(__dirname, '../../packages/shared')];
config.resolver.unstable_enableSymlinks = true;
module.exports = config;
