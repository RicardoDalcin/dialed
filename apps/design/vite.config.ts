import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// react-native → react-native-web, and prefer `.web.*` files like Metro does,
// both for our code and inside prebundled deps (react-native-svg has web files).
const extensions = ['.web.tsx', '.web.ts', '.web.jsx', '.web.js', '.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'];

// Native-only modules react-native-svg imports but never calls on web.
const stubs: Record<string, string> = {
  NativeSvgSoundModule: './src/stubs/svg-sound.ts',
  '@react-native/assets-registry/registry': './src/stubs/assets-registry.ts',
};
const nativeStubs = {
  name: 'native-stubs',
  enforce: 'pre' as const,
  resolveId(id: string) {
    const hit = Object.keys(stubs).find((k) => id.endsWith(k));
    return hit ? fileURLToPath(new URL(stubs[hit]!, import.meta.url)) : null;
  },
};

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [nativeStubs, react()],
  resolve: {
    alias: [{ find: /^react-native$/, replacement: 'react-native-web' }],
    extensions,
  },
  define: {
    global: 'globalThis',
    __DEV__: JSON.stringify(mode !== 'production'),
  },
  optimizeDeps: {
    include: ['react-native-web', 'react-native-svg'],
    rolldownOptions: { resolve: { extensions }, plugins: [nativeStubs] },
  },
  // One bundle is fine for a docs site; react-native-web alone is most of it.
  build: { chunkSizeWarningLimit: 800 },
  server: { port: 4400, strictPort: true },
  preview: { port: 4400, strictPort: true },
}));
