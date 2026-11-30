import { defineConfig } from 'vite';
import path from 'path';
import fs from 'fs';

// The page loads plain (non-module) scripts from js/ by path. Vite doesn't copy
// those into dist, so copy the folder across after the build.
const copyScripts = {
  name: 'copy-classic-scripts',
  closeBundle() {
    const out = path.resolve(__dirname, 'dist/js');
    fs.rmSync(out, { recursive: true, force: true });
    fs.cpSync(path.resolve(__dirname, 'js'), out, { recursive: true });
  },
};

export default defineConfig({
  root: '.',
  plugins: [copyScripts],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    minify: 'terser',
    sourcemap: false,
    target: 'es2020',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
      },
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.endsWith('.css')) {
            return 'styles/[name]-[hash][extname]';
          }
          return '[name]-[hash][extname]';
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
});
