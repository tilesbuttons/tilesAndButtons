import {playwrightLauncher} from '@web/test-runner-playwright';

// Node counts and the keyed list helper. BROWSERS=chromium,firefox,webkit (default: all).
const names = (process.env.BROWSERS || 'chromium,firefox,webkit').split(',');

export default {
  rootDir: '..',
  files: 'test/keyed_test.js',
  nodeResolve: true,
  preserveSymlinks: true,
  browsers: names.map((product) => playwrightLauncher({product})),
  testFramework: {config: {timeout: 5000}},
};
