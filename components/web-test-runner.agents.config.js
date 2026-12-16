import {playwrightLauncher} from '@web/test-runner-playwright';

// Loads the example page from ../AGENTS.md. BROWSERS=chromium,firefox,webkit (default: all).
const names = (process.env.BROWSERS || 'chromium,firefox,webkit').split(',');

export default {
  rootDir: '..',
  files: 'test/agents_test.js',
  nodeResolve: true,
  preserveSymlinks: true,
  browsers: names.map((product) => playwrightLauncher({product})),
  testFramework: {config: {timeout: 5000}},
};
