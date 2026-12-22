const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:41837',
    ...(process.env.PLAYWRIGHT_CHROMIUM_CHANNEL
      ? { channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL }
      : {})
  },
  webServer: {
    command: 'python3 scripts/serve-tests.py',
    url: 'http://127.0.0.1:41837/index.html',
    reuseExistingServer: false
  }
});
