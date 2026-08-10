import { defineConfig } from 'vite';
import { resolve } from 'path';

const buildTimestamp = () => {
  const d = new Date();
  return `v${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
};

export default defineConfig({
  define: {
    __BUILD_VERSION__: JSON.stringify(buildTimestamp()),
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/jdownloader-card.ts'),
      formats: ['es'],
      fileName: (format) => `jdownloader-card.${format === 'es' ? 'js' : 'cjs'}`,
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        entryFileNames: '[name].js',
      },
      // Bundle ALL deps — HA browser doesn't know 'lit' as bare specifier
      external: [],
    },
    minify: 'terser',
    sourcemap: false,
    target: 'es2021',
  },
  server: {
    strictPort: true,
    port: 3000,
  },
});
