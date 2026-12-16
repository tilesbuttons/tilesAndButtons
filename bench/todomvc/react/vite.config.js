import {defineConfig} from 'vite';
import react, {reactCompilerPreset} from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';

// base './' so the harness can serve dist/ from any folder.
export default defineConfig({
  base: './',
  plugins: [react(), babel({presets: [reactCompilerPreset()]})],
  test: {include: ['src/**/*.test.js']},
});
