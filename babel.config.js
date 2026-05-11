// babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      [
        'babel-preset-expo',
        {
          unstable_transformImportMeta: true,   // 這行很重要，用來處理 import.meta
        },
      ],
    ],
  };
};